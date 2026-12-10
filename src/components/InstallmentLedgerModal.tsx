import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  History,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatTRY } from '../game/engine';
import { useLanguage } from '../game/i18n';
import {
  InstallmentPaymentLog,
  PendingInstallmentReceivable,
} from '../game/types';

interface InstallmentLedgerModalProps {
  currentDay: number;
  pendingInstallments: PendingInstallmentReceivable[];
  installmentHistory: InstallmentPaymentLog[];
  todayCollectedAmount: number;
  onClose: () => void;
}

export const InstallmentLedgerModal: React.FC<InstallmentLedgerModalProps> = ({
  currentDay,
  pendingInstallments,
  installmentHistory,
  todayCollectedAmount,
  onClose,
}) => {
  const { bi } = useLanguage();
  const [tab, setTab] = useState<'ACTIVE' | 'HISTORY'>(
    pendingInstallments.length > 0 ? 'ACTIVE' : 'HISTORY'
  );
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 4;

  useEffect(() => {
    setPage(0);
  }, [tab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const totalRemainingReceivable = pendingInstallments.reduce(
    (sum, rec) => sum + rec.dailyAmount * rec.remainingDays,
    0
  );
  const nextMorningTotal = pendingInstallments.reduce(
    (sum, rec) => sum + (rec.remainingDays > 0 ? rec.dailyAmount : 0),
    0
  );
  const totalCollectedAllTime = installmentHistory.reduce(
    (sum, log) => sum + log.amount,
    0
  );

  const listCount = tab === 'ACTIVE' ? pendingInstallments.length : installmentHistory.length;
  const totalPages = Math.max(1, Math.ceil(listCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleActive = pendingInstallments.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const visibleHistory = installmentHistory.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[94dvh] flex flex-col overflow-hidden rounded-xl border border-emerald-400/35 bg-[#121923] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-white/10 bg-[#0E141D]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md border border-emerald-400/40 bg-emerald-500/15 flex items-center justify-center shrink-0">
              <CreditCard className="w-3.5 h-3.5 text-emerald-300" />
            </div>
            <h2 className="text-xs sm:text-sm font-extrabold text-slate-50 leading-tight truncate">
              {bi('Taksit & Alacak Defteri', 'Installment Receivables Ledger')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('ACTIVE')}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'ACTIVE'
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-[#151D28] text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarClock className="w-3 h-3" />
              <span>{bi('Aktif', 'Active')} ({pendingInstallments.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('HISTORY')}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'HISTORY'
                  ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                  : 'border-white/10 bg-[#151D28] text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3 h-3" />
              <span>{bi('Geçmiş', 'History')} ({installmentHistory.length})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/10 bg-[#1B2432] p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="shrink-0 grid grid-cols-3 gap-1.5 px-2.5 py-1.5 border-b border-white/8 bg-[#101620] tabular-nums">
          <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2 py-1 flex items-center justify-between gap-1">
            <span className="text-[9.5px] font-bold text-emerald-200/80 truncate">
              {bi('Toplam Alacak', 'Receivable')}
            </span>
            <span className="font-mono text-xs font-extrabold text-emerald-300 shrink-0">
              {formatTRY(totalRemainingReceivable)}
            </span>
          </div>

          <div className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-2 py-1 flex items-center justify-between gap-1">
            <span className="text-[9.5px] font-bold text-sky-200/80 truncate">
              {bi(`Gün ${currentDay + 1} Sabah`, `Day ${currentDay + 1} AM`)}
            </span>
            <span className="font-mono text-xs font-extrabold text-sky-300 shrink-0">
              +{formatTRY(nextMorningTotal)}
            </span>
          </div>

          <div className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2 py-1 flex items-center justify-between gap-1">
            <span className="text-[9.5px] font-bold text-amber-200/80 truncate">
              {todayCollectedAmount > 0
                ? bi('Bu Sabah', 'This AM')
                : bi('Tahsilat', 'Collected')}
            </span>
            <span className="font-mono text-xs font-extrabold text-amber-300 shrink-0">
              +{formatTRY(todayCollectedAmount > 0 ? todayCollectedAmount : totalCollectedAllTime)}
            </span>
          </div>
        </div>

        {/* Zero-Scroll Paginated Body */}
        <div className="flex-1 min-h-0 overflow-hidden p-2 tabular-nums flex flex-col justify-center">
          {tab === 'ACTIVE' ? (
            visibleActive.length === 0 ? (
              <div className="rounded-xl border border-white/8 bg-[#0D131C] p-5 text-center space-y-1">
                <div className="text-xs font-bold text-slate-300">
                  {bi('Şu an bekleyen taksitli alacağın yok.', 'No active installment receivables right now.')}
                </div>
                <p className="text-[10.5px] text-slate-500">
                  {bi(
                    'Tezgâhta alıcı veya takas müşterisine "Taksit" sunarak vade farkıyla satış yapabilirsin.',
                    'Offer "Plan" to a buyer or trade-in customer at the counter to earn term surcharges.'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {visibleActive.map((rec) => {
                  const totalPayoutDays = Math.max(
                    rec.remainingDays,
                    rec.totalPayoutDays ?? Math.max(1, (rec.planDays ?? 3) - 1)
                  );
                  const paidDays = Math.max(0, totalPayoutDays - rec.remainingDays);
                  const progressPct = Math.round((paidDays / Math.max(1, totalPayoutDays)) * 100);
                  const remainingCash = rec.dailyAmount * rec.remainingDays;
                  const vadePct = Math.round((rec.vadeRate ?? 0.08) * 100);
                  return (
                    <div
                      key={rec.id}
                      className="rounded-lg border border-white/10 bg-[#0D131C] p-2 space-y-1 min-w-0"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-extrabold text-slate-100 truncate">
                              {rec.customerName}
                            </span>
                            <span className="rounded bg-emerald-500/15 border border-emerald-400/35 px-1 py-0.2 font-mono text-[8.5px] font-extrabold text-emerald-300 shrink-0">
                              {rec.planDays ?? totalPayoutDays + 1}g·+%{vadePct}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-slate-400 truncate">
                            {rec.deviceName}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-[10.5px] font-extrabold text-emerald-300">
                            {formatTRY(remainingCash)}
                          </div>
                          <div className="font-mono text-[9px] font-bold text-sky-300">
                            +{formatTRY(rec.dailyAmount)}/{bi('g', 'd')}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between text-[9px] text-slate-400">
                          <span>{paidDays}/{totalPayoutDays} {bi('ödendi', 'paid')}</span>
                          <span className="font-mono font-bold text-amber-300">
                            {rec.remainingDays} {bi('gün kaldı', 'd left')}
                          </span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-white/8 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all"
                            style={{ width: `${Math.max(6, progressPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : visibleHistory.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-[#0D131C] p-5 text-center space-y-1">
              <div className="text-xs font-bold text-slate-300">
                {bi('Henüz sabah tahsilatı gerçekleşmedi.', 'No morning payouts collected yet.')}
              </div>
              <p className="text-[10.5px] text-slate-500">
                {bi(
                  'Yeni güne geçtiğinde taksit ödemeleri otomatik kasana yatar ve burada listelenir.',
                  'When you advance to the next day, installment payments credit automatically.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {visibleHistory.map((log) => (
                <div
                  key={log.id}
                  className={`rounded-lg border px-2 py-1.5 flex items-center justify-between gap-1.5 min-w-0 ${
                    log.day === currentDay
                      ? 'border-emerald-400/45 bg-emerald-500/12'
                      : 'border-white/8 bg-[#0D131C]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {log.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <TrendingUp className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="rounded bg-white/10 px-1 py-0.2 font-mono text-[8.5px] font-bold text-slate-200 shrink-0">
                          G{log.day}
                        </span>
                        <span className="text-[10.5px] font-extrabold text-slate-100 truncate">
                          {log.customerName}
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-400 truncate">
                        {log.deviceName} ·{' '}
                        {log.completed
                          ? bi('Tamamlandı ✓', 'Paid ✓')
                          : bi(`${log.remainingDaysAfter}g kaldı`, `${log.remainingDaysAfter}d left`)}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-[10.5px] font-extrabold text-emerald-300 shrink-0">
                    +{formatTRY(log.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Pagination */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-t border-white/10 bg-[#0E141D]">
          <span className="text-[9.5px] text-slate-400 truncate">
            {bi(
              '💡 Taksitler her sabah otomatik kasaya yatar.',
              '💡 Payouts credit to cash automatically each morning.'
            )}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {totalPages > 1 && (
              <div className="inline-flex items-center gap-1 font-mono text-[10px]">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded border border-white/12 bg-[#17202D] px-1.5 py-0.5 font-bold text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  ‹
                </button>
                <span className="text-slate-300 px-0.5">
                  {safePage + 1}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="rounded border border-white/12 bg-[#17202D] px-1.5 py-0.5 font-bold text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  ›
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              {bi('Kapat', 'Close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
