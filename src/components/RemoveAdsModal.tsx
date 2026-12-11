import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Loader2,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  fetchRemoveAdsProductInfo,
  fetchStorePacksProductInfo,
  getOwnedPermanentPacks,
  IAP_REMOVE_ADS_PRODUCT,
  PermanentStorePackId,
  purchaseRemoveAds,
  purchaseStorePack,
  RemoveAdsProductInfo,
  restoreRemoveAdsPurchases,
  STORE_PACK_CATALOG,
  StorePackId,
  StorePackRuntimeInfo,
  syncPermanentPacksOnStartup,
} from '../game/iapService';
import {
  formatTRY,
  getAcilKasaCashReward,
  getPatronVipCashReward,
} from '../game/engine';
import { useLanguage } from '../game/i18n';
import { soundFX } from '../game/sound';
import { getRuntimePlatform } from '../game/storeBridge';
import { ShopTier } from '../game/types';

interface RemoveAdsModalProps {
  adsRemoved: boolean;
  onEntitlementChanged: (nextAdsRemoved: boolean) => void;
  onClose: () => void;
  shopTier?: ShopTier;
  ownedPermanentPacks?: PermanentStorePackId[];
  onStorePackPurchased?: (packId: StorePackId) => {
    summaryTr: string;
    summaryEn: string;
    bonusRareWon?: boolean;
  } | void;
  onPermanentPacksSynced?: (packs: PermanentStorePackId[]) => void;
  canDeliverConsumables?: boolean;
}

const PACK_ACCENT_STYLES: Record<
  'amber' | 'sky' | 'emerald' | 'violet',
  {
    border: string;
    badge: string;
    iconBg: string;
    iconText: string;
    btn: string;
  }
> = {
  emerald: {
    border: 'border-emerald-400/35',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
    iconBg: 'bg-emerald-500/15 border-emerald-400/40',
    iconText: 'text-emerald-300',
    btn: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_6px_18px_rgba(16,185,129,0.25)]',
  },
  sky: {
    border: 'border-sky-400/35',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
    iconBg: 'bg-sky-500/15 border-sky-400/40',
    iconText: 'text-sky-300',
    btn: 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-[0_6px_18px_rgba(14,165,233,0.25)]',
  },
  violet: {
    border: 'border-violet-400/35',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-400/35',
    iconBg: 'bg-violet-500/15 border-violet-400/40',
    iconText: 'text-violet-300',
    btn: 'bg-violet-500 hover:bg-violet-400 text-slate-950 shadow-[0_6px_18px_rgba(139,92,246,0.25)]',
  },
  amber: {
    border: 'border-amber-400/50',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    iconBg: 'bg-amber-500/20 border-amber-400/50',
    iconText: 'text-amber-300',
    btn: 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_6px_22px_rgba(245,158,11,0.32)]',
  },
};

function buildInitialPacksRuntime(
  ownedProp: PermanentStorePackId[]
): Record<StorePackId, StorePackRuntimeInfo> {
  const ownedSet = new Set<PermanentStorePackId>([
    ...getOwnedPermanentPacks(),
    ...ownedProp,
  ]);
  const map = {} as Record<StorePackId, StorePackRuntimeInfo>;
  for (const spec of STORE_PACK_CATALOG) {
    map[spec.productId] = {
      productId: spec.productId,
      priceLabelTr: spec.fallbackPriceTr,
      priceLabelEn: spec.fallbackPriceEn,
      storePriceLoaded: false,
      owned: !spec.isConsumable && ownedSet.has(spec.productId as PermanentStorePackId),
    };
  }
  return map;
}

