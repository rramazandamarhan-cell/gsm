import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  FolderOpen,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatTRY } from '../game/engine';
import { getLocalizedDefect, useLanguage } from '../game/i18n';
import {
  CustomerComplaintRecord,
  CustomerEncounter,
  SoldPhoneRecord,
} from '../game/types';

interface ComplaintArchiveModalProps {
  complaintHistory: CustomerComplaintRecord[];
  soldHistory: SoldPhoneRecord[];
  activeWarrantyEncounter?: CustomerEncounter | null;
  currentDay: number;
  onInspectCertificate: (record: SoldPhoneRecord) => void;
  onClose: () => void;
}

export const ComplaintArchiveModal: React.FC<ComplaintArchiveModalProps> = ({
  complaintHistory,
  soldHistory,
  activeWarrantyEncounter,
  currentDay,
  onInspectCertificate,
  onClose,
}) => {
  const { lang, bi } = useLanguage();
  const [tab, setTab] = useState<'COMPLAINTS' | 'CERTIFICATES'>('COMPLAINTS');
  const [page, setPage] = useState(0);

  // Synthesize an OPEN live entry if there's an active unresolved WARRANTY_CLAIM at the counter
  const liveOpenEntry: CustomerComplaintRecord | null =
    activeWarrantyEncounter &&
    activeWarrantyEncounter.type === 'WARRANTY_CLAIM' &&
    activeWarrantyEncounter.outcome === 'ACTIVE' &&
    activeWarrantyEncounter.warrantyRecord
      ? {
          id: `live_${activeWarrantyEncounter.id}`,
          soldRecordId: activeWarrantyEncounter.warrantyRecord.id,
          certificateNo:
            activeWarrantyEncounter.warrantyRecord.certificateNo ??
            `GSM-G${String(activeWarrantyEncounter.warrantyRecord.daySold).padStart(2, '0')}`,
          dayReported: currentDay,
          daySold: activeWarrantyEncounter.warrantyRecord.daySold,
          customerName: activeWarrantyEncounter.customerName,
          deviceName: activeWarrantyEncounter.warrantyRecord.deviceName,
          defectId: activeWarrantyEncounter.warrantyDefectId ?? 'screen_crack',
          faultHeadline: activeWarrantyEncounter.warrantyDefectId
            ? getLocalizedDefect(activeWarrantyEncounter.warrantyDefectId, lang).name
            : bi('Tekrar Arıza Bildirimi', 'Recurring Fault'),
          faultDetail:
            activeWarrantyEncounter.warrantyFaultDetail ??
            bi('Müşteri tezgahta ücretsiz servis bekliyor.', 'Customer waiting at counter.'),
          customerQuote:
            activeWarrantyEncounter.messages[0]?.text ??
            bi('Usta tamir edildi demiştin ama yine arıza verdi!', 'It broke again!'),
          repairQualityAtSale: activeWarrantyEncounter.warrantyRecord.repairQuality,
          wasDisclosed: activeWarrantyEncounter.warrantyRecord.wasDisclosed,
          wasOverseas: activeWarrantyEncounter.warrantyRecord.wasOverseas,
          resolution: 'OPEN',
          costPaid: 0,
          reputationDelta: 0,
        }
      : null;

  const allComplaints = liveOpenEntry
    ? [liveOpenEntry, ...complaintHistory]
    : complaintHistory;

  const openCount = allComplaints.filter((c) => c.resolution === 'OPEN').length;
  const resolvedGoodCount = allComplaints.filter(
    (c) => c.resolution === 'FREE_REPAIR' || c.resolution === 'PARTIAL_REFUND'
  ).length;
  const rejectedCount = allComplaints.filter((c) => c.resolution === 'REJECTED').length;

  const pageSize = tab === 'COMPLAINTS' ? 2 : 4;
  const totalItems = tab === 'COMPLAINTS' ? allComplaints.length : soldHistory.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const visibleComplaints = allComplaints.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const visibleCertificates = soldHistory.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const resolutionLabel = (res: CustomerComplaintRecord['resolution']) => {
    if (res === 'OPEN') {
      return {
        text: bi('Açık (Tezgahta)', 'Open'),
        cls: 'text-amber-300 border-amber-400/40 bg-amber-500/15',
      };
    }
    if (res === 'FREE_REPAIR') {
      return {
        text: bi('Onarıldı', 'Repaired'),
        cls: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/12',
      };
    }
    if (res === 'PARTIAL_REFUND') {
      return {
        text: bi('Kısmi İade', 'Refunded'),
        cls: 'text-sky-300 border-sky-400/35 bg-sky-500/12',
      };
    }
    return {
      text: bi('Reddedildi', 'Rejected'),
      cls: 'text-rose-300 border-rose-400/35 bg-rose-500/12',
    };
  };

  return (
    <div
      className="fixed inset-0 z-[72] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={bi('Müşteri Şikayet Dosyası ve Garanti Arşivi', 'Customer Complaint File & Warranty Archive')}
    >
      <div className="w-full max-w-2xl max-h-[94dvh] flex flex-col rounded-xl border border-white/15 bg-[#121822] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header + Tabs Combined */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-white/10 bg-[#17202C] px-3 py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md border border-rose-400/35 bg-rose-500/15 flex items-center justify-center shrink-0">
              <FolderOpen className="w-3.5 h-3.5 text-rose-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xs font-extrabold text-slate-50 truncate">
                {bi('Şikayet & Garanti Arşivi', 'Complaints & Warranties')}
              </h2>
              <div className="flex items-center gap-1.5 text-[9px] text-slate-400 tabular-nums truncate">
                <span>{bi('Şikayet:', 'Claims:')} <strong className="text-slate-200">{allComplaints.length}</strong></span>
                <span>·</span>
                <span>{bi('Çözülen:', 'OK:')} <strong className="text-emerald-300">{resolvedGoodCount}</strong></span>
                <span>·</span>
                <span>{bi('Red:', 'Rej:')} <strong className="text-rose-300">{rejectedCount}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab('COMPLAINTS');
                setPage(0);
              }}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'COMPLAINTS'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-white/10 bg-[#0E141D]'
              }`}
            >
              {bi('Arızalar', 'Faults')} ({allComplaints.length})
              {openCount > 0 && <span className="ml-1 text-amber-300">·{openCount}</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('CERTIFICATES');
                setPage(0);
              }}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'CERTIFICATES'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-white/10 bg-[#0E141D]'
              }`}
            >
              {bi('Garantiler', 'Warranties')} ({soldHistory.length})
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={bi('Kapat', 'Close')}
              className="w-6 h-6 rounded-md border border-white/10 bg-white/5 flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Zero-Scroll Paginated Content Body */}
        <div className="flex-1 min-h-0 overflow-hidden p-2 tabular-nums flex flex-col justify-center">
          {tab === 'COMPLAINTS' ? (
            visibleComplaints.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-4">
                <CheckCircle2 className="w-7 h-7 text-emerald-500/60 mb-1" />
                <div className="text-xs font-bold text-slate-200">
                  {bi('Henüz Müşteri Şikayeti Yok!', 'No Customer Complaints Yet!')}
                </div>
                <p className="mt-0.5 text-[10px] text-slate-400 max-w-sm">
                  {bi(
                    'Tamir sonrası kaba işçilikten veya beyan edilmeyen kusurlardan dönen müşteriler burada arşivlenir.',
                    'Post-repair or undisclosed fault comebacks are archived here.'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {visibleComplaints.map((item) => {
                  const badge = resolutionLabel(item.resolution);
                  const daysLater = Math.max(1, item.dayReported - item.daySold);
                  const linkedRecord = soldHistory.find((r) => r.id === item.soldRecordId);

                  return (
                    <div
                      key={item.id}
                      className="rounded-lg border border-white/10 bg-[#0E141D] p-2 space-y-1 flex flex-col justify-between min-w-0"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 text-[10.5px] font-extrabold text-slate-100 min-w-0">
                            <ShieldAlert className="w-3 h-3 text-rose-400 shrink-0" />
                            <span className="truncate">{item.customerName}</span>
                          </div>
                          <span
                            className={`rounded border px-1 py-0.2 text-[8.5px] font-extrabold whitespace-nowrap shrink-0 ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-400 truncate">
                          <span className="text-amber-200 font-semibold">{item.deviceName}</span> · G{item.dayReported} (+{daysLater}g)
                        </div>
                        <div className="rounded border border-white/8 bg-[#151D29] px-1.5 py-1 space-y-0.5">
                          <div className="text-[9.5px] font-bold text-rose-300 truncate">
                            {item.faultHeadline}
                          </div>
                          <p className="text-[9px] text-slate-300 leading-tight line-clamp-2">
                            {item.faultDetail}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1 text-[9px] text-slate-400 pt-0.5">
                        <div className="flex items-center gap-1 font-mono">
                          {item.costPaid > 0 && (
                            <span className="text-rose-300">-{formatTRY(item.costPaid)}</span>
                          )}
                          {item.resolution !== 'OPEN' && (
                            <span className={item.reputationDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'}>
                              {item.reputationDelta >= 0 ? '+' : ''}
                              {item.reputationDelta.toFixed(2)}★
                            </span>
                          )}
                        </div>
                        {linkedRecord && (
                          <button
                            type="button"
                            onClick={() => onInspectCertificate(linkedRecord)}
                            className="rounded border border-amber-400/35 bg-amber-500/12 px-1.5 py-0.5 text-[8.5px] font-bold text-amber-200 hover:bg-amber-500/22 cursor-pointer whitespace-nowrap"
                          >
                            {bi('Belge', 'Cert')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : visibleCertificates.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-4">
              <FileCheck2 className="w-7 h-7 text-slate-600 mb-1" />
              <div className="text-xs font-bold text-slate-200">
                {bi('Henüz Garanti Belgesi Kesilmedi', 'No Warranty Certificates Issued Yet')}
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400 max-w-sm">
                {bi(
                  'Tamir ettiğin veya sattığın her cihaz için otomatik Garanti Belgesi burada saklanır.',
                  'Every device you repair or sell receives a Warranty Certificate archived here.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {visibleCertificates.map((rec) => {
                const certNo =
                  rec.certificateNo ??
                  `GSM-G${String(rec.daySold).padStart(2, '0')}`;
                const repairedCount = rec.repairedDefects?.length ?? 0;
                const hasComplaint = allComplaints.some(
                  (c) => c.soldRecordId === rec.id
                );

                return (
                  <div
                    key={rec.id}
                    className="rounded-lg border border-white/10 bg-[#0E141D] p-1.5 flex flex-col justify-between gap-1 min-w-0"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[9px] font-bold text-amber-300 truncate">
                          #{certNo}
                        </span>
                        <span className="text-[9px] text-slate-400 shrink-0">
                          G{rec.daySold} · {rec.warrantyDays ?? 30}g
                        </span>
                      </div>
                      <div className="text-[10.5px] font-extrabold text-slate-100 truncate">
                        {rec.deviceName}
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[9px] text-slate-400">
                        <span className="truncate">{rec.customerName} · {formatTRY(rec.salePrice)}</span>
                        {hasComplaint ? (
                          <span className="inline-flex items-center gap-0.5 text-rose-300 font-bold shrink-0">
                            <AlertCircle className="w-2.5 h-2.5" />
                            {rec.warrantyResolved ? bi('Çözüldü', 'OK') : bi('Açık', 'Open')}
                          </span>
                        ) : (
                          <span className="text-emerald-300 font-semibold shrink-0">
                            {rec.repairQuality === 'MASTER'
                              ? bi('Usta İşi', 'Master')
                              : repairedCount > 0
                              ? `${repairedCount} ${bi('tamir', 'fix')}`
                              : bi('Orijinal', 'Orig')}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectCertificate(rec)}
                      className="w-full rounded-md border border-amber-400/35 bg-amber-500/12 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-200 hover:bg-amber-500/22 cursor-pointer flex items-center justify-center gap-1 touch-manipulation"
                    >
                      <FileCheck2 className="w-3 h-3 shrink-0" />
                      <span className="truncate">{bi('Garanti Belgesini Aç', 'Open Certificate')}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="shrink-0 flex items-center justify-between gap-2 border-t border-white/10 bg-[#17202C] px-3 py-1 text-[10px] font-mono">
            <span className="text-slate-400">
              {bi('Sayfa', 'Page')} {safePage + 1}/{totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded border border-white/12 bg-[#0E141D] px-2 py-0.5 font-bold text-slate-200 disabled:opacity-35 cursor-pointer"
              >
                ‹ {bi('Önceki', 'Prev')}
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded border border-white/12 bg-[#0E141D] px-2 py-0.5 font-bold text-slate-200 disabled:opacity-35 cursor-pointer"
              >
                {bi('Sonraki', 'Next')} ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
