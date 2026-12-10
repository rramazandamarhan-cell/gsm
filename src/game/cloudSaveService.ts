// Firebase Cloud Save Service (Google Sign-In + Firestore /cloudSaves/{uid})
// - Optimized for Firebase Spark (Free Tier): zero unnecessary reads/writes via session existence cache,
//   fingerprint deduplication, and 15-second write cooldown matching firestore.rules
// - Stores player's ShopState as a native Firestore Map (never raw JSON strings)
// - Enforces verbatim firebase-blueprint.json & firestore.rules constraints before writing
// - Zero PII stored in Firestore documents (keyed strictly by Firebase Auth UID)

import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore/lite';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { hydrateShopState, saveShopState } from './engine';
import { readRawNativeBackup } from './nativeBackupService';
import { ShopState } from './types';

const CLOUD_SAVES_COLLECTION = 'cloudSaves';
const CLOUD_SAVE_SCHEMA_VERSION = 8;
const OWNER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
// Matches server-side firestore.rules 15s anti-flood cooldown (+1s clock-skew buffer)
const WRITE_COOLDOWN_MS = 16_000;

// In-memory Spark free-tier caches to avoid redundant billable reads & duplicate writes
const knownSaveExistsByUid = new Map<string, boolean>();
const lastCloudWriteAtByUid = new Map<string, number>();
const lastCloudSummaryByUid = new Map<string, CloudSaveSummary | null>();
const lastSyncedFingerprintByUid = new Map<string, string>();

export interface CloudSaveUser {
  uid: string;
  displayName: string;
  emailVerified: boolean;
}

export interface CloudSaveSummary {
  shopName: string;
  day: number;
  cash: number;
  reputation: number;
  level: number;
  totalPhonesSold: number;
  updatedAtMs: number;
}

export interface CloudSaveActionResult {
  ok: boolean;
  summary?: CloudSaveSummary | null;
  shopState?: ShopState | null;
  skipped?: boolean;
  messageTr: string;
  messageEn: string;
}

export interface SaveShopToCloudOptions {
  /** True for background day-end auto-sync (skips silently if unchanged or within cooldown) */
  auto?: boolean;
}

function toCloudSaveUser(user: User | null): CloudSaveUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: user.displayName?.trim() || user.email?.split('@')[0] || 'Esnaf',
    emailVerified: Boolean(user.emailVerified),
  };
}

export function getCurrentCloudUser(): CloudSaveUser | null {
  return toCloudSaveUser(auth.currentUser);
}

export function hasCheckedCloudSaveInSession(uid: string): boolean {
  return knownSaveExistsByUid.has(uid);
}

export function subscribeCloudAuth(
  cb: (user: CloudSaveUser | null) => void
): () => void {
  return onAuthStateChanged(auth, (firebaseUser) => {
    cb(toCloudSaveUser(firebaseUser));
  });
}

/**
 * Restores the player's career from Android Auto Backup (@capacitor/preferences)
 * when WebView localStorage is empty (for example immediately after uninstall/reinstall).
 */
export async function restoreShopStateFromNativeBackup(): Promise<ShopState | null> {
  const raw = await readRawNativeBackup();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ShopState>;
    const hydrated = hydrateShopState(parsed);
    if (!hydrated) return null;
    saveShopState(hydrated);
    return hydrated;
  } catch {
    return null;
  }
}

/**
 * Recursively converts ShopState into a clean Firestore-native Map/List structure:
 * - Removes undefined properties (Firestore rejects undefined)
 * - Replaces NaN/Infinity with 0
 * - Enforces all firestore.rules array ceilings so documents stay ~20-35KB (Spark 1 GiB safe)
 */
function stripUndefinedForFirestore(value: unknown, depth = 0): unknown {
  if (depth > 14) return null;
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) {
      if (item === undefined) continue;
      out.push(stripUndefinedForFirestore(item, depth + 1));
    }
    return out;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = stripUndefinedForFirestore(v, depth + 1);
    }
    return out;
  }
  return null;
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.trunc(val)));
}

function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

