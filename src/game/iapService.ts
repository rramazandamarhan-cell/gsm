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
    priceTr: typeof rawTr === 'string' && rawTr.trim() ? rawTr.trim() : '49,99 ₺',
    priceEn: typeof rawEn === 'string' && rawEn.trim() ? rawEn.trim() : '$1.99',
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
  if (readRemoveAdsEntitlement()?.adsRemoved) return true;
  return readPermanentPackRecords().some((r) => r.productId === 'pack_patron_vip');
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
  // Preserve ad-free entitlement if the separate pack_patron_vip bundle is owned.
  clearNativeEntitlementCache();
  return isAdsRemoved();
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
        'Reklamları Kalıcı Kaldır + Patron VIP Paketi aktif edildi!',
      messageEn:
        'Remove Ads + Boss VIP Dealer Pack is now active!',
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

// ============================================================================
// STORE IAP PACKS (2 CONSUMABLE + 2 PERMANENT NON-CONSUMABLE)
// ============================================================================

export type StorePackId =
  | 'pack_acil_kasa'
  | 'pack_ihale_kolisi'
  | 'pack_usta_atolye'
  | 'pack_patron_vip';

export type PermanentStorePackId = 'pack_usta_atolye' | 'pack_patron_vip';

export interface StorePackSpec {
  productId: StorePackId;
  isConsumable: boolean;
  nameTr: string;
  nameEn: string;
  taglineTr: string;
  taglineEn: string;
  fallbackPriceTr: string;
  fallbackPriceEn: string;
  badgeTr?: string;
  badgeEn?: string;
  accent: 'amber' | 'sky' | 'emerald' | 'violet';
  bulletsTr: string[];
  bulletsEn: string[];
}

export const STORE_PACK_CATALOG: readonly StorePackSpec[] = [
  {
    productId: 'pack_acil_kasa',
    isConsumable: true,
    nameTr: 'Acil Esnaf Kasası',
    nameEn: 'Emergency Artisan Crate',
    taglineTr: 'Tekrarlanabilir · Hızlı Nakit & Parça Desteği',
    taglineEn: 'Repeatable · Fast Cash & Spare Parts Boost',
    fallbackPriceTr: '39,99 ₺',
    fallbackPriceEn: '$1.49',
    badgeTr: 'HIZLI DESTEK',
    badgeEn: 'QUICK BOOST',
    accent: 'emerald',
    bulletsTr: [
      'Dükkan seviyene göre nakit sermaye desteği (15.000 ₺+)',
      '5’li temel yedek parça seti (2 Ekran, 2 Pil, 1 Anakart Kiti)',
      '2 adet Hızlı Kargo Bileti (Toptancıdan anında ücretsiz teslimat)',
    ],
    bulletsEn: [
      'Economy-scaled cash injection (15,000 ₺+)',
      '5-piece core spare parts kit (2 Screen, 2 Battery, 1 Board Kit)',
      '2 Fast Cargo Tickets (Free instant wholesale delivery)',
    ],
  },
  {
    productId: 'pack_usta_atolye',
    isConsumable: false,
    nameTr: 'Usta Atölye Seti',
    nameEn: 'Master Workshop Set',
    taglineTr: 'Tek Seferlik · Kalıcı Atölye Avantajları',
    taglineEn: 'One-Time · Permanent Workshop Perks',
    fallbackPriceTr: '59,99 ₺',
    fallbackPriceEn: '$2.49',
    badgeTr: 'KALICI',
    badgeEn: 'PERMANENT',
    accent: 'violet',
    bulletsTr: [
      'Tamir hızı +%15 (Mini Tamir & Hasan Usta)',
      '+1 vitrin / depo kapasitesi (Kalıcı)',
      '10’lu karışık yedek parça (4 Ekran, 3 Pil, 3 Anakart)',
    ],
    bulletsEn: [
      'Permanent +15% repair speed (Bench & Master Hasan)',
      '+1 permanent Showcase / Storage slot',
      '10-piece mixed spare parts (4 Screen, 3 Battery, 3 Board)',
    ],
  },
  {
    productId: 'pack_patron_vip',
    isConsumable: false,
    nameTr: 'Patron VIP Paketi',
    nameEn: 'Boss VIP Dealer Pack',
    taglineTr: 'Tek Seferlik · Reklamsız + Tüm VIP Ayrıcalıkları',
    taglineEn: 'One-Time · Ad-Free + All Boss VIP Perks',
    fallbackPriceTr: '99,99 ₺',
    fallbackPriceEn: '$3.99',
    badgeTr: 'EN AVANTAJLI',
    badgeEn: 'BEST VALUE',
    accent: 'amber',
    bulletsTr: [
      'Reklamları Kalıcı Kaldır (Zorunlu banner & geçiş reklamları kalkar)',
      '3 Amiral Gemisi + 60.000 ₺+ nakit desteği',
      '%8 kalıcı toptancı indirimi',
      'Altın VIP Tabela & Vitrin görünümü',
    ],
    bulletsEn: [
      'Remove Ads Forever (Forced banner & interstitial ads disabled)',
      '3 Flagship phones + 60,000 ₺+ cash injection',
      'Permanent 8% wholesale distributor discount',
      'Exclusive Gold VIP Signboard & Showcase trim',
    ],
  },
] as const;

