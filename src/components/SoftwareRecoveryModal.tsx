import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  HardDrive,
  Microscope,
  ShieldAlert,
  Terminal,
  Usb,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { formatTRY } from '../game/engine';
import { useLanguage } from '../game/i18n';
import { soundFX } from '../game/sound';
import { DataRecoveryJob, PhoneDevice } from '../game/types';

export interface SoftwareRecoveryResultMeta {
  perfectSync?: boolean;
  dataWiped?: boolean;
  tipBonus?: number;
}

interface SoftwareRecoveryModalProps {
  device: PhoneDevice;
  job: DataRecoveryJob;
  softwareCost: number;
  stationMode?: 'SOFTWARE' | 'CLEAN_ROOM';
  onComplete: (
    succeeded: boolean,
    note?: string,
    meta?: SoftwareRecoveryResultMeta
  ) => void;
  onCancel?: () => void;
}

type RecoveryPhase = 'PREP' | 'SCANNING' | 'RESULT';
type RecoveryMode = 'STANDARD' | 'DEEP_NAND' | 'CLEAN_ROOM';
type BlockState = 'idle' | 'ok' | 'frag' | 'bad';

const TOTAL_BLOCKS = 24;

export const SoftwareRecoveryModal: React.FC<SoftwareRecoveryModalProps> = ({
  device,
  job,
  softwareCost,
  stationMode = 'SOFTWARE',
  onComplete,
  onCancel,
}) => {
  const { bi } = useLanguage();
  const isCleanRoom = stationMode === 'CLEAN_ROOM';
  const activeCost = isCleanRoom ? job.cleanRoomCost : softwareCost;
  const activePayout = isCleanRoom ? job.cleanRoomPayout : job.softwarePayout;

  const [phase, setPhase] = useState<RecoveryPhase>('PREP');
  const [mode, setMode] = useState<RecoveryMode>(
    isCleanRoom ? 'CLEAN_ROOM' : 'DEEP_NAND'
  );

  // Prep step states (Realistic physical diagnostic before running recovery!)
  const [usbConnected, setUsbConnected] = useState(false);
  const [chipHeatProgress, setChipHeatProgress] = useState(0);
  const [isHeatingChip, setIsHeatingChip] = useState(false);
  const [chipSeated, setChipSeated] = useState(false);

  const [blocks, setBlocks] = useState<BlockState[]>(() =>
    Array.from({ length: TOTAL_BLOCKS }, () => 'idle')
  );
  const [scannedCount, setScannedCount] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Interactive mid-scan challenges (no passive auto-skip!)
  const [needlePos, setNeedlePos] = useState(20);
  const [syncLocked, setSyncLocked] = useState<'none' | 'perfect' | 'good' | 'miss'>('none');
  const [eccCheckpointsDone, setEccCheckpointsDone] = useState(0);
  const [eccWaitingAt, setEccWaitingAt] = useState<number | null>(null);

  const [finalOutcome, setFinalOutcome] = useState<{
    succeeded: boolean;
    effectiveChance: number;
    recoveredFiles: number;
    recoveredGb: string;
    dataWiped: boolean;
    tipBonus: number;
  } | null>(null);

  const committedRollRef = useRef<boolean | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const jobKind = job.jobKind ?? 'DATA_RECOVERY';
  const baseChance = isCleanRoom
    ? 0.91
    : Math.max(0.32, Math.min(0.9, job.softwareSuccessRate));

  const syncBonus =
    mode === 'CLEAN_ROOM'
      ? syncLocked === 'perfect'
        ? 0.08
        : syncLocked === 'good'
        ? 0.04
        : syncLocked === 'miss'
        ? -0.09
        : 0
      : mode === 'DEEP_NAND'
      ? syncLocked === 'perfect'
        ? 0.24
        : syncLocked === 'good'
        ? 0.13
        : syncLocked === 'miss'
        ? -0.06
        : 0
      : eccCheckpointsDone * 0.05;

  const effectiveChance = Math.max(
    0.2,
    Math.min(isCleanRoom ? 0.99 : 0.96, baseChance + syncBonus)
  );

  const scanProgressPct = Math.round((scannedCount / TOTAL_BLOCKS) * 100);
  const needsFrequencyLock = mode === 'DEEP_NAND' || mode === 'CLEAN_ROOM';
  const waitingForDeepLock =
    phase === 'SCANNING' &&
    needsFrequencyLock &&
    syncLocked === 'none' &&
    scannedCount >= 14;

  const diagnosticAmps = useMemo(() => {
    if (isCleanRoom) return chipSeated ? '0.68A · 1.8V NAND' : '0.00A · Sökülü';
    return usbConnected ? '0.44A · DFU Aktif' : '0.00A · Bağlı Değil';
  }, [isCleanRoom, chipSeated, usbConnected]);

  const diagnosticFinding = useMemo(() => {
    if (isCleanRoom) {
      return bi(
        'Anakart PMIC hattı oksitli — NAND çipinin 320°C sıcak havayla sökülüp BGA sokette okunması gerekiyor.',
        'PMIC rail oxidized — NAND chip requires 320°C hot-air lift and direct BGA socket readout.'
      );
    }
    if (jobKind === 'FRP_UNLOCK') {
      return bi(
        'MTP/ADB portu yanıt verdi · Şifreli kullanıcı bölümü hassas (yanlış senkron veri silebilir).',
        'MTP/ADB port detected · Encrypted user partition is sensitive to sync errors.'
      );
    }
    if (jobKind === 'FIRMWARE_FLASH') {
      return bi(
        'Bootloader kilitli değil · Modem/Baseband tablosunda 2 bozuk blok tespit edildi.',
        'Bootloader responded · 2 corrupted Modem/Baseband blocks detected.'
      );
    }
    return bi(
      'NAND bellek haritasında parçalanmış sektörler var — kurtarma sırasında manuel müdahale gerekecek.',
      'Fragmented NAND sectors detected — active technician intervention required during scan.'
    );
  }, [bi, isCleanRoom, jobKind]);

  const scanMessages = useMemo(() => {
    if (isCleanRoom) {
      return [
        bi('Temiz Oda HEPA filtrasyonu devrede (ISO-5)...', 'Clean Room HEPA filtration active (ISO-5)...'),
        bi('BGA-153 NAND çipi mikroskop altında hizalandı...', 'BGA-153 NAND chip aligned under microscope...'),
        bi('Ham bellek görüntüsü (RAW Dump) okunuyor...', 'Extracting raw NAND memory image (RAW Dump)...'),
        bi('ECC parite bitleri yeniden hesaplanıyor...', 'Recomputing ECC parity bits...'),
        bi('Hasarlı bloklar temiz sektöre haritalanıyor...', 'Remapping damaged blocks to clean sectors...'),
        bi('MD5 bütünlük & dosya kurtarma doğrulaması yapılıyor...', 'Running MD5 integrity verification...'),
      ];
    }
    if (jobKind === 'FRP_UNLOCK') {
      return [
        bi('USB-C MTP/ADB köprüsü kuruldu...', 'USB-C MTP/ADB bridge established...'),
        bi('FRP kilit bölümü okunuyor...', 'Reading FRP lock partition...'),
        bi('Kullanıcı verisi koruma kilidi açıldı...', 'User-data preservation guard active...'),
        bi('Desen/PIN şifre anahtarı çözülüyor...', 'Decrypting screen lock token...'),
        bi('Google FRP doğrulaması temizleniyor...', 'Clearing Google FRP lock flag...'),
        bi('Sistem veriler korunarak yeniden başlatılıyor...', 'Rebooting with data intact...'),
      ];
    }
    if (jobKind === 'FIRMWARE_FLASH') {
      return [
        bi('USB-C Download/DFU modu algılandı...', 'USB-C Download/DFU mode detected...'),
        bi('Orijinal yazılım (ROM) paketi doğrulanıyor...', 'Verifying signed firmware package...'),
        bi('Modem / Baseband & Bootloader yazılıyor...', 'Flashing Modem / Baseband & Bootloader...'),
        bi('Sistem önbelleği ve şebeke tabloları onarılıyor...', 'Repairing system cache & carrier tables...'),
        bi('Kullanıcı rehberi ve medyası korunuyor...', 'Preserving user contacts & media...'),
        bi('Yazılım açılış testi yapılıyor...', 'Running clean boot verification...'),
      ];
    }
    return [
      bi('USB-C DFU portu algılandı...', 'USB-C DFU port detected...'),
      bi('Bootloader el sıkışması tamamlandı.', 'Bootloader handshake complete.'),
      bi('NAND bellek haritası okunuyor...', 'Reading NAND partition table...'),
      bi('Bozuk sektörler analiz ediliyor...', 'Analyzing corrupted sectors...'),
      bi('Fotoğraf & SQLite indeksleri ayrıştırılıyor...', 'Parsing photo & SQLite indexes...'),
      bi('Bütünlük doğrulaması yapılıyor...', 'Running checksum verification...'),
    ];
  }, [bi, isCleanRoom, jobKind]);

  // Clean Room Chip-Off Hot-Air Preheat Hold
  useEffect(() => {
    if (phase !== 'PREP' || !isCleanRoom || !isHeatingChip || chipHeatProgress >= 100) {
      return;
    }
    const timer = window.setInterval(() => {
      soundFX.playHeatTick();
      setChipHeatProgress((prev) => {
        const next = Math.min(100, prev + 11);
        if (next >= 100) {
          setIsHeatingChip(false);
          soundFX.playScanOk();
          setLogs((l) => [
            ...l.slice(-3),
            bi('✓ NAND çipi 320°C ile güvenle anakarttan ayrıldı!', '✓ NAND chip safely lifted at 320°C!'),
          ]);
        }
        return next;
      });
    }, 85);
    return () => window.clearInterval(timer);
  }, [phase, isCleanRoom, isHeatingChip, chipHeatProgress, bi]);

  // Smooth oscillating frequency needle during DEEP_NAND / CLEAN_ROOM scanning
  useEffect(() => {
    if (phase !== 'SCANNING' || !needsFrequencyLock || syncLocked !== 'none') return;
    startTimeRef.current = performance.now();
    const speed = isCleanRoom ? 2.15 : 2.35;
    const tick = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000;
      const pos = 50 + Math.sin(elapsed * speed) * 42;
      setNeedlePos(pos);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, needsFrequencyLock, syncLocked, isCleanRoom]);

  // Progressive NAND sector scan timer
  useEffect(() => {
    if (phase !== 'SCANNING') return;
    if (scannedCount >= TOTAL_BLOCKS) return;
    if (waitingForDeepLock || eccWaitingAt !== null) return;

    // In STANDARD mode, trigger 2 interactive ECC bad-sector interventions at blocks 9 and 17
    if (mode === 'STANDARD') {
      if (scannedCount === 9 && eccCheckpointsDone === 0) {
        soundFX.playScanDefect();
        setEccWaitingAt(9);
        setLogs((prev) => [
          ...prev.slice(-4),
          bi('⚠ Sektör #10 okuma hatası! Manuel ECC onarımı gerekiyor.', '⚠ Sector #10 read fault! Manual ECC repair needed.'),
        ]);
        return;
      }
      if (scannedCount === 17 && eccCheckpointsDone === 1) {
        soundFX.playScanDefect();
        setEccWaitingAt(17);
        setLogs((prev) => [
          ...prev.slice(-4),
          bi('⚠ Sektör #18 indeks bozuk! Manuel doğrulama gerekiyor.', '⚠ Sector #18 index fault! Manual verify needed.'),
        ]);
        return;
      }
    }

    const timer = window.setTimeout(() => {
      soundFX.playHeatTick();
      const idx = scannedCount;
      const committed = committedRollRef.current;

      let nextState: BlockState;
      const r = Math.random();
      if (committed === true) {
        nextState = r < 0.8 ? 'ok' : r < 0.95 ? 'frag' : 'bad';
      } else if (committed === false) {
        if (idx < 10) {
          nextState = r < 0.55 ? 'ok' : r < 0.8 ? 'frag' : 'bad';
        } else {
          nextState = r < 0.16 ? 'ok' : r < 0.34 ? 'frag' : 'bad';
        }
      } else {
        nextState = r < 0.54 ? 'ok' : r < 0.84 ? 'frag' : 'bad';
      }

      setBlocks((prev) => {
        const copy = [...prev];
        copy[idx] = nextState;
        return copy;
      });
      setScannedCount((c) => c + 1);

      if (idx % 4 === 0) {
        const msgIdx = Math.min(scanMessages.length - 1, Math.floor(idx / 4));
        setLogs((prev) => [...prev.slice(-4), scanMessages[msgIdx]]);
      }
    }, 125);

    return () => window.clearTimeout(timer);
  }, [
    phase,
    scannedCount,
    waitingForDeepLock,
    eccWaitingAt,
    mode,
    eccCheckpointsDone,
    scanMessages,
    bi,
  ]);

  // Finalize result once all 24 sectors finish scanning
  useEffect(() => {
    if (phase !== 'SCANNING' || scannedCount < TOTAL_BLOCKS || finalOutcome) return;
    if (needsFrequencyLock && syncLocked === 'none') return;

    const timer = window.setTimeout(() => {
      const rolled =
        committedRollRef.current !== null
          ? committedRollRef.current
          : Math.random() < effectiveChance;
      const recoveredFiles = rolled ? 480 + Math.floor(Math.random() * 1450) : 0;
      const recoveredGb = rolled ? (4.8 + Math.random() * 19.2).toFixed(1) : '0.0';
      const dataWiped =
        !rolled &&
        !isCleanRoom &&
        Boolean(job.wipeRisk) &&
        (syncLocked === 'miss' || Math.random() < 0.42);
      const tipBonus =
        rolled && syncLocked === 'perfect'
          ? job.perfectTipBonus ?? (isCleanRoom ? 750 : 500)
          : 0;

      if (rolled) {
        soundFX.playScanOk();
      } else {
        soundFX.playScanDefect();
      }

      setFinalOutcome({
        succeeded: rolled,
        effectiveChance,
        recoveredFiles,
        recoveredGb,
        dataWiped,
        tipBonus,
      });
      setPhase('RESULT');
    }, 320);

    return () => window.clearTimeout(timer);
  }, [
    phase,
    scannedCount,
    finalOutcome,
    needsFrequencyLock,
    syncLocked,
    effectiveChance,
    isCleanRoom,
    job.wipeRisk,
    job.perfectTipBonus,
  ]);

  const handleConnectUsb = () => {
    if (usbConnected) return;
    soundFX.playConnectorSnap();
    setUsbConnected(true);
    setLogs([
      bi('USB-C DFU hattı bağlandı · 0.44A akım normal.', 'USB-C DFU link connected · 0.44A draw normal.'),
      bi('NAND bellek haritası teşhis edildi.', 'NAND partition table diagnosed.'),
    ]);
  };

  const handleSeatChip = () => {
    if (chipHeatProgress < 100 || chipSeated) return;
    soundFX.playConnectorSnap();
    setChipSeated(true);
    setLogs((prev) => [
      ...prev.slice(-3),
      bi('✓ BGA-153 sokete oturtuldu · 1.8V besleme stabil.', '✓ Seated in BGA-153 socket · 1.8V rail stable.'),
    ]);
  };

  const handleStartScan = () => {
    soundFX.playClick();
    setPhase('SCANNING');
    setScannedCount(0);
    setSyncLocked('none');
    setEccCheckpointsDone(0);
    setEccWaitingAt(null);
    setBlocks(Array.from({ length: TOTAL_BLOCKS }, () => 'idle'));
    committedRollRef.current = null;
    setLogs([scanMessages[0]]);
  };

  const handleRepairEccSector = () => {
    if (eccWaitingAt === null) return;
    soundFX.playScanOk();
    const nextDone = eccCheckpointsDone + 1;
    setEccCheckpointsDone(nextDone);
    setEccWaitingAt(null);
    setBlocks((prev) => {
      const copy = [...prev];
      copy[eccWaitingAt] = 'ok';
      return copy;
    });
    setScannedCount((c) => c + 1);
    setLogs((prev) => [
      ...prev.slice(-4),
      bi(
        `✓ Sektör #${eccWaitingAt + 1} ECC onarımı başarılı (+%5 şans)!`,
        `✓ Sector #${eccWaitingAt + 1} ECC repaired (+5% odds)!`
      ),
    ]);
    if (nextDone >= 2) {
      const finalChance = Math.min(0.95, baseChance + nextDone * 0.05);
      committedRollRef.current = Math.random() < finalChance;
    }
  };

  const handleLockFrequency = () => {
    if (syncLocked !== 'none') return;
    const dist = Math.abs(needlePos - 50);
    let nextSync: 'perfect' | 'good' | 'miss';
    let bonus: number;

    const greenHalf = isCleanRoom ? 17 : 15;
    const amberHalf = isCleanRoom ? 30 : 28;

    if (dist <= greenHalf) {
      soundFX.playScanOk();
      nextSync = 'perfect';
      bonus = isCleanRoom ? 0.08 : 0.24;
      setLogs((prev) => [
        ...prev.slice(-4),
        isCleanRoom
          ? bi('✓ BGA voltaj & saat sinyali MÜKEMMEL (%99 bütünlük)!', '✓ BGA voltage & clock PERFECT (99% integrity)!')
          : bi('✓ NAND voltaj senkronu MÜKEMMEL (+%24 şans)!', '✓ NAND voltage sync PERFECT (+24% chance)!'),
      ]);
    } else if (dist <= amberHalf) {
      soundFX.playClick();
      nextSync = 'good';
      bonus = isCleanRoom ? 0.04 : 0.13;
      setLogs((prev) => [
        ...prev.slice(-4),
        bi(
          `✓ Voltaj dengelendi (+%${Math.round(bonus * 100)} şans).`,
          `✓ Voltage stabilized (+${Math.round(bonus * 100)}% chance).`
        ),
      ]);
    } else {
      soundFX.playScanDefect();
      nextSync = 'miss';
      bonus = isCleanRoom ? -0.09 : -0.06;
      setLogs((prev) => [
        ...prev.slice(-4),
        bi(
          `⚠ Frekans kaydı! Sektör okuması zorlaştı (-%${Math.abs(Math.round(bonus * 100))} şans).`,
          `⚠ Frequency drift! Read unstable (-${Math.abs(Math.round(bonus * 100))}% chance).`
        ),
      ]);
    }

    const rolledChance = Math.max(
      0.2,
      Math.min(isCleanRoom ? 0.99 : 0.96, baseChance + bonus)
    );
    committedRollRef.current = Math.random() < rolledChance;
    setSyncLocked(nextSync);
  };

  const prepReady = isCleanRoom ? chipHeatProgress >= 100 && chipSeated : usbConnected;
  const liveChipTemp = Math.round(28 + (chipHeatProgress / 100) * 292);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-1 sm:p-1.5">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`w-full max-w-xl h-[95dvh] max-h-[460px] rounded-xl border bg-[#0E1520] shadow-2xl flex flex-col overflow-hidden ${
          isCleanRoom ? 'border-emerald-400/45' : 'border-sky-400/35'
        }`}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-white/10 bg-[#121C2A] px-3 py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-md border shrink-0 ${
                isCleanRoom
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-sky-500/15 border-sky-400/35 text-sky-300'
              }`}
            >
              {isCleanRoom ? (
                <Microscope className="w-3.5 h-3.5" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-display text-xs font-extrabold text-slate-50 truncate">
                {isCleanRoom
                  ? bi('Temiz Oda Lab · BGA/NAND İstasyonu', 'Clean Room Lab · BGA/NAND Station')
                  : bi('Veri Kurtarma Yazılım İstasyonu', 'Software Data Recovery Station')}{' '}
                · {job.title}
              </div>
              <div className="text-[9.5px] text-slate-400 truncate tabular-nums">
                {device.brand} {device.model} · {bi('İşlem Maliyeti', 'Lab Cost')}: {formatTRY(activeCost)} ·{' '}
                {bi('Ödül', 'Payout')}: +{formatTRY(activePayout)}
              </div>
            </div>
          </div>
          {phase === 'PREP' && onCancel && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onCancel();
              }}
              aria-label={bi('Vazgeç', 'Cancel')}
              className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-[#1B2533] text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Strict Zero-Scroll 2-Column Body */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 p-2 overflow-hidden">
          {/* LEFT: Live NAND Memory Sector Matrix & Terminal Log */}
          <div className="col-span-5 flex flex-col justify-between gap-1.5 rounded-xl border border-white/10 bg-[#0A1019] p-2 min-h-0 overflow-hidden">
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  isCleanRoom ? 'text-emerald-300' : 'text-sky-300'
                }`}
              >
                <HardDrive className="w-3.5 h-3.5" />
                {bi('NAND Blokları', 'NAND Sectors')}
              </span>
              <span className="text-slate-400">
                {scannedCount}/{TOTAL_BLOCKS}
              </span>
            </div>

            {/* Live Port / Amperage Readout */}
            <div className="flex items-center justify-between rounded-md border border-white/8 bg-[#101824] px-2 py-1 font-mono text-[9px]">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Activity className="w-3 h-3 text-amber-400" />
                {bi('Hat', 'Rail')}
              </span>
              <span className={prepReady ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
                {diagnosticAmps}
              </span>
            </div>

            {/* 6x4 Sector Matrix */}
            <div className="grid grid-cols-6 gap-1 py-0.5">
              {blocks.map((st, i) => (
                <div
                  key={i}
                  className={`h-5 sm:h-6 rounded border font-mono text-[8.5px] font-bold flex items-center justify-center transition-colors ${
                    eccWaitingAt === i
                      ? 'border-amber-400 bg-amber-500/30 text-amber-100 animate-pulse'
                      : st === 'idle'
                      ? 'border-white/10 bg-[#131D2B] text-slate-500'
                      : st === 'ok'
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                      : st === 'frag'
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                      : 'border-rose-500/55 bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {eccWaitingAt === i
                    ? 'FIX'
                    : st === 'idle'
                    ? (i + 1).toString().padStart(2, '0')
                    : st === 'ok'
                    ? 'OK'
                    : st === 'frag'
                    ? 'FX'
                    : 'ERR'}
                </div>
              ))}
            </div>

            {/* Progress Bar + Mini Terminal */}
            <div className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    phase === 'RESULT'
                      ? finalOutcome?.succeeded
                        ? 'bg-emerald-400'
                        : 'bg-rose-500'
                      : isCleanRoom
                      ? 'bg-emerald-400'
                      : 'bg-sky-400'
                  }`}
                  style={{ width: `${scanProgressPct}%` }}
                />
              </div>
              <div className="rounded-lg border border-white/8 bg-[#060A10] p-1.5 font-mono text-[9px] text-slate-300 space-y-0.5 min-h-[60px]">
                <div
                  className={`flex items-center gap-1 font-bold mb-0.5 ${
                    isCleanRoom ? 'text-emerald-400' : 'text-sky-400'
                  }`}
                >
                  <Terminal className="w-3 h-3" />
                  <span>{isCleanRoom ? 'CleanLab BGA-Pro' : 'PasajFlash v4.2'}</span>
                </div>
                {logs.length === 0 ? (
                  <div className="text-slate-500">
                    {isCleanRoom
                      ? bi('Çip ön ısıtma bekleniyor...', 'Waiting for chip preheat...')
                      : bi('USB-C bağlantısı bekleniyor...', 'Waiting for USB-C link...')}
                  </div>
                ) : (
                  logs.slice(-3).map((line, idx) => (
                    <div key={idx} className="truncate">
                      &gt; {line}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Recovery Controls */}
          <div className="col-span-7 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden">
            {phase === 'PREP' && (
              <>
                <div className="space-y-2">
                  <div
                    className={`text-xs font-extrabold ${
                      isCleanRoom ? 'text-emerald-300' : 'text-sky-300'
                    }`}
                  >
                    {isCleanRoom
                      ? bi('1. Temiz Oda Çip Hazırlığı (Chip-Off)', '1. Clean Room Chip-Off Prep')
                      : bi('1. Fiziksel Bağlantı & Protokol Seçimi', '1. Physical Link & Protocol')}
                  </div>

                  {isCleanRoom ? (
                    <div className="space-y-2">
                      <p className="text-[10.5px] text-slate-300 leading-snug">
                        {diagnosticFinding}
                      </p>

                      {/* Step A: Hold to Preheat NAND Chip to 320°C */}
                      <div className="rounded-xl border border-white/10 bg-[#151F2E] p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="inline-flex items-center gap-1.5 text-amber-300">
                            <Flame className="w-3.5 h-3.5" />
                            {bi('A. Sıcak Hava ile NAND Çipini Ayır', 'A. Hot-Air Lift NAND Chip')}
                          </span>
                          <span className="font-mono text-amber-200 tabular-nums">
                            {liveChipTemp}°C / 320°C
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-black/40 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-rose-400 transition-all duration-100"
                            style={{ width: `${chipHeatProgress}%` }}
                          />
                        </div>
                        {chipHeatProgress < 100 ? (
                          <button
                            type="button"
                            onPointerDown={() => setIsHeatingChip(true)}
                            onPointerUp={() => setIsHeatingChip(false)}
                            onPointerLeave={() => setIsHeatingChip(false)}
                            className="w-full rounded-lg bg-amber-500/20 border border-amber-400/45 py-1.5 text-[11px] font-extrabold text-amber-200 hover:bg-amber-500/30 active:bg-amber-500/40 cursor-pointer select-none touch-none"
                          >
                            {isHeatingChip
                              ? bi('🔥 Isıtılıyor... Basılı Tut!', '🔥 Heating... Keep Holding!')
                              : bi('🔥 Isıtmak İçin Basılı Tut (320°C)', '🔥 Hold to Preheat (320°C)')}
                          </button>
                        ) : (
                          <div className="text-[10.5px] font-bold text-emerald-300">
                            ✓ {bi('NAND çipi hasarsız söküldü!', 'NAND chip safely lifted!')}
                          </div>
                        )}
                      </div>

                      {/* Step B: Seat into BGA-153 Reader */}
                      <button
                        type="button"
                        disabled={chipHeatProgress < 100 || chipSeated}
                        onClick={handleSeatChip}
                        className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer disabled:opacity-40 ${
                          chipSeated
                            ? 'border-emerald-400/50 bg-emerald-500/15'
                            : 'border-white/12 bg-[#151F2E] hover:border-emerald-400/45'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span className="inline-flex items-center gap-1.5 text-slate-100">
                            <Cpu className="w-3.5 h-3.5 text-emerald-300" />
                            {bi('B. BGA-153 Okuyucu Soketine Oturt', 'B. Seat into BGA-153 Socket')}
                          </span>
                          <span className="text-[10.5px] font-mono text-emerald-300">
                            {chipSeated ? bi('HAZIR ✓', 'READY ✓') : bi('DOKUN', 'TAP')}
                          </span>
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {/* Step A: Connect USB-C DFU & Run Diagnostics */}
                      <button
                        type="button"
                        disabled={usbConnected}
                        onClick={handleConnectUsb}
                        className={`w-full rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                          usbConnected
                            ? 'border-emerald-400/45 bg-emerald-500/12'
                            : 'border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/22 animate-pulse'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-extrabold">
                          <span className="inline-flex items-center gap-1.5 text-slate-50">
                            <Usb className="w-3.5 h-3.5 text-amber-300" />
                            {usbConnected
                              ? bi('USB-C DFU Bağlandı · Teşhis Tamam ✓', 'USB-C DFU Linked · Diagnosed ✓')
                              : bi('A. USB-C Kabloyu Tak & Portu Teşhis Et', 'A. Plug USB-C & Run Port Diagnostic')}
                          </span>
                          <span className="font-mono text-[10px] text-amber-200">
                            {usbConnected ? '0.44A' : bi('BAĞLA', 'LINK')}
                          </span>
                        </div>
                        {usbConnected && (
                          <p className="text-[10px] text-emerald-100/85 mt-1 leading-snug">
                            {diagnosticFinding}
                          </p>
                        )}
                      </button>

                      {/* Step B: Choose Active Recovery Protocol */}
                      <div className={`grid grid-cols-1 gap-1.5 transition-opacity ${usbConnected ? 'opacity-100' : 'opacity-45 pointer-events-none'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setMode('DEEP_NAND');
                          }}
                          className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                            mode === 'DEEP_NAND'
                              ? 'border-amber-400 bg-amber-500/15'
                              : 'border-white/10 bg-[#151F2E] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11.5px] font-extrabold text-slate-100 inline-flex items-center gap-1.5">
                              <Cpu className="w-3.5 h-3.5 text-amber-400" />
                              {bi('Derin NAND Senkronu (Usta Müdahalesi)', 'Deep NAND Sync (Manual Tune)')}
                            </span>
                            <span className="font-mono text-[11px] font-extrabold text-amber-300 tabular-nums">
                              %{Math.round(baseChance * 100)} → %{Math.min(96, Math.round((baseChance + 0.24) * 100))}
                            </span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 mt-0.5">
                            {bi(
                              'Frekansı yeşil bölgede kilitle (+%24 şans & bahşiş); kaçırırsan veri silinme riski artar!',
                              'Lock frequency in green (+24% odds & tip); missing increases wipe risk!'
                            )}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setMode('STANDARD');
                          }}
                          className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                            mode === 'STANDARD'
                              ? 'border-sky-400 bg-sky-500/15'
                              : 'border-white/10 bg-[#151F2E] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11.5px] font-extrabold text-slate-100 inline-flex items-center gap-1.5">
                              <Wrench className="w-3.5 h-3.5 text-sky-400" />
                              {bi('ECC Sektör Onarımlı Tarama', 'ECC Bad-Sector Repair Scan')}
                            </span>
                            <span className="font-mono text-[11px] font-extrabold text-sky-300 tabular-nums">
                              %{Math.round(baseChance * 100)} → %{Math.min(95, Math.round((baseChance + 0.1) * 100))}
                            </span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 mt-0.5">
                            {bi(
                              'Tarama sırasında 2 bozuk sektörü elle onararak daha güvenli ama kontrollü kurtarma yap.',
                              'Manually patch 2 bad sectors mid-scan for safer, controlled extraction.'
                            )}
                          </p>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {onCancel && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        onCancel();
                      }}
                      className="rounded-xl border border-white/12 bg-[#1A2433] px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                    >
                      {bi('Vazgeç', 'Cancel')}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!prepReady}
                    onClick={handleStartScan}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-4 text-xs font-extrabold text-slate-950 disabled:opacity-40 cursor-pointer tabular-nums ${
                      isCleanRoom
                        ? 'bg-emerald-500 hover:bg-emerald-400'
                        : 'bg-sky-500 hover:bg-sky-400'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    {isCleanRoom
                      ? bi(
                          `BGA Okumasını Başlat (${formatTRY(activeCost)})`,
                          `Start BGA Extraction (${formatTRY(activeCost)})`
                        )
                      : bi(
                          `Kurtarmayı Başlat (${formatTRY(activeCost)})`,
                          `Start Recovery (${formatTRY(activeCost)})`
                        )}
                  </button>
                </div>
              </>
            )}

            {phase === 'SCANNING' && (
              <div className="flex-1 flex flex-col justify-center gap-3">
                <div
                  className={`rounded-xl border p-3 space-y-1.5 tabular-nums ${
                    isCleanRoom
                      ? 'border-emerald-400/35 bg-emerald-500/8'
                      : 'border-sky-400/30 bg-sky-500/8'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold text-slate-100">
                    <span>
                      {eccWaitingAt !== null
                        ? bi('⚠ Bozuk Sektör Müdahalesi Bekleniyor!', '⚠ Bad-Sector Patch Required!')
                        : waitingForDeepLock
                        ? bi('⚡ Voltaj & Frekans Kilidi Bekleniyor!', '⚡ Lock Voltage & Clock Now!')
                        : isCleanRoom
                        ? bi('BGA-153 Ham Bellek Okunuyor...', 'Reading Raw BGA-153 Memory...')
                        : bi('Bellek Sektörleri Taranıyor...', 'Scanning Memory Sectors...')}
                    </span>
                    <span className="font-mono text-amber-300">
                      {bi('Başarı Şansı', 'Success Odds')}: %{Math.round(effectiveChance * 100)}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-300">
                    {eccWaitingAt !== null
                      ? bi(
                          `Sektör #${eccWaitingAt + 1} okunamıyor! ECC parite onarım butonuna basarak sektörü kurtar.`,
                          `Sector #${eccWaitingAt + 1} failed read! Tap ECC Patch to salvage the block.`
                        )
                      : needsFrequencyLock && syncLocked === 'none'
                      ? bi(
                          'İbre ortadaki yeşil bölgedeyken "Frekansı Kilitle" butonuna bas!',
                          'Tap "Lock Frequency" when the needle enters the green center!'
                        )
                      : bi(
                          'Bozuk bloklar kurtarılıyor — sonuç tüm bloklar okununca netleşecek.',
                          'Reconstructing damaged blocks — result reveals when all sectors finish.'
                        )}
                  </p>
                </div>

                {mode === 'STANDARD' && (
                  <div className="rounded-xl border border-white/10 bg-[#151F2E] p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-200">
                      <span>{bi('ECC Sektör Müdahalesi', 'ECC Sector Patches')}</span>
                      <span className="font-mono text-emerald-300">{eccCheckpointsDone}/2</span>
                    </div>
                    {eccWaitingAt !== null ? (
                      <button
                        type="button"
                        onClick={handleRepairEccSector}
                        className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 active:scale-[0.98] animate-pulse ring-2 ring-amber-300 cursor-pointer"
                      >
                        {bi(
                          `🔧 Sektör #${eccWaitingAt + 1} ECC Onar (+%5 Başarı)`,
                          `🔧 Patch Sector #${eccWaitingAt + 1} ECC (+5% Odds)`
                        )}
                      </button>
                    ) : (
                      <div className="rounded-lg border border-white/10 bg-[#0A1019] px-3 py-2 text-center text-[11px] text-slate-400">
                        {bi(
                          'Sektörler sırayla okunuyor · Bozuk blokta müdahale açılacak...',
                          'Reading sectors · Manual patch activates on corrupted blocks...'
                        )}
                      </div>
                    )}
                  </div>
                )}

                {needsFrequencyLock && (
                  <div className="rounded-xl border border-white/10 bg-[#151F2E] p-3 space-y-2.5">
                    <div className="relative h-8 rounded-lg bg-[#0A1019] border border-white/10 overflow-hidden">
                      <div
                        className="absolute inset-y-0 bg-emerald-500/30 border-x-2 border-emerald-400"
                        style={{
                          left: isCleanRoom ? '33%' : '35%',
                          width: isCleanRoom ? '34%' : '30%',
                        }}
                      />
                      <div
                        className="absolute inset-y-0 bg-amber-500/18"
                        style={{ left: '20%', width: isCleanRoom ? '13%' : '15%' }}
                      />
                      <div
                        className="absolute inset-y-0 bg-amber-500/18"
                        style={{
                          left: isCleanRoom ? '67%' : '65%',
                          width: isCleanRoom ? '13%' : '15%',
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-2 rounded bg-white shadow-[0_0_12px_#38BDF8]"
                        style={{ left: `calc(${needlePos}% - 4px)` }}
                      />
                    </div>

                    {syncLocked === 'none' ? (
                      <button
                        type="button"
                        onClick={handleLockFrequency}
                        className={`w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 active:scale-[0.98] cursor-pointer ${
                          waitingForDeepLock ? 'animate-pulse ring-2 ring-amber-300' : ''
                        }`}
                      >
                        {isCleanRoom
                          ? bi(
                              '⚡ BGA Sinyalini Kilitle (Yeşil %99 · Sarı %95)',
                              '⚡ Lock BGA Signal (Green 99% · Amber 95%)'
                            )
                          : bi(
                              '⚡ Frekansı Kilitle (Yeşil +%24 · Sarı +%13)',
                              '⚡ Lock Frequency (Green +24% · Amber +13%)'
                            )}
                      </button>
                    ) : (
                      <div
                        className={`rounded-lg px-2.5 py-1.5 text-center text-xs font-extrabold ${
                          syncLocked === 'perfect'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                            : syncLocked === 'good'
                            ? 'bg-sky-500/15 text-sky-300 border border-sky-400/35'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-400/35'
                        }`}
                      >
                        {syncLocked === 'perfect'
                          ? bi('✓ Mükemmel Senkron Kilitlendi!', '✓ Perfect Sync Locked!')
                          : syncLocked === 'good'
                          ? bi('✓ Dengeli Senkron Kilitlendi', '✓ Good Sync Locked')
                          : bi('⚠ Senkron Kaçtı — Okuma Riskli!', '⚠ Sync Missed — Read Risky!')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {phase === 'RESULT' && finalOutcome && (
              <div className="flex-1 flex flex-col justify-between gap-2.5">
                <div
                  className={`flex-1 rounded-xl border p-3.5 flex flex-col items-center justify-center text-center gap-2 ${
                    finalOutcome.succeeded
                      ? 'border-emerald-400/45 bg-emerald-500/10'
                      : 'border-rose-500/45 bg-rose-500/10'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${
                      finalOutcome.succeeded
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-rose-400 bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {finalOutcome.succeeded ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <ShieldAlert className="w-6 h-6" />
                    )}
                  </div>
                  <div className="font-display text-base font-extrabold text-slate-50">
                    {finalOutcome.succeeded
                      ? isCleanRoom
                        ? bi('Temiz Oda BGA Kurtarma Başarılı!', 'Clean Room BGA Recovery Complete!')
                        : jobKind === 'FRP_UNLOCK'
                        ? bi('Ekran & FRP Kilidi Veriler Korunarak Açıldı!', 'Screen & FRP Unlocked With Data Intact!')
                        : jobKind === 'FIRMWARE_FLASH'
                        ? bi('USB Yazılım & Şebeke Başarıyla Onarıldı!', 'USB Firmware & Network Repaired!')
                        : bi('Veriler Başarıyla Kurtarıldı!', 'Data Successfully Recovered!')
                      : finalOutcome.dataWiped
                      ? bi('KRİZ! Yanlış Senkron — Veriler Silindi!', 'CRISIS! Sync Error — User Data Wiped!')
                      : bi('Bellek Kurtarılamadı — İşlem Başarısız', 'Memory Read Failed')}
                  </div>
                  <p className="text-[11px] text-slate-300 max-w-md leading-snug">
                    {finalOutcome.succeeded
                      ? finalOutcome.tipBonus > 0
                        ? bi(
                            `${finalOutcome.recoveredFiles} dosya (${finalOutcome.recoveredGb} GB) kusursuz kurtarıldı! Usta müdahalesi sayesinde +${formatTRY(finalOutcome.tipBonus)} müşteri bahşişi kazandın!`,
                            `${finalOutcome.recoveredFiles} files (${finalOutcome.recoveredGb} GB) saved cleanly! Precision sync earned +${formatTRY(finalOutcome.tipBonus)} bonus tip!`
                          )
                        : bi(
                            `${finalOutcome.recoveredFiles} dosya (${finalOutcome.recoveredGb} GB) sorunsuz aktarıldı. Müşteri ödemeye hazır!`,
                            `${finalOutcome.recoveredFiles} files (${finalOutcome.recoveredGb} GB) extracted cleanly. Customer is ready to pay!`
                          )
                      : finalOutcome.dataWiped
                      ? bi(
                          'Frekans hatası yüzünden kullanıcı bölümü sıfırlandı! Müşteri büyük kriz çıkaracak ve ciddi itibar kaybı yaşanacak.',
                          'Frequency error wiped the user data partition! Expect a major customer crisis and reputation hit.'
                        )
                      : bi(
                          'Kritik NAND bellek blokları fiziksel hasarlı çıktı. İşlem maliyeti harcandı ama veriler okunamadı.',
                          'Critical NAND memory sectors are physically damaged. Operating fee spent, recovery failed.'
                        )}
                  </p>
                  <div className="flex items-center gap-3 text-[10.5px] font-mono tabular-nums text-slate-300">
                    <span>
                      {bi('Hesaplanan Şans', 'Effective Odds')}: %{Math.round(finalOutcome.effectiveChance * 100)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={finalOutcome.succeeded ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                      {finalOutcome.succeeded
                        ? `+${formatTRY(activePayout + finalOutcome.tipBonus)}`
                        : `-${formatTRY(activeCost)}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onComplete(finalOutcome.succeeded, undefined, {
                      perfectSync: syncLocked === 'perfect',
                      dataWiped: finalOutcome.dataWiped,
                      tipBonus: finalOutcome.tipBonus,
                    });
                  }}
                  className={`w-full rounded-xl py-2.5 text-xs font-extrabold cursor-pointer ${
                    finalOutcome.succeeded
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'bg-rose-500 text-white hover:bg-rose-400'
                  }`}
                >
                  {finalOutcome.succeeded
                    ? bi(
                        `Teslim Et (+${formatTRY(activePayout + finalOutcome.tipBonus)})`,
                        `Deliver (+${formatTRY(activePayout + finalOutcome.tipBonus)})`
                      )
                    : bi('Sonucu Müşteriye Bildir', 'Inform Customer')}
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