function buildSanitizedCloudPayload(shop: ShopState) {
  const safeShopName = (shop.shopName?.trim() || 'Pasaj GSM').slice(0, 60);
  const safeDay = clampInt(shop.day, 1, 100000);
  const safeCash = clampNum(shop.cash, -1000000000, 1000000000000);
  const safeReputation = clampNum(shop.reputation, 0, 1000);
  const safeLevel = clampInt(shop.level, 1, 1000);
  const safePhonesSold = clampInt(shop.totalPhonesSold, 0, 10000000);

  // Align verbatim with firestore.rules cross-field consistency & array size ceilings
  const compact: ShopState = {
    ...shop,
    shopName: safeShopName,
    day: safeDay,
    cash: safeCash,
    reputation: safeReputation,
    level: safeLevel,
    totalPhonesSold: safePhonesSold,
    lastSavedAt: Date.now(),
    inventory: (shop.inventory ?? []).slice(0, 200),
    soldHistory: (shop.soldHistory ?? []).slice(-40),
    history: (shop.history ?? []).slice(-30),
    reviews: (shop.reviews ?? []).slice(-40),
    feedbackNotes: (shop.feedbackNotes ?? []).slice(0, 15),
    complaintHistory: (shop.complaintHistory ?? []).slice(0, 30),
    installmentHistory: (shop.installmentHistory ?? []).slice(0, 40),
    repairTickets: (shop.repairTickets ?? []).slice(0, 60),
    pendingInstallments: (shop.pendingInstallments ?? []).slice(0, 60),
  };

  const shopStateMap = stripUndefinedForFirestore(compact) as Record<string, unknown>;
  const fingerprint = [
    safeShopName,
    safeDay,
    Math.round(safeCash),
    Math.round(safeReputation),
    safeLevel,
    safePhonesSold,
    compact.inventory.length,
    compact.repairTickets?.length ?? 0,
    compact.pendingInstallments?.length ?? 0,
  ].join('|');

  return {
    safeShopName,
    safeDay,
    safeCash,
    safeReputation,
    safeLevel,
    safePhonesSold,
    shopStateMap,
    fingerprint,
  };
}

function extractSummaryFromDoc(data: Record<string, unknown>): CloudSaveSummary {
  let updatedAtMs = Date.now();
  const rawUpdated = data.updatedAt;
  if (rawUpdated instanceof Timestamp) {
    updatedAtMs = rawUpdated.toMillis();
  } else if (
    rawUpdated &&
    typeof rawUpdated === 'object' &&
    'seconds' in rawUpdated &&
    typeof (rawUpdated as { seconds?: unknown }).seconds === 'number'
  ) {
    updatedAtMs = (rawUpdated as { seconds: number }).seconds * 1000;
  }
  return {
    shopName:
      typeof data.shopName === 'string' && data.shopName.trim()
        ? data.shopName.trim().slice(0, 60)
        : 'Pasaj GSM',
    day: typeof data.day === 'number' ? data.day : 1,
    cash: typeof data.cash === 'number' ? data.cash : 0,
    reputation: typeof data.reputation === 'number' ? data.reputation : 50,
    level: typeof data.level === 'number' ? data.level : 1,
    totalPhonesSold: typeof data.totalPhonesSold === 'number' ? data.totalPhonesSold : 0,
    updatedAtMs,
  };
}

function isPermissionDeniedError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    code === 'permission-denied' ||
    /permission[-_\s]?denied|missing or insufficient permissions/i.test(msg)
  );
}

function isNotFoundError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return code === 'not-found' || /no document to update|not[-_\s]?found/i.test(msg);
}

