import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Coffee,
  CreditCard,
  Flame,
  Newspaper,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { formatTRY, getSeasonalMarketPhase } from '../game/engine';
import { getLocalizedNews, getLocalizedQuest, useLanguage } from '../game/i18n';
import {
  DailyMarketEvent,
  DailyQuest,
  FlashWholesaleDeal,
  InstallmentPaymentLog,
} from '../game/types';

interface MorningNewspaperModalProps {
  day: number;
  news: DailyMarketEvent;
  quests: DailyQuest[];
  shopRank: string;
  fxRate?: number;
  fxPrevRate?: number;
  flashWholesaleDeal?: FlashWholesaleDeal | null;
  morningNotifications?: string[];
  todayInstallmentLogs?: InstallmentPaymentLog[];
  isMidDayReview?: boolean;
  onClose: () => void;
}

export const MorningNewspaperModal: React.FC<MorningNewspaperModalProps> = ({
  day,
  news,
  quests,
  shopRank,
  fxRate = 34.5,
  fxPrevRate = 34.5,
  flashWholesaleDeal = null,
  morningNotifications = [],
  todayInstallmentLogs = [],
  isMidDayReview = false,
  onClose,
}) => {
  const { lang, bi } = useLanguage();
  const locNews = getLocalizedNews(news, lang);
  const fxDelta = fxRate - fxPrevRate;
  const seasonal = getSeasonalMarketPhase(day);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const effectTone =
    locNews.kind === 'drop'
      ? 'border-rose-700/35 bg-rose-900/10 text-rose-950'
      : locNews.kind === 'launch'
      ? 'border-amber-700/45 bg-amber-500/20 text-amber-950'
      : 'border-emerald-800/35 bg-emerald-800/10 text-emerald-950';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-2">
      <motion.article
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="w-full max-w-[540px] max-h-[88dvh] flex flex-col overflow-hidden rounded-xl border-2 border-[#C8BCA6] bg-[#F4EFE4] text-[#171A1F] shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
      >
        {/* Compact Newspaper Masthead */}
        <header className="px-2.5 py-1 border-b-2 border-[#171A1F] shrink-0">
          <div className="flex items-center justify-between gap-2 text-[9px] font-mono uppercase tracking-wider text-[#555046] tabular-nums">
            <span>{bi(`GÜN ${day} · İSTANBUL`, `DAY ${day} · ARCADE`)}</span>
            <div className="flex items-center gap-1">
              <Newspaper className="w-3 h-3 text-[#B45309] shrink-0" />
              <h1 className="font-display text-xs sm:text-sm font-extrabold tracking-tight text-[#14171C]">
                {bi('PASAJ POSTASI', 'ARCADE GAZETTE')}
              </h1>
              <Coffee className="w-3 h-3 text-[#B45309] shrink-0" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`rounded px-1.5 py-0.2 font-mono text-[9px] font-extrabold ${
                  fxDelta > 0.05
                    ? 'bg-emerald-800/15 text-emerald-900'
                    : fxDelta < -0.05
                    ? 'bg-rose-800/15 text-rose-900'
                    : 'bg-[#171A1F]/10 text-[#171A1F]'
                }`}
              >
                ${fxRate.toFixed(2)} {fxDelta > 0.05 ? '▲' : fxDelta < -0.05 ? '▼' : '·'}
              </span>
              <span className="font-semibold text-[#171A1F] truncate max-w-[100px] hidden sm:inline">
                {shopRank}
              </span>
            </div>
          </div>
        </header>

        {/* Responsive 2-Column Front Page (Stacks Cleanly on Portrait Mobile) */}
        <div className="flex-1 min-h-0 overflow-y-auto sm:overflow-hidden pasaj-scroll overscroll-contain touch-pan-y p-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:h-full items-stretch">
            {/* LEFT COLUMN: Headline + Market Effect + Flash Deal / Deliveries */}
            <div className="sm:col-span-7 flex flex-col justify-between gap-1.5 min-h-0">
              <div className="space-y-1.5">
                {todayInstallmentLogs.length > 0 && !isMidDayReview && (() => {
                  const totalIn = todayInstallmentLogs.reduce((s, l) => s + l.amount, 0);
                  return (
                    <div className="rounded-lg border-2 border-emerald-700/55 bg-emerald-800/15 px-2 py-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono font-extrabold text-emerald-950">
                        <span className="inline-flex items-center gap-1">
                          <CreditCard className="w-3 h-3 text-emerald-800" />
                          <span>{bi('SABAH TAKSİT TAHSİLATI', 'INSTALLMENT PAYOUTS')}</span>
                        </span>
                        <span className="rounded bg-emerald-700 px-1.5 py-0.2 text-white">
                          +{formatTRY(totalIn)}
                        </span>
                      </div>
                      {todayInstallmentLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between gap-1 text-[9.5px] font-semibold text-emerald-950 leading-tight"
                        >
                          <span className="truncate">
                            • {log.customerName} ({log.deviceName})
                          </span>
                          <span className="font-mono font-extrabold shrink-0">
                            +{formatTRY(log.amount)}
                            {log.completed ? ' ✓' : ` (${log.remainingDaysAfter}g)`}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                {morningNotifications.length > 0 && !isMidDayReview && (() => {
                  const hasCritical = morningNotifications.some(
                    (n) =>
                      n.startsWith('POLİS TUTANAĞI') ||
                      n.startsWith('Maliye') ||
                      n.startsWith('SENET GECİKTİ') ||
                      n.startsWith('SENET VADESİ')
                  );
                  return (
                    <div
                      className={`rounded-lg border px-2 py-1 space-y-0.5 ${
                        hasCritical
                          ? 'border-rose-800/45 bg-rose-900/12'
                          : 'border-emerald-800/35 bg-emerald-900/10'
                      }`}
                    >
                      <div
                        className={`inline-flex items-center gap-1 text-[9.5px] font-mono font-extrabold ${
                          hasCritical ? 'text-rose-900' : 'text-emerald-900'
                        }`}
                      >
                        <Truck className="w-3 h-3" />
                        <span>
                          {hasCritical
                            ? bi('SABAH BİLDİRİMLERİ', 'MORNING ALERTS')
                            : bi('SABAH TESLİMATLARI', 'MORNING DELIVERIES')}
                        </span>
                      </div>
                      {morningNotifications.slice(0, 3).map((note, idx) => {
                        const isCrit =
                          note.startsWith('POLİS TUTANAĞI') ||
                          note.startsWith('Maliye') ||
                          note.startsWith('SENET GECİKTİ') ||
                          note.startsWith('SENET VADESİ');
                        return (
                          <div
                            key={idx}
                            className={`text-[9.5px] font-semibold leading-tight line-clamp-2 ${
                              isCrit ? 'text-rose-950 font-bold' : 'text-[#182920]'
                            }`}
                          >
                            • {note}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                <div>
                  <div className="inline-flex items-center gap-1 text-[9.5px] font-mono font-bold tracking-wider text-[#B45309]">
                    {locNews.kind === 'drop' ? (
                      <TrendingDown className="w-3 h-3 text-rose-700" />
                    ) : locNews.kind === 'launch' ? (
                      <Sparkles className="w-3 h-3 text-amber-700" />
                    ) : (
                      <TrendingUp className="w-3 h-3 text-emerald-700" />
                    )}
                    <span>{locNews.kicker}</span>
                  </div>

                  <h2 className="font-display text-xs sm:text-[13px] font-extrabold leading-tight text-[#12151A]">
                    {locNews.headline}
                  </h2>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#3C3831] leading-snug line-clamp-1">
                    {locNews.subheadline}
                  </p>
                </div>

                <p className="text-[9.5px] leading-snug text-[#252830] line-clamp-2">
                  {locNews.description}
                </p>

                <div className={`rounded-md border px-2 py-0.5 text-[9.5px] font-bold ${effectTone}`}>
                  {bi('Piyasa Etkisi', 'Market Effect')}: {locNews.effectSummary}
                </div>

                {/* Seasonal Market Cycle (Active Wave or 1-3 Day Advance Forecast) */}
                {seasonal.active ? (
                  <div className="rounded-lg border border-amber-700/45 bg-amber-500/20 px-2 py-1">
                    <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono font-extrabold text-amber-950">
                      <span>{bi(seasonal.badgeTr, seasonal.badgeEn)} · {bi(seasonal.titleTr, seasonal.titleEn)}</span>
                      <span className="shrink-0">{bi(`${seasonal.daysLeft}g kaldı`, `${seasonal.daysLeft}d left`)}</span>
                    </div>
                    <div className="text-[9.5px] font-semibold text-[#231B0E] leading-tight mt-0.5">
                      {bi(seasonal.summaryTr, seasonal.summaryEn)}
                    </div>
                  </div>
                ) : seasonal.upcomingInDays && seasonal.upcomingInDays <= 3 && seasonal.upcomingTitleTr ? (
                  <div className="rounded-lg border border-sky-800/35 bg-sky-900/10 px-2 py-1">
                    <div className="flex items-center justify-between gap-1 text-[9px] font-mono font-extrabold text-sky-950">
                      <span>
                        📅 {bi('YAKLAŞAN DÖNEM', 'UPCOMING WAVE')}: {bi(seasonal.upcomingTitleTr, seasonal.upcomingTitleEn ?? seasonal.upcomingTitleTr)}
                      </span>
                      <span className="shrink-0">
                        {bi(`${seasonal.upcomingInDays} gün sonra`, `in ${seasonal.upcomingInDays}d`)}
                      </span>
                    </div>
                    <div className="text-[9px] font-semibold text-[#162736] leading-tight mt-0.5">
                      {bi(seasonal.upcomingTipTr ?? '', seasonal.upcomingTipEn ?? '')}
                    </div>
                  </div>
                ) : null}

                {flashWholesaleDeal && (
                  <div className="rounded-lg border border-rose-800/45 bg-rose-900/12 px-2 py-1.5">
                    <div className="flex items-center justify-between gap-2 text-[9.5px] font-mono font-extrabold text-rose-900">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3 h-3 text-rose-700" />
                        <span>
                          {flashWholesaleDeal.brand.toUpperCase()} -%{flashWholesaleDeal.discountPct}
                        </span>
                      </span>
                      <span>
                        {flashWholesaleDeal.expired || flashWholesaleDeal.remainingStock <= 0
                          ? bi('TÜKENDİ', 'SOLD OUT')
                          : `${flashWholesaleDeal.remainingStock}/${flashWholesaleDeal.initialStock} ${bi('ADET', 'LEFT')}`}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-extrabold text-[#171A1F] leading-tight truncate mt-0.5">
                      {bi(
                        flashWholesaleDeal.headline,
                        `${flashWholesaleDeal.brand} flash wholesale drop! Grab stock before rivals.`
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[#171A1F]/15 pt-1.5 flex items-center justify-between gap-2">
                <p className="text-[10px] italic leading-tight text-[#464138] line-clamp-1">
                  “{locNews.gossipNote}”
                </p>
                {locNews.launchedModels && locNews.launchedModels.length > 0 && (
                  <span className="shrink-0 rounded bg-[#9A3412]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#9A3412]">
                    {bi('YENİ', 'NEW')}: {locNews.launchedModels[0]}
                  </span>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Compact Daily Quests + Action CTA */}
            <aside className="sm:col-span-5 border-t sm:border-t-0 sm:border-l border-[#171A1F]/15 pt-2 sm:pt-0 sm:pl-3 flex flex-col justify-between gap-2 min-h-0">
              <div>
                <div className="flex items-center gap-1 text-[9.5px] font-mono font-bold tracking-wider text-[#555046] mb-1">
                  <Target className="w-3 h-3 text-[#B45309]" />
                  <span>{bi('GÜNÜN GÖREVLERİ', 'DAILY QUESTS')}</span>
                </div>
                <div className="space-y-1">
                  {quests.slice(0, 3).map((q) => {
                    const lq = getLocalizedQuest(q, lang);
                    return (
                      <div
                        key={q.id}
                        className={`rounded-lg border px-2 py-1 text-[10.5px] ${
                          q.claimed
                            ? 'border-emerald-700/40 bg-emerald-800/10 text-emerald-950'
                            : q.progress >= q.target
                            ? 'border-amber-700/50 bg-amber-500/20 text-[#171A1F]'
                            : 'border-[#171A1F]/18 bg-white/60 text-[#171A1F]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold truncate">{lq.title}</span>
                          {q.claimed ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-800 shrink-0" />
                          ) : (
                            <span className="font-mono text-[9.5px] font-bold text-[#B45309] shrink-0 tabular-nums">
                              +{formatTRY(q.reward)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[9.5px] text-[#4C473E] tabular-nums">
                          <span className="truncate">{lq.description}</span>
                          <span className="font-mono font-semibold shrink-0">
                            {q.progress}/{q.target}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-lg bg-[#171A1F] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#F6F1E7] hover:bg-[#262B34] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
              >
                {isMidDayReview
                  ? bi('Gazeteyi Katla & Dön', 'Fold Paper & Return')
                  : bi(`Kepenkleri Aç · Gün ${day}`, `Open Shutters · Day ${day}`)}
              </button>
            </aside>
          </div>
        </div>
      </motion.article>
    </div>
  );
};
