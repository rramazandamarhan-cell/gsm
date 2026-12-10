import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Scale,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useLanguage } from '../game/i18n';
import { soundFX } from '../game/sound';
import { STORE_RELEASE_META } from '../game/storeBridge';

export const WHATS_NEW_STORAGE_KEY = 'gsm_last_seen_update_version';

export function hasUnseenWhatsNew(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return (
      window.localStorage.getItem(WHATS_NEW_STORAGE_KEY) !==
      STORE_RELEASE_META.versionName
    );
  } catch {
    return false;
  }
}

export function markWhatsNewSeen(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      WHATS_NEW_STORAGE_KEY,
      STORE_RELEASE_META.versionName
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface WhatsNewBullet {
  labelTr: string;
  labelEn: string;
  detailTr: string;
  detailEn: string;
}

interface WhatsNewSlide {
  id: string;
  categoryTr: string;
  categoryEn: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  accentText: string;
  accentSurface: string;
  accentBar: string;
  accentWash: string;
  icon: React.ComponentType<{ className?: string }>;
  bullets: WhatsNewBullet[];
}

const WHATS_NEW_SLIDES: WhatsNewSlide[] = [
  {
    id: 'profit-guide',
    categoryTr: 'Pazarlık & Takas',
    categoryEn: 'Haggle & Trade-In',
    titleTr: 'Net Kâr & Takas Rehberi',
    titleEn: 'Clear Profit & Trade-In Guide',
    summaryTr:
      'Al-sat ve telefon takasında piyasa değerini, ekspertiz tahmin payını ve anlık kâr oranını tek bakışta gör.',
    summaryEn:
      'See real-time market value, appraisal accuracy, and live profit margins during every deal and trade-in.',
    accentText: 'text-emerald-300',
    accentSurface: 'bg-emerald-500/14 border-emerald-400/30 text-emerald-300',
    accentBar: 'bg-emerald-400',
    accentWash: 'from-emerald-500/10 via-transparent to-transparent',
    icon: Scale,
    bullets: [
      {
        labelTr: 'Canlı Kâr / Zarar Yüzdesi',
        labelEn: 'Live Profit / Loss Indicator',
        detailTr:
          'Mevcut teklif ile piyasa değeri arasındaki fark yeşil ve kırmızı yüzdeyle anlık güncellenir.',
        detailEn:
          'Green and red live percentages show how profitable your current offer is before closing.',
      },
      {
        labelTr: 'Ekspertiz Bilgi (i) İpucu',
        labelEn: 'Appraisal Info (i) Tooltip',
        detailTr:
          'Piyasa değerinin ekspertiz seviyene bağlı tahmini sapma aralığını doğrudan pazarlık ekranında incele.',
        detailEn:
          'Inspect how your expertise level narrows the estimated market price right inside the deal panel.',
      },
      {
        labelTr: 'Anlaşılır Takas Özeti',
        labelEn: 'Transparent Trade-In Math',
        detailTr:
          'Müşterinin cihazı, senin vitrin telefonun ve nakit farkı artık kafa karıştırmadan net hesaplanır.',
        detailEn:
          'Customer device value, your showcase phone, and cash difference are broken down cleanly.',
      },
    ],
  },
  {
    id: 'stolen-btk',
    categoryTr: 'Güvenlik & Gerçekçilik',
    categoryEn: 'Security & Realism',
    titleTr: 'Çalıntı Cihaz & BTK IMEI Sorgusu',
    titleEn: 'Stolen Devices & BTK IMEI Checks',
    summaryTr:
      'Tezgâh, Takas ve Sarı İlan’da piyasanın çok altında faturasız cihazlar karşına çıkabilir. Almadan BTK’dan kontrol et.',
    summaryEn:
      'Suspiciously cheap receiptless phones now appear at the counter, trade-ins, and classifieds. Scan BTK before buying.',
    accentText: 'text-rose-300',
    accentSurface: 'bg-rose-500/14 border-rose-400/30 text-rose-300',
    accentBar: 'bg-rose-400',
    accentWash: 'from-rose-500/10 via-transparent to-transparent',
    icon: ShieldAlert,
    bullets: [
      {
        labelTr: 'Tezgâh, Takas ve Sarı İlan’da BTK',
        labelEn: 'BTK Checks Everywhere',
        detailTr:
          'Fiziksel kontrolde veya Sarı İlan kartında ücretsiz BTK IMEI sorgusuyla kayıp/çalıntı ihbarını yakala.',
        detailEn:
          'Run free BTK IMEI lookups during inspection or directly on classifieds listings before paying.',
      },
      {
        labelTr: 'Reddet & İhbar Et (+0.18★ İtibar)',
        labelEn: 'Reject & Report (+0.18★ Rep)',
        detailTr:
          'Şüpheli cihazı tespit edip ihbar ederek dükkan itibarını yükselt ve ekstra XP kazan.',
        detailEn:
          'Turn away and report flagged devices to earn shop reputation and bonus XP.',
      },
      {
        labelTr: 'Polis Tutanağı & İade Riski',
        labelEn: 'Police Seizure & Refund Risk',
        detailTr:
          'Kontrolsüz aldığın çalıntı cihaz 2–4 gün içinde polis tutanağıyla elinden alınır; satsan bile alıcıya iade ödersin.',
        detailEn:
          'Unchecked stolen phones trigger a police seizure within 2–4 days—even if already sold to a buyer.',
      },
    ],
  },
  {
    id: 'fx-preorder',
    categoryTr: 'Piyasa Ekonomisi',
    categoryEn: 'Market Economy',
    titleTr: 'Kur Dalgası & Kilitli Ön Sipariş',
    titleEn: 'FX Waves & Locked Pre-Orders',
    summaryTr:
      'Dolar kuru ve çip tedariki haberleri sıfır cihaz fiyatlarını 2–3 günlüğüne sert oynatır. Ucuzken stok kapat, zamda sat.',
    summaryEn:
      'Currency and chip-supply waves shift new-phone wholesale prices for 2–3 days. Stock up low and sell high.',
    accentText: 'text-amber-300',
    accentSurface: 'bg-amber-500/14 border-amber-400/30 text-amber-300',
    accentBar: 'bg-amber-400',
    accentWash: 'from-amber-500/10 via-transparent to-transparent',
    icon: TrendingUp,
    bullets: [
      {
        labelTr: 'Kur Düşüşü, Kur Şoku & Çip Kıtlığı',
        labelEn: 'FX Dip, FX Surge & Chip Shortage',
        detailTr:
          'Sabah gazetesinden piyasa dalgasını takip et; kıtlık günlerinde vitrindeki sıfır telefonlara talep artar.',
        detailEn:
          'Track market waves in the morning gazette; sealed devices command higher buyer offers during surges.',
      },
      {
        labelTr: '-%8 Kilitli Ön Sipariş',
        labelEn: 'Locked -8% Pre-Orders',
        detailTr:
          'Toptancıdan bugünkü fiyata %8 indirimle ön sipariş ver, zam gelmeden kargonu teslim al.',
        detailEn:
          'Lock in today’s wholesale price with an 8% pre-order discount before prices spike.',
      },
      {
        labelTr: 'Stratejik Stok Kârı',
        labelEn: 'Strategic Inventory Profit',
        detailTr:
          'Düşüşte kapattığın cihazları yükseliş günlerinde vitrine koyarak yüksek marj yakala.',
        detailEn:
          'Hold dip-bought inventory for surge days to maximize storefront profit margins.',
      },
    ],
  },
  {
    id: 'repair-neighbor',
    categoryTr: 'Atölye & Pasaj',
    categoryEn: 'Workshop & Arcade',
    titleTr: 'Ek Arıza Onayı & Komşu Esnaf',
    titleEn: 'Extra Fault Approval & Neighbor Help',
    summaryTr:
      'Acil tamirde kasayı açınca gizli ikinci arıza çıkabilir; müşteriyi ara ve onay al. Parçan bitince yan dükkân yetişir.',
    summaryEn:
      'Opening a repair device can uncover a hidden second fault—call the customer for budget approval, or borrow parts next door.',
    accentText: 'text-sky-300',
    accentSurface: 'bg-sky-500/14 border-sky-400/30 text-sky-300',
    accentBar: 'bg-sky-400',
    accentWash: 'from-sky-500/10 via-transparent to-transparent',
    icon: Wrench,
    bullets: [
      {
        labelTr: 'Tamir Sonrası Test & Bütçe Onayı',
        labelEn: 'Open-Device Test & Call Approval',
        detailTr:
          'Oksitli soket veya şişmiş pil çıkınca müşteriyi arayıp ek tamir ücreti ve itibar bonusu kazan.',
        detailEn:
          'Spot swollen batteries or corroded ports and call the customer to approve extra paid work.',
      },
      {
        labelTr: 'Komşu Ahmet Usta’dan Parça Ödünç',
        labelEn: 'Borrow Parts from Neighbor Shop',
        detailTr:
          'Ekran veya pil stoğun tükendiğinde günde 3 keze kadar küçük komisyonla acil parça çek.',
        detailEn:
          'Out of screens or batteries? Borrow emergency parts up to 3 times a day for a small fee.',
      },
      {
        labelTr: 'Günlük Nadir Konsinye Cihaz',
        labelEn: 'Daily Rare Consignment Phone',
        detailTr:
          'Komşudan 3 günlüğüne sıfır sermayeyle nadir telefon al, vitrinde satıp komisyonunu cebine koy.',
        detailEn:
          'Display a rare phone on 3-day consignment with zero upfront cost and pocket your commission.',
      },
    ],
  },
  {
    id: 'regulars-reviews',
    categoryTr: 'Mahalle & Müşteriler',
    categoryEn: 'Neighborhood & Reviews',
    titleTr: 'Müdavimler, Dedikodu & Yorumlar',
    titleEn: 'Regulars, Gossip & Star Reviews',
    summaryTr:
      'Dürüst ticaret pasajda kulaktan kulağa yayılır. Memnun müşteriler yakınlarını gönderir, gün sonunda yorum bırakır.',
    summaryEn:
      'Honest business spreads fast in the arcade. Happy customers send referrals and leave star reviews each evening.',
    accentText: 'text-teal-300',
    accentSurface: 'bg-teal-500/14 border-teal-400/30 text-teal-300',
    accentBar: 'bg-teal-400',
    accentWash: 'from-teal-500/10 via-transparent to-transparent',
    icon: Users,
    bullets: [
      {
        labelTr: 'Referanslı Müdavim Müşteriler',
        labelEn: 'Referred Regular Customers',
        detailTr:
          'Geçmişte memnun ayrılan müşteriler yakınlarını yönlendirir; daha yüksek güven ve bütçeyle gelirler.',
        detailEn:
          'Satisfied buyers send friends and family who arrive with higher trust and better budgets.',
      },
      {
        labelTr: 'Mahalle Dedikodusu Dengesi',
        labelEn: 'Arcade Word-of-Mouth',
        detailTr:
          'Ayıplı satış veya fahiş fiyat pasajda hızla duyulur; iyi esnaflık ertesi gün müşteri trafiğini artırır.',
        detailEn:
          'Shady deals hurt foot traffic across the arcade while fair pricing brings steady crowds.',
      },
      {
        labelTr: 'Gün Sonu 1★–5★ Esnaf Yorumları',
        labelEn: 'End-of-Day 1★–5★ Reviews',
        detailTr:
          'Gün özetinde müşterilerin gerçekçi, esprili yorumlarını ve yıldız puanlarını takip et.',
        detailEn:
          'Read witty customer reviews and star ratings tailored to your deals in the daily summary.',
      },
    ],
  },
  {
    id: 'weekly-fair-pricing',
    categoryTr: 'Etkinlikler & Vitrin',
    categoryEn: 'Events & Showcase',
    titleTr: 'Haftalık Görevler, Fuar & Fiyat Önerisi',
    titleEn: 'Weekly Quests, Weekend Fair & Pricing',
    summaryTr:
      'Her 7 günde yenilenen büyük ödüllü görevler, Hafta Sonu 2. El Fuarı ve vitrin için tek tıkla fiyat önerisi eklendi.',
    summaryEn:
      'Enjoy rotating 7-day challenges, a Weekend Secondhand Fair with rare models, and one-tap showcase price advice.',
    accentText: 'text-amber-300',
    accentSurface: 'bg-amber-500/14 border-amber-400/30 text-amber-300',
    accentBar: 'bg-amber-400',
    accentWash: 'from-amber-500/10 via-transparent to-transparent',
    icon: Trophy,
    bullets: [
      {
        labelTr: 'Haftalık Pasaj Görevleri',
        labelEn: '7-Day Rotating Challenges',
        detailTr:
          'Her hafta yenilenen tamir, takas ve satış hedeflerini tamamlayıp yüksek nakit ve XP ödülü kap.',
        detailEn:
          'Complete fresh weekly repair, trade-in, and sales milestones for major cash and XP payouts.',
      },
      {
        labelTr: 'Hafta Sonu 2. El Fuarı (Her 7. Gün)',
        labelEn: 'Weekend Secondhand Fair (Every 7th Day)',
        detailTr:
          'Koleksiyonluk ve nadir cihazların aktığı özel fuar gününde yüksek kârlı fırsatları yakala.',
        detailEn:
          'Score collector and rare flagship devices during the special 7th-day arcade fair.',
      },
      {
        labelTr: 'Tek Tıkla -%10 Vitrin Önerisi',
        labelEn: 'One-Tap -10% Price Advisor',
        detailTr:
          'Piyasanın üstünde kaldığı için bekleyen telefonları tek dokunuşla %10 indirip nakde çevir.',
        detailEn:
          'Spot overpriced slow movers in your showcase and drop them by 10% in a single tap.',
      },
    ],
  },
];

interface WhatsNewModalProps {
  onClose: () => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ onClose }) => {
  const { lang, bi } = useLanguage();
  const [pageIndex, setPageIndex] = useState(0);
  const pageIndexRef = useRef(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const mouseDragRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
  }>({ active: false, startX: 0, startScrollLeft: 0 });
  const scrollRafRef = useRef<number | null>(null);

  pageIndexRef.current = pageIndex;

  const totalPages = WHATS_NEW_SLIDES.length;
  const activeSlide = WHATS_NEW_SLIDES[pageIndex];
  const isFirst = pageIndex === 0;
  const isLast = pageIndex === totalPages - 1;

  const goToPage = useCallback(
    (targetIndex: number, playSound = true) => {
      const clamped = Math.max(0, Math.min(totalPages - 1, targetIndex));
      if (playSound && clamped !== pageIndexRef.current) {
        soundFX.playClick();
      }
      setPageIndex(clamped);
      const el = scrollerRef.current;
      if (el && el.clientWidth > 0) {
        el.scrollTo({
          left: clamped * el.clientWidth,
          behavior: 'smooth',
        });
      }
    },
    [totalPages]
  );

  // Keep active slide centered cleanly if device orientation or window width changes
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const realign = () => {
      if (el.clientWidth > 0) {
        el.scrollTo({
          left: pageIndexRef.current * el.clientWidth,
          behavior: 'auto',
        });
      }
    };

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(realign);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', realign);
    return () => window.removeEventListener('resize', realign);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const handleScrollerScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = scrollerRef.current;
      if (!el || el.clientWidth <= 0) return;
      const nextIdx = Math.max(
        0,
        Math.min(totalPages - 1, Math.round(el.scrollLeft / el.clientWidth))
      );
      if (nextIdx !== pageIndexRef.current) {
        setPageIndex(nextIdx);
      }
    });
  }, [totalPages]);

  // Desktop mouse drag-to-swipe while touch devices use 100% native hardware scroll-snap
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el || e.button !== 0) return;
    mouseDragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    el.style.scrollSnapType = 'none';
    el.style.scrollBehavior = 'auto';
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mouseDragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - mouseDragRef.current.startX;
    el.scrollLeft = mouseDragRef.current.startScrollLeft - dx;
  };

  const finishMouseDrag = useCallback(
    (clientX?: number) => {
      if (!mouseDragRef.current.active) return;
      const el = scrollerRef.current;
      const { startX } = mouseDragRef.current;
      mouseDragRef.current.active = false;
      if (!el || el.clientWidth <= 0) return;

      el.style.scrollSnapType = '';
      el.style.scrollBehavior = '';

      const dx = typeof clientX === 'number' ? clientX - startX : 0;
      const threshold = Math.min(72, el.clientWidth * 0.14);
      let target = Math.round(el.scrollLeft / el.clientWidth);
      if (dx < -threshold) {
        target = Math.min(totalPages - 1, pageIndexRef.current + 1);
      } else if (dx > threshold) {
        target = Math.max(0, pageIndexRef.current - 1);
      }
      goToPage(target, target !== pageIndexRef.current);
    },
    [goToPage, totalPages]
  );

  const handleClose = useCallback(() => {
    soundFX.playClick();
    markWhatsNewSeen();
    onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (isLast) {
      handleClose();
      return;
    }
    goToPage(pageIndex + 1);
  }, [goToPage, handleClose, isLast, pageIndex]);

  const handlePrev = useCallback(() => {
    if (isFirst) return;
    goToPage(pageIndex - 1);
  }, [goToPage, isFirst, pageIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose, handleNext, handlePrev]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-roledescription="carousel"
      aria-label={bi(
        `Neler Yeni? v${STORE_RELEASE_META.versionName}`,
        `What's New? v${STORE_RELEASE_META.versionName}`
      )}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 backdrop-blur-sm p-2 sm:p-4 select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[640px] max-h-[94dvh] flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#141C27] shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex-shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4 border-b border-white/8 bg-[#101720]">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-200 truncate">
              <span className="font-display font-extrabold text-slate-50 whitespace-nowrap">
                {bi('Neler Yeni?', "What's New?")}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-amber-300 font-bold whitespace-nowrap">
                v{STORE_RELEASE_META.versionName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-slate-400 hover:text-slate-100 hover:bg-white/6 transition-colors whitespace-nowrap cursor-pointer touch-manipulation"
            >
              {bi('Atla', 'Skip')}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label={bi('Kapat', 'Close')}
              className="w-6 h-6 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/8 transition-colors cursor-pointer touch-manipulation"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clickable Story-Style Top Progress Strip */}
        <div
          className="flex-shrink-0 grid grid-cols-6 gap-1.5 px-3 pt-1.5 sm:px-4"
          role="tablist"
          aria-label={bi('Güncelleme sayfaları', 'Update pages')}
        >
          {WHATS_NEW_SLIDES.map((item, idx) => {
            const active = idx === pageIndex;
            const passed = idx < pageIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${idx + 1}/${totalPages}: ${
                  lang === 'tr' ? item.titleTr : item.titleEn
                }`}
                onClick={() => goToPage(idx)}
                className="group py-0.5 cursor-pointer touch-manipulation focus-visible:outline-none"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors ${
                    active
                      ? activeSlide.accentBar
                      : passed
                        ? 'bg-slate-400/60 group-hover:bg-slate-300/80'
                        : 'bg-white/12 group-hover:bg-white/25'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Native Scroll-Snap + Mouse-Drag Horizontal Carousel Stage (Zero Vertical Scroll) */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          {/* Desktop Flanking Side Chevrons */}
          {!isFirst && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label={bi('Önceki sayfa', 'Previous slide')}
              className="hidden sm:inline-flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border border-white/12 bg-[#0F1620]/88 text-slate-200 hover:bg-[#1C2838] hover:border-white/25 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {!isLast && (
            <button
              type="button"
              onClick={handleNext}
              aria-label={bi('Sonraki sayfa', 'Next slide')}
              className="hidden sm:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border border-white/12 bg-[#0F1620]/88 text-slate-200 hover:bg-[#1C2838] hover:border-white/25 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          <div
            ref={scrollerRef}
            onScroll={handleScrollerScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={(e) => finishMouseDrag(e.clientX)}
            onMouseLeave={() => finishMouseDrag()}
            className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {WHATS_NEW_SLIDES.map((slide, idx) => {
              const SlideIcon = slide.icon;
              return (
                <section
                  key={slide.id}
                  role="tabpanel"
                  aria-hidden={idx !== pageIndex}
                  className={`min-w-full w-full shrink-0 snap-center snap-always h-full overflow-hidden bg-gradient-to-b ${slide.accentWash} px-3 py-1.5 sm:px-10 sm:py-2 flex flex-col justify-center`}
                >
                  <div className="flex flex-col gap-1.5">
                    {/* Compact Slide Hero Header */}
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${slide.accentSurface}`}
                      >
                        <SlideIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-slate-400">
                          <span className="font-mono tabular-nums font-semibold text-slate-300">
                            0{idx + 1} / 0{totalPages}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold truncate ${slide.accentText}`}>
                            {lang === 'tr' ? slide.categoryTr : slide.categoryEn}
                          </span>
                        </div>
                        <h2 className="font-display text-xs sm:text-sm font-extrabold text-slate-50 leading-tight truncate">
                          {lang === 'tr' ? slide.titleTr : slide.titleEn}
                        </h2>
                        <p className="text-[10px] text-slate-300 leading-snug line-clamp-2 mt-0.5">
                          {lang === 'tr' ? slide.summaryTr : slide.summaryEn}
                        </p>
                      </div>
                    </div>

                    {/* Zero-Scroll 2-Column Landscape Feature Grid */}
                    <ul className="grid grid-cols-2 gap-1.5 border-t border-white/8 pt-1.5">
                      {slide.bullets.slice(0, 4).map((bullet, bIdx) => (
                        <li
                          key={bullet.labelEn}
                          className="rounded-lg border border-white/8 bg-[#0E1520]/65 px-2 py-1.5 flex items-start gap-1.5 min-w-0"
                        >
                          <span
                            className={`font-mono tabular-nums text-[9.5px] font-bold shrink-0 mt-0.5 ${slide.accentText}`}
                          >
                            0{bIdx + 1}.
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10.5px] font-bold text-slate-100 leading-tight truncate">
                              {lang === 'tr' ? bullet.labelTr : bullet.labelEn}
                            </p>
                            <p className="text-[9.5px] text-slate-400 leading-snug line-clamp-2 mt-0.5">
                              {lang === 'tr' ? bullet.detailTr : bullet.detailEn}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* Bottom Carousel Navigation Bar */}
        <div className="flex-shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4 border-t border-white/10 bg-[#101720]">
          <button
            type="button"
            disabled={isFirst}
            onClick={handlePrev}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-colors touch-manipulation ${
              isFirst
                ? 'border-white/6 bg-white/3 text-slate-600 cursor-not-allowed'
                : 'border-white/15 bg-[#1B2534] text-slate-200 hover:bg-[#243144] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            <span>{bi('Önceki', 'Previous')}</span>
          </button>

          {/* Interactive Dot Pagination + Counter */}
          <div className="flex flex-col items-center gap-0.5 min-w-0">
            <div className="flex items-center gap-1">
              {WHATS_NEW_SLIDES.map((item, idx) => {
                const active = idx === pageIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToPage(idx)}
                    aria-label={bi(`Sayfa ${idx + 1}`, `Page ${idx + 1}`)}
                    className="p-1 cursor-pointer touch-manipulation focus-visible:outline-none"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-200 ${
                        active
                          ? `w-4 ${activeSlide.accentBar}`
                          : 'w-1.5 bg-white/22 hover:bg-white/45'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-[9.5px] text-slate-400 font-medium whitespace-nowrap">
              <span className="font-mono tabular-nums font-semibold text-slate-300">
                {pageIndex + 1}/{totalPages}
              </span>
              <span className="mx-1 text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>{bi('Kaydırarak ilerle', 'Swipe to browse')}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer touch-manipulation ${
              isLast
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-slate-100 text-slate-950 hover:bg-white'
            }`}
          >
            <span>
              {isLast
                ? bi('Oyuna Başla', 'Start Playing')
                : bi('Sonraki', 'Next')}
            </span>
            {!isLast && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
