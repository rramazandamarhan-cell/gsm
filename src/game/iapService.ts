// Store-Compliant In-App Purchase (IAP) Service for One-Time "Remove Ads" Entitlement
// - Native Android (Google Play Billing Library 8.3.0) & iOS (Apple StoreKit 2):
//   Routes directly through @capgo/native-purchases Capacitor 7 native bridge.
//   NEVER unlocks entitlements without a verified & acknowledged store transaction.
// - Product ID is read from VITE_IAP_REMOVE_ADS_PRODUCT_ID (defaults to "remove_ads").
// - Web / PWA Preview:
//   Provides a clearly labeled preview test toggle in browser only.
//   Native Android/iOS runtimes NEVER trust or fall back to web_preview state.
// - Entitlement persistence is stored separately from ShopState so New Career /
//   Prestige resets NEVER erase a player's lifetime purchase, and is re-verified
//   against Google Play Billing on every app startup & resume.

import { Capacitor } from '@capacitor/core';
import {
  NativePurchases,
  PURCHASE_TYPE,
  type Transaction,
} from '@capgo/native-purchases';
import { getCapacitor, getRuntimePlatform, RuntimePlatform } from './storeBridge';

const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const nodeEnv =
  typeof process !== 'undefined' && process.env
    ? (process.env as Record<string, string | undefined>)
    : undefined;
const env: Record<string, string | undefined> = metaEnv ?? nodeEnv ?? {};

export function resolveRemoveAdsProductId(
  overrideEnv?: Record<string, string | undefined>
): string {
  const sourceEnv = overrideEnv ?? env;
  const raw = sourceEnv.VITE_IAP_REMOVE_ADS_PRODUCT_ID;
  return typeof raw === 'string' && raw.trim() ? raw.trim() : 'remove_ads';
}

export function resolveRemoveAdsFallbackPrices(
  overrideEnv?: Record<string, string | undefined>
): { priceTr: string; priceEn: string } {
  const sourceEnv = overrideEnv ?? env;
  const rawTr = sourceEnv.VITE_IAP_REMOVE_ADS_PRICE_TR;
  const rawEn = sourceEnv.VITE_IAP_REMOVE_ADS_PRICE_EN;
  return {
    priceTr: typeof rawTr === 'string' && rawTr.trim() ? rawTr.trim() : '49,99 TL',
    priceEn: typeof rawEn === 'string' && rawEn.trim() ? rawEn.trim() : '$2.99',
  };
}

const resolvedFallbackPrices = resolveRemoveAdsFallbackPrices();

export const IAP_REMOVE_ADS_PRODUCT = {
  /** Must match the one-time non-consumable product ID configured in Google Play Console & App Store Connect */
  productId: resolveRemoveAdsProductId(),
  fallbackPriceTr: resolvedFallbackPrices.priceTr,
  fallbackPriceEn: resolvedFallbackPrices.priceEn,
} as const;

const ENTITLEMENT_STORAGE_KEY = 'pasaj_gsm_iap_remove_ads_v1';

export type EntitlementSource = 'google_play' | 'app_store' | 'web_preview';

export interface RemoveAdsEntitlement {
  adsRemoved: boolean;
  productId: string;
  source: EntitlementSource;
  purchasedAt: number;
  transactionId?: string;
  orderId?: string;
  acknowledged?: boolean;
}

export interface RemoveAdsProductInfo {
  productId: string;
  priceLabelTr: string;
  priceLabelEn: string;
  productTitle?: string;
  currencyCode?: string;
  storePriceLoaded: boolean;
  productAvailable: boolean;
  productNotFound: boolean;
  nativeBillingAvailable: boolean;
  platform: RuntimePlatform;
}

export interface RemoveAdsActionResult {
  ok: boolean;
  adsRemoved: boolean;
  status:
    | 'PURCHASED'
    | 'RESTORED'
    | 'ALREADY_OWNED'
    | 'PENDING'
    | 'NOT_FOUND'
    | 'PRODUCT_NOT_FOUND'
    | 'CANCELLED'
    | 'STORE_UNAVAILABLE'
    | 'BUSY'
    | 'ERROR';
  messageTr: string;
  messageEn: string;
}