function isQuotaExceededError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return code === 'resource-exhausted' || /quota exceeded|resource-exhausted/i.test(msg);
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export async function signInCloudSave(): Promise<CloudSaveActionResult> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = toCloudSaveUser(result.user);
    if (!user) {
      return {
        ok: false,
        messageTr: 'Google oturumu başlatılamadı.',
        messageEn: 'Could not start Google session.',
      };
    }
    return {
      ok: true,
      messageTr: `${user.displayName} olarak bağlandın! Bulut kaydın kontrol ediliyor...`,
      messageEn: `Signed in as ${user.displayName}! Checking your cloud save...`,
    };
  } catch (err) {
    const code =
      typeof err === 'object' && err && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        messageTr: 'Google giriş penceresi kapatıldı.',
        messageEn: 'Google sign-in popup was closed.',
      };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        messageTr: 'Tarayıcı açılır pencereyi engelledi. İzin verip tekrar dene.',
        messageEn: 'Browser blocked the sign-in popup. Please allow popups and try again.',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        messageTr: 'İnternet bağlantısı kurulamadı. Bağlantını kontrol edip tekrar dene.',
        messageEn: 'Network unavailable. Please check your connection and try again.',
      };
    }
    return {
      ok: false,
      messageTr: 'Google ile giriş yapılamadı. Lütfen tekrar dene.',
      messageEn: 'Could not sign in with Google. Please try again.',
    };
  }
}

export async function signOutCloudSave(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (uid) {
    knownSaveExistsByUid.delete(uid);
    lastCloudWriteAtByUid.delete(uid);
    lastCloudSummaryByUid.delete(uid);
    lastSyncedFingerprintByUid.delete(uid);
  }
  try {
    await signOut(auth);
  } catch {
    // Ignore sign-out errors
  }
}

