import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  CloudSaveSummary,
  CloudSaveUser,
  deleteCloudSave,
  hasCheckedCloudSaveInSession,
  loadShopFromCloud,
  restoreShopStateFromNativeBackup,
  saveShopToCloud,
  signInCloudSave,
  signOutCloudSave,
} from '../game/cloudSaveService';
import { useLanguage } from '../game/i18n';
import {
  flushNativeBackupNow,
  isNativeBackupSupported,
} from '../game/nativeBackupService';
import { formatTRY } from '../game/engine';
import { soundFX } from '../game/sound';
import { getRuntimePlatform } from '../game/storeBridge';
import { ShopState } from '../game/types';

interface CloudSaveModalProps {
  cloudUser: CloudSaveUser | null;
  localShop: ShopState | null;
  cloudSummary: CloudSaveSummary | null;
  onCloudSummaryChange: (next: CloudSaveSummary | null) => void;
  onRestoreCloudShop: (restored: ShopState) => void;
  onClose: () => void;
}

function formatMoney(amount: number): string {
  return formatTRY(amount);
}

function formatDateTime(ms: number, lang: string): string {
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export const CloudSaveModal: React.FC<CloudSaveModalProps> = ({
  cloudUser,
  localShop,
  cloudSummary,
  onCloudSummaryChange,
  onRestoreCloudShop,
  onClose,
}) => {
  const { lang, bi } = useLanguage();
  const [busy, setBusy] = useState<'SIGN_IN' | 'BACKUP' | 'RESTORE' | 'DELETE' | 'CHECK' | null>(
    null
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'positive' | 'negative' | 'neutral';
    text: string;
  } | null>(null);

  const nativeAutoBackupActive = isNativeBackupSupported();
  const isNativeMobileApp = getRuntimePlatform() !== 'web';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  useEffect(() => {
    if (!cloudUser) return;
    // Spark free-tier optimization: avoid redundant getDoc read if already checked in this session
    if (cloudSummary !== null || hasCheckedCloudSaveInSession(cloudUser.uid)) return;
    let active = true;
    setBusy('CHECK');
    void loadShopFromCloud().then((res) => {
      if (!active) return;
      setBusy(null);
      if (res.ok) {
        onCloudSummaryChange(res.summary ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [cloudUser?.uid, cloudSummary]);

  const handleSignIn = async () => {
    if (busy) return;
    soundFX.playClick();
    setBusy('SIGN_IN');
    setStatusMsg(null);
    const res = await signInCloudSave();
    setBusy(null);
    if (res.ok) {
      soundFX.playQuestClaim();
      setStatusMsg({
        tone: 'positive',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    } else {
      setStatusMsg({
        tone: 'neutral',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleSignOut = async () => {
    if (busy) return;
    soundFX.playClick();
    await signOutCloudSave();
    onCloudSummaryChange(null);
    setConfirmDelete(false);
    setStatusMsg({
      tone: 'neutral',
      text: bi(
        'Google hesabından çıkış yapıldı. Yerel kaydın cihazda güvende.',
        'Signed out of Google. Your local save remains safe on this device.'
      ),
    });
  };

  const handleBackupNow = async () => {
    if (busy || !localShop) return;
    soundFX.playClick();
    setBusy('BACKUP');
    setStatusMsg(null);
    const res = await saveShopToCloud(localShop);
    setBusy(null);
    if (res.ok) {
      soundFX.playCashRegister();
      if (res.summary) onCloudSummaryChange(res.summary);
      setStatusMsg({
        tone: 'positive',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    } else {
      setStatusMsg({
        tone: 'negative',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleRestoreNow = async () => {
    if (busy) return;
    soundFX.playClick();
    setBusy('RESTORE');
    setStatusMsg(null);
    const res = await loadShopFromCloud();
    setBusy(null);
    if (res.ok && res.shopState) {
      soundFX.playQuestClaim();
      onCloudSummaryChange(res.summary ?? null);
      onRestoreCloudShop(res.shopState);
      setStatusMsg({
        tone: 'positive',
        text: bi(
          `Bulut kaydı yüklendi! (Gün ${res.shopState.day}) Kaldığın yerden devam edebilirsin.`,
          `Cloud save restored! (Day ${res.shopState.day}) Ready to continue.`
        ),
      });
    } else {
      setStatusMsg({
        tone: res.ok ? 'neutral' : 'negative',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleDeleteCloud = async () => {
    if (busy) return;
    soundFX.playClick();
    setBusy('DELETE');
    setStatusMsg(null);
    const res = await deleteCloudSave();
    setBusy(null);
    setConfirmDelete(false);
    if (res.ok) {
      onCloudSummaryChange(null);
      setStatusMsg({
        tone: 'neutral',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    } else {
      setStatusMsg({
        tone: 'negative',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleNativeBackupNow = async () => {
    if (busy || !localShop) return;
    soundFX.playClick();
    setBusy('BACKUP');
    setStatusMsg(null);
    try {
      await flushNativeBackupNow(JSON.stringify(localShop));
      soundFX.playCashRegister();
      setStatusMsg({
        tone: 'positive',
        text: bi(
          `Gün ${localShop.day} kariyerin cihaz yedekleme alanına işlendi. Android otomatik yedeği Google hesabınla senkronlanır.`,
          `Day ${localShop.day} career saved to native backup storage. Android Auto Backup syncs it automatically with your device Google account.`
        ),
      });
    } catch {
      setStatusMsg({
        tone: 'negative',
        text: bi(
          'Cihaz yedeği güncellenemedi. Lütfen tekrar dene.',
          'Could not update native backup. Please try again.'
        ),
      });
    } finally {
      setBusy(null);
    }
  };

  const handleNativeRestoreNow = async () => {
    if (busy) return;
    soundFX.playClick();
    setBusy('RESTORE');
    setStatusMsg(null);
    try {
      const restored = await restoreShopStateFromNativeBackup();
      if (restored) {
        soundFX.playQuestClaim();
        onRestoreCloudShop(restored);
        setStatusMsg({
          tone: 'positive',
          text: bi(
            `Cihaz yedeği geri yüklendi! (Gün ${restored.day}) Kaldığın yerden devam edebilirsin.`,
            `Device backup restored! (Day ${restored.day}) Ready to continue.`
          ),
        });
      } else {
        setStatusMsg({
          tone: 'neutral',
          text: bi(
            'Bu cihazda henüz kaydedilmiş bir yedek bulunamadı.',
            'No saved native backup was found on this device yet.'
          ),
        });
      }
    } catch {
      setStatusMsg({
        tone: 'negative',
        text: bi(
          'Yedek okunurken bir sorun oluştu.',
          'Could not read device backup.'
        ),
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-2"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[94dvh] flex flex-col overflow-hidden rounded-xl border border-sky-400/35 bg-[#121923] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[#0E141D]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg border border-sky-400/40 bg-sky-500/15 flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold text-slate-50 leading-tight truncate">
                {bi('Bulut Kayıt & Otomatik Yedek', 'Cloud Save & Auto Backup')}
              </h2>
              <p className="text-[10px] text-slate-400 leading-tight truncate">
                {bi(
                  'Silip yüklesen de kaldığın yerden devam et',
                  'Keep your career across reinstalls & devices'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-[#1B2432] p-1 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Landscape Body */}
        <div className="flex-1 min-h-0 overflow-hidden p-2.5 grid grid-cols-12 gap-2.5 items-stretch">
          {/* LEFT: Device Auto Backup + Status / Delete */}
          <div className="col-span-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-2.5 flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-200">
                  <span className="truncate">{bi('Cihaz Oto-Yedek', 'Device Auto Backup')}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <p className="text-[10px] text-emerald-100/80 leading-snug">
                  {nativeAutoBackupActive
                    ? bi(
                        'Aktif! Oyun kaydın otomatik olarak Android cihaz yedeğine (Google Drive Auto Backup) aynalanır.',
                        'Active! Your save mirrors automatically to Android Auto Backup.'
                      )
                    : bi(
                        'Android uygulamasında otomatik yedekleme devrededir. Farklı cihazlar için sağdan Google hesabını bağla.',
                        'Enabled automatically on Android. Connect Google on the right for cross-device cloud backup.'
                      )}
                </p>
              </div>
            </div>

            {statusMsg && (
              <div
                className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold leading-snug ${
                  statusMsg.tone === 'positive'
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    : statusMsg.tone === 'negative'
                    ? 'border-rose-400/45 bg-rose-500/15 text-rose-200'
                    : 'border-white/15 bg-white/5 text-slate-200'
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            {cloudUser && cloudSummary && (
              <div className="pt-1 border-t border-white/8">
                {!confirmDelete ? (
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => setConfirmDelete(true)}
                    className="w-full inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-rose-300 py-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{bi('Bulut Kaydını Sil', 'Delete Cloud Save')}</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/12 px-2 py-1">
                    <span className="text-[9.5px] text-rose-200 font-semibold truncate">
                      {bi('Silinsin mi?', 'Delete?')}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="rounded bg-white/10 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-200 cursor-pointer"
                      >
                        {bi('İptal', 'No')}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={handleDeleteCloud}
                        className="rounded bg-rose-500 px-1.5 py-0.5 text-[9.5px] font-bold text-white cursor-pointer"
                      >
                        {bi('Sil', 'Yes')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: Native Google Drive Auto Backup (Android/iOS) OR Firebase Cloud Save (Web/PWA) */}
          <div className="col-span-7 rounded-xl border border-white/10 bg-[#0D131C] p-2.5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="text-[11px] font-extrabold text-slate-100 truncate">
                  {isNativeMobileApp
                    ? bi('Google Otomatik Yedekleme', 'Google Auto Backup')
                    : bi('Google Bulut Kayıt', 'Google Cloud Save')}
                </span>
              </div>
              {isNativeMobileApp ? (
                <span className="rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[9.5px] font-extrabold text-emerald-300 shrink-0">
                  {bi('Otomatik Aktif ✓', 'Auto Active ✓')}
                </span>
              ) : (
                cloudUser && (
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#182230] hover:bg-[#223044] px-2 py-0.5 text-[9.5px] font-bold text-slate-300 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>{bi('Çıkış', 'Sign Out')}</span>
                  </button>
                )
              )}
            </div>

            {isNativeMobileApp ? (
              <div className="flex-1 flex flex-col justify-between gap-2">
                <p className="text-[10px] text-slate-300 leading-snug">
                  {bi(
                    'Ayrı bir giriş yapmana gerek yok. Kariyerin sistem yedeklemesine otomatik işlenir; telefonu sıfırlamadıkça silip yüklesen de Google yedeğinden geri gelir.',
                    'No separate sign-in needed. Your career mirrors automatically to device system backup and restores upon reinstall via your Google account.'
                  )}
                </p>

                <div className="rounded-lg border border-white/10 bg-[#141C27] p-2 flex items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {bi('Aktif Kariyer', 'Active Career')}
                    </div>
                    {localShop ? (
                      <div className="text-[11px] font-extrabold text-white truncate">
                        {localShop.shopName?.trim() || 'Pasaj GSM'}{' '}
                        <span className="font-mono text-[10px] text-amber-300">
                          · {bi(`Gün ${localShop.day}`, `Day ${localShop.day}`)} ·{' '}
                          {formatMoney(localShop.cash)}
                        </span>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400">
                        {bi('Yerel kayıt yok', 'No local save')}
                      </div>
                    )}
                  </div>
                  {localShop && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-300 shrink-0">
                      {localShop.reputation}★
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={Boolean(busy) || !localShop}
                    onClick={handleNativeBackupNow}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-400 px-2.5 py-1.5 text-[10.5px] font-extrabold text-slate-950 disabled:opacity-45 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {busy === 'BACKUP' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudUpload className="w-3.5 h-3.5" />
                    )}
                    <span>{bi('Şimdi Yedekle', 'Back Up Now')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={handleNativeRestoreNow}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/20 hover:bg-sky-500/30 px-2.5 py-1.5 text-[10.5px] font-extrabold text-sky-100 disabled:opacity-45 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {busy === 'RESTORE' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudDownload className="w-3.5 h-3.5" />
                    )}
                    <span>{bi('Yedekten Yükle', 'Restore Backup')}</span>
                  </button>
                </div>
              </div>
            ) : !cloudUser ? (
              <div className="flex-1 flex flex-col justify-between gap-2">
                <p className="text-[10.5px] text-slate-300 leading-snug">
                  {bi(
                    'Google hesabını bağladığında kariyerin her gün sonunda otomatik buluta yedeklenir. Oyunu silip yüklesen veya telefon değiştirsen bile tek dokunuşla geri gelir.',
                    'Link your Google account to auto-backup your career at the end of every day and restore it on any device.'
                  )}
                </p>
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={handleSignIn}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.99] px-3 py-2 text-xs font-extrabold text-slate-950 shadow-[0_8px_22px_rgba(14,165,233,0.28)] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {busy === 'SIGN_IN' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  <span>
                    {busy === 'SIGN_IN'
                      ? bi('Google bağlantısı kuruluyor...', 'Connecting to Google...')
                      : bi('Google Hesabı ile Bağlan', 'Sign in with Google')}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between text-[10px] text-slate-300 bg-[#141D2A] rounded-lg px-2 py-1 border border-white/8 gap-2">
                  <span className="truncate">
                    {bi('Hesap:', 'Account:')}{' '}
                    <strong className="text-sky-300">{cloudUser.displayName}</strong>
                  </span>
                  <span className="text-[9.5px] text-emerald-300 font-bold shrink-0">
                    {bi('Oto-Senkron ✓', 'Auto-Sync ✓')}
                  </span>
                </div>

                {/* Local vs Cloud Comparison */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="rounded-lg border border-white/10 bg-[#141C27] p-2 space-y-0.5 min-w-0">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {bi('Bu Cihaz', 'This Device')}
                    </div>
                    {localShop ? (
                      <>
                        <div className="text-[11px] font-extrabold text-white truncate">
                          {localShop.shopName?.trim() || 'Pasaj GSM'}
                        </div>
                        <div className="text-[10px] font-mono text-amber-300 truncate">
                          {bi(`Gün ${localShop.day}`, `Day ${localShop.day}`)} ·{' '}
                          {formatMoney(localShop.cash)}
                        </div>
                        <div className="text-[9.5px] text-slate-400">
                          {bi(`İtibar ${localShop.reputation}`, `Rep ${localShop.reputation}`)}
                        </div>
                      </>
                    ) : (
                      <div className="text-[10px] text-slate-400">
                        {bi('Yerel kayıt yok', 'No local save')}
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg border border-sky-400/25 bg-sky-500/8 p-2 space-y-0.5 min-w-0">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-sky-300">
                      {bi('Bulut Yedeği', 'Cloud Backup')}
                    </div>
                    {busy === 'CHECK' ? (
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-300 py-1">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-300" />
                        <span>{bi('Kontrol...', 'Checking...')}</span>
                      </div>
                    ) : cloudSummary ? (
                      <>
                        <div className="text-[11px] font-extrabold text-white truncate">
                          {cloudSummary.shopName}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-300 truncate">
                          {bi(`Gün ${cloudSummary.day}`, `Day ${cloudSummary.day}`)} ·{' '}
                          {formatMoney(cloudSummary.cash)}
                        </div>
                        <div className="text-[9.5px] text-slate-400 truncate">
                          {formatDateTime(cloudSummary.updatedAtMs, lang)}
                        </div>
                      </>
                    ) : (
                      <div className="text-[10px] text-slate-400">
                        {bi('Henüz bulut kaydı yok', 'No cloud save yet')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={Boolean(busy) || !localShop}
                    onClick={handleBackupNow}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-400 px-2.5 py-1.5 text-[10.5px] font-extrabold text-slate-950 disabled:opacity-45 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {busy === 'BACKUP' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudUpload className="w-3.5 h-3.5" />
                    )}
                    <span>{bi('Buluta Yedekle', 'Back Up Now')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(busy) || !cloudSummary}
                    onClick={handleRestoreNow}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/20 hover:bg-sky-500/30 px-2.5 py-1.5 text-[10.5px] font-extrabold text-sky-100 disabled:opacity-45 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {busy === 'RESTORE' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudDownload className="w-3.5 h-3.5" />
                    )}
                    <span>{bi('Buluttan Yükle', 'Restore Cloud')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