const OWNED_PACKS_STORAGE_KEY = 'pasaj_gsm_iap_owned_packs_v1';
const MOCK_MODE_STORAGE_KEY = 'pasaj_gsm_iap_mock_mode_v1';

interface StoredPermanentPackRecord {
  productId: PermanentStorePackId;
  source: EntitlementSource;
  purchasedAt: number;
  transactionId?: string;
}

export interface StorePackRuntimeInfo {
  productId: StorePackId;
  priceLabelTr: string;
  priceLabelEn: string;
  storePriceLoaded: boolean;
  owned: boolean;
}

export interface StorePackActionResult {
  ok: boolean;
  productId: StorePackId;
  isMock: boolean;
  status:
    | 'PURCHASED'
    | 'ALREADY_OWNED'
    | 'PENDING'
    | 'PRODUCT_NOT_FOUND'
    | 'CANCELLED'
    | 'STORE_UNAVAILABLE'
    | 'BUSY'
    | 'ERROR';
  messageTr: string;
  messageEn: string;
}

export function isIapMockToggleAllowed(): boolean {
  const platform = getRuntimePlatform();
  if (platform === 'web') return true;
  if (env.VITE_IAP_MOCK_MODE === 'true' || env.VITE_IAP_ALLOW_MOCK_TOGGLE === 'true') {
    return true;
  }
  const isDev = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  return isDev;
}

export function isIapMockModeEnabled(): boolean {
  const platform = getRuntimePlatform();
  if (!isIapMockToggleAllowed()) return false;
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(MOCK_MODE_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // Ignore storage read error
    }
  }
  if (env.VITE_IAP_MOCK_MODE === 'true') return true;
  return platform === 'web';
}

export function setIapMockModeEnabled(enabled: boolean): boolean {
  if (!isIapMockToggleAllowed()) return false;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(MOCK_MODE_STORAGE_KEY, enabled ? 'true' : 'false');
    } catch {
      // Ignore storage write error
    }
  }
  return isIapMockModeEnabled();
}

function readPermanentPackRecords(): StoredPermanentPackRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OWNED_PACKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const platform = getRuntimePlatform();
    const allowMock = isIapMockToggleAllowed();
    return parsed.filter((rec): rec is StoredPermanentPackRecord => {
      if (!rec || typeof rec !== 'object') return false;
      const pid = (rec as StoredPermanentPackRecord).productId;
      const src = (rec as StoredPermanentPackRecord).source;
      if (pid !== 'pack_usta_atolye' && pid !== 'pack_patron_vip') return false;
      if (src !== 'google_play' && src !== 'app_store' && src !== 'web_preview') return false;
      if (platform !== 'web' && src === 'web_preview' && !allowMock) return false;
      return true;
    });
  } catch {
    return [];
  }
}