export async function saveShopToCloud(
  shop: ShopState,
  options?: SaveShopToCloudOptions
): Promise<CloudSaveActionResult> {
  const user = auth.currentUser;
  if (!user || !OWNER_ID_PATTERN.test(user.uid)) {
    return {
      ok: false,
      messageTr: 'Buluta yedeklemek için önce Google hesabınla giriş yap.',
      messageEn: 'Sign in with Google first to back up to the cloud.',
    };
  }
  if (!user.emailVerified || user.isAnonymous) {
    return {
      ok: false,
      messageTr: 'Bulut kaydı için doğrulanmış bir Google hesabı gerekir.',
      messageEn: 'A verified Google account is required for cloud saves.',
    };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      skipped: options?.auto ? true : undefined,
      messageTr: 'İnternet bağlantısı yok. Çevrimiçi olduğunda tekrar yedekleyebilirsin.',
      messageEn: 'You are offline. Back up again once connected.',
    };
  }

  const {
    safeShopName,
    safeDay,
    safeCash,
    safeReputation,
    safeLevel,
    safePhonesSold,
    shopStateMap,
    fingerprint,
  } = buildSanitizedCloudPayload(shop);

  // Spark Free-Tier Guard 1: Skip duplicate background writes if nothing changed
  if (
    options?.auto &&
    knownSaveExistsByUid.get(user.uid) === true &&
    lastSyncedFingerprintByUid.get(user.uid) === fingerprint
  ) {
    return {
      ok: true,
      skipped: true,
      summary: lastCloudSummaryByUid.get(user.uid) ?? undefined,
      messageTr: 'Bulut kaydın zaten güncel.',
      messageEn: 'Your cloud save is already up to date.',
    };
  }

  // Spark Free-Tier Guard 2: Respect server-side 15s update cooldown without consuming a write or triggering rule error
  const knownExists = knownSaveExistsByUid.get(user.uid);
  const lastWriteAt = lastCloudWriteAtByUid.get(user.uid) ?? 0;
  const elapsedMs = Date.now() - lastWriteAt;
  if (knownExists === true && elapsedMs < WRITE_COOLDOWN_MS) {
    const waitSec = Math.max(1, Math.ceil((WRITE_COOLDOWN_MS - elapsedMs) / 1000));
    return {
      ok: options?.auto ? true : false,
      skipped: true,
      summary: lastCloudSummaryByUid.get(user.uid) ?? undefined,
      messageTr: `Az önce buluta yedeklendi. ${waitSec} sn sonra tekrar yedekleyebilirsin.`,
      messageEn: `Backed up just now. You can back up again in ${waitSec}s.`,
    };
  }

  const docPath = `${CLOUD_SAVES_COLLECTION}/${user.uid}`;
  const saveRef = doc(db, CLOUD_SAVES_COLLECTION, user.uid);

  // Spark Free-Tier Guard 3: Avoid a redundant billable getDoc read when existence is already known in this session
  let exists = knownExists;
  if (exists === undefined) {
    try {
      const existingSnap = await getDoc(saveRef);
      exists = existingSnap.exists();
      knownSaveExistsByUid.set(user.uid, exists);
      if (exists) {
        const existingSummary = extractSummaryFromDoc(
          existingSnap.data() as Record<string, unknown>
        );
        lastCloudSummaryByUid.set(user.uid, existingSummary);
        lastCloudWriteAtByUid.set(user.uid, existingSummary.updatedAtMs);
        const serverElapsed = Date.now() - existingSummary.updatedAtMs;
        if (serverElapsed < WRITE_COOLDOWN_MS) {
          const waitSec = Math.max(1, Math.ceil((WRITE_COOLDOWN_MS - serverElapsed) / 1000));
          return {
            ok: options?.auto ? true : false,
            skipped: true,
            summary: existingSummary,
            messageTr: `Az önce buluta yedeklendi. ${waitSec} sn sonra tekrar yedekleyebilirsin.`,
            messageEn: `Backed up just now. You can back up again in ${waitSec}s.`,
          };
        }
      }
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.GET, docPath);
      }
      if (isQuotaExceededError(err)) {
        return {
          ok: false,
          messageTr: 'Günlük ücretsiz bulut kotası doldu; yarın tekrar sıfırlanacak.',
          messageEn: 'Daily free cloud quota reached; it resets tomorrow.',
        };
      }
      return {
        ok: false,
        messageTr: 'Bulut sunucusuna bağlanılamadı. İnternetini kontrol et.',
        messageEn: 'Could not connect to cloud save server. Check your connection.',
      };
    }
  }

  const mutablePayload = {
    schemaVersion: CLOUD_SAVE_SCHEMA_VERSION,
    shopName: safeShopName,
    day: safeDay,
    cash: safeCash,
    reputation: safeReputation,
    level: safeLevel,
    totalPhonesSold: safePhonesSold,
    shopState: shopStateMap,
    updatedAt: serverTimestamp(),
  };

  const writeSummary: CloudSaveSummary = {
    shopName: safeShopName,
    day: safeDay,
    cash: safeCash,
    reputation: safeReputation,
    level: safeLevel,
    totalPhonesSold: safePhonesSold,
    updatedAtMs: Date.now(),
  };

  try {
    if (!exists) {
      await setDoc(saveRef, {
        ownerId: user.uid,
        ...mutablePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      try {
        await updateDoc(saveRef, mutablePayload);
      } catch (updateErr) {
        // If cloud save was deleted from another device since cache was populated, recreate cleanly
        if (isNotFoundError(updateErr)) {
          await setDoc(saveRef, {
            ownerId: user.uid,
            ...mutablePayload,
            createdAt: serverTimestamp(),
          });
        } else {
          throw updateErr;
        }
      }
    }

    knownSaveExistsByUid.set(user.uid, true);
    lastCloudWriteAtByUid.set(user.uid, writeSummary.updatedAtMs);
    lastCloudSummaryByUid.set(user.uid, writeSummary);
    lastSyncedFingerprintByUid.set(user.uid, fingerprint);

    return {
      ok: true,
      summary: writeSummary,
      messageTr: `Buluta yedeklendi! (Gün ${safeDay})`,
      messageEn: `Backed up to cloud! (Day ${safeDay})`,
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      handleFirestoreError(
        err,
        exists ? OperationType.UPDATE : OperationType.CREATE,
        docPath
      );
    }
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        messageTr: 'Günlük ücretsiz bulut kotası doldu; yarın tekrar sıfırlanacak.',
        messageEn: 'Daily free cloud quota reached; it resets tomorrow.',
      };
    }
    return {
      ok: false,
      messageTr: 'Buluta kaydetme başarısız oldu. Biraz sonra tekrar dene.',
      messageEn: 'Cloud backup failed. Please try again shortly.',
    };
  }
}