let iapOperationInFlight = false;

function isNativePurchasesPluginAvailable(): boolean {
  const platform = getRuntimePlatform();
  if (platform === 'web') return false;
  if (typeof Capacitor?.isPluginAvailable === 'function') {
    if (Capacitor.isPluginAvailable('NativePurchases')) return true;
  }
  const plugins = getCapacitor()?.Plugins as Record<string, unknown> | undefined;
  return Boolean(plugins?.NativePurchases);
}

/**
 * Strictly verifies that a transaction returned by Google Play Billing / StoreKit 2
 * represents a completed, non-revoked purchase of our Remove Ads product.
 */
export function isVerifiedRemoveAdsTransaction(
  tx: Partial<Transaction> | null | undefined,
  platform: RuntimePlatform,
  expectedProductId: string = IAP_REMOVE_ADS_PRODUCT.productId
): boolean {
  if (!tx) return false;
  if (tx.productIdentifier !== expectedProductId) return false;

  if (platform === 'android') {
    // Google Play Purchase.PurchaseState: "1" = PURCHASED, "0" = PENDING
    const isPurchasedState =
      tx.purchaseState === '1' || tx.purchaseState === 'PURCHASED';
    if (!isPurchasedState) return false;
    const hasToken =
      (typeof tx.purchaseToken === 'string' && tx.purchaseToken.trim().length > 0) ||
      (typeof tx.transactionId === 'string' && tx.transactionId.trim().length > 0);
    return hasToken;
  }

  if (platform === 'ios') {
    if (tx.revocationDate) return false;
    return typeof tx.transactionId === 'string' && tx.transactionId.trim().length > 0;
  }

  return false;
}

function isPendingRemoveAdsTransaction(
  tx: Partial<Transaction> | null | undefined,
  expectedProductId: string = IAP_REMOVE_ADS_PRODUCT.productId
): boolean {
  if (!tx || tx.productIdentifier !== expectedProductId) return false;
  return tx.purchaseState === '0' || tx.purchaseState === 'PENDING';
}

function getTransactionToken(tx: Partial<Transaction>): string | null {
  if (typeof tx.purchaseToken === 'string' && tx.purchaseToken.trim()) {
    return tx.purchaseToken.trim();
  }
  if (typeof tx.transactionId === 'string' && tx.transactionId.trim()) {
    return tx.transactionId.trim();
  }
  return null;
}

async function ensureTransactionAcknowledged(
  tx: Partial<Transaction>,
  platform: RuntimePlatform
): Promise<boolean> {
  if (platform !== 'android') return true;
  if (tx.isAcknowledged === true) return true;
  const purchaseToken = getTransactionToken(tx);
  if (!purchaseToken) return false;
  try {
    await NativePurchases.acknowledgePurchase({ purchaseToken });
    return true;
  } catch {
    return false;
  }
}

export function readRemoveAdsEntitlement(): RemoveAdsEntitlement | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ENTITLEMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RemoveAdsEntitlement> | null;
    if (!parsed || parsed.adsRemoved !== true) return null;
    if (
      parsed.source !== 'google_play' &&
      parsed.source !== 'app_store' &&
      parsed.source !== 'web_preview'
    ) {
      return null;
    }
    // Never trust a web_preview flag inside a native Android/iOS runtime
    const platform = getRuntimePlatform();
    if (platform !== 'web' && parsed.source === 'web_preview') {
      return null;
    }
    // On Android/iOS, require a stored productId match and non-empty transaction proof
    if (platform !== 'web') {
      const storedProduct =
        typeof parsed.productId === 'string' ? parsed.productId.trim() : '';
      if (storedProduct && storedProduct !== IAP_REMOVE_ADS_PRODUCT.productId) {
        return null;
      }
      if (typeof parsed.transactionId !== 'string' || !parsed.transactionId.trim()) {
        return null;
      }
    }
    return {
      adsRemoved: true,
      productId:
        typeof parsed.productId === 'string' && parsed.productId.trim()
          ? parsed.productId.trim()
          : IAP_REMOVE_ADS_PRODUCT.productId,
      source: parsed.source,
      purchasedAt:
        typeof parsed.purchasedAt === 'number' && Number.isFinite(parsed.purchasedAt)
          ? parsed.purchasedAt
          : Date.now(),
      transactionId:
        typeof parsed.transactionId === 'string' ? parsed.transactionId : undefined,
      orderId: typeof parsed.orderId === 'string' ? parsed.orderId : undefined,
      acknowledged: parsed.acknowledged !== false,
    };
  } catch {
    return null;
  }
}