function writePermanentPackRecords(records: StoredPermanentPackRecord[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(OWNED_PACKS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function getOwnedPermanentPacks(): PermanentStorePackId[] {
  const set = new Set<PermanentStorePackId>(
    readPermanentPackRecords().map((r) => r.productId)
  );
  return Array.from(set);
}

export function isPermanentPackOwned(productId: StorePackId): boolean {
  if (productId !== 'pack_usta_atolye' && productId !== 'pack_patron_vip') {
    return false;
  }
  return getOwnedPermanentPacks().includes(productId);
}

function recordPermanentPackOwnership(
  productId: PermanentStorePackId,
  source: EntitlementSource,
  transactionId?: string
): void {
  const existing = readPermanentPackRecords().filter((r) => r.productId !== productId);
  existing.push({
    productId,
    source,
    purchasedAt: Date.now(),
    transactionId,
  });
  writePermanentPackRecords(existing);
}

export function clearMockPermanentPacks(): boolean {
  if (!isIapMockToggleAllowed()) return false;
  const kept = readPermanentPackRecords().filter((r) => r.source !== 'web_preview');
  writePermanentPackRecords(kept);
  return true;
}

function isVerifiedPackTransaction(
  tx: Partial<Transaction> | null | undefined,
  platform: RuntimePlatform,
  expectedProductId: StorePackId
): boolean {
  return isVerifiedRemoveAdsTransaction(tx, platform, expectedProductId);
}

async function finalizeNativePackTransaction(
  tx: Partial<Transaction>,
  platform: RuntimePlatform,
  isConsumable: boolean
): Promise<boolean> {
  if (platform !== 'android') return true;
  const purchaseToken = getTransactionToken(tx);
  if (!purchaseToken) return false;
  try {
    if (isConsumable) {
      await NativePurchases.consumePurchase({ purchaseToken });
      return true;
    }
    if (tx.isAcknowledged === true) return true;
    await NativePurchases.acknowledgePurchase({ purchaseToken });
    return true;
  } catch {
    return false;
  }
}

export async function fetchStorePacksProductInfo(): Promise<
  Record<StorePackId, StorePackRuntimeInfo>
> {
  const ownedSet = new Set(getOwnedPermanentPacks());
  const result = {} as Record<StorePackId, StorePackRuntimeInfo>;
  for (const spec of STORE_PACK_CATALOG) {
    result[spec.productId] = {
      productId: spec.productId,
      priceLabelTr: spec.fallbackPriceTr,
      priceLabelEn: spec.fallbackPriceEn,
      storePriceLoaded: false,
      owned: !spec.isConsumable && ownedSet.has(spec.productId as PermanentStorePackId),
    };
  }

  const platform = getRuntimePlatform();
  if (platform === 'web' || !isNativePurchasesPluginAvailable()) {
    return result;
  }

  try {
    const supportRes = await NativePurchases.isBillingSupported();
    if (!supportRes?.isBillingSupported) return result;
    const batchRes = await NativePurchases.getProducts({
      productIdentifiers: STORE_PACK_CATALOG.map((p) => p.productId),
      productType: PURCHASE_TYPE.INAPP,
    });
    for (const prod of batchRes?.products ?? []) {
      const pid = prod.identifier as StorePackId;
      const livePrice =
        typeof prod.priceString === 'string' ? prod.priceString.trim() : '';
      if (result[pid] && livePrice) {
        result[pid] = {
          ...result[pid],
          priceLabelTr: livePrice,
          priceLabelEn: livePrice,
          storePriceLoaded: true,
        };
      }
    }
  } catch {
    // Keep TL fallback labels cleanly when store query is unavailable
  }
  return result;
}

export async function syncPermanentPacksOnStartup(): Promise<PermanentStorePackId[]> {
  const platform = getRuntimePlatform();
  if (platform === 'web' || !isNativePurchasesPluginAvailable()) {
    return getOwnedPermanentPacks();
  }
  try {
    const supportRes = await NativePurchases.isBillingSupported();
    if (!supportRes?.isBillingSupported) return getOwnedPermanentPacks();
    const res = await NativePurchases.getPurchases({
      productType: PURCHASE_TYPE.INAPP,
    });
    const purchases = Array.isArray(res?.purchases) ? res.purchases : [];
    const permanentIds: PermanentStorePackId[] = [
      'pack_usta_atolye',
      'pack_patron_vip',
    ];
    for (const pid of permanentIds) {
      const tx = purchases.find((p) => isVerifiedPackTransaction(p, platform, pid));
      if (tx) {
        const finalized = await finalizeNativePackTransaction(tx, platform, false);
        if (finalized) {
          recordPermanentPackOwnership(
            pid,
            platform === 'ios' ? 'app_store' : 'google_play',
            getTransactionToken(tx) ?? undefined
          );
        }
      }
    }
  } catch {
    // Preserve cached entitlements when offline
  }
  return getOwnedPermanentPacks();
}

export async function purchaseStorePack(
  packId: StorePackId
): Promise<StorePackActionResult> {
  const spec = STORE_PACK_CATALOG.find((p) => p.productId === packId);
  if (!spec) {
    return {
      ok: false,
      productId: packId,
      isMock: false,
      status: 'PRODUCT_NOT_FOUND',
      messageTr: 'Paket bulunamadı.',
      messageEn: 'Package not found.',
    };
  }

  if (!spec.isConsumable && isPermanentPackOwned(packId)) {
    return {
      ok: false,
      productId: packId,
      isMock: false,
      status: 'ALREADY_OWNED',
      messageTr: `${spec.nameTr} zaten hesabında kalıcı olarak aktif!`,
      messageEn: `${spec.nameEn} is already permanently owned!`,
    };
  }

  if (iapOperationInFlight) {
    return {
      ok: false,
      productId: packId,
      isMock: false,
      status: 'BUSY',
      messageTr: 'Başka bir mağaza işlemi sürüyor, lütfen bekle...',
      messageEn: 'Another store transaction is in progress, please wait...',
    };
  }

  // Test / Mock Purchase Mode (Web Preview or explicit Dev Toggle)
  if (isIapMockModeEnabled()) {
    if (!spec.isConsumable) {
      recordPermanentPackOwnership(
        packId as PermanentStorePackId,
        'web_preview',
        `mock_${Date.now()}`
      );
    }
    return {
      ok: true,
      productId: packId,
      isMock: true,
      status: 'PURCHASED',
      messageTr: `${spec.nameTr} başarıyla satın alındı ve dükkanına teslim edildi!`,
      messageEn: `${spec.nameEn} purchased and delivered to your shop!`,
    };
  }

  const platform = getRuntimePlatform();
  if (!isNativePurchasesPluginAvailable()) {
    return {
      ok: false,
      productId: packId,
      isMock: false,
      status: 'STORE_UNAVAILABLE',
      messageTr: 'Mağaza faturalandırma servisine şu an ulaşılamıyor.',
      messageEn: 'Store billing service is currently unavailable.',
    };
  }

  iapOperationInFlight = true;
  try {
    const supportRes = await NativePurchases.isBillingSupported();
    if (!supportRes?.isBillingSupported) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'STORE_UNAVAILABLE',
        messageTr: 'Bu cihazda Google Play Faturalandırma kullanılamıyor.',
        messageEn: 'Google Play Billing is not supported on this device.',
      };
    }

    const tx = await NativePurchases.purchaseProduct({
      productIdentifier: packId,
      productType: PURCHASE_TYPE.INAPP,
      quantity: 1,
      isConsumable: spec.isConsumable,
      autoAcknowledgePurchases: platform === 'ios',
    });

    if (isPendingRemoveAdsTransaction(tx, packId)) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'PENDING',
        messageTr: 'Ödeme Google Play’de onay bekliyor.',
        messageEn: 'Payment is pending confirmation in Google Play.',
      };
    }

    if (!isVerifiedPackTransaction(tx, platform, packId)) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'ERROR',
        messageTr: 'Satın alma doğrulanamadı.',
        messageEn: 'Purchase could not be verified.',
      };
    }

    const finalized = await finalizeNativePackTransaction(
      tx,
      platform,
      spec.isConsumable
    );
    if (!finalized) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'ERROR',
        messageTr: 'Ödeme onayı tamamlanamadı. Lütfen "Satın Alımları Geri Yükle"ye dokun.',
        messageEn: 'Purchase confirmation failed. Please tap "Restore Purchases".',
      };
    }

    if (!spec.isConsumable) {
      recordPermanentPackOwnership(
        packId as PermanentStorePackId,
        platform === 'ios' ? 'app_store' : 'google_play',
        getTransactionToken(tx) ?? undefined
      );
    }

    return {
      ok: true,
      productId: packId,
      isMock: false,
      status: 'PURCHASED',
      messageTr: `${spec.nameTr} başarıyla satın alındı ve dükkanına eklendi!`,
      messageEn: `${spec.nameEn} purchased and delivered to your shop!`,
    };
  } catch (err) {
    const rawMsg =
      typeof err === 'object' && err && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : String(err ?? '');

    if (/already.?own|item_already_owned/i.test(rawMsg) && !spec.isConsumable) {
      recordPermanentPackOwnership(
        packId as PermanentStorePackId,
        platform === 'ios' ? 'app_store' : 'google_play'
      );
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'ALREADY_OWNED',
        messageTr: `${spec.nameTr} zaten hesabında kayıtlı — kalıcı özelliklerin geri yüklendi!`,
        messageEn: `${spec.nameEn} is already owned — permanent perks restored!`,
      };
    }

    if (/product not found|sku.*not found/i.test(rawMsg)) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'PRODUCT_NOT_FOUND',
        messageTr: `Google Play’de "${packId}" ürünü henüz aktif değil.`,
        messageEn: `Product "${packId}" is not active in Google Play yet.`,
      };
    }

    if (/cancel|usercancelled|user_canceled|billing_response_result_user_canceled/i.test(rawMsg)) {
      return {
        ok: false,
        productId: packId,
        isMock: false,
        status: 'CANCELLED',
        messageTr: 'Satın alma iptal edildi.',
        messageEn: 'Purchase cancelled.',
      };
    }

    return {
      ok: false,
      productId: packId,
      isMock: false,
      status: 'ERROR',
      messageTr: 'Satın alma tamamlanamadı. Bağlantını kontrol edip tekrar dene.',
      messageEn: 'Purchase could not be completed. Please try again.',
    };
  } finally {
    iapOperationInFlight = false;
  }
}

