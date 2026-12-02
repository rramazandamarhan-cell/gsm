import React, { useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Crown,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  clearWebPreviewEntitlement,
  fetchRemoveAdsProductInfo,
  IAP_REMOVE_ADS_PRODUCT,
  purchaseRemoveAds,
  readRemoveAdsEntitlement,
  RemoveAdsProductInfo,
  restoreRemoveAdsPurchases,
} from '../game/iapService';
import { useLanguage } from '../game/i18n';
import { soundFX } from '../game/sound';
import { getRuntimePlatform } from '../game/storeBridge';

interface RemoveAdsModalProps {
  adsRemoved: boolean;
  onEntitlementChanged: (nextAdsRemoved: boolean) => void;
  onClose: () => void;
}

export const RemoveAdsModal: React.FC<RemoveAdsModalProps> = ({
  adsRemoved,
  onEntitlementChanged,
  onClose,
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
  const [loadingProduct, setLoadingProduct] = useState<boolean>(initialPlatform !== 'web');
  const [busyAction, setBusyAction] = useState<'PURCHASE' | 'RESTORE' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'positive' | 'negative' | 'neutral';
    text: string;
  } | null>(null);

  const loadStoreProduct = async () => {
    if (getRuntimePlatform() !== 'web') {
      setLoadingProduct(true);
    }
    const info = await fetchRemoveAdsProductInfo();
    setProductInfo(info);
    setLoadingProduct(false);
    return info;
  };

  useEffect(() => {
    let active = true;
    void fetchRemoveAdsProductInfo().then((info) => {
      if (!active) return;
      setProductInfo(info);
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

  const entitlement = readRemoveAdsEntitlement();
  const isNative = productInfo.platform !== 'web';
  const showProductNotFoundWarning = !adsRemoved && isNative && !loadingProduct && productInfo.productNotFound;
  // On native builds, never display a fallback price while loading or when Google Play reports product not found
  const displayPrice =
    lang === 'en' ? productInfo.priceLabelEn : productInfo.priceLabelTr;
  const hasVerifiedOrPreviewPrice =
    !isNative || productInfo.storePriceLoaded || !productInfo.nativeBillingAvailable;

  const handlePurchase = async () => {
    if (busyAction) return;
    soundFX.playClick();
    setBusyAction('PURCHASE');
    setStatusMsg(null);
    const res = await purchaseRemoveAds();
    setBusyAction(null);
    if (res.ok && res.adsRemoved) {
      soundFX.playCashRegister();
      onEntitlementChanged(true);
      setStatusMsg({
        tone: 'positive',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    } else {
      setStatusMsg({
        tone:
          res.status === 'CANCELLED' || res.status === 'PENDING' || res.status === 'BUSY'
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
    const res = await restoreRemoveAdsPurchases();
    setBusyAction(null);
    if (res.ok && res.adsRemoved) {
      soundFX.playCashRegister();
      onEntitlementChanged(true);
      setStatusMsg({
        tone: 'positive',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    } else {
      if (res.status === 'NOT_FOUND' && adsRemoved) {
        onEntitlementChanged(false);
      }
      setStatusMsg({
        tone: res.status === 'ERROR' || res.status === 'STORE_UNAVAILABLE' ? 'negative' : 'neutral',
        text: lang === 'en' ? res.messageEn : res.messageTr,
      });
    }
  };

  const handleResetWebPreview = () => {
    if (clearWebPreviewEntitlement()) {
      soundFX.playClick();
      onEntitlementChanged(false);
      setStatusMsg({
        tone: 'neutral',
        text: bi(
          'Önizleme testi sıfırlandı — reklamlar tekrar aktif.',
          'Web preview reset — ads re-enabled for testing.'
        ),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-2.5"
      onClick={() => {
        if (!busyAction) onClose();
      }}
    >
      <div
        className="w-full max-w-[430px] max-h-[90dvh] overflow-y-auto pasaj-scroll rounded-2xl border border-amber-400/35 bg-[#121923] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#0E141D]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl border border-amber-400/45 bg-amber-500/15 flex items-center justify-center shrink-0">
              {adsRemoved ? (
                <Crown className="w-4.5 h-4.5 text-emerald-300" />
              ) : (
                <Ban className="w-4.5 h-4.5 text-amber-300" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-slate-50 leading-tight truncate">
                {bi('Reklamsız Oyna', 'Remove Ads')}
              </h2>
              <p className="text-[11px] text-slate-400 leading-tight truncate">
                {bi('Tek Seferlik · Ömür Boyu · Abonelik Yok', 'One-Time · Lifetime · No Subscription')}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-[#1B2432] p-1.5 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          {adsRemoved ? (
            <div className="rounded-xl border border-emerald-400/45 bg-emerald-500/12 p-3 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-extrabold text-emerald-200">
                  {bi('Reklamsız Paket Aktif ✓', 'Ad-Free Package Active ✓')}
                </div>
                <p className="text-[11px] text-emerald-100/85 leading-snug">
                  {bi(
                    'Tüm banner ve gün sonu geçiş reklamları kalıcı olarak kapatıldı. Yeni kariyer başlatsan bile bu hak sende kalır.',
                    'All banner and end-of-day interstitial ads are permanently disabled, even if you start a new career.'
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-[#0D131C] p-3 space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-[11.5px] text-slate-200 leading-snug">
                  <strong className="text-white">
                    {bi('Sıfır Zorunlu Reklam:', 'Zero Forced Ads:')}
                  </strong>{' '}
                  {bi(
                    'Ana menü banner’ı ve gün sonu geçiş reklamları kalıcı olarak kaldırılır.',
                    'Title banner and end-of-day interstitial ads are permanently removed.'
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="text-[11.5px] text-slate-200 leading-snug">
                  <strong className="text-white">
                    {bi('Tek Ödeme, Ömür Boyu:', 'Pay Once, Own Forever:')}
                  </strong>{' '}
                  {bi(
                    'Abonelik yoktur. Yeni kariyer açsan veya cihaz değiştirsen bile geri yükleyebilirsin.',
                    'No subscription. Persists across new careers and can be restored anytime.'
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11.5px] text-slate-200 leading-snug">
                  <strong className="text-white">
                    {bi('Ödüllü Bonuslar İsteğe Bağlı:', 'Optional 2x Bonuses Stay Yours:')}
                  </strong>{' '}
                  {bi(
                    'Hiçbir zorunlu reklam görmezsin; dilersen ekstra 2x kâr butonlarını yine kendi isteğinle kullanabilirsin.',
                    'No forced interruptions; optional 2x reward boosts remain available whenever you choose.'
                  )}
                </div>
              </div>
            </div>
          )}

          {showProductNotFoundWarning && !statusMsg && (
            <div className="rounded-lg border border-rose-400/45 bg-rose-500/15 px-3 py-2 text-[11px] font-semibold leading-snug text-rose-200">
              {bi(
                `Mağazada "${productInfo.productId}" ürünü şu an bulunamadı. Ürün henüz Google Play’de aktif olmayabilir; kısa süre sonra tekrar dene.`,
                `Product "${productInfo.productId}" was not found in the store yet. Please try again shortly.`
              )}
            </div>
          )}

          {statusMsg && (
            <div
              className={`rounded-lg border px-3 py-2 text-[11px] font-semibold leading-snug ${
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

          {/* Primary Purchase / Restore Controls */}
          <div className="space-y-2">
            {!adsRemoved && (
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
                    : handlePurchase
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.3)] disabled:opacity-50 transition-all cursor-pointer"
              >
                {busyAction === 'PURCHASE' || loadingProduct ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Crown className="w-4 h-4" />
                )}
                <span>
                  {busyAction === 'PURCHASE'
                    ? bi('Mağaza bağlantısı kuruluyor...', 'Connecting to store...')
                    : loadingProduct
                    ? bi('Mağaza fiyatı alınıyor...', 'Loading store price...')
                    : showProductNotFoundWarning
                    ? bi('Mağaza Ürününü Tekrar Sorgula', 'Retry Store Product')
                    : hasVerifiedOrPreviewPrice
                    ? bi(
                        `Reklamları Kaldır · ${displayPrice}`,
                        `Remove Ads · ${displayPrice}`
                      )
                    : bi('Reklamları Kaldır', 'Remove Ads')}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleRestore}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/14 bg-[#192332] hover:bg-[#223045] px-3 py-2 text-[11px] font-bold text-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {busyAction === 'RESTORE' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5 text-sky-300" />
              )}
              <span>
                {bi('Satın Alımları Geri Yükle', 'Restore Purchases')}
              </span>
            </button>

            {adsRemoved &&
              productInfo.platform === 'web' &&
              entitlement?.source === 'web_preview' && (
                <button
                  type="button"
                  onClick={handleResetWebPreview}
                  className="w-full rounded-lg border border-white/10 bg-[#0E141D] py-1.5 text-[10.5px] font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {bi(
                    'Web Önizleme Testini Sıfırla (Reklamları Tekrar Aç)',
                    'Reset Web Preview Test (Re-enable Ads)'
                  )}
                </button>
              )}
          </div>

          {/* Transparent Store Billing Notice */}
          <div className="pt-2 border-t border-white/8 flex items-center justify-between gap-2 text-[10px] text-slate-400 font-mono">
            <span className="truncate">SKU: {productInfo.productId}</span>
            <span className="shrink-0">
              {productInfo.platform === 'android'
                ? 'Google Play Billing'
                : productInfo.platform === 'ios'
                ? 'Apple App Store'
                : bi('Web Önizleme', 'Web Preview')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