function writeRemoveAdsEntitlement(entitlement: RemoveAdsEntitlement): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ENTITLEMENT_STORAGE_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function clearNativeEntitlementCache(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const current = readRemoveAdsEntitlement();
    if (current && current.source !== 'web_preview') {
      localStorage.removeItem(ENTITLEMENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isAdsRemoved(): boolean {
  return Boolean(readRemoveAdsEntitlement()?.adsRemoved);
}

/**
 * Allows resetting the simulated entitlement ONLY in Web/PWA preview mode for QA testing.
 * Never removes a real Google Play or App Store entitlement.
 */
export function clearWebPreviewEntitlement(): boolean {
  const platform = getRuntimePlatform();
  const current = readRemoveAdsEntitlement();
  if (platform !== 'web' || !current || current.source !== 'web_preview') {
    return false;
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(ENTITLEMENT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return true;
}

/**
 * Fetches localized product metadata & price for `VITE_IAP_REMOVE_ADS_PRODUCT_ID`
 * (`remove_ads`) directly from Google Play Billing / Apple StoreKit.
 */
export async function fetchRemoveAdsProductInfo(): Promise<RemoveAdsProductInfo> {
  const platform = getRuntimePlatform();
  const productId = IAP_REMOVE_ADS_PRODUCT.productId;
  const pluginAvailable = isNativePurchasesPluginAvailable();

  let priceLabelTr: string = IAP_REMOVE_ADS_PRODUCT.fallbackPriceTr;
  let priceLabelEn: string = IAP_REMOVE_ADS_PRODUCT.fallbackPriceEn;
  let productTitle: string | undefined;
  let currencyCode: string | undefined;
  let storePriceLoaded = false;
  let productAvailable = platform === 'web';
  let productNotFound = false;
  let nativeBillingAvailable = false;

  if (pluginAvailable) {
    try {
      const supportRes = await NativePurchases.isBillingSupported();
      nativeBillingAvailable = Boolean(supportRes?.isBillingSupported);

      if (nativeBillingAvailable) {
        let queryErrorMsg = '';
        try {
          const singleRes = await NativePurchases.getProduct({
            productIdentifier: productId,
            productType: PURCHASE_TYPE.INAPP,
          });
          const prod = singleRes?.product;
          const livePrice = typeof prod?.priceString === 'string' ? prod.priceString.trim() : '';
          if (prod && livePrice) {
            // Always prefer the authoritative localized Google Play / App Store priceString
            priceLabelTr = livePrice;
            priceLabelEn = livePrice;
            productTitle = prod.title || undefined;
            currencyCode = prod.currencyCode || undefined;
            storePriceLoaded = true;
            productAvailable = true;
          }
        } catch (err) {
          queryErrorMsg =
            typeof err === 'object' && err && 'message' in err
              ? String((err as { message?: unknown }).message ?? '')
              : String(err ?? '');
          // Fallback to batch query in case single query returned a transient error
          try {
            const batchRes = await NativePurchases.getProducts({
              productIdentifiers: [productId],
              productType: PURCHASE_TYPE.INAPP,
            });
            const match = (batchRes?.products ?? []).find(
              (p) => p.identifier === productId
            );
            const livePrice =
              typeof match?.priceString === 'string' ? match.priceString.trim() : '';
            if (match && livePrice) {
              priceLabelTr = livePrice;
              priceLabelEn = livePrice;
              productTitle = match.title || undefined;
              currencyCode = match.currencyCode || undefined;
              storePriceLoaded = true;
              productAvailable = true;
            } else {
              productNotFound = true;
            }
          } catch (batchErr) {
            const batchMsg =
              typeof batchErr === 'object' && batchErr && 'message' in batchErr
                ? String((batchErr as { message?: unknown }).message ?? '')
                : String(batchErr ?? '');
            if (
              /product not found|no one-time purchase offer|sku.*not found/i.test(
                `${queryErrorMsg} ${batchMsg}`
              )
            ) {
              productNotFound = true;
            }
          }
        }
        if (!storePriceLoaded && !productAvailable && !queryErrorMsg) {
          productNotFound = true;
        }
      }
    } catch {
      nativeBillingAvailable = false;
    }
  }

  return {
    productId,
    priceLabelTr,
    priceLabelEn,
    productTitle,
    currencyCode,
    storePriceLoaded,
    productAvailable,
    productNotFound,
    nativeBillingAvailable,
    platform,
  };
}

interface StoreOwnershipCheckResult {
  reachable: boolean;
  owned: boolean;
  pending: boolean;
  transaction?: Transaction;
}

async function verifyOwnedRemoveAdsOnStore(
  platform: RuntimePlatform
): Promise<StoreOwnershipCheckResult> {
  if (platform === 'web' || !isNativePurchasesPluginAvailable()) {
    return { reachable: false, owned: false, pending: false };
  }

  try {
    const supportRes = await NativePurchases.isBillingSupported();
    if (!supportRes?.isBillingSupported) {
      return { reachable: false, owned: false, pending: false };
    }

    const res = await NativePurchases.getPurchases({
      productType: PURCHASE_TYPE.INAPP,
    });
    const purchases = Array.isArray(res?.purchases) ? res.purchases : [];

    const verifiedTx = purchases.find((tx) =>
      isVerifiedRemoveAdsTransaction(tx, platform)
    );
    if (verifiedTx) {
      const acknowledged = await ensureTransactionAcknowledged(verifiedTx, platform);
      if (acknowledged) {
        return {
          reachable: true,
          owned: true,
          pending: false,
          transaction: verifiedTx,
        };
      }
      // Owned on Google Play, but acknowledgment failed transiently — do not wipe cache
      return {
        reachable: false,
        owned: false,
        pending: false,
        transaction: verifiedTx,
      };
    }

    const pendingTx = purchases.find((tx) => isPendingRemoveAdsTransaction(tx));
    return {
      reachable: true,
      owned: false,
      pending: Boolean(pendingTx),
    };
  } catch {
    return { reachable: false, owned: false, pending: false };
  }
}

function persistVerifiedNativeTransaction(
  tx: Partial<Transaction>,
  platform: RuntimePlatform
): void {
  const source: EntitlementSource = platform === 'ios' ? 'app_store' : 'google_play';
  const parsedDate = tx.purchaseDate ? Date.parse(tx.purchaseDate) : NaN;
  writeRemoveAdsEntitlement({
    adsRemoved: true,
    productId: IAP_REMOVE_ADS_PRODUCT.productId,
    source,
    purchasedAt: Number.isFinite(parsedDate) ? parsedDate : Date.now(),
    transactionId: getTransactionToken(tx) ?? undefined,
    orderId: typeof tx.orderId === 'string' ? tx.orderId : undefined,
    acknowledged: true,
  });
}

/**
 * Re-verifies active Google Play Billing / StoreKit 2 entitlements on app launch & resume.
 * - Restores purchases automatically after reinstall or device switch.
 * - Acknowledges any interrupted unacknowledged purchase so Google Play won't refund it.
 * - Revokes stale local entitlement if Google Play confirms a refund/revocation.
 * - Preserves valid cached entitlement when the device is offline.
 */
export async function syncRemoveAdsEntitlementOnStartup(): Promise<boolean> {
  const platform = getRuntimePlatform();
  if (platform === 'web') {
    return isAdsRemoved();
  }
  if (!isNativePurchasesPluginAvailable()) {
    return isAdsRemoved();
  }

  const check = await verifyOwnedRemoveAdsOnStore(platform);
  if (!check.reachable) {
    // Offline or BillingClient temporarily unavailable — preserve existing verified entitlement
    return isAdsRemoved();
  }

  if (check.owned && check.transaction) {
    persistVerifiedNativeTransaction(check.transaction, platform);
    return true;
  }

  // Authoritative store query succeeded and confirmed user does not own remove_ads (e.g. refunded)
  clearNativeEntitlementCache();
  return false;
}

/**
 * Triggers the native Google Play Billing / Apple StoreKit 2 checkout for the
 * one-time Remove Ads product (`remove_ads`). Never removes ads until the
 * purchase state is verified and acknowledged with Google Play.
 */
export async function purchaseRemoveAds(): Promise<RemoveAdsActionResult> {
  if (isAdsRemoved()) {
    return {
      ok: true,
      adsRemoved: true,
      status: 'ALREADY_OWNED',
      messageTr: 'Reklamsız Oyna paketi hesabında zaten aktif!',
      messageEn: 'Remove Ads is already active on your account!',
    };
  }

  if (iapOperationInFlight) {
    return {
      ok: false,
      adsRemoved: false,
      status: 'BUSY',
      messageTr: 'Mağaza işlemi devam ediyor, lütfen bekle...',
      messageEn: 'A store transaction is already in progress, please wait...',
    };
  }

  const platform = getRuntimePlatform();

  // Web / PWA Preview Mode: clearly labeled browser preview only (never used on native builds)
  if (platform === 'web') {
    writeRemoveAdsEntitlement({
      adsRemoved: true,
      productId: IAP_REMOVE_ADS_PRODUCT.productId,
      source: 'web_preview',
      purchasedAt: Date.now(),
      acknowledged: true,
    });
    return {
      ok: true,
      adsRemoved: true,
      status: 'PURCHASED',
      messageTr:
        'Önizleme Test Modu: Reklamsız Oyna açıldı! Mobilde gerçek ödeme Google Play / App Store üzerinden alınır.',
      messageEn:
        'Web Preview Mode: Remove Ads enabled for testing! Mobile builds use Google Play / App Store billing.',
    };
  }

  if (!isNativePurchasesPluginAvailable()) {
    return {
      ok: false,
      adsRemoved: false,
      status: 'STORE_UNAVAILABLE',
      messageTr:
        platform === 'ios'
          ? 'App Store satın alma eklentisi bu derlemede hazır değil.'
          : 'Google Play Faturalandırma eklentisi bu derlemede hazır değil.',
      messageEn:
        platform === 'ios'
          ? 'App Store billing plugin is not available in this build.'
          : 'Google Play Billing plugin is not available in this build.',
    };
  }

  iapOperationInFlight = true;
  try {
    const supportRes = await NativePurchases.isBillingSupported();
    if (!supportRes?.isBillingSupported) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'STORE_UNAVAILABLE',
        messageTr:
          platform === 'ios'
            ? 'Bu cihazda App Store satın alma kullanılamıyor.'
            : 'Bu cihazda Google Play Faturalandırma kullanılamıyor. Play Store hesabını kontrol et.',
        messageEn:
          platform === 'ios'
            ? 'App Store purchases are not supported on this device.'
            : 'Google Play Billing is unavailable on this device. Please check your Play Store account.',
      };
    }

    // Use manual acknowledgment on Android so we explicitly verify & await Google Play
    // acknowledgePurchase() before BillingClient disconnects and before unlocking ads.
    const tx = await NativePurchases.purchaseProduct({
      productIdentifier: IAP_REMOVE_ADS_PRODUCT.productId,
      productType: PURCHASE_TYPE.INAPP,
      quantity: 1,
      isConsumable: false,
      autoAcknowledgePurchases: platform === 'ios',
    });

    if (isPendingRemoveAdsTransaction(tx)) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'PENDING',
        messageTr:
          'Ödemen Google Play’de beklemede. Onaylandığında reklamlar otomatik olarak kalkacaktır.',
        messageEn:
          'Your payment is pending in Google Play. Ads will be removed automatically once confirmed.',
      };
    }

    if (!isVerifiedRemoveAdsTransaction(tx, platform)) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'ERROR',
        messageTr: 'Satın alma doğrulanamadı. Reklamlar doğrulama olmadan kaldırılmaz.',
        messageEn: 'Purchase could not be verified. Ads remain active until verified.',
      };
    }

    const acknowledged = await ensureTransactionAcknowledged(tx, platform);
    if (!acknowledged) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'ERROR',
        messageTr:
          'Ödeme alındı ancak Google Play onayı tamamlanamadı. Lütfen "Satın Alımları Geri Yükle" butonuna dokun.',
        messageEn:
          'Payment completed but Google Play acknowledgment failed. Please tap "Restore Purchases".',
      };
    }

    persistVerifiedNativeTransaction(tx, platform);
    return {
      ok: true,
      adsRemoved: true,
      status: 'PURCHASED',
      messageTr: 'Teşekkürler! Satın alma doğrulandı — banner ve geçiş reklamları kalıcı olarak kapatıldı.',
      messageEn: 'Thank you! Purchase verified — banner and interstitial ads are permanently removed.',
    };
  } catch (err) {
    const rawMsg =
      typeof err === 'object' && err && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : String(err ?? '');

    if (/pending/i.test(rawMsg)) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'PENDING',
        messageTr:
          'Ödemen Google Play’de onay bekliyor. Tamamlandığında oyun içi reklamlar otomatik olarak kalkacak.',
        messageEn:
          'Your payment is pending confirmation in Google Play. Ads will be removed once completed.',
      };
    }

    if (/already.?own|item_already_owned/i.test(rawMsg)) {
      const check = await verifyOwnedRemoveAdsOnStore(platform);
      if (check.owned && check.transaction) {
        persistVerifiedNativeTransaction(check.transaction, platform);
        return {
          ok: true,
          adsRemoved: true,
          status: 'ALREADY_OWNED',
          messageTr: 'Bu pakete zaten sahipsin! Reklamsız Oyna hesabına geri yüklendi.',
          messageEn: 'You already own this item! Remove Ads has been restored.',
        };
      }
    }

    if (/product not found|sku.*not found/i.test(rawMsg)) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'PRODUCT_NOT_FOUND',
        messageTr: `Mağazada "${IAP_REMOVE_ADS_PRODUCT.productId}" ürünü henüz aktif görünmüyor. Kısa süre sonra tekrar dene.`,
        messageEn: `Product "${IAP_REMOVE_ADS_PRODUCT.productId}" is not active in the store yet. Please try again shortly.`,
      };
    }

    if (
      /cancel|usercancelled|user_canceled|billing_response_result_user_canceled|purchase is not purchased/i.test(
        rawMsg
      )
    ) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'CANCELLED',
        messageTr: 'Satın alma iptal edildi.',
        messageEn: 'Purchase cancelled.',
      };
    }

    if (/billing_setup_failed|service_unavailable|billing_unavailable/i.test(rawMsg)) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'STORE_UNAVAILABLE',
        messageTr: 'Google Play Faturalandırma servisine bağlanılamadı. İnternetini ve Play Store oturumunu kontrol et.',
        messageEn: 'Could not connect to Google Play Billing. Check your connection and Play Store account.',
      };
    }

    return {
      ok: false,
      adsRemoved: false,
      status: 'ERROR',
      messageTr: 'Satın alma tamamlanamadı. Lütfen internet bağlantını kontrol edip tekrar dene.',
      messageEn: 'Purchase could not be completed. Please check your connection and try again.',
    };
  } finally {
    iapOperationInFlight = false;
  }
}

