import React, { useRef, useState } from 'react';
import { Clock, Coins, PlayCircle } from 'lucide-react';
import { showRewardedAd } from '../game/adService';
import { formatTRY } from '../game/engine';
import { useLanguage } from '../game/i18n';
import { OfflineEarningsSummary } from '../game/types';

interface OfflineEarningsModalProps {
  summary: OfflineEarningsSummary;
  onClaim: (amount: number, doubled: boolean) => void;
}

export const OfflineEarningsModal: React.FC<OfflineEarningsModalProps> = ({
  summary,
  onClaim,
}) => {
  const { bi } = useLanguage();
  const [watchingAd, setWatchingAd] = useState(false);
  const claimLockRef = useRef(false);
  const claimedRef = useRef(false);

  const hours = Math.floor(summary.minutesAway / 60);
  const mins = summary.minutesAway % 60;
  const timeText =
    hours > 0
      ? bi(`${hours} saat ${mins} dk`, `${hours}h ${mins}m`)
      : bi(`${summary.minutesAway} dk`, `${summary.minutesAway}m`);

  const handleNormalClaim = () => {
    if (claimLockRef.current || claimedRef.current) return;
    claimedRef.current = true;
    claimLockRef.current = true;
    onClaim(summary.baseCash, false);
  };

  const handleRewardedDoubleClaim = async () => {
    if (claimLockRef.current || claimedRef.current) return;
    claimLockRef.current = true;
    setWatchingAd(true);
    try {
      const completed = await showRewardedAd({
        placement: 'OFFLINE_2X_REWARDED',
        rewardLabelTr: `Çevrimdışı Pasif Gelir 2x (+${formatTRY(summary.baseCash * 2)})`,
        rewardLabelEn: `Offline Passive Income 2x (+${formatTRY(summary.baseCash * 2)})`,
        detailTr: `Kısa bir ödüllü reklam izleyerek biriken ${formatTRY(summary.baseCash)} pasif gelirini 2 katına (+${formatTRY(summary.baseCash * 2)}) çıkarmak istiyor musun?`,
        detailEn: `Watch a short rewarded ad to double your ${formatTRY(summary.baseCash)} offline passive earnings to +${formatTRY(summary.baseCash * 2)}?`,
        multiplierBadge: '2x PASİF',
      });
      if (completed && !claimedRef.current) {
        claimedRef.current = true;
        onClaim(summary.baseCash * 2, true);
      }
    } finally {
      setWatchingAd(false);
      if (!claimedRef.current) {
        claimLockRef.current = false;
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2">
      <div className="w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden rounded-xl border border-amber-500/40 bg-[#151C26] p-3 shadow-2xl gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[9.5px] font-semibold text-amber-300">
              <Clock className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {bi(`Hoş Geldin Usta · ${timeText} Yoktun`, `Welcome Back · Away ${timeText}`)}
              </span>
            </div>
            <h2 className="font-display text-xs sm:text-sm font-bold text-slate-50 leading-tight truncate">
              {bi('Sen Yokken Dükkan Çalıştı!', 'Your Shop Kept Earning!')}
            </h2>
          </div>
          <div className="shrink-0 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-right tabular-nums">
            <div className="text-[8.5px] text-emerald-200 font-medium">
              {bi('Gece Geliri', 'Offline Cash')}
            </div>
            <div className="font-mono text-sm font-extrabold text-emerald-400 leading-tight">
              +{formatTRY(summary.baseCash)}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          {summary.sources.slice(0, 3).map((src, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 text-[10px] text-slate-300 bg-[#10161F] rounded-md px-2 py-1 border border-white/6 truncate"
            >
              <Coins className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{src}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={watchingAd}
            onClick={handleNormalClaim}
            className="rounded-lg border border-white/15 bg-[#1D2736] px-2.5 py-1.5 text-[10.5px] font-bold text-slate-200 hover:bg-[#273549] cursor-pointer tabular-nums truncate"
          >
            {bi('Kasaya Al', 'Claim')} ({formatTRY(summary.baseCash)})
          </button>
          <button
            type="button"
            disabled={watchingAd}
            onClick={() => void handleRewardedDoubleClaim()}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-70 cursor-pointer tabular-nums truncate"
          >
            <PlayCircle className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {watchingAd
                ? bi('Reklam Açılıyor...', 'Loading Ad...')
                : `${bi('Reklam · 2x', 'Ad · 2x')} (${formatTRY(summary.baseCash * 2)})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