export async function loadShopFromCloud(): Promise<CloudSaveActionResult> {
  const user = auth.currentUser;
  if (!user || !OWNER_ID_PATTERN.test(user.uid)) {
    return {
      ok: false,
      summary: null,
      shopState: null,
      messageTr: 'Bulut kaydını okumak için Google hesabınla giriş yap.',
      messageEn: 'Sign in with Google to load your cloud save.',
    };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      summary: lastCloudSummaryByUid.get(user.uid) ?? null,
      shopState: null,
      messageTr: 'İnternet bağlantısı yok. Çevrimiçi olduğunda bulut kaydın kontrol edilecek.',
      messageEn: 'You are offline. Your cloud save will sync when connected.',
    };
  }

  const docPath = `${CLOUD_SAVES_COLLECTION}/${user.uid}`;
  const saveRef = doc(db, CLOUD_SAVES_COLLECTION, user.uid);

  try {
    const snap = await getDoc(saveRef);
    if (!snap.exists()) {
      knownSaveExistsByUid.set(user.uid, false);
      lastCloudSummaryByUid.set(user.uid, null);
      return {
        ok: true,
        summary: null,
        shopState: null,
        messageTr: 'Bu Google hesabında henüz bulut kaydı yok.',
        messageEn: 'No cloud save found on this Google account yet.',
      };
    }

    const data = snap.data() as Record<string, unknown>;
    const summary = extractSummaryFromDoc(data);
    knownSaveExistsByUid.set(user.uid, true);
    lastCloudSummaryByUid.set(user.uid, summary);
    lastCloudWriteAtByUid.set(user.uid, summary.updatedAtMs);

    const rawState = data.shopState as Partial<ShopState> | undefined;
    const hydrated = hydrateShopState(rawState);

    if (!hydrated) {
      return {
        ok: false,
        summary,
        shopState: null,
        messageTr: 'Bulut kaydı okunamadı (geçersiz veri biçimi).',
        messageEn: 'Cloud save could not be loaded (invalid save format).',
      };
    }

    return {
      ok: true,
      summary,
      shopState: hydrated,
      messageTr: `Bulut kaydı bulundu (Gün ${summary.day}).`,
      messageEn: `Cloud save found (Day ${summary.day}).`,
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      handleFirestoreError(err, OperationType.GET, docPath);
    }
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        summary: null,
        shopState: null,
        messageTr: 'Günlük ücretsiz bulut kotası doldu; yarın tekrar sıfırlanacak.',
        messageEn: 'Daily free cloud quota reached; it resets tomorrow.',
      };
    }
    return {
      ok: false,
      summary: null,
      shopState: null,
      messageTr: 'Bulut kaydı sorgulanamadı. İnternet bağlantını kontrol et.',
      messageEn: 'Could not check cloud save. Please check your connection.',
    };
  }
}

export async function deleteCloudSave(): Promise<CloudSaveActionResult> {
  const user = auth.currentUser;
  if (!user || !OWNER_ID_PATTERN.test(user.uid)) {
    return {
      ok: false,
      messageTr: 'Bulut kaydını silmek için Google hesabınla giriş yap.',
      messageEn: 'Sign in with Google to delete your cloud save.',
    };
  }
  if (isBrowserOffline()) {
    return {
      ok: false,
      messageTr: 'İnternet bağlantısı yok. Bağlantını kontrol edip tekrar dene.',
      messageEn: 'You are offline. Check your connection and try again.',
    };
  }

  const docPath = `${CLOUD_SAVES_COLLECTION}/${user.uid}`;
  try {
    await deleteDoc(doc(db, CLOUD_SAVES_COLLECTION, user.uid));
    knownSaveExistsByUid.set(user.uid, false);
    lastCloudWriteAtByUid.delete(user.uid);
    lastCloudSummaryByUid.set(user.uid, null);
    lastSyncedFingerprintByUid.delete(user.uid);
    return {
      ok: true,
      summary: null,
      messageTr: 'Buluttaki oyun kaydın kalıcı olarak silindi.',
      messageEn: 'Your cloud save has been permanently deleted.',
    };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
    return {
      ok: false,
      messageTr: 'Bulut kaydı silinemedi. Lütfen tekrar dene.',
      messageEn: 'Could not delete cloud save. Please try again.',
    };
  }
}
