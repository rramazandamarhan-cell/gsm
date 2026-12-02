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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#121923] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 bg-[#0E141D]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-emerald-400/40 bg-emerald-500/15 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-slate-50 leading-tight truncate">
                {bi('Taksit & Alacak Defteri', 'Installment Receivables Ledger')}
              </h2>
              <p className="text-[11px] text-slate-400 leading-tight truncate">
                {bi(
                  'Taksitle sattığın cihazları ve her sabah kasaya yatan ödemeleri buradan takip et.',
                  'Track installment sales and see every daily payout credited each morning.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-[#1B2432] p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="shrink-0 grid grid-cols-3 gap-2 px-3.5 py-2 border-b border-white/8 bg-[#101620] tabular-nums">
          <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5">
            <div className="text-[10px] font-bold text-emerald-200/80 truncate">
              {bi('Toplam Alacak', 'Total Receivable')}
            </div>
            <div className="font-mono text-sm font-extrabold text-emerald-300">
              {formatTRY(totalRemainingReceivable)}
            </div>
            <div className="text-[9.5px] text-slate-400">
              {pendingInstallments.length} {bi('aktif müşteri', 'active plans')}
            </div>
          </div>

          <div className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1.5">
            <div className="text-[10px] font-bold text-sky-200/80 truncate">
              {bi(`Yarın Sabah (Gün ${currentDay + 1})`, `Next Morning (Day ${currentDay + 1})`)}
            </div>
            <div className="font-mono text-sm font-extrabold text-sky-300">
              +{formatTRY(nextMorningTotal)}
            </div>
            <div className="text-[9.5px] text-slate-400">
              {bi('Otomatik kasaya yatar', 'Auto-credited to cash')}
            </div>
          </div>

          <div className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5">
            <div className="text-[10px] font-bold text-amber-200/80 truncate">
              {todayCollectedAmount > 0
                ? bi('Bu Sabah Gelen', 'Collected This Morning')
                : bi('Toplam Tahsilat', 'Total Collected')}
            </div>
            <div className="font-mono text-sm font-extrabold text-amber-300">
              +{formatTRY(todayCollectedAmount > 0 ? todayCollectedAmount : totalCollectedAllTime)}
            </div>
            <div className="text-[9.5px] text-slate-400">
              {installmentHistory.length} {bi('ödenmiş taksit', 'paid installments')}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="shrink-0 grid grid-cols-2 gap-1.5 px-3.5 pt-2">
          <button
            type="button"
            onClick={() => setTab('ACTIVE')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
              tab === 'ACTIVE'
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'border-white/10 bg-[#0E141D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>
              {bi('Aktif Taksitler', 'Active Plans')} ({pendingInstallments.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('HISTORY')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
              tab === 'HISTORY'
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-white/10 bg-[#0E141D] text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>
              {bi('Gelen Ödemeler', 'Payment History')} ({installmentHistory.length})
            </span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto pasaj-scroll p-3.5 space-y-2 tabular-nums">
          {tab === 'ACTIVE' ? (
            pendingInstallments.length === 0 ? (
              <div className="rounded-xl border border-white/8 bg-[#0D131C] p-6 text-center space-y-1">
                <div className="text-xs font-bold text-slate-300">
                  {bi('Şu an bekleyen taksitli alacağın yok.', 'No active installment receivables right now.')}
                </div>
                <p className="text-[11px] text-slate-500">
                  {bi(
                    'Tezgâhta alıcı veya takas müşterisine "Taksit / Vade" sunarak vade farkıyla satış yapabilirsin.',
                    'Offer "Installment" to a buyer or trade-in customer at the counter to earn term surcharges.'
                  )}
                </p>
              </div>
            ) : (
              pendingInstallments.map((rec) => {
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
                    className="rounded-xl border border-white/10 bg-[#0D131C] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-slate-100 truncate">
                            {rec.customerName}
                          </span>
                          <span className="rounded bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-emerald-300 shrink-0">
                            {rec.planDays ?? totalPayoutDays + 1}g · +%{vadePct}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {rec.deviceName}
                          {rec.soldDay ? ` · ${bi(`Gün ${rec.soldDay} satışı`, `Sold Day ${rec.soldDay}`)}` : ''}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-xs font-extrabold text-emerald-300">
                          {bi('Kalan', 'Left')}: {formatTRY(remainingCash)}
                        </div>
                        <div className="font-mono text-[10.5px] font-bold text-sky-300">
                          +{formatTRY(rec.dailyAmount)}/{bi('gün', 'day')}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>
                          {bi(
                            `Tahsilat İlerlemesi: ${paidDays}/${totalPayoutDays} gün ödendi`,
                            `Progress: ${paidDays}/${totalPayoutDays} payouts collected`
                          )}
                        </span>
                        <span className="font-mono font-bold text-amber-300">
                          {rec.remainingDays} {bi('gün kaldı', 'days left')}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all"
                          style={{ width: `${Math.max(6, progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : installmentHistory.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-[#0D131C] p-6 text-center space-y-1">
              <div className="text-xs font-bold text-slate-300">
                {bi('Henüz sabah tahsilatı gerçekleşmedi.', 'No morning payouts collected yet.')}
              </div>
              <p className="text-[11px] text-slate-500">
                {bi(
                  'Günü bitirip yeni güne geçtiğinde taksit ödemeleri otomatik kasana yatar ve burada listelenir.',
                  'When you advance to the next day, installment payments credit automatically and appear here.'
                )}
              </p>
            </div>
          ) : (
            installmentHistory.map((log) => (
              <div
                key={log.id}
                className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                  log.day === currentDay
                    ? 'border-emerald-400/45 bg-emerald-500/12'
                    : 'border-white/8 bg-[#0D131C]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {log.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <TrendingUp className="w-4 h-4 text-sky-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-200 shrink-0">
                        {bi(`Gün ${log.day}`, `Day ${log.day}`)}
                      </span>
                      <span className="text-xs font-extrabold text-slate-100 truncate">
                        {log.customerName}
                      </span>
                      {log.day === currentDay && (
                        <span className="rounded bg-emerald-400 px-1 py-0.5 text-[9px] font-extrabold text-slate-950 shrink-0">
                          {bi('YENİ', 'NEW')}
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-slate-400 truncate">
                      {log.deviceName} ·{' '}
                      {log.completed
                        ? bi('Tüm taksitler tamamlandı ✓', 'Paid in full ✓')
                        : bi(`Kalan ${log.remainingDaysAfter} gün`, `${log.remainingDaysAfter} days left`)}
                    </div>
                  </div>
                </div>
                <div className="font-mono text-xs font-extrabold text-emerald-300 shrink-0">
                  +{formatTRY(log.amount)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2 border-t border-white/10 bg-[#0E141D]">
          <span className="text-[10.5px] text-slate-400">
            {bi(
              '💡 Her yeni gün sabahında taksit tutarları otomatik olarak nakit kasana eklenir ve bildirim çıkar.',
              '💡 Every new morning, installment payouts are added to your cash automatically with a notification.'
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer"
          >
            {bi('Kapat', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