export const RemoveAdsModal: React.FC<RemoveAdsModalProps> = ({
  adsRemoved,
  onEntitlementChanged,
  onClose,
  shopTier = 1,
  ownedPermanentPacks = [],
  onStorePackPurchased,
  onPermanentPacksSynced,
  canDeliverConsumables = true,
}) => {
  const { lang, bi } = useLanguage();
  const initialPlatform = getRuntimePlatform();
  const [productInfo, setProductInfo] = useState<RemoveAdsProductInfo>({
    productId: IAP_REMOVE_ADS_PRODUCT.productId,
    priceLabelTr: IAP_REMOVE_ADS_PRODUCT.fallbackPriceTr,
    priceLabelEn: IAP_REMOVE_ADS_PRODUCT.fallbackPriceEn,
    storePriceLoaded: false,
    productAvailable: initialPlatform === 'web',
    productNotFound: false,
    nativeBillingAvailable: false,
    platform: initialPlatform,
  });
  const [packsRuntime, setPacksRuntime] = useState<
    Record<StorePackId, StorePackRuntimeInfo>
  >(() => buildInitialPacksRuntime(ownedPermanentPacks));
  const [loadingProduct, setLoadingProduct] = useState<boolean>(
    initialPlatform !== 'web'
  );
  const [busyAction, setBusyAction] = useState<
    'PURCHASE_REMOVE_ADS' | 'RESTORE' | StorePackId | null
  >(null);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'positive' | 'negative' | 'neutral';
    text: string;
  } | null>(null);
  const [storeTab, setStoreTab] = useState<'VIP' | 'PACKS'>('VIP');

  const loadStoreProduct = async () => {
    if (getRuntimePlatform() !== 'web') {
      setLoadingProduct(true);
    }
    const [info, packs] = await Promise.all([
      fetchRemoveAdsProductInfo(),
      fetchStorePacksProductInfo(),
    ]);
    setProductInfo(info);
    setPacksRuntime(packs);
    setLoadingProduct(false);
    return info;
  };

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetchRemoveAdsProductInfo(),
      fetchStorePacksProductInfo(),
    ]).then(([info, packs]) => {
      if (!active) return;
      setProductInfo(info);
      setPacksRuntime(packs);
      setLoadingProduct(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busyAction) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busyAction, onClose]);

  const isNative = productInfo.platform !== 'web';
  const mergedOwnedPermanentSet = new Set<PermanentStorePackId>([
    ...getOwnedPermanentPacks(),
    ...ownedPermanentPacks,
  ]);
  for (const spec of STORE_PACK_CATALOG) {
    if (!spec.isConsumable && packsRuntime[spec.productId]?.owned) {
      mergedOwnedPermanentSet.add(spec.productId as PermanentStorePackId);
    }
  }

  const patronVipOwned = mergedOwnedPermanentSet.has('pack_patron_vip');
  const effectiveAdsRemoved = adsRemoved || patronVipOwned;
  const showProductNotFoundWarning =
    !effectiveAdsRemoved && isNative && !loadingProduct && productInfo.productNotFound;
  const removeAdsDisplayPrice =
    lang === 'en' ? productInfo.priceLabelEn : productInfo.priceLabelTr;
  const hasVerifiedOrPreviewPrice =
    !isNative || productInfo.storePriceLoaded || !productInfo.nativeBillingAvailable;

  const patronVipSpec = STORE_PACK_CATALOG.find((p) => p.productId === 'pack_patron_vip');
  const patronVipRuntime = packsRuntime['pack_patron_vip'];
  const patronVipPrice =
    lang === 'en'
      ? patronVipRuntime?.priceLabelEn ?? patronVipSpec?.fallbackPriceEn ?? '$5.99'
      : patronVipRuntime?.priceLabelTr ?? patronVipSpec?.fallbackPriceTr ?? '99,99 ₺';

  const acilSpec = STORE_PACK_CATALOG.find((p) => p.productId === 'pack_acil_kasa');
  const ustaSpec = STORE_PACK_CATALOG.find((p) => p.productId === 'pack_usta_atolye');

  const handlePurchaseRemoveAds = async () => {
    if (busyAction || effectiveAdsRemoved) return;
    soundFX.playClick();
    setBusyAction('PURCHASE_REMOVE_ADS');
    setStatusMsg(null);
    const res = await purchaseRemoveAds();
    setBusyAction(null);
    if (res.ok && res.adsRemoved) {
      soundFX.playCashRegister();
      onEntitlementChanged(true);
      setStatusMsg({
        tone: 'positive',
        text: bi(
          'Reklamları Kalıcı Kaldır aktif edildi! Zorunlu banner ve gün sonu geçiş reklamları ömür boyu kaldırıldı.',
          'Remove Ads Forever is now active! Mandatory banner & interstitial ads are permanently disabled.'
        ),
      });
    } else {
      setStatusMsg({
        tone:
          res.status === 'CANCELLED' ||
          res.status === 'PENDING' ||
          res.status === 'BUSY'
            ? 'neutral'
            : 'negative',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleRestore = async () => {
    if (busyAction) return;
    soundFX.playClick();
    setBusyAction('RESTORE');
    setStatusMsg(null);
    const [res, restoredPacks] = await Promise.all([
      restoreRemoveAdsPurchases(),
      syncPermanentPacksOnStartup(),
    ]);
    setBusyAction(null);

    if (restoredPacks.length > 0) {
      onPermanentPacksSynced?.(restoredPacks);
      setPacksRuntime((prev) => {
        const next = { ...prev };
        for (const pid of restoredPacks) {
          if (next[pid]) {
            next[pid] = { ...next[pid], owned: true };
          }
        }
        return next;
      });
    }

    const vipRestored = restoredPacks.includes('pack_patron_vip');
    if ((res.ok && res.adsRemoved) || vipRestored) {
      soundFX.playCashRegister();
      onEntitlementChanged(true);
      setStatusMsg({
        tone: 'positive',
        text: vipRestored
          ? bi(
              'Patron VIP Paketi ve tüm kalıcı mağaza hakların hesabına geri yüklendi!',
              'Boss VIP Pack and all permanent store entitlements restored!'
            )
          : bi(
              'Reklamları Kalıcı Kaldır ve kalıcı mağaza hakların geri yüklendi!',
              'Remove Ads and permanent store entitlements restored!'
            ),
      });
    } else if (restoredPacks.length > 0) {
      soundFX.playCashRegister();
      setStatusMsg({
        tone: 'positive',
        text: bi(
          `${restoredPacks.length} kalıcı mağaza paketi hesabına geri yüklendi!`,
          `${restoredPacks.length} permanent store pack(s) restored to your shop!`
        ),
      });
    } else {
      if (res.status === 'NOT_FOUND' && adsRemoved && !vipRestored) {
        onEntitlementChanged(false);
      }
      setStatusMsg({
        tone:
          res.status === 'ERROR' || res.status === 'STORE_UNAVAILABLE'
            ? 'negative'
            : 'neutral',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleBuyStorePack = async (packId: StorePackId) => {
    if (busyAction) return;
    const spec = STORE_PACK_CATALOG.find((p) => p.productId === packId);
    if (!spec) return;
    if (!spec.isConsumable && mergedOwnedPermanentSet.has(packId as PermanentStorePackId)) {
      return;
    }
    if (!canDeliverConsumables) {
      soundFX.playClick();
      setStatusMsg({
        tone: 'neutral',
        text: bi(
          'Paket içeriğinin dükkanına teslim edilebilmesi için önce bir kariyer başlat veya devam et.',
          'Start or continue a career first so pack items can be delivered to your shop.'
        ),
      });
      return;
    }

    soundFX.playClick();
    setBusyAction(packId);
    setStatusMsg(null);

    const res = await purchaseStorePack(packId);
    setBusyAction(null);

    if (res.ok) {
      soundFX.playCashRegister();
      if (!spec.isConsumable) {
        setPacksRuntime((prev) => ({
          ...prev,
          [packId]: { ...prev[packId], owned: true },
        }));
      }
      const delivery = onStorePackPurchased?.(packId);
      if (packId === 'pack_patron_vip') {
        onEntitlementChanged(true);
      }
      setStatusMsg({
        tone: 'positive',
        text: delivery
          ? lang === 'en'
            ? delivery.summaryEn
            : delivery.summaryTr
          : lang === 'en'
          ? res.messageEn
          : res.messageTr,
      });
    } else {
      if (res.status === 'ALREADY_OWNED' && !spec.isConsumable) {
        const refreshed = getOwnedPermanentPacks();
        onPermanentPacksSynced?.(refreshed);
        if (packId === 'pack_patron_vip') {
          onEntitlementChanged(true);
        }
        setPacksRuntime((prev) => ({
          ...prev,
          [packId]: { ...prev[packId], owned: true },
        }));
      }
      setStatusMsg({
        tone:
          res.status === 'CANCELLED' ||
          res.status === 'PENDING' ||
          res.status === 'BUSY' ||
          res.status === 'ALREADY_OWNED'
            ? 'neutral'
            : 'negative',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const acilCashLabel = formatTRY(getAcilKasaCashReward(shopTier));
  const vipCashLabel = formatTRY(getPatronVipCashReward(shopTier));

  const renderStandardPackCard = (spec: (typeof STORE_PACK_CATALOG)[number]) => {
    const runtime = packsRuntime[spec.productId];
    const isOwned =
      !spec.isConsumable &&
      mergedOwnedPermanentSet.has(spec.productId as PermanentStorePackId);
    const isBuyingThis = busyAction === spec.productId;
    const styles = PACK_ACCENT_STYLES[spec.accent];
    const priceLabel =
      lang === 'en'
        ? runtime?.priceLabelEn ?? spec.fallbackPriceEn
        : runtime?.priceLabelTr ?? spec.fallbackPriceTr;

    const rawBullets = lang === 'en' ? spec.bulletsEn : spec.bulletsTr;
    const bullets = rawBullets.map((b, idx) => {
      if (spec.productId === 'pack_acil_kasa' && idx === 0) {
        return bi(
          `${acilCashLabel} nakit sermaye desteği (Seviye ${shopTier})`,
          `${acilCashLabel} cash injection (Tier ${shopTier})`
        );
      }
      return b;
    });

    return (
      <div
        key={spec.productId}
        className={`rounded-xl border bg-[#0D131C] p-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden transition-colors ${
          isOwned ? 'border-emerald-400/45 bg-emerald-950/15' : styles.border
        }`}
      >
        <div className="space-y-1.5 min-h-0 overflow-hidden">
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex items-start gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${styles.iconBg}`}
              >
                {spec.productId === 'pack_acil_kasa' ? (
                  <Package className={`w-3.5 h-3.5 ${styles.iconText}`} />
                ) : (
                  <Wrench className={`w-3.5 h-3.5 ${styles.iconText}`} />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] font-extrabold text-slate-50 leading-tight truncate">
                  {lang === 'en' ? spec.nameEn : spec.nameTr}
                </div>
                <div className="text-[9.5px] text-slate-400 leading-tight">
                  {spec.isConsumable
                    ? bi('Tekrarlanabilir', 'Repeatable')
                    : bi('Tek Seferlik', 'One-Time')}
                </div>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[8.5px] font-extrabold tracking-wide uppercase ${
                isOwned
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                  : styles.badge
              }`}
            >
              {isOwned
                ? bi('ALINDI', 'OWNED')
                : lang === 'en'
                ? spec.badgeEn
                : spec.badgeTr}
            </span>
          </div>

          <ul className="space-y-0.5">
            {bullets.slice(0, 3).map((line, idx) => (
              <li
                key={idx}
                className="flex items-start gap-1.5 text-[9.5px] text-slate-200 leading-tight"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1 sm:line-clamp-2">{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0 pt-1 border-t border-white/8 space-y-1">
          <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono">
            <span>{spec.productId}</span>
            <span className="font-bold text-slate-200">{priceLabel}</span>
          </div>

          {isOwned ? (
            <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 py-2 text-[11px] font-extrabold text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{bi('Satın Alındı ✓', 'Purchased ✓')}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={Boolean(busyAction) || !canDeliverConsumables}
              onClick={() => void handleBuyStorePack(spec.productId)}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-2.5 text-[11px] font-extrabold active:scale-[0.99] disabled:opacity-45 transition-all cursor-pointer tabular-nums ${styles.btn}`}
            >
              {isBuyingThis ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {isBuyingThis
                  ? bi('İşleniyor...', 'Processing...')
                  : bi(`Satın Al · ${priceLabel}`, `Buy · ${priceLabel}`)}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-2"
      onClick={() => {
        if (!busyAction) onClose();
      }}
    >
      <div
        className="w-full max-w-[780px] max-h-[96dvh] flex flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#121923] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-white/10 bg-[#0E141D]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg border border-amber-400/45 bg-amber-500/15 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs font-extrabold text-slate-50 leading-tight truncate">
                {bi('Esnaf Mağazası & VIP Paketler', 'Shop Store & VIP Packs')}
              </h2>
              <p className="text-[9.5px] text-slate-400 leading-tight truncate">
                {bi(
                  'Abonelik Yok · Google Play Güvencesiyle Anında Teslimat',
                  'No Subscriptions · Instant Delivery via Store Billing'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-[#1B2432] p-1 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Store Tab Switcher (Zero-Scroll Landscape Navigation between VIP & Single Packs) */}
        <div className="shrink-0 px-2.5 pt-1.5 pb-0.5 bg-[#121923]">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0D131C] p-0.5">
            <button
              type="button"
              onClick={() => setStoreTab('VIP')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-[10.5px] font-extrabold transition-colors cursor-pointer ${
                storeTab === 'VIP'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{bi(`Patron VIP · ${patronVipPrice}`, `Boss VIP · ${patronVipPrice}`)}</span>
            </button>
            <button
              type="button"
              onClick={() => setStoreTab('PACKS')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-[10.5px] font-extrabold transition-colors cursor-pointer ${
                storeTab === 'PACKS'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{bi('Tekli Paketler (3)', 'Single Packs (3)')}</span>
            </button>
          </div>
        </div>

        {/* Body — Zero-Scroll Pane */}
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 p-2 [@media(min-height:540px)]:p-2.5 overflow-hidden">
          {statusMsg && (
            <div
              className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-[10.5px] font-semibold leading-snug ${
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

          {!canDeliverConsumables && (
            <div className="shrink-0 rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 text-[10px] font-semibold text-sky-200">
              {bi(
                'Not: Nakit, cihaz ve atölye paketlerinin teslimatı için önce kariyerine giriş yap.',
                'Note: Enter your active career first so cash, device & workshop packs can be delivered.'
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 1: PATRON VIP PAKETİ (pack_patron_vip · 99,99 ₺)          */}
          {/* ============================================================== */}
          {storeTab === 'VIP' && (
          <div
            className={`flex-1 min-h-0 flex flex-col justify-between gap-1.5 rounded-2xl border p-2 [@media(min-height:540px)]:p-2.5 overflow-hidden ${
              patronVipOwned
                ? 'border-emerald-400/45 bg-emerald-950/15'
                : 'border-amber-400/55 bg-gradient-to-b from-[#1A1610] to-[#0D131C]'
            }`}
          >
            <div className="shrink-0 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg border border-amber-400/50 bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Crown
                    className={`w-3.5 h-3.5 ${
                      patronVipOwned ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-50 leading-tight">
                    {bi('Patron VIP Paketi', 'Boss VIP Dealer Pack')}
                  </div>
                  <div className="text-[9.5px] text-amber-200/80 leading-tight">
                    {bi(
                      'Tek Seferlik · Reklamları Kalıcı Kaldır + Tüm VIP Ayrıcalıkları',
                      'One-Time · Remove Ads Forever + All Boss VIP Perks'
                    )}
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5">
                <span
                  className={`rounded-md border px-1.5 py-0.5 text-[8.5px] font-extrabold tracking-wide uppercase ${
                    patronVipOwned
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                      : 'border-amber-400/55 bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {patronVipOwned
                    ? bi('SATIN ALINDI ✓', 'OWNED ✓')
                    : bi('EN AVANTAJLI', 'BEST VALUE')}
                </span>
                {!patronVipOwned && (
                  <span className="text-sm font-black text-amber-300 tabular-nums leading-none">
                    {patronVipPrice}
                  </span>
                )}
              </div>
            </div>

            {patronVipOwned ? (
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-2 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-emerald-100/90 leading-snug">
                  {bi(
                    'Patron VIP Paketi hesabında kalıcı olarak aktif! Zorunlu reklamlar kapalı, toptancıda kalıcı %8 indirim ve Altın VIP dükkan tabelan devrede.',
                    'Boss VIP Pack is permanently active! Forced ads are disabled, with permanent 8% wholesale discount and Gold VIP shop sign enabled.'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 min-h-0 overflow-hidden">
                <div className="flex items-start gap-1.5 rounded-lg border border-white/8 bg-[#121923]/90 p-1.5 text-[9.5px] text-slate-200 leading-tight">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      {bi('Reklamları Kalıcı Kaldır:', 'Remove Ads Forever:')}
                    </strong>{' '}
                    {bi(
                      'Zorunlu banner ve gün sonu geçiş reklamları ömür boyu kalkar (ödüllü 2x açık kalır).',
                      'Mandatory banner & interstitial ads removed forever (optional 2x stays yours).'
                    )}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 rounded-lg border border-white/8 bg-[#121923]/90 p-1.5 text-[9.5px] text-slate-200 leading-tight">
                  <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      {bi('3 Amiral Gemisi + Sermaye:', '3 Flagships + Capital:')}
                    </strong>{' '}
                    {bi(
                      `2 temiz + 1 hafif arızalı amiral telefon ve anında ${vipCashLabel} nakit desteği.`,
                      `2 spotless + 1 lightly damaged flagship phones plus ${vipCashLabel} cash.`
                    )}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 rounded-lg border border-white/8 bg-[#121923]/90 p-1.5 text-[9.5px] text-slate-200 leading-tight">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      {bi('%8 Kalıcı Toptancı İndirimi:', 'Permanent 8% Wholesale Off:')}
                    </strong>{' '}
                    {bi(
                      'Tüm sıfır kutu marka distribütör alımlarında kalıcı %8 VIP indirimi.',
                      'Permanent 8% VIP discount on all sealed brand distributor orders.'
                    )}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 rounded-lg border border-white/8 bg-[#121923]/90 p-1.5 text-[9.5px] text-slate-200 leading-tight">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">
                      {bi('Altın VIP Tabela & Vitrin:', 'Gold VIP Sign & Trim:')}
                    </strong>{' '}
                    {bi(
                      'Dükkanında özel Altın VIP Bayi tabelası ve altın çerçeveli vitrin görünümü.',
                      'Exclusive Gold VIP Dealer signboard and illuminated golden showcase trim.'
                    )}
                  </span>
                </div>
              </div>
            )}

            <div className="shrink-0 pt-1 border-t border-white/8 space-y-1">
              <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono">
                <span>pack_patron_vip</span>
                <span>
                  {bi(
                    'Tek Seferlik · Ömür Boyu · Abonelik Yok',
                    'One-Time · Lifetime · No Subscription'
                  )}
                </span>
              </div>

              {patronVipOwned ? (
                <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 py-1.5 text-[11px] font-extrabold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{bi('Satın Alındı · Patron VIP Aktif ✓', 'Purchased · Boss VIP Active ✓')}</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(busyAction) || !canDeliverConsumables}
                  onClick={() => void handleBuyStorePack('pack_patron_vip')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] px-3 py-1.5 [@media(min-height:540px)]:py-2 text-[11px] font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.35)] disabled:opacity-50 transition-all cursor-pointer tabular-nums"
                >
                  {busyAction === 'pack_patron_vip' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Crown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {busyAction === 'pack_patron_vip'
                      ? bi('İşleniyor...', 'Processing...')
                      : bi(
                          `Patron VIP Paketini Al · ${patronVipPrice}`,
                          `Get Boss VIP Pack · ${patronVipPrice}`
                        )}
                  </span>
                </button>
              )}
            </div>
          </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: 3-PACK GRID: 39,99 ₺ · 49,99 ₺ · 59,99 ₺               */}
          {/* ============================================================== */}
          {storeTab === 'PACKS' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 grid grid-cols-3 gap-1.5 [@media(min-height:540px)]:gap-2 overflow-hidden">
              {/* 1. Acil Esnaf Kasası (39,99 ₺ · Tekrarlanabilir) */}
              {acilSpec && renderStandardPackCard(acilSpec)}

              {/* 2. Reklamları Kalıcı Kaldır (remove_ads · 49,99 ₺ · Tek Seferlik) */}
              <div
                className={`rounded-xl border bg-[#0D131C] p-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden transition-colors ${
                  effectiveAdsRemoved
                    ? 'border-emerald-400/45 bg-emerald-950/15'
                    : PACK_ACCENT_STYLES.sky.border
                }`}
              >
                <div className="space-y-1.5 min-h-0 overflow-hidden">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-start gap-2 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${PACK_ACCENT_STYLES.sky.iconBg}`}
                      >
                        <ShieldCheck
                          className={`w-4 h-4 ${
                            effectiveAdsRemoved
                              ? 'text-emerald-300'
                              : PACK_ACCENT_STYLES.sky.iconText
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-50 leading-tight">
                          {bi('Reklamları Kalıcı Kaldır', 'Remove Ads Forever')}
                        </div>
                        <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                          {bi('Tek Seferlik', 'One-Time')}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[8.5px] font-extrabold tracking-wide uppercase ${
                        effectiveAdsRemoved
                          ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                          : PACK_ACCENT_STYLES.sky.badge
                      }`}
                    >
                      {effectiveAdsRemoved
                        ? bi('AKTİF', 'ACTIVE')
                        : bi('REKLAMSIZ', 'AD-FREE')}
                    </span>
                  </div>

                  <ul className="space-y-1">
                    <li className="flex items-start gap-1.5 text-[10px] text-slate-200 leading-snug">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        {bi(
                          'Zorunlu alt banner reklamları kalıcı olarak kalkar',
                          'Mandatory bottom banner ads removed forever'
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5 text-[10px] text-slate-200 leading-snug">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        {bi(
                          'Gün sonu zorunlu geçiş reklamları tamamen kapatılır',
                          'Mandatory end-of-day interstitial ads disabled'
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5 text-[10px] text-slate-200 leading-snug">
                      <CheckCircle2 className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />
                      <span>
                        {bi(
                          'İsteğe bağlı ödüllü 2x bonus reklamları açık kalır',
                          'Optional rewarded 2x bonus ads stay available'
                        )}
                      </span>
                    </li>
                  </ul>

                  {showProductNotFoundWarning && !statusMsg && (
                    <div className="rounded-lg border border-rose-400/45 bg-rose-500/15 px-2 py-1 text-[9.5px] font-semibold leading-snug text-rose-200">
                      {bi(
                        `Mağazada "${productInfo.productId}" ürünü henüz bulunamadı.`,
                        `Product "${productInfo.productId}" not found yet.`
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-1.5 border-t border-white/8 space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono">
                    <span>{productInfo.productId}</span>
                    <span className="font-bold text-slate-200">{removeAdsDisplayPrice}</span>
                  </div>

                  {effectiveAdsRemoved ? (
                    <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 py-2 text-[11px] font-extrabold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {patronVipOwned
                          ? bi('VIP ile Aktif ✓', 'Active via VIP ✓')
                          : bi('Satın Alındı ✓', 'Purchased ✓')}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(busyAction) || loadingProduct}
                      onClick={
                        showProductNotFoundWarning
                          ? () => {
                              soundFX.playClick();
                              setStatusMsg(null);
                              void loadStoreProduct();
                            }
                          : () => void handlePurchaseRemoveAds()
                      }
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-2.5 text-[11px] font-extrabold active:scale-[0.99] disabled:opacity-45 transition-all cursor-pointer tabular-nums ${PACK_ACCENT_STYLES.sky.btn}`}
                    >
                      {busyAction === 'PURCHASE_REMOVE_ADS' || loadingProduct ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {busyAction === 'PURCHASE_REMOVE_ADS'
                          ? bi('İşleniyor...', 'Processing...')
                          : loadingProduct
                          ? bi('Yükleniyor...', 'Loading...')
                          : showProductNotFoundWarning
                          ? bi('Tekrar Sorgula', 'Retry')
                          : hasVerifiedOrPreviewPrice
                          ? bi(
                              `Satın Al · ${removeAdsDisplayPrice}`,
                              `Buy · ${removeAdsDisplayPrice}`
                            )
                          : bi('Satın Al', 'Buy')}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3. Usta Atölye Seti (59,99 ₺ · Tek Seferlik) */}
              {ustaSpec && renderStandardPackCard(ustaSpec)}
            </div>
          </div>
          )}

          {/* Restore Purchases + Store Footer */}
          <div className="shrink-0 pt-1 border-t border-white/8 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleRestore}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/14 bg-[#192332] hover:bg-[#223045] px-2.5 py-1 text-[10px] font-bold text-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {busyAction === 'RESTORE' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <RotateCcw className="w-3 h-3 text-sky-300" />
              )}
              <span>{bi('Satın Alımları Geri Yükle', 'Restore Purchases')}</span>
            </button>

            <div className="text-[9.5px] text-slate-400 font-mono text-right">
              {productInfo.platform === 'android'
                ? 'Google Play Billing'
                : productInfo.platform === 'ios'
                ? 'Apple App Store'
                : bi('Esnaf Mağazası', 'Shop Store')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