/**
 * Restores previous non-consumable Remove Ads purchases (required by Google Play & Apple App Store).
 */
export async function restoreRemoveAdsPurchases(): Promise<RemoveAdsActionResult> {
  if (iapOperationInFlight) {
    return {
      ok: false,
      adsRemoved: isAdsRemoved(),
      status: 'BUSY',
      messageTr: 'Mağaza işlemi devam ediyor, lütfen bekle...',
      messageEn: 'A store transaction is already in progress, please wait...',
    };
  }

  const platform = getRuntimePlatform();

  if (platform === 'web') {
    const existing = readRemoveAdsEntitlement();
    if (existing?.adsRemoved) {
      return {
        ok: true,
        adsRemoved: true,
        status: 'RESTORED',
        messageTr: 'Reklamsız Oyna paketin aktif durumda.',
        messageEn: 'Your Remove Ads package is active.',
      };
    }
    return {
      ok: false,
      adsRemoved: false,
      status: 'NOT_FOUND',
      messageTr: 'Bu tarayıcıda kayıtlı bir satın alma bulunamadı.',
      messageEn: 'No prior purchase found in this browser.',
    };
  }

  if (!isNativePurchasesPluginAvailable()) {
    return {
      ok: false,
      adsRemoved: false,
      status: 'STORE_UNAVAILABLE',
      messageTr: 'Mağaza faturalandırma eklentisi bu derlemede hazır değil.',
      messageEn: 'Store billing plugin is not available in this build.',
    };
  }

  iapOperationInFlight = true;
  try {
    // On iOS, trigger StoreKit 2 sync first; on Android, queryPurchasesAsync via getPurchases()
    // directly queries Google Play's authoritative active purchases & avoids client semaphore leaks.
    if (platform === 'ios') {
      await NativePurchases.restorePurchases();
    }

    const check = await verifyOwnedRemoveAdsOnStore(platform);
    if (!check.reachable) {
      return {
        ok: false,
        adsRemoved: isAdsRemoved(),
        status: 'ERROR',
        messageTr: 'Mağaza bağlantısı kurulamadı. Lütfen internetini kontrol edip tekrar dene.',
        messageEn: 'Could not reach the store. Please check your connection and try again.',
      };
    }

    if (check.owned && check.transaction) {
      persistVerifiedNativeTransaction(check.transaction, platform);
      return {
        ok: true,
        adsRemoved: true,
        status: 'RESTORED',
        messageTr: 'Satın alımın Google Play / App Store üzerinden doğrulandı ve geri yüklendi!',
        messageEn: 'Your purchase was verified and restored from the store!',
      };
    }

    if (check.pending) {
      return {
        ok: false,
        adsRemoved: false,
        status: 'PENDING',
        messageTr: 'Satın alımın mağazada hâlâ onay bekliyor. Onaylandıktan sonra tekrar dene.',
        messageEn: 'Your purchase is still pending store confirmation. Please try again once confirmed.',
      };
    }

    clearNativeEntitlementCache();
    return {
      ok: false,
      adsRemoved: false,
      status: 'NOT_FOUND',
      messageTr: 'Bu mağaza hesabında kayıtlı "Reklamsız Oyna" satın alımı bulunamadı.',
      messageEn: 'No prior "Remove Ads" purchase was found on this store account.',
    };
  } catch {
    return {
      ok: false,
      adsRemoved: isAdsRemoved(),
      status: 'ERROR',
      messageTr: 'Geri yükleme başarısız oldu. Lütfen bağlantını kontrol edip tekrar dene.',
      messageEn: 'Restore failed. Please check your connection and try again.',
    };
  } finally {
    iapOperationInFlight = false;
  }
}
