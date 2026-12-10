import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  ShoppingBag,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import { STORE_ACHIEVEMENTS } from '../game/catalog';
import {
  buildDayHistoryEntry,
  formatTRY,
  getShopRank,
  getWeekdayInfo,
} from '../game/engine';
import { getLocalizedAchievement, useLanguage } from '../game/i18n';
import { ShopState } from '../game/types';

interface AnalyticsModalProps {
  shop: ShopState;
  onClose: () => void;
}

type AnalyticsTab = 'WEEKLY' | 'ACHIEVEMENTS';
type WeeklyChartMetric = 'REVENUE_PROFIT' | 'UNITS_CASH';

interface WeeklyChartDatum {
  day: number;
  label: string;
  headline: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  phonesSold: number;
  cashEnd: number;
  reputation: number;
}

function formatCompactTRY(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M₺`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}K₺`;
  return `${sign}${Math.round(abs)}₺`;
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
  shop,
  onClose,
}) => {
  const { lang, bi } = useLanguage();
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('WEEKLY');
  const [chartMetric, setChartMetric] = useState<WeeklyChartMetric>('REVENUE_PROFIT');
  const [achPage, setAchPage] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rank = getShopRank(shop);

  // Combine past closed days with live current day and take last 7 days for weekly trend
  const weeklyData: WeeklyChartDatum[] = useMemo(() => {
    const liveTodayEntry = buildDayHistoryEntry(
      shop.todayStats,
      shop.dailyNews.headline,
      shop.reputation,
      shop.cash
    );
    const combined = [
      ...shop.history.filter((h) => h.day !== shop.day),
      liveTodayEntry,
    ].sort((a, b) => a.day - b.day);

    const last7 = combined.slice(-7);
    return last7.map((entry) => {
      const wd = getWeekdayInfo(entry.day);
      return {
        day: entry.day,
        label: `G${entry.day} ${lang === 'en' ? wd.shortEn : wd.shortTr}`,
        headline: entry.headline,
        revenue: Math.round(entry.revenue),
        expenses: Math.round(entry.expenses),
        netProfit: Math.round(entry.netCashFlow),
        phonesSold: entry.phonesSold,
        cashEnd: Math.round(entry.cashEnd),
        reputation: Number(entry.reputationEnd.toFixed(2)),
      };
    });
  }, [shop, lang]);

  const weeklyTotals = useMemo(() => {
    const revenue = weeklyData.reduce((acc, d) => acc + d.revenue, 0);
    const netProfit = weeklyData.reduce((acc, d) => acc + d.netProfit, 0);
    const phonesSold = weeklyData.reduce((acc, d) => acc + d.phonesSold, 0);
    const avgDailyNet =
      weeklyData.length > 0 ? Math.round(netProfit / weeklyData.length) : 0;
    return { revenue, netProfit, phonesSold, avgDailyNet };
  }, [weeklyData]);

  // Today's revenue channel breakdown for Donut Chart
  const revenueMixData = useMemo(() => {
    const raw = [
      {
        name: bi('Telefon Satışı', 'Phone Sales'),
        value: Math.max(0, Math.round(shop.todayStats.salesRevenue)),
        color: '#10B981',
      },
      {
        name: bi('Aksesuar', 'Accessories'),
        value: Math.max(0, Math.round(shop.todayStats.accessoryRevenue)),
        color: '#38BDF8',
      },
      {
        name: bi('Teknik Servis', 'Repair Service'),
        value: Math.max(0, Math.round(shop.todayStats.serviceRevenue)),
        color: '#F59E0B',
      },
      {
        name: bi('Şube & Pasif', 'Branches & Passive'),
        value: Math.max(
          0,
          Math.round(
            (shop.todayStats.branchIncome ?? 0) + (shop.todayStats.questRewards ?? 0)
          )
        ),
        color: '#A78BFA',
      },
    ];
    return raw.filter((item) => item.value > 0);
  }, [shop.todayStats, bi]);

  // Store achievements progress & points
  const achievementStats = useMemo(() => {
    const items = STORE_ACHIEVEMENTS.map((ach) => ({
      ach,
      unlocked: ach.check(shop),
      loc: getLocalizedAchievement(ach, lang),
    }));
    const unlockedCount = items.filter((i) => i.unlocked).length;
    const totalCount = items.length;
    const earnedPoints = items.reduce(
      (sum, i) => sum + (i.unlocked ? i.ach.points : 0),
      0
    );
    const maxPoints = items.reduce((sum, i) => sum + i.ach.points, 0);
    const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
    return { items, unlockedCount, totalCount, earnedPoints, maxPoints, pct };
  }, [shop, lang]);

  const achievementPieData = useMemo(
    () => [
      {
        name: bi('Kazanıldı', 'Unlocked'),
        value: achievementStats.unlockedCount,
        color: '#10B981',
      },
      {
        name: bi('Kilitli', 'Locked'),
        value: Math.max(0, achievementStats.totalCount - achievementStats.unlockedCount),
        color: '#253143',
      },
    ],
    [achievementStats, bi]
  );

  // Career sales & mastery channels bar chart
  const salesChannelsData = useMemo(() => {
    const usedPhones = Math.max(0, shop.totalPhonesSold - shop.totalBrandNewSold);
    return [
      {
        name: bi('2. El Cihaz', 'Used Phones'),
        count: usedPhones,
        color: '#10B981',
      },
      {
        name: bi('Sıfır Cihaz', 'Brand New'),
        count: shop.totalBrandNewSold,
        color: '#38BDF8',
      },
      {
        name: bi('Aksesuar', 'Accessories'),
        count: shop.totalAccessoriesSold,
        color: '#A78BFA',
      },
      {
        name: bi('Tamir', 'Repaired'),
        count: shop.totalPhonesRepaired,
        color: '#F59E0B',
      },
      {
        name: bi('Kusur Avı', 'Defects'),
        count: shop.totalDefectsExposed,
        color: '#FB7185',
      },
    ];
  }, [shop, bi]);

  const ACH_PER_PAGE = 6;
  const achTotalPages = Math.max(1, Math.ceil(achievementStats.items.length / ACH_PER_PAGE));
  const safeAchPage = Math.min(achPage, achTotalPages - 1);
  const pagedAchievements = achievementStats.items.slice(
    safeAchPage * ACH_PER_PAGE,
    safeAchPage * ACH_PER_PAGE + ACH_PER_PAGE
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-1.5 sm:p-2">
      <div className="w-full max-w-4xl h-[94dvh] max-h-[410px] flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#141C27] shadow-2xl">
        {/* Header + Tabs */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-white/10 bg-[#10161F] px-2.5 py-1.5">
          <div className="min-w-0 flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <h2 className="font-display text-xs font-extrabold text-slate-50 leading-tight truncate">
              {bi(`Gün ${shop.day} Satış & Başarım Analitiği`, `Day ${shop.day} Sales & Analytics`)}
            </h2>
            <span className="hidden sm:inline-block text-[9px] font-bold uppercase tracking-wider text-amber-400/90 truncate">
              · {rank}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#182230] p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('WEEKLY')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'WEEKLY'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <TrendingUp className="hidden sm:block w-3 h-3" />
                <span>{bi('Haftalık', 'Weekly')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ACHIEVEMENTS')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'ACHIEVEMENTS'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Trophy className="hidden sm:block w-3 h-3" />
                <span>
                  {bi('Başarımlar', 'Badges')} ({achievementStats.unlockedCount}/{achievementStats.totalCount})
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={bi('İstatistik panelini kapat', 'Close analytics modal')}
              className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-[#202B3A] text-slate-300 hover:text-slate-50 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body — Strictly Zero-Scroll Landscape */}
        <div className="flex-1 min-h-0 overflow-hidden p-2 flex flex-col gap-1.5">
          {/* Top KPI Row (Always 4 Columns in Landscape) */}
          <div className="shrink-0 grid grid-cols-4 gap-1.5 tabular-nums">
            <div className="rounded-lg border border-emerald-500/25 bg-[#101822] px-2 py-1 min-w-0">
              <div className="text-[8.5px] text-slate-400 flex items-center justify-between gap-1">
                <span className="truncate">{bi('Kariyer Kârı', 'Career Profit')}</span>
                <TrendingUp className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
              </div>
              <div className="font-mono text-[11px] sm:text-xs font-extrabold text-emerald-400 leading-tight truncate">
                {formatTRY(shop.totalProfitEarned)}
              </div>
              <div className="text-[8.5px] text-slate-400 truncate">
                {bi('7g Ort:', '7d Avg:')}{' '}
                <span className="font-mono text-slate-200">
                  {weeklyTotals.avgDailyNet >= 0 ? '+' : ''}
                  {formatTRY(weeklyTotals.avgDailyNet)}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-sky-500/25 bg-[#101822] px-2 py-1 min-w-0">
              <div className="text-[8.5px] text-slate-400 flex items-center justify-between gap-1">
                <span className="truncate">{bi('Satış Hacmi', 'Sales Volume')}</span>
                <ShoppingBag className="w-2.5 h-2.5 text-sky-400 shrink-0" />
              </div>
              <div className="font-mono text-[11px] sm:text-xs font-extrabold text-sky-300 leading-tight truncate">
                {shop.totalPhonesSold} {bi('cihaz', 'phones')}
              </div>
              <div className="text-[8.5px] text-slate-400 truncate">
                +{shop.totalAccessoriesSold} {bi('aks.', 'acc.')} · {shop.totalBrandNewSold} {bi('sıfır', 'new')}
              </div>
            </div>

            <div className="rounded-lg border border-amber-500/25 bg-[#101822] px-2 py-1 min-w-0">
              <div className="text-[8.5px] text-slate-400 flex items-center justify-between gap-1">
                <span className="truncate">{bi('Rekor & Seri', 'Best & Streak')}</span>
                <Flame className="w-2.5 h-2.5 text-amber-400 shrink-0" />
              </div>
              <div className="font-mono text-[11px] sm:text-xs font-extrabold text-amber-400 leading-tight truncate">
                {shop.bestSingleDealProfit > 0 ? `+${formatTRY(shop.bestSingleDealProfit)}` : '—'}
              </div>
              <div className="text-[8.5px] text-slate-400 truncate">
                {bi('En İyi Seri:', 'Best:')}{' '}
                <span className="font-mono text-amber-200">{shop.bestDealStreak}x</span>
              </div>
            </div>

            <div className="rounded-lg border border-purple-500/25 bg-[#101822] px-2 py-1 min-w-0">
              <div className="text-[8.5px] text-slate-400 flex items-center justify-between gap-1">
                <span className="truncate">{bi('Başarımlar', 'Achievements')}</span>
                <Award className="w-2.5 h-2.5 text-purple-400 shrink-0" />
              </div>
              <div className="font-mono text-[11px] sm:text-xs font-extrabold text-purple-300 leading-tight truncate">
                {achievementStats.unlockedCount}/{achievementStats.totalCount}{' '}
                <span className="text-[9.5px] text-emerald-400">(%{achievementStats.pct})</span>
              </div>
              <div className="text-[8.5px] text-slate-400 truncate">
                {achievementStats.earnedPoints} / {achievementStats.maxPoints} P
              </div>
            </div>
          </div>

          {activeTab === 'WEEKLY' ? (
            <div className="flex-1 min-h-0 grid grid-cols-12 gap-2">
              {/* Main Recharts Weekly Sales & Profit Trend Chart */}
              <div className="col-span-8 min-h-0 rounded-xl border border-white/10 bg-[#101822] p-2 flex flex-col">
                <div className="shrink-0 flex items-center justify-between gap-2 mb-1">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-slate-100 truncate">
                      {bi('Son 7 Gün Satış & Net Kâr Trendi', 'Last 7 Days Sales & Net Profit')}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate">
                      {bi(
                        `7g Ciro: ${formatTRY(weeklyTotals.revenue)} · Net: ${weeklyTotals.netProfit >= 0 ? '+' : ''}${formatTRY(weeklyTotals.netProfit)} · ${weeklyTotals.phonesSold} cihaz`,
                        `7d Rev: ${formatTRY(weeklyTotals.revenue)} · Net: ${weeklyTotals.netProfit >= 0 ? '+' : ''}${formatTRY(weeklyTotals.netProfit)} · ${weeklyTotals.phonesSold} sold`
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#182230] p-0.5">
                    <button
                      type="button"
                      onClick={() => setChartMetric('REVENUE_PROFIT')}
                      className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-bold cursor-pointer whitespace-nowrap ${
                        chartMetric === 'REVENUE_PROFIT'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {bi('Ciro & Kâr', 'Rev & Profit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMetric('UNITS_CASH')}
                      className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-bold cursor-pointer whitespace-nowrap ${
                        chartMetric === 'UNITS_CASH'
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {bi('Adet & Kasa', 'Units & Cash')}
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartMetric === 'REVENUE_PROFIT' ? (
                      <ComposedChart
                        data={weeklyData}
                        margin={{ top: 6, right: 8, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="netProfitGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.38} />
                            <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.07)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: '#94A3B8', fontSize: 9.5 }}
                          axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={formatCompactTRY}
                          tick={{ fill: '#94A3B8', fontSize: 9.5 }}
                          axisLine={false}
                          tickLine={false}
                          width={46}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const d = payload[0].payload as WeeklyChartDatum;
                            return (
                              <div className="rounded-xl border border-amber-400/35 bg-[#0C121B]/95 px-2.5 py-1.5 text-[10px] shadow-xl">
                                <div className="font-bold text-amber-300 mb-0.5">
                                  {bi(`Gün ${d.day}`, `Day ${d.day}`)} · {d.phonesSold}{' '}
                                  {bi('satış', 'sold')}
                                </div>
                                <div className="space-y-0.5 font-mono">
                                  <div className="flex items-center justify-between gap-3 text-emerald-400">
                                    <span>{bi('Ciro:', 'Rev:')}</span>
                                    <strong>{formatTRY(d.revenue)}</strong>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 text-rose-400">
                                    <span>{bi('Gider:', 'Exp:')}</span>
                                    <strong>-{formatTRY(d.expenses)}</strong>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 text-amber-300 border-t border-white/10 pt-0.5">
                                    <span>{bi('Net:', 'Net:')}</span>
                                    <strong>
                                      {d.netProfit >= 0 ? '+' : ''}
                                      {formatTRY(d.netProfit)}
                                    </strong>
                                  </div>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Bar
                          dataKey="revenue"
                          name={bi('Ciro', 'Revenue')}
                          fill="#10B981"
                          fillOpacity={0.82}
                          radius={[3, 3, 0, 0]}
                          maxBarSize={22}
                        />
                        <Bar
                          dataKey="expenses"
                          name={bi('Gider', 'Expenses')}
                          fill="#F43F5E"
                          fillOpacity={0.62}
                          radius={[3, 3, 0, 0]}
                          maxBarSize={22}
                        />
                        <Area
                          type="monotone"
                          dataKey="netProfit"
                          name={bi('Net Kâr', 'Net Profit')}
                          stroke="#F59E0B"
                          strokeWidth={2}
                          fill="url(#netProfitGrad)"
                          dot={{ r: 3, fill: '#F59E0B', stroke: '#0F141B', strokeWidth: 1.2 }}
                          activeDot={{ r: 5, fill: '#FBBF24', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                        />
                      </ComposedChart>
                    ) : (
                      <ComposedChart
                        data={weeklyData}
                        margin={{ top: 6, right: 8, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.07)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: '#94A3B8', fontSize: 9.5 }}
                          axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                          tickLine={false}
                        />
                        <YAxis
                          yAxisId="left"
                          allowDecimals={false}
                          tick={{ fill: '#38BDF8', fontSize: 9.5 }}
                          axisLine={false}
                          tickLine={false}
                          width={26}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tickFormatter={formatCompactTRY}
                          tick={{ fill: '#10B981', fontSize: 9.5 }}
                          axisLine={false}
                          tickLine={false}
                          width={46}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const d = payload[0].payload as WeeklyChartDatum;
                            return (
                              <div className="rounded-xl border border-sky-400/35 bg-[#0C121B]/95 px-2.5 py-1.5 text-[10px] shadow-xl font-mono">
                                <div className="font-bold text-sky-300 mb-0.5">
                                  {bi(`Gün ${d.day}`, `Day ${d.day}`)}
                                </div>
                                <div className="flex justify-between gap-3 text-sky-300">
                                  <span>{bi('Satış:', 'Sold:')}</span>
                                  <strong>{d.phonesSold}</strong>
                                </div>
                                <div className="flex justify-between gap-3 text-emerald-400">
                                  <span>{bi('Kasa:', 'Cash:')}</span>
                                  <strong>{formatTRY(d.cashEnd)}</strong>
                                </div>
                                <div className="flex justify-between gap-3 text-amber-300">
                                  <span>{bi('İtibar:', 'Rep:')}</span>
                                  <strong>{d.reputation.toFixed(1)}★</strong>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Bar
                          yAxisId="left"
                          dataKey="phonesSold"
                          name={bi('Satılan Cihaz', 'Phones Sold')}
                          fill="#38BDF8"
                          fillOpacity={0.85}
                          radius={[3, 3, 0, 0]}
                          maxBarSize={22}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="cashEnd"
                          name={bi('Kasa Büyümesi', 'Cash Balance')}
                          stroke="#10B981"
                          strokeWidth={2}
                          dot={{ r: 3, fill: '#10B981', stroke: '#0F141B', strokeWidth: 1.2 }}
                        />
                      </ComposedChart>
                    )}
                  </ResponsiveContainer>
                </div>

                {/* Compact Legend */}
                <div className="shrink-0 mt-1 flex items-center gap-3 text-[9px] text-slate-300">
                  {chartMetric === 'REVENUE_PROFIT' ? (
                    <>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-sm bg-emerald-500" />
                        {bi('Ciro', 'Revenue')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-sm bg-rose-500/80" />
                        {bi('Gider', 'Expenses')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-0.5 bg-amber-400" />
                        {bi('Net Kâr', 'Net Profit')}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-sm bg-sky-400" />
                        {bi('Satış Adedi', 'Phones Sold')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-0.5 bg-emerald-400" />
                        {bi('Kasa (₺)', 'Cash')}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Right Column: Today's Revenue Mix PieChart */}
              <div className="col-span-4 min-h-0 rounded-xl border border-white/10 bg-[#101822] p-2 flex flex-col justify-between overflow-hidden">
                <div className="shrink-0">
                  <div className="text-[11px] font-extrabold text-slate-100 truncate">
                    {bi('Bugünkü Gelir Dağılımı', "Today's Revenue Mix")}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">
                    {bi('Satış, aksesuar, tamir & şube', 'Sales, acc., repair & branches')}
                  </div>
                </div>

                {revenueMixData.length > 0 ? (
                  <div className="flex-1 min-h-[76px] w-full my-0.5">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={revenueMixData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={22}
                          outerRadius={38}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {revenueMixData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val: unknown) => formatTRY(Number(val ?? 0))}
                          contentStyle={{
                            backgroundColor: '#0C121B',
                            border: '1px solid rgba(255,255,255,0.14)',
                            borderRadius: '8px',
                            fontSize: '10px',
                            color: '#F8FAFC',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center px-2 text-center text-[10px] text-slate-400 leading-snug">
                    {bi(
                      'Bugün ilk satışını veya tamirini yaptığında grafik canlı dolacak.',
                      'Chart updates live after your first deal today.'
                    )}
                  </div>
                )}

                <div className="shrink-0 space-y-0.5 text-[9.5px] tabular-nums">
                  {revenueMixData.slice(0, 4).map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-1.5 rounded bg-[#16202D] px-1.5 py-0.5"
                    >
                      <span className="inline-flex items-center gap-1 text-slate-200 truncate">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="font-mono font-bold text-slate-100 shrink-0">
                        {formatTRY(item.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ACHIEVEMENTS & SALES CHANNELS TAB — Zero-Scroll Landscape */
            <div className="flex-1 min-h-0 grid grid-cols-12 gap-2">
              {/* Left: Achievement Completion Donut + Career Sales Channels Bar Chart */}
              <div className="col-span-4 min-h-0 flex flex-col gap-1.5">
                <div className="shrink-0 rounded-xl border border-white/10 bg-[#101822] p-2">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <div className="text-[10.5px] font-extrabold text-slate-100 truncate">
                      {bi('Tamamlama', 'Completion')}
                    </div>
                    <span className="font-mono text-[10px] font-extrabold text-amber-400 shrink-0">
                      {achievementStats.earnedPoints}/{achievementStats.maxPoints}P
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-[62px] h-[62px] shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={achievementPieData}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={19}
                            outerRadius={29}
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                          >
                            {achievementPieData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono text-[10.5px] font-extrabold text-emerald-400 leading-none">
                          %{achievementStats.pct}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1 text-[9.5px] flex-1 min-w-0">
                      <div className="rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 flex items-center justify-between gap-1">
                        <span className="text-emerald-200 font-semibold truncate">
                          {bi('Açılan', 'Unlocked')}
                        </span>
                        <strong className="font-mono text-emerald-300 shrink-0">
                          {achievementStats.unlockedCount}
                        </strong>
                      </div>
                      <div className="rounded border border-white/10 bg-[#182230] px-1.5 py-0.5 flex items-center justify-between gap-1">
                        <span className="text-slate-300 font-semibold truncate">
                          {bi('Kalan', 'Left')}
                        </span>
                        <strong className="font-mono text-slate-200 shrink-0">
                          {achievementStats.totalCount - achievementStats.unlockedCount}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Career Sales Channels Horizontal Recharts BarChart */}
                <div className="flex-1 min-h-0 rounded-xl border border-white/10 bg-[#101822] p-2 flex flex-col">
                  <div className="shrink-0 text-[10.5px] font-extrabold text-slate-100 mb-0.5 truncate">
                    {bi('Kariyer Kanalları', 'Career Channels')}
                  </div>
                  <div className="flex-1 min-h-0 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={salesChannelsData}
                        layout="vertical"
                        margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.06)"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          tick={{ fill: '#94A3B8', fontSize: 9 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tick={{ fill: '#CBD5E1', fontSize: 9 }}
                          axisLine={false}
                          tickLine={false}
                          width={58}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                          contentStyle={{
                            backgroundColor: '#0C121B',
                            border: '1px solid rgba(255,255,255,0.14)',
                            borderRadius: '8px',
                            fontSize: '10px',
                            color: '#F8FAFC',
                          }}
                        />
                        <Bar dataKey="count" name={bi('Adet', 'Count')} radius={[0, 3, 3, 0]} maxBarSize={12}>
                          {salesChannelsData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Right: Paginated Zero-Scroll Store Achievements Grid (6/page) */}
              <div className="col-span-8 min-h-0 rounded-xl border border-white/10 bg-[#101822] p-2 flex flex-col">
                <div className="shrink-0 flex items-center justify-between gap-2 mb-1.5">
                  <div className="text-[11px] font-extrabold text-slate-100 truncate">
                    {bi('Mağaza Başarım Rozetleri', 'Store Achievement Badges')}
                  </div>
                  {achTotalPages > 1 && (
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={safeAchPage === 0}
                        onClick={() => setAchPage((p) => Math.max(0, p - 1))}
                        aria-label={bi('Önceki sayfa', 'Previous page')}
                        className="flex h-5 w-5 items-center justify-center rounded border border-white/12 bg-[#1A2433] text-slate-200 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-[9.5px] font-bold text-slate-300 tabular-nums px-1">
                        {safeAchPage + 1}/{achTotalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safeAchPage >= achTotalPages - 1}
                        onClick={() => setAchPage((p) => Math.min(achTotalPages - 1, p + 1))}
                        aria-label={bi('Sonraki sayfa', 'Next page')}
                        className="flex h-5 w-5 items-center justify-center rounded border border-white/12 bg-[#1A2433] text-slate-200 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-3 gap-1.5 overflow-hidden">
                  {pagedAchievements.map(({ ach, unlocked, loc }) => (
                    <div
                      key={ach.id}
                      className={`rounded-lg border px-2 py-1.5 flex flex-col justify-between min-w-0 overflow-hidden transition-colors ${
                        unlocked
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-white/8 bg-[#17202D] opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 min-w-0">
                        <div className="font-display text-[10.5px] font-bold text-slate-100 leading-tight truncate">
                          {loc.title}
                        </div>
                        <span
                          className={`font-mono text-[9px] font-extrabold shrink-0 ${
                            unlocked ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          +{ach.points}P
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-400 leading-tight line-clamp-2">
                        {loc.description}
                      </p>
                      <div className="text-[9px] font-bold">
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <Check className="w-2.5 h-2.5" />
                            <span>{bi('Kazanıldı', 'Unlocked')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Lock className="w-2.5 h-2.5" />
                            <span>{bi('Devam Ediyor', 'In Progress')}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
