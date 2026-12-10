import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Stamp,
  X,
} from 'lucide-react';
import { formatTRY } from '../game/engine';
import { getLocalizedDefect, useLanguage } from '../game/i18n';
import { PartOriginGrade, SoldPhoneRecord } from '../game/types';

interface WarrantyCertificateModalProps {
  record: SoldPhoneRecord;
  shopName?: string;
  mode: 'HANDOVER' | 'INSPECT';
  onStampAndDeliver?: (recordId: string) => void;
  onClose: () => void;
}

const ORIGIN_SHORT: Record<PartOriginGrade, { tr: string; en: string; cls: string }> = {
  ORIGINAL_FACTORY: {
    tr: 'Orijinal',
    en: 'Original',
    cls: 'text-emerald-300',
  },
  OEM_STOCK: {
    tr: 'OEM Stok',
    en: 'OEM Stock',
    cls: 'text-sky-300',
  },
  SERVICE_PART: {
    tr: 'Servis Parçası',
    en: 'Service Part',
    cls: 'text-amber-300',
  },
  AFTERMARKET: {
    tr: 'Yan Sanayi',
    en: 'Aftermarket',
    cls: 'text-rose-300',
  },
};

export const WarrantyCertificateModal: React.FC<WarrantyCertificateModalProps> = ({
  record,
  shopName = 'PASAJ GSM TEKNİK SERVİS',
  mode,
  onStampAndDeliver,
  onClose,
}) => {
  const { lang, bi } = useLanguage();
  const [justStamped, setJustStamped] = useState(false);

  const isPresented = Boolean(record.warrantyPresented) || justStamped;
  const certNo = record.certificateNo ?? `GSM-G${String(record.daySold).padStart(2, '0')}-0101`;
  const warrantyDays =
    record.warrantyDays ??
    (record.repairQuality === 'MASTER'
      ? 90
      : record.repairQuality === 'ROUGH'
      ? 14
      : 30);

  const qualityLabel =
    record.repairQuality === 'MASTER'
      ? bi('Usta İşi Kalibrasyon', 'Master Craft Calibration')
      : record.repairQuality === 'ROUGH'
      ? bi('Kaba İşçilik (Sınırlı)', 'Rough Craft (Limited)')
      : (record.repairedDefects?.length ?? 0) > 0
      ? bi('Standart Atölye Onarımı', 'Standard Bench Repair')
      : bi('Orijinal Ekspertiz Onaylı', 'Original Bench Inspected');

  const qualityBadgeCls =
    record.repairQuality === 'MASTER'
      ? 'text-emerald-300 border-emerald-400/40 bg-emerald-500/12'
      : record.repairQuality === 'ROUGH'
      ? 'text-rose-300 border-rose-400/40 bg-rose-500/12'
      : 'text-amber-200 border-amber-400/40 bg-amber-500/12';

  const handleDeliver = () => {
    setJustStamped(true);
    if (onStampAndDeliver) {
      onStampAndDeliver(record.id);
    }
    window.setTimeout(() => {
      onClose();
    }, 520);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={bi('Pasaj GSM Garanti Belgesi', 'Pasaj GSM Warranty Certificate')}
    >
      <div className="relative w-full max-w-2xl max-h-[94dvh] flex flex-col rounded-xl border border-amber-400/40 bg-[#121822] text-slate-100 shadow-2xl overflow-hidden">
        {/* Official Certificate Top Strip */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-amber-400/25 bg-gradient-to-r from-[#1D2432] via-[#22242E] to-[#1A212D] px-3 py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md border border-amber-400/45 bg-amber-500/15 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[8.5px] font-bold tracking-wider text-amber-300 truncate">
                {shopName}
              </div>
              <h2 className="font-display text-xs font-extrabold text-slate-50 truncate">
                {bi('Resmi Esnaf Garanti Belgesi', 'Official Shop Warranty Certificate')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[9.5px] font-bold text-amber-200 tabular-nums">
              #{certNo}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={bi('Kapat', 'Close')}
              className="w-6 h-6 rounded-md border border-white/10 bg-white/5 flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Zero-Scroll 2-Column Landscape Certificate Body */}
        <div className="flex-1 min-h-0 overflow-hidden p-2 grid grid-cols-12 gap-2 tabular-nums">
          {/* LEFT: Customer, Device, IMEI & Stamp */}
          <div className="col-span-5 flex flex-col justify-between gap-1.5 min-w-0">
            <div className="grid grid-cols-2 gap-1 text-[9.5px]">
              <div className="rounded-lg border border-white/10 bg-[#0D131B] px-2 py-1 min-w-0">
                <div className="text-[8px] text-slate-400">{bi('Müşteri', 'Customer')}</div>
                <div className="font-bold text-slate-100 truncate">{record.customerName}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0D131B] px-2 py-1 min-w-0">
                <div className="text-[8px] text-slate-400">{bi('Garanti', 'Coverage')}</div>
                <div className="font-extrabold text-emerald-300 truncate">
                  {warrantyDays} {bi('Gün', 'Days')}
                </div>
              </div>
              <div className="col-span-2 rounded-lg border border-white/10 bg-[#0D131B] px-2 py-1 flex items-center justify-between gap-1 min-w-0">
                <span className="font-bold text-slate-100 truncate">{record.deviceName}</span>
                <span className="font-mono font-bold text-amber-300 shrink-0">
                  G{record.daySold} · {formatTRY(record.salePrice)}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0D131B] px-2 py-1 space-y-0.5 text-[9.5px]">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[8.5px] text-slate-300 truncate">
                  IMEI: {record.imeiNumber ?? bi('Kayıtlı', 'Logged')}
                </span>
                <span className={`font-bold text-[8.5px] shrink-0 ${record.wasOverseas ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {record.wasOverseas ? bi('Yurtdışı', 'Overseas') : bi('TR Kayıtlı', 'TR Reg')}
                </span>
              </div>
              <div className={`inline-block rounded border px-1.5 py-0.2 text-[8.5px] font-extrabold ${qualityBadgeCls}`}>
                {qualityLabel}
              </div>
            </div>

            {/* Esnaf Guarantee Stamp & Witty Terms */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-500/[0.07] px-2 py-1.5">
              <p className="text-[9px] text-slate-200 leading-tight line-clamp-3 min-w-0">
                {record.craftsmanNote ??
                  bi(
                    'Sıvı teması, duvara fırlatma ve kuzenin şifre kilitlemesi hariç parça & işçilik güvencemiz altındadır!',
                    'Covered for bench parts & labor (tea spills and wall-throws excluded!).'
                  )}
              </p>

              <div
                className={`shrink-0 rounded-lg border-2 px-1.5 py-1 text-center transition-transform duration-200 ${
                  isPresented
                    ? 'border-emerald-400/80 bg-emerald-500/15 text-emerald-300 -rotate-3 scale-105'
                    : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                <div className="flex items-center justify-center gap-0.5 text-[8px] font-extrabold tracking-wider whitespace-nowrap">
                  {isPresented ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Award className="w-2.5 h-2.5" />}
                  {isPresented ? bi('TESLİM', 'DONE') : bi('ONAY', 'READY')}
                </div>
                <div className="font-mono text-[8px] opacity-80">G{record.daySold}</div>
              </div>
            </div>
          </div>

          {/* RIGHT: Parts Breakdown & Performed Work */}
          <div className="col-span-7 rounded-lg border border-white/10 bg-[#0D131B] overflow-hidden flex flex-col min-w-0">
            <div className="shrink-0 flex items-center justify-between border-b border-white/8 px-2 py-1 text-[9.5px] font-bold text-slate-300">
              <span className="truncate">{bi('Parça Durumu & Yapılan İşlemler', 'Part Status & Service Log')}</span>
              <span className="text-[8.5px] text-slate-400 font-normal shrink-0">
                {record.isExpressRepair
                  ? bi('Acil Servis', 'Express Repair')
                  : bi('Satış & Ekspertiz', 'Retail Sale')}
              </span>
            </div>

            {record.partBreakdown && record.partBreakdown.length > 0 ? (
              <div className="divide-y divide-white/8 flex-1 flex flex-col justify-around">
                {record.partBreakdown.map((row) => {
                  const o = ORIGIN_SHORT[row.origin];
                  return (
                    <div
                      key={row.component}
                      className="flex items-center justify-between gap-2 px-2 py-1 text-[9.5px]"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-slate-100">
                          {lang === 'en' ? row.enLabel : row.label}
                        </span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-slate-400 text-[9px]">
                          {lang === 'en' ? row.enNote : row.note}
                        </span>
                      </div>
                      <span className={`font-extrabold text-[9px] shrink-0 ${o.cls}`}>
                        {lang === 'en' ? o.en : o.tr}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex-1 flex items-center px-2.5 py-2 text-[10px] text-slate-300">
                {(record.repairedDefects?.length ?? 0) > 0
                  ? `${bi('Onarılan parçalar:', 'Repaired parts:')} ${record.repairedDefects!
                      .map((d) => getLocalizedDefect(d, lang).name)
                      .join(', ')}`
                  : bi(
                      'Fabrika çıkışı orijinal donanım kontrol edildi ve teslim edildi.',
                      'Factory original hardware inspected and delivered.'
                    )}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 sm:gap-2 border-t border-white/10 bg-[#18212E] px-3 py-1.5">
          <div className="text-[9.5px] text-slate-400 truncate min-w-0">
            {record.wasDisclosed
              ? bi('✓ Dürüst beyan belgeli · Şikayet Kalkanı aktif', '✓ Disclosed on record · Shield active')
              : bi('Belge Şikayet & Garanti Arşivine kaydedildi.', 'Logged in Complaint & Warranty Archive.')}
          </div>

          <div className="flex items-center justify-end gap-1.5 shrink-0 ml-auto">
            {mode === 'HANDOVER' && !isPresented && onStampAndDeliver ? (
              <button
                type="button"
                onClick={handleDeliver}
                className="min-h-[28px] inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[10.5px] font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap touch-manipulation"
              >
                <Stamp className="w-3.5 h-3.5 shrink-0" />
                {bi('Mühürle & Sun (+0.03★)', 'Stamp & Hand Over (+0.03★)')}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[28px] inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap touch-manipulation"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                {bi('Tamam', 'Done')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
