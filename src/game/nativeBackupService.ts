// Native Android Auto Backup & iOS UserDefaults Mirror Service
// Mirrors the player's local ShopState snapshot into @capacitor/preferences
// (Android SharedPreferences -> CapacitorStorage.xml), which Android Auto Backup
// automatically backs up to Google Drive and restores upon app reinstall.

import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { getRuntimePlatform } from './storeBridge';

const NATIVE_BACKUP_KEY = 'gsm_simulator_native_backup_v8';
const MIRROR_DEBOUNCE_MS = 1200;

let mirrorTimer: number | null = null;
let pendingSerialized: string | null = null;

export function isNativeBackupSupported(): boolean {
  const platform = getRuntimePlatform();
  if (platform === 'web') return false;
  if (typeof Capacitor?.isPluginAvailable === 'function') {
    return Capacitor.isPluginAvailable('Preferences');
  }
  return true;
}

/**
 * Schedules a debounced mirror write to Android SharedPreferences / iOS UserDefaults.
 * Runs only on native runtimes so browser localStorage is never duplicated.
 */
export function scheduleNativeBackupMirror(serializedShopJson: string): void {
  if (!isNativeBackupSupported()) return;
  pendingSerialized = serializedShopJson;
  if (typeof window === 'undefined') return;
  if (mirrorTimer !== null) {
    window.clearTimeout(mirrorTimer);
  }
  mirrorTimer = window.setTimeout(() => {
    mirrorTimer = null;
    void flushNativeBackupNow();
  }, MIRROR_DEBOUNCE_MS);
}

/**
 * Immediately flushes any pending ShopState snapshot into native SharedPreferences.
 */
export async function flushNativeBackupNow(overrideSerialized?: string): Promise<void> {
  if (!isNativeBackupSupported()) return;
  const payload = overrideSerialized ?? pendingSerialized;
  if (!payload) return;
  pendingSerialized = null;
  if (mirrorTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(mirrorTimer);
    mirrorTimer = null;
  }
  try {
    await Preferences.set({
      key: NATIVE_BACKUP_KEY,
      value: payload,
    });
  } catch {
    // Non-blocking native mirror fallback
  }
}

/**
 * Reads the raw ShopState JSON from native SharedPreferences (Android Auto Backup).
 * Returns null on web or if no backup exists.
 */
export async function readRawNativeBackup(): Promise<string | null> {
  if (!isNativeBackupSupported()) return null;
  try {
    const res = await Preferences.get({ key: NATIVE_BACKUP_KEY });
    return typeof res?.value === 'string' && res.value.trim().length > 0
      ? res.value
      : null;
  } catch {
    return null;
  }
}

/**
 * Clears the native SharedPreferences backup when the player explicitly deletes all data.
 */
export async function clearNativeBackup(): Promise<void> {
  pendingSerialized = null;
  if (mirrorTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(mirrorTimer);
    mirrorTimer = null;
  }
  if (!isNativeBackupSupported()) return;
  try {
    await Preferences.remove({ key: NATIVE_BACKUP_KEY });
  } catch {
    // Ignore cleanup errors
  }
}
