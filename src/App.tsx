import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Building2,
  CreditCard,
  Flame,
  Package,
  Pause,
  PlayCircle,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Target,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { AchievementBadgeToast } from './components/AchievementBadgeToast';
import { AdOverlayModal } from './components/AdOverlayModal';
import { AnalyticsModal } from './components/AnalyticsModal';
import { BrandLogo } from './components/BrandLogo';
import { CloudSaveModal } from './components/CloudSaveModal';
import { ComplaintArchiveModal } from './components/ComplaintArchiveModal';
import { CounterView } from './components/CounterView';
import {
  DebtClearedCelebrationData,
  DebtClearedOverlay,
} from './components/DebtClearedOverlay';
import { EsnafDramaModal } from './components/EsnafDramaModal';
import {
  CLASSIFIED_COD_FEE,
  CLASSIFIED_ONSITE_FEE,
  EmpireView,
} from './components/EmpireView';
import { InspectionOverlay } from './components/InspectionOverlay';
import { InstallmentLedgerModal } from './components/InstallmentLedgerModal';
import { MiniRepairModal } from './components/MiniRepairModal';
import { MissionsView } from './components/MissionsView';
import {
  DaySummaryModal,
  EndModal,
  PauseModal,
} from './components/Modals';
import { MorningNewspaperModal } from './components/MorningNewspaperModal';
import { OfflineEarningsModal } from './components/OfflineEarningsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RemoveAdsModal } from './components/RemoveAdsModal';
import { ShopTourOverlay } from './components/ShopTourOverlay';
import { SplashScreen } from './components/SplashScreen';
import {
  ComplianceTab,
  StoreComplianceModal,
} from './components/StoreComplianceModal';
import { StoryIntroModal } from './components/StoryIntroModal';
import {
  resetSeenTabTips,
  TabFirstVisitTip,
} from './components/TabFirstVisitTip';
import { TitleScreen } from './components/TitleScreen';
import { UpgradesView } from './components/UpgradesView';
import { WarrantyCertificateModal } from './components/WarrantyCertificateModal';
import {
  hasUnseenWhatsNew,
  markWhatsNewSeen,
  WhatsNewModal,
} from './components/WhatsNewModal';
import {
  EXPRESS_ACCESSORY_FEE,
  EXPRESS_PHONE_FEE,
  WholesaleView,
} from './components/WholesaleView';
import { BOX_KIT_COST, WorkshopView } from './components/WorkshopView';
import {
  SoftwareRecoveryResultMeta,
} from './components/SoftwareRecoveryModal';
import {
  BRAND_DISTRIBUTORS,
  CAREER_MILESTONES,
  CITY_BRANCHES,
  COSMETIC_DETAIL_COST,
  DAILY_STREAK_REWARDS,
  DEAL_ACCEPTED_LINES,
  DEFECT_CATALOG,
  EARNINGS_BADGE_TIERS,
  LEGACY_PATHS,
  MUSEUM_ITEMS,
  PART_QUALITY_SPECS,
  PHONE_CATALOG,
  PLAYER_OUTFITS,
  RADIO_STATIONS_META,
  SHOP_DECORATIONS,
  SHOP_STAFF,
  SHOP_TIERS,
  SHOP_UPGRADES,
  SHOWCASE_UPGRADE_MAX_LEVEL,
  SPARE_PARTS_CATALOG,
  STAFF_MAX_LEVEL,
  STORE_ACHIEVEMENTS,
  STORY_CHAPTERS,
  VICTORY_CASH_GOAL,
  getShowcaseUpgradeCost,
  getStaffTrainingCost,
  getStaffTrainingDays,
} from './game/catalog';
import {
  BASE_USD_TRY,
  advanceDailyFxRate,
  advanceDailyQuests,
  advanceDayTimers,
  advanceStaffRepairsOnTurn,
  applyBluffOrPitchTactic,
  applyBuyerDisclosureTactic,
  applyDefectLeverage,
  applyEventEffectToEncounter,
  applyLegacyDialogueTactic,
  applyMasterTechEndOfDay,
  applyPosInstallmentTactic,
  applyTeaTactic,
  buildDayHistoryEntry,
  buildDevicePartBreakdown,
  buildWittyEsnafReportNote,
  calculateMarketValue,
  calculateMasterDelegateCost,
  calculatePrestige,
  calculateSaleTax,
  checkVictoryCondition,
  clearSavedShopState,
  computeInstallmentSplit,
  computeOfflineEarnings,
  countClaimableRewards,
  createAccessoryBuyerEncounter,
  createBuyerEncounter,
  createEmptyDayStats,
  createInitialShopState,
  createSellerEncounter,
  createTradeInEncounter,
  detectPlayerPlaystyle,
  evaluateClassifiedHaggle,
  evaluateCrossSellPitch,
  evaluatePlayerOffer,
  evaluatePostPurchaseSurprise,
  evaluateRepairAccident,
  executePrestigeReset,
  formatFxIndexValue,
  formatTRY,
  generateBrandNewPhone,
  generateCertificateNumber,
  generateCorporateFleetOrder,
  generateCustomerReview,
  generateDailyAuctionLots,
  generateDailyMarketFluctuation,
  generateDailyQueue,
  generateDailyQuests,
  generateDailyWholesaleStock,
  generateFlashWholesaleDeal,
  generateNeighborConsignmentOffer,
  generateOnlineClassifieds,
  generateShippingOrders,
  generateSpecialCustomerOrder,
  generateSundayKermes,
  generateWeeklyChallenges,
  getAccessorySpec,
  getAccessoryWholesaleCost,
  getCrossSellBonusChance,
  getDailyRent,
  getDailyStaffWages,
  getDailyUtilityBill,
  getEffectiveLoanTerms,
  getEffectiveSparePartPrice,
  getEmergencyArtisanLoanOffer,
  getInstallmentPlanSpec,
  getLevelFromXp,
  InstallmentPlanDays,
  getLevelUpBonusCash,
  getMasterCraftBonusPercent,
  getMasterTechSpecs,
  getMilestoneCurrentValue,
  getMultiRepairCost,
  getNeighborBorrowPartCost,
  getPrestigePointsEarned,
  getQuickRepairExpressFee,
  applyStorePackReward,
  getRepairCostWithStock,
  getRepairSpeedMultiplier,
  getScrapSaleValue,
  getShopRank,
  getShowcaseCapacity,
  getSparePartForDefect,
  getStoryChapterCurrentValue,
  getStreakBonusCash,
  getWeekdayInfo,
  getWeeklyCycleInfo,
  getWholesaleCreditUsed,
  getWholesaleLeadDays,
  getWholesaleTrustDiscountPct,
  hasAccessoryLicense,
  hasBrandNewLicense,
  hasPatronVipPack,
  inspectPhoneCategory,
  isWeekendFairDay,
  isAccessoryUnlocked,
  loadShopState,
  maybeTriggerRandomStoreEvent,
  pickDailyNewspaper,
  pickDailyWholesaleDiscountBrand,
  PRESTIGE_PERKS,
  processEmpireEndOfDay,
  roundPrice,
  saveShopState,
  simulateEndOfDayAccessorySales,
  tickMarketSupplyWave,
  tickRivalFlashSnatch,
  updateNeighborhoodGossip,
} from './game/engine';
import {
  AD_PACING_RULES,
  ActiveWebAdSession,
  hideBannerAd,
  initializeAdService,
  maybeShowEndOfDayInterstitial,
  normalizeAdState,
  registerAdStatusListener,
  registerWebAdOverlayListener,
  removeBannerAd,
  showBannerAd,
  showRewardedAd,
  subscribeBannerHeight,
  warmInterstitialIfEligible,
} from './game/adService';
import {
  isAdsRemoved,
  PermanentStorePackId,
  StorePackId,
  syncPermanentPacksOnStartup,
  syncRemoveAdsEntitlementOnStartup,
} from './game/iapService';
import {
  CloudSaveSummary,
  CloudSaveUser,
  getCurrentCloudUser,
  loadShopFromCloud,
  restoreShopStateFromNativeBackup,
  saveShopToCloud,
  subscribeCloudAuth,
} from './game/cloudSaveService';
import { flushNativeBackupNow } from './game/nativeBackupService';
import {
  advanceDramaProgress,
  applyDramaChoice,
  maybeTriggerMorningDrama,
  tickDramaOnNewDay,
} from './game/esnafDrama';
import { soundFX } from './game/sound';
import {
  initNativeAppChrome,
  requestNativeStoreReview,
  triggerHaptic,
} from './game/storeBridge';
import {
  AccessoryId,
  AchievementBadgeNotification,
  BankLoanOffer,
  BranchId,
  CustomerComplaintRecord,
  DailyQuestKind,
  DecorationId,
  DefectId,
  FloatingFeedback,
  GameScreen,
  InspectionCategory,
  InspectionOverlayData,
  LegacyPathId,
  MuseumItemId,
  NegotiationTone,
  OfflineEarningsSummary,
  OutfitId,
  PartQualityTier,
  PendingWholesaleOrder,
  PhoneDevice,
  PhoneModelSpec,
  PrestigePerkId,
  RadioStationId,
  RepairQuality,
  RepairTicket,
  ShopSignColor,
  ShopState,
  ShopTab,
  ShopTier,
  SoldPhoneRecord,
  SparePartId,
  StaffId,
  WholesaleCreditTab,
  StaffRepairJob,
  TimedProject,
  UpgradeId,
} from './game/types';

import { getLocalizedAccessory, useLanguage } from './game/i18n';

interface ActiveMiniRepairJob {
  mode: 'INVENTORY' | 'EXPRESS' | 'TICKET' | 'WARRANTY';
  phone: PhoneDevice;
  defectIds: DefectId[];
  cost: number;
  partQuality?: PartQualityTier;
  ticketId?: string;
  isRushPickup?: boolean;
}

const CATEGORY_LABELS: Record<InspectionCategory, string> = {
  screen: 'Ekran & Kasa Ekspertizi',
  battery: 'Pil & Devir Ekspertizi',
  imei: 'IMEI & BTK Sorgusu',
  hardware: 'Sıvı & Sensör Analizi',
};

export default function App() {
  const { lang, setLang, bi } = useLanguage();
  const [showSplash, setShowSplash] = useState(true);
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [savedSnapshot, setSavedSnapshot] = useState<ShopState | null>(() =>
    loadShopState()
  );
  const [shop, setShop] = useState<ShopState>(() => createInitialShopState());
  const [activeTab, setActiveTab] = useState<ShopTab>('COUNTER');
  const [muted, setMuted] = useState(false);
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([]);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  // Framer Motion Inspection Magnifier + HATA Overlay state
  const [inspectionOverlay, setInspectionOverlay] =
    useState<InspectionOverlayData | null>(null);

  // Interactive Multi-Defect Mini-Repair Modal state
  const [miniRepairJob, setMiniRepairJob] = useState<ActiveMiniRepairJob | null>(
    null
  );

  // Mid-day overlays for re-reading Morning Newspaper, live D3 Analytics, Store Compliance & Offline Idle Earnings
  const [showNewspaperReview, setShowNewspaperReview] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showLegacyModal, setShowLegacyModal] = useState(false);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [showComplaintArchive, setShowComplaintArchive] = useState(false);
  const [showInstallmentLedger, setShowInstallmentLedger] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [unseenWhatsNew, setUnseenWhatsNew] = useState<boolean>(() =>
    hasUnseenWhatsNew()
  );
  const handleCloseWhatsNew = useCallback(() => {
    markWhatsNewSeen();
    setUnseenWhatsNew(false);
    setShowWhatsNew(false);
  }, []);

  useEffect(() => {
    if (
      !showSplash &&
      screen === 'TITLE_MENU' &&
      !showComplianceModal &&
      unseenWhatsNew
    ) {
      setShowWhatsNew(true);
    }
  }, [showSplash, screen, showComplianceModal, unseenWhatsNew]);
  const [activeWarrantyModal, setActiveWarrantyModal] = useState<{
    record: SoldPhoneRecord;
    mode: 'HANDOVER' | 'INSPECT';
  } | null>(null);
  const [complianceInitialTab, setComplianceInitialTab] =
    useState<ComplianceTab>('SETTINGS');
  const [complianceInitialLegal, setComplianceInitialLegal] = useState<
    'privacy' | 'terms'
  >('privacy');
  const openComplianceModal = useCallback(
    (tab: ComplianceTab = 'SETTINGS', legal: 'privacy' | 'terms' = 'privacy') => {
      setComplianceInitialTab(tab);
      setComplianceInitialLegal(legal);
      setShowComplianceModal(true);
    },
    []
  );
  const [offlineSummary, setOfflineSummary] =
    useState<OfflineEarningsSummary | null>(null);
  const [activeWebAd, setActiveWebAd] = useState<ActiveWebAdSession | null>(null);
  const [inspectingActiveDrama, setInspectingActiveDrama] = useState(false);
  const [manualTourOpen, setManualTourOpen] = useState(false);
  const [tabTipsResetSignal, setTabTipsResetSignal] = useState(0);
  const [debtClearedOverlay, setDebtClearedOverlay] =
    useState<DebtClearedCelebrationData | null>(null);
  const lastDramaStingerKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const drama = shop.activeDrama;
    if (
      screen !== 'PLAYING' ||
      !drama ||
      drama.phase === 'ACTIVE_QUEST'
    ) {
      return;
    }
    const key = `${drama.dramaId}:${drama.startedDay}:${drama.phase}`;
    if (lastDramaStingerKeyRef.current !== key) {
      lastDramaStingerKeyRef.current = key;
      if (drama.phase === 'RESOLVED_SUCCESS') {
        soundFX.playQuestClaim();
      } else {
        soundFX.playDramaStinger();
      }
    }
  }, [screen, shop.activeDrama]);

  const handleSelectDramaChoice = (choiceId: string) => {
    soundFX.playClick();
    setShop((prev) => applyDramaChoice(prev, choiceId));
    setInspectingActiveDrama(false);
  };

  const handleDismissResolvedDrama = () => {
    setShop((prev) => ({
      ...prev,
      activeDrama: null,
    }));
    setInspectingActiveDrama(false);
  };

  const [bannerHeight, setBannerHeight] = useState(0);
  const [adsRemoved, setAdsRemoved] = useState<boolean>(() => isAdsRemoved());
  const [showRemoveAdsModal, setShowRemoveAdsModal] = useState(false);
  const [cloudUser, setCloudUser] = useState<CloudSaveUser | null>(() =>
    getCurrentCloudUser()
  );
  const [cloudSummary, setCloudSummary] = useState<CloudSaveSummary | null>(null);
  const [showCloudSaveModal, setShowCloudSaveModal] = useState(false);
  const lastCloudAutoSyncKeyRef = useRef<string | null>(null);
  const shopRef = useRef<ShopState>(shop);
  const screenRef = useRef<GameScreen>(screen);
  shopRef.current = shop;
  screenRef.current = screen;

  useEffect(() => {
    registerWebAdOverlayListener(setActiveWebAd);
    const unsubBanner = subscribeBannerHeight(setBannerHeight);
    void initNativeAppChrome();
    void initializeAdService();
    let mounted = true;
    const syncEntitlement = () => {
      void syncRemoveAdsEntitlementOnStartup().then((entitled) => {
        if (!mounted) return;
        const effectiveAdsRemoved = entitled || isAdsRemoved();
        setAdsRemoved(effectiveAdsRemoved);
        if (effectiveAdsRemoved) {
          void removeBannerAd();
        }
      });
      void syncPermanentPacksOnStartup().then((packs) => {
        if (!mounted || packs.length === 0) return;
        if (packs.includes('pack_patron_vip')) {
          setAdsRemoved(true);
          void removeBannerAd();
        }
        setShop((prev) => {
          const merged = Array.from(
            new Set<PermanentStorePackId>([...(prev.ownedIapPacks ?? []), ...packs])
          );
          const nextVip =
            Boolean(prev.vipStoreThemeEnabled) || merged.includes('pack_patron_vip');
          if (
            merged.length === (prev.ownedIapPacks?.length ?? 0) &&
            nextVip === Boolean(prev.vipStoreThemeEnabled)
          ) {
            return prev;
          }
          return {
            ...prev,
            ownedIapPacks: merged,
            vipStoreThemeEnabled: nextVip,
          };
        });
      });
    };
    syncEntitlement();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncEntitlement();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      registerWebAdOverlayListener(null);
      unsubBanner();
      void hideBannerAd();
    };
  }, []);

  // Synchronous single-claim & in-flight locks for rewarded ad placements
  const [dailyStreakClaiming, setDailyStreakClaiming] = useState(false);
  const dailyStreakClaimLockRef = useRef(false);
  const dailyStreakClaimedKeyRef = useRef<string | null>(null);
  const offlineClaimedKeyRef = useRef<string | null>(null);
  const daySummaryBonusClaimedDayRef = useRef<number | null>(null);
  const cash2xAdLockRef = useRef(false);
  const passive2xAdLockRef = useRef(false);

  // Native Banner lifecycle: show ONLY on clean Title Menu (never overlapping gameplay HUD or modals)
  useEffect(() => {
    if (adsRemoved) {
      void removeBannerAd();
      return;
    }
    const shouldDisplayBanner =
      screen === 'TITLE_MENU' &&
      !showSplash &&
      !showWhatsNew &&
      !showComplianceModal &&
      !showRemoveAdsModal &&
      !showCloudSaveModal &&
      !activeWebAd &&
      !offlineSummary;
    if (shouldDisplayBanner) {
      void showBannerAd();
    } else {
      void hideBannerAd();
    }
  }, [
    adsRemoved,
    screen,
    showSplash,
    showWhatsNew,
    showComplianceModal,
    showRemoveAdsModal,
    showCloudSaveModal,
    activeWebAd,
    offlineSummary,
  ]);

  // Just-In-Time Interstitial Warmup: preload ONLY while serving the final customer of a day
  // that actually qualifies for an end-of-day interstitial (maximizes AdMob Show Rate).
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (shop.dailyQueue.length === 0) return;
    if (shop.currentQueueIndex !== shop.dailyQueue.length - 1) return;
    warmInterstitialIfEligible(shop.day, shop.adState, adsRemoved);
  }, [screen, shop.day, shop.currentQueueIndex, shop.dailyQueue.length, shop.adState, adsRemoved]);

  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 640 && window.innerHeight > window.innerWidth
      : false
  );
  const [portraitHintDismissed, setPortraitHintDismissed] = useState(false);

  const attemptLandscapeLock = useCallback(async (withFullscreen = false) => {
    try {
      if (withFullscreen && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen().catch(() => {});
      }
      const orientation = window.screen.orientation as unknown as {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation?.lock) {
        await orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Some mobile browsers require native APK/PWA context to lock orientation
    }
  }, []);

  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerWidth < 640 && window.innerHeight > window.innerWidth;
      setIsPortraitMobile(portrait);
      if (!portrait) setPortraitHintDismissed(false);
    };
    checkOrientation();
    void attemptLandscapeLock(false);

    const onFirstGesture = () => {
      void attemptLandscapeLock(false);
    };
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      window.removeEventListener('pointerdown', onFirstGesture);
    };
  }, [attemptLandscapeLock]);

  const [badgeQueue, setBadgeQueue] = useState<AchievementBadgeNotification[]>([]);

  const pushBadgeNotification = useCallback(
    (badge: Omit<AchievementBadgeNotification, 'id'>) => {
      const id = `badge_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setBadgeQueue((prev) => [...prev.slice(-4), { ...badge, id }]);
      soundFX.playQuestClaim();
    },
    []
  );

  const dismissCurrentBadge = useCallback(() => {
    setBadgeQueue((prev) => prev.slice(1));
  }, []);

  // Automatically unlock & announce Store Achievements and Earnings Threshold Badges
  useEffect(() => {
    if (screen !== 'PLAYING' && screen !== 'DAY_SUMMARY') return;

    // Silent migration for pre-badge saves so old careers don't spam historical popups
    if (
      shop.unlockedAchievementIds === undefined ||
      shop.unlockedEarningsBadges === undefined
    ) {
      const alreadyAch = STORE_ACHIEVEMENTS.filter((a) => a.check(shop)).map((a) => a.id);
      const peakMetric = Math.max(shop.cash, shop.totalProfitEarned);
      const alreadyEarn = EARNINGS_BADGE_TIERS.filter(
        (t) => peakMetric >= t.threshold
      ).map((t) => t.id);
      setShop((prev) => ({
        ...prev,
        unlockedAchievementIds: prev.unlockedAchievementIds ?? alreadyAch,
        unlockedEarningsBadges: prev.unlockedEarningsBadges ?? alreadyEarn,
      }));
      return;
    }

    const newAchievements = STORE_ACHIEVEMENTS.filter(
      (a) => !shop.unlockedAchievementIds!.includes(a.id) && a.check(shop)
    );
    const peakMetric = Math.max(shop.cash, shop.totalProfitEarned);
    const newEarnings = EARNINGS_BADGE_TIERS.filter(
      (t) => !shop.unlockedEarningsBadges!.includes(t.id) && peakMetric >= t.threshold
    );

    if (newAchievements.length === 0 && newEarnings.length === 0) return;

    setShop((prev) => ({
      ...prev,
      unlockedAchievementIds: [
        ...(prev.unlockedAchievementIds ?? []),
        ...newAchievements.map((a) => a.id),
      ],
      unlockedEarningsBadges: [
        ...(prev.unlockedEarningsBadges ?? []),
        ...newEarnings.map((t) => t.id),
      ],
    }));

    for (const tier of newEarnings) {
      pushBadgeNotification({
        kicker: 'KAZANÇ EŞİĞİ ROZETİ',
        title: tier.title,
        subtitle: tier.subtitle,
        accent: 'gold',
        icon: 'coins',
      });
    }
    for (const ach of newAchievements) {
      pushBadgeNotification({
        kicker: `BAŞARIM ROZETİ · +${ach.points}P`,
        title: ach.title,
        subtitle: ach.description,
        accent: 'sky',
        icon: 'trophy',
      });
    }
  }, [shop, screen, pushBadgeNotification]);

  const pushFeedback = useCallback(
    (text: string, tone: FloatingFeedback['tone'] = 'amber') => {
      const id = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setFeedbacks((prev) => [...prev.slice(-3), { id, text, tone }]);
      window.setTimeout(() => {
        setFeedbacks((prev) => prev.filter((item) => item.id !== id));
      }, 1550);
    },
    []
  );

  const handleRemoveAdsEntitlementChanged = useCallback(
    (nextAdsRemoved: boolean) => {
      setAdsRemoved(nextAdsRemoved);
      if (nextAdsRemoved) {
        void removeBannerAd();
        pushFeedback(
          'Reklamları Kalıcı Kaldır aktif! Zorunlu banner ve gün sonu geçiş reklamları kapatıldı.',
          'positive'
        );
      }
    },
    [pushFeedback]
  );

  const handlePermanentPacksSynced = useCallback(
    (packs: PermanentStorePackId[]) => {
      if (packs.includes('pack_patron_vip')) {
        setAdsRemoved(true);
        void removeBannerAd();
      }
      setShop((prev) => ({
        ...prev,
        ownedIapPacks: packs,
        vipStoreThemeEnabled: packs.includes('pack_patron_vip'),
      }));
      setSavedSnapshot((prev) =>
        prev
          ? {
              ...prev,
              ownedIapPacks: packs,
              vipStoreThemeEnabled: packs.includes('pack_patron_vip'),
            }
          : prev
      );
    },
    []
  );

  const handleStorePackPurchased = useCallback(
    (packId: StorePackId) => {
      const targetState =
        screenRef.current === 'TITLE_MENU' && savedSnapshot
          ? savedSnapshot
          : shopRef.current;
      // Guard against duplicating one-time VIP crate rewards if already delivered in this career
      if (
        packId === 'pack_patron_vip' &&
        targetState.ownedIapPacks?.includes('pack_patron_vip')
      ) {
        setAdsRemoved(true);
        void removeBannerAd();
        return {
          summaryTr:
            'Patron VIP Paketi zaten bu kariyerde aktif!',
          summaryEn:
            'Boss VIP Dealer Pack is already active in this career!',
        };
      }
      const outcome = applyStorePackReward(targetState, packId);
      if (packId === 'pack_patron_vip') {
        setAdsRemoved(true);
        void removeBannerAd();
      }
      setShop(outcome.nextState);
      if (screenRef.current === 'TITLE_MENU' && savedSnapshot) {
        setSavedSnapshot(outcome.nextState);
      }
      saveShopState(outcome.nextState);
      triggerHaptic(targetState.hapticsEnabled, 'success');
      pushFeedback(
        lang === 'en' ? outcome.summaryEn : outcome.summaryTr,
        'positive'
      );
      return {
        summaryTr: outcome.summaryTr,
        summaryEn: outcome.summaryEn,
        bonusRareWon: outcome.bonusRareWon,
      };
    },
    [lang, pushFeedback, savedSnapshot]
  );

  const handleRestoreCloudShop = useCallback(
    (restored: ShopState) => {
      saveShopState(restored);
      setSavedSnapshot(restored);
      setShop(restored);
      setShowCloudSaveModal(false);
      pushFeedback(`Bulut kaydı yüklendi! (Gün ${restored.day})`, 'positive');
    },
    [pushFeedback]
  );

  // Layer 1 (Android Auto Backup): on reinstall, if localStorage is empty, restore from native SharedPreferences mirror
  useEffect(() => {
    if (loadShopState()) return;
    let mounted = true;
    void restoreShopStateFromNativeBackup().then((restored) => {
      if (!mounted || !restored) return;
      setSavedSnapshot(restored);
      setShop(restored);
      pushFeedback(`Otomatik yedek geri yüklendi! (Gün ${restored.day})`, 'positive');
    });
    return () => {
      mounted = false;
    };
  }, [pushFeedback]);

  // Flush native backup mirror immediately when the app goes to background during active gameplay
  useEffect(() => {
    const handleBackgroundFlush = () => {
      if (
        document.visibilityState === 'hidden' &&
        screenRef.current !== 'TITLE_MENU'
      ) {
        void flushNativeBackupNow(
          JSON.stringify({
            ...shopRef.current,
            lastSavedAt: Date.now(),
          })
        );
      }
    };
    document.addEventListener('visibilitychange', handleBackgroundFlush);
    return () => {
      document.removeEventListener('visibilitychange', handleBackgroundFlush);
    };
  }, []);

  // Layer 2 (Firebase Cloud Save): observe Google Auth & auto-restore on fresh install if signed in
  useEffect(() => {
    let active = true;
    const unsub = subscribeCloudAuth((user) => {
      if (!active) return;
      setCloudUser(user);
      if (!user) {
        setCloudSummary(null);
        return;
      }
      void loadShopFromCloud().then((res) => {
        if (!active) return;
        if (res.ok && res.summary) {
          setCloudSummary(res.summary);
          if (!loadShopState() && res.shopState) {
            saveShopState(res.shopState);
            setSavedSnapshot(res.shopState);
            setShop(res.shopState);
            pushFeedback(
              `Bulut kaydı otomatik geri yüklendi! (Gün ${res.shopState.day})`,
              'positive'
            );
          }
        }
      });
    });
    return () => {
      active = false;
      unsub();
    };
  }, [pushFeedback]);

  // Automatic end-of-day cloud & native backup sync when each day finishes
  useEffect(() => {
    if (screen !== 'DAY_SUMMARY') return;
    void flushNativeBackupNow(
      JSON.stringify({
        ...shop,
        lastSavedAt: Date.now(),
      })
    );
    if (!cloudUser) return;
    const syncKey = `${cloudUser.uid}:${shop.day}`;
    if (lastCloudAutoSyncKeyRef.current === syncKey) return;
    lastCloudAutoSyncKeyRef.current = syncKey;
    void saveShopToCloud(shop, { auto: true }).then((res) => {
      if (res.ok && res.summary) {
        setCloudSummary(res.summary);
      }
    });
  }, [screen, shop, cloudUser]);

  useEffect(() => {
    // Keep ad failures silent so players never see intrusive error notices when an ad cannot fill
    registerAdStatusListener(null);
    return () => {
      registerAdStatusListener(null);
    };
  }, []);

  const applyXpGain = useCallback(
    (state: ShopState, xpDelta: number): ShopState => {
      if (xpDelta <= 0) return state;
      const pacedDelta = Math.max(4, Math.round(xpDelta * 0.55));
      const crmBoosted = state.upgrades.includes('cloud_crm')
        ? Math.round(pacedDelta * 1.15)
        : pacedDelta;
      const prestigeXpBoosted = (state.prestigePerks ?? []).includes('vip_network')
        ? Math.round(crmBoosted * 1.3)
        : crmBoosted;
      const nextXp = state.xp + prestigeXpBoosted;
      const nextLevel = getLevelFromXp(nextXp);
      if (nextLevel > state.level) {
        let bonusCash = 0;
        for (let lv = state.level + 1; lv <= nextLevel; lv += 1) {
          bonusCash += getLevelUpBonusCash(lv);
        }
        window.setTimeout(() => {
          soundFX.playDayComplete();
          pushFeedback(
            `SEVİYE ATLADIN! Sv.${nextLevel} (+${formatTRY(bonusCash)} Bonus)`,
            'positive'
          );
          pushBadgeNotification({
            kicker: `ESNAF SEVİYE ${nextLevel}`,
            title: `+${formatTRY(bonusCash)} Seviye Bonusu!`,
            subtitle: 'Pasajdaki ustalığın ve kasa itibarın yükseldi!',
            accent: 'gold',
            icon: 'trophy',
          });
        }, 260);
        return {
          ...state,
          xp: nextXp,
          level: nextLevel,
          cash: state.cash + bonusCash,
          todayStats: {
            ...state.todayStats,
            questRewards: state.todayStats.questRewards + bonusCash,
          },
        };
      }
      return {
        ...state,
        xp: nextXp,
        level: nextLevel,
      };
    },
    [pushBadgeNotification, pushFeedback]
  );

  const applyQuestProgress = useCallback(
    (state: ShopState, kind: DailyQuestKind, amount = 1): ShopState => {
      const res = advanceDailyQuests(state.dailyQuests, kind, amount);
      const weeklyRes = advanceDailyQuests(state.weeklyChallenges ?? [], kind, amount);
      if (res.newlyReadyTitles.length > 0) {
        window.setTimeout(() => {
          soundFX.playScanOk();
          pushFeedback(
            `Görev Hazır: ${res.newlyReadyTitles[0]} — Ödülünü Topla!`,
            'positive'
          );
        }, 180);
      } else if (weeklyRes.newlyReadyTitles.length > 0) {
        window.setTimeout(() => {
          soundFX.playScanOk();
          pushFeedback(
            `Haftalık Görev Hazır: ${weeklyRes.newlyReadyTitles[0]} — Ödülünü Topla!`,
            'positive'
          );
        }, 220);
      }
      return {
        ...state,
        dailyQuests: res.updatedQuests,
        weeklyChallenges: weeklyRes.updatedQuests,
      };
    },
    [pushFeedback]
  );

  const discoverSpec = (specIds: string[], newId: string): string[] =>
    specIds.includes(newId) ? specIds : [...specIds, newId];

  useEffect(() => {
    if (
      screen === 'PLAYING' ||
      screen === 'MORNING_NEWS' ||
      screen === 'DAY_SUMMARY' ||
      screen === 'PAUSED'
    ) {
      saveShopState(shop);
      setSavedSnapshot(shop);
    }
  }, [shop, screen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (miniRepairJob) {
        if (e.key === 'Escape') setMiniRepairJob(null);
        return;
      }
      if (
        showNewspaperReview ||
        showAnalyticsModal ||
        screen === 'MORNING_NEWS' ||
        screen === 'STORY_INTRO'
      ) {
        return;
      }
      if (inspectionOverlay) {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault();
          setInspectionOverlay(null);
        }
        return;
      }

      if (screen === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (savedSnapshot) {
            soundFX.playClick();
            const idle = computeOfflineEarnings(savedSnapshot);
            setShop(savedSnapshot);
            setActiveTab('COUNTER');
            setScreen('PLAYING');
            if (idle) setOfflineSummary(idle);
          } else {
            soundFX.playCashRegister();
            const fresh = createInitialShopState();
            setShop(fresh);
            setActiveTab('COUNTER');
            setScreen('STORY_INTRO');
          }
        }
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      const isTypingTarget =
        targetEl instanceof HTMLInputElement ||
        targetEl instanceof HTMLTextAreaElement ||
        targetEl instanceof HTMLSelectElement ||
        Boolean(targetEl?.isContentEditable);

      if (e.key === 'Escape') {
        if (activeWarrantyModal) {
          soundFX.playClick();
          setActiveWarrantyModal(null);
        } else if (showComplaintArchive) {
          soundFX.playClick();
          setShowComplaintArchive(false);
        } else if (inspectingActiveDrama) {
          soundFX.playClick();
          setInspectingActiveDrama(false);
        } else if (showComplianceModal) {
          soundFX.playClick();
          setShowComplianceModal(false);
        } else if (showAnalyticsModal) {
          soundFX.playClick();
          setShowAnalyticsModal(false);
        } else if (showNewspaperReview) {
          soundFX.playClick();
          setShowNewspaperReview(false);
        } else if (screen === 'PLAYING') {
          soundFX.playClick();
          setScreen('PAUSED');
        } else if (screen === 'PAUSED') {
          soundFX.playClick();
          setScreen('PLAYING');
        }
        return;
      }

      if (
        isTypingTarget ||
        activeWarrantyModal ||
        showComplaintArchive ||
        inspectingActiveDrama ||
        showComplianceModal ||
        showAnalyticsModal ||
        showNewspaperReview ||
        miniRepairJob
      ) {
        return;
      }

      if (screen === 'PLAYING') {
        if (e.key === '1') {
          soundFX.playClick();
          setActiveTab('COUNTER');
        } else if (e.key === '2') {
          soundFX.playClick();
          setActiveTab('WORKSHOP');
        } else if (e.key === '3') {
          soundFX.playClick();
          setActiveTab('WHOLESALE');
        } else if (e.key === '4') {
          soundFX.playClick();
          setActiveTab('EMPIRE');
        } else if (e.key === '5') {
          soundFX.playClick();
          setActiveTab('MISSIONS');
        } else if (e.key === '6') {
          soundFX.playClick();
          setActiveTab('UPGRADES');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    savedSnapshot,
    miniRepairJob,
    inspectionOverlay,
    activeWarrantyModal,
    showComplaintArchive,
    inspectingActiveDrama,
    showNewspaperReview,
    showAnalyticsModal,
    showComplianceModal,
  ]);

  const handleStartNew = () => {
    soundFX.playCashRegister();
    clearSavedShopState();
    const fresh = createInitialShopState();
    dailyStreakClaimLockRef.current = false;
    dailyStreakClaimedKeyRef.current = null;
    offlineClaimedKeyRef.current = null;
    daySummaryBonusClaimedDayRef.current = null;
    setDailyStreakClaiming(false);
    setShop(fresh);
    setSavedSnapshot(fresh);
    setActiveTab('COUNTER');
    setShowNewspaperReview(false);
    setShowAnalyticsModal(false);
    setOfflineSummary(null);
    setScreen('STORY_INTRO');
  };

  const handleContinue = () => {
    if (!savedSnapshot) {
      handleStartNew();
      return;
    }
    soundFX.playClick();
    offlineClaimedKeyRef.current = null;
    daySummaryBonusClaimedDayRef.current = null;
    const idle = computeOfflineEarnings(savedSnapshot);
    setShop(savedSnapshot);
    setActiveTab('COUNTER');
    setScreen('PLAYING');
    if (idle) {
      setOfflineSummary(idle);
    }
  };

  const consume2xCashMultiplier = (prev: ShopState, baseExtraCash: number) => {
    const ad = normalizeAdState(prev.adState, prev.day);
    if (
      ad.cashMultiplier !== 2 ||
      ad.cashMultiplierDealsLeft <= 0 ||
      baseExtraCash <= 0
    ) {
      return {
        extraCash: 0,
        remainingDeals: ad.cashMultiplierDealsLeft,
        nextAdState: ad,
      };
    }
    const remainingDeals = Math.max(0, ad.cashMultiplierDealsLeft - 1);
    const extraCash = Math.round(baseExtraCash);
    return {
      extraCash,
      remainingDeals,
      nextAdState: {
        ...ad,
        cashMultiplier: (remainingDeals > 0 ? 2 : 1) as 1 | 2,
        cashMultiplierDealsLeft: remainingDeals,
      },
    };
  };

  const handleActivate2xCashAd = async () => {
    if (cash2xAdLockRef.current) return;
    const ad = normalizeAdState(shop.adState, shop.day);
    if (ad.cashMultiplier === 2 && ad.cashMultiplierDealsLeft > 0) {
      pushFeedback(
        bi(
          `2x Para Çarpanı zaten aktif! Kalan: ${ad.cashMultiplierDealsLeft} işlem.`,
          `2x Cash Multiplier already active! ${ad.cashMultiplierDealsLeft} deals left.`
        ),
        'amber'
      );
      return;
    }
    cash2xAdLockRef.current = true;
    try {
      soundFX.playClick();
      const dealsGrant = AD_PACING_RULES.cashMultiplierDealsGrant;
      const completed = await showRewardedAd({
        placement: 'CASH_2X_MULTIPLIER_REWARDED',
        rewardLabelTr: `2x Para Çarpanı (${dealsGrant} İşlem Boyunca)`,
        rewardLabelEn: `2x Cash Multiplier (Next ${dealsGrant} Deals)`,
        detailTr: `Kısa bir ödüllü reklam izleyerek sonraki ${dealsGrant} telefon satışı, acil tamir veya aksesuar işleminde kazancını 2x çarpanla artırmak istiyor musun?`,
        detailEn: `Watch a short rewarded ad to boost your next ${dealsGrant} phone sales, express repairs, or accessory deals with a 2x cash multiplier?`,
        multiplierBadge: `2x · ${dealsGrant} İŞLEM`,
      });
      if (!completed) return;
      soundFX.playCashRegister();
      triggerHaptic(shop.hapticsEnabled, 'success');
      pushFeedback(
        bi(
          `⚡ 2x Para Çarpanı Aktif! Sonraki ${dealsGrant} işlemde kazancın katlanacak!`,
          `⚡ 2x Cash Multiplier Active! Boosted earnings for your next ${dealsGrant} deals!`
        ),
        'positive'
      );
      setShop((prev) => {
        const curAd = normalizeAdState(prev.adState, prev.day);
        if (curAd.cashMultiplier === 2 && curAd.cashMultiplierDealsLeft > 0) {
          return prev;
        }
        return {
          ...prev,
          adState: {
            ...curAd,
            cashMultiplier: 2,
            cashMultiplierDealsLeft: dealsGrant,
            totalRewardedAdsWatched: curAd.totalRewardedAdsWatched + 1,
          },
        };
      });
    } finally {
      cash2xAdLockRef.current = false;
    }
  };

  const handleActivatePassive2xAd = async () => {
    if (passive2xAdLockRef.current) return;
    const requestDay = shop.day;
    const curAd = normalizeAdState(shop.adState, requestDay);
    if (curAd.passiveIncome2xDay === requestDay) return;
    passive2xAdLockRef.current = true;
    try {
      soundFX.playClick();
      const completed = await showRewardedAd({
        placement: 'PASSIVE_INCOME_2X_REWARDED',
        rewardLabelTr: `Gün ${requestDay} Pasif Gelir 2x Çarpanı`,
        rewardLabelEn: `Day ${requestDay} 2x Daily Passive Income`,
        detailTr:
          'Kısa bir ödüllü reklam izleyerek bugünün şube, müze ve pasif gelirini gün sonunda 2 katı olarak kasaya yatırmak istiyor musun?',
        detailEn:
          "Watch a short rewarded ad to double today's branch, museum, and passive income at end of day?",
        multiplierBadge: '2x PASİF',
      });
      if (!completed) return;
      soundFX.playCashRegister();
      triggerHaptic(shop.hapticsEnabled, 'success');
      pushFeedback(
        bi(
          `⚡ Gün ${requestDay} Pasif Gelir 2x Aktif! Gün sonunda 2 kat gelir yatacak.`,
          `⚡ Day ${requestDay} 2x Passive Income Active! Double payout at closing.`
        ),
        'positive'
      );
      setShop((prev) => {
        if (prev.day !== requestDay) return prev;
        const ad = normalizeAdState(prev.adState, prev.day);
        if (ad.passiveIncome2xDay === prev.day) return prev;
        return {
          ...prev,
          adState: {
            ...ad,
            passiveIncome2xDay: prev.day,
            totalRewardedAdsWatched: ad.totalRewardedAdsWatched + 1,
          },
        };
      });
    } finally {
      passive2xAdLockRef.current = false;
    }
  };

  const handleClaimOfflineEarnings = (amount: number, doubled: boolean) => {
    if (!offlineSummary) return;
    const expectedAmount = doubled
      ? offlineSummary.baseCash * 2
      : offlineSummary.baseCash;
    if (!Number.isFinite(amount) || amount <= 0 || amount !== expectedAmount) return;

    const claimKey = `${offlineSummary.minutesAway}:${offlineSummary.baseCash}:${shop.lastSavedAt}`;
    if (offlineClaimedKeyRef.current === claimKey) return;
    offlineClaimedKeyRef.current = claimKey;

    soundFX.playCashRegister();
    pushFeedback(
      doubled
        ? `+${formatTRY(amount)} · 2x Gece Bereketi Kasada!`
        : `+${formatTRY(amount)} · Gece Geliri Kasada!`,
      'positive'
    );
    setShop((prev) => {
      const ad = normalizeAdState(prev.adState, prev.day);
      return {
        ...prev,
        cash: prev.cash + amount,
        lastSavedAt: Date.now(),
        adState: doubled
          ? { ...ad, totalRewardedAdsWatched: ad.totalRewardedAdsWatched + 1 }
          : ad,
        todayStats: {
          ...prev.todayStats,
          branchIncome: (prev.todayStats.branchIncome ?? 0) + amount,
        },
      };
    });
    setOfflineSummary(null);
  };

  const handleToggleMute = () => {
    setMuted(soundFX.toggleMute());
  };

  useEffect(() => {
    soundFX.setAmbientEnabled(Boolean(shop.ambientSoundEnabled));
  }, [shop.ambientSoundEnabled]);

  // Sync Vintage Radio Web Audio engine with shop station & active screen
  useEffect(() => {
    const canPlay =
      (screen === 'PLAYING' || screen === 'MORNING_NEWS' || screen === 'DAY_SUMMARY') &&
      shop.activeDecorations.includes('vintage_radio');
    soundFX.setRadioStation(canPlay ? (shop.radioStation ?? 'OFF') : 'OFF');
  }, [shop.radioStation, shop.activeDecorations, screen]);

  const handleCycleRadio = () => {
    const order: RadioStationId[] = ['OFF', 'ARABESK', 'POP90'];
    const current = shop.radioStation ?? 'OFF';
    const next = order[(order.indexOf(current) + 1) % order.length];
    soundFX.playRadioStaticBurst();
    soundFX.setRadioStation(next);
    const meta = RADIO_STATIONS_META[next];
    if (next === 'OFF') {
      pushFeedback(bi('Eski Pasaj Radyosu kapatıldı.', 'Vintage Radio turned off.'), 'amber');
    } else {
      const sampleTrack = meta.tracks[Math.floor(Math.random() * meta.tracks.length)];
      pushFeedback(`📻 ${meta.freq} ${meta.labelTr} · ${sampleTrack}`, 'positive');
    }
    setShop((prev) => ({ ...prev, radioStation: next }));
  };

  const resetRepairNoLossQuests = (state: ShopState): ShopState => ({
    ...state,
    cleanRepairStreakToday: 0,
    dailyQuests: state.dailyQuests.map((q) =>
      q.kind === 'REPAIR_NO_LOSS' && !q.claimed && q.progress < q.target
        ? { ...q, progress: 0 }
        : q
    ),
    weeklyChallenges: (state.weeklyChallenges ?? []).map((q) =>
      q.kind === 'REPAIR_NO_LOSS' && !q.claimed && q.progress < q.target
        ? { ...q, progress: 0 }
        : q
    ),
  });

  const handleBuySparePart = (
    partId: SparePartId,
    qty: 1 | 5,
    expressDelivery = false
  ) => {
    const spec = SPARE_PARTS_CATALOG.find((p) => p.id === partId);
    if (!spec) return;
    const basePrice = qty === 5 ? spec.pack5Cost : spec.unitCost;
    const partCost = getEffectiveSparePartPrice(
      basePrice,
      shop.dailySparePartPriceMult ?? 1
    );
    const useTicket = expressDelivery && (shop.fastCargoTickets ?? 0) > 0;
    const courierFee = expressDelivery && !useTicket ? 200 : 0;
    const totalCost = partCost + courierFee;
    if (shop.cash < totalCost) return;
    soundFX.playCashRegister();
    const partLabel = lang === 'en' ? spec.nameEn : spec.nameTr;

    if (expressDelivery) {
      pushFeedback(
        useTicket
          ? `🎫 Hızlı Kargo Bileti · -${formatTRY(totalCost)} · +${qty} ${partLabel} Hemen Geldi!`
          : `⚡ Kurye · -${formatTRY(totalCost)} · +${qty} ${partLabel} Hemen Geldi!`,
        'positive'
      );
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - totalCost,
        fastCargoTickets: useTicket
          ? Math.max(0, (prev.fastCargoTickets ?? 0) - 1)
          : prev.fastCargoTickets ?? 0,
        spareParts: {
          screen: prev.spareParts?.screen ?? 0,
          battery: prev.spareParts?.battery ?? 0,
          board_kit: prev.spareParts?.board_kit ?? 0,
          [partId]: (prev.spareParts?.[partId] ?? 0) + qty,
        },
        todayStats: {
          ...prev.todayStats,
          wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
        },
      }));
    } else {
      const cargoOrder: PendingWholesaleOrder = {
        id: `wh_sp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        kind: 'SPARE_PART',
        label: `${qty}x ${spec.nameTr}`,
        daysRemaining: 1,
        totalDays: 1,
        sparePartId: partId,
        quantity: qty,
        wholesaleCost: totalCost,
      };
      pushFeedback(
        `📦 -${formatTRY(totalCost)} · ${qty}x ${partLabel} Kargoya Verildi (1 Gün)!`,
        'positive'
      );
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - totalCost,
        pendingWholesaleOrders: [...(prev.pendingWholesaleOrders ?? []), cargoOrder],
        todayStats: {
          ...prev.todayStats,
          wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
        },
      }));
    }
  };

  const handleDiscloseBuyer = () => {
    if (
      !currentEncounter ||
      currentEncounter.outcome !== 'ACTIVE' ||
      currentEncounter.buyerDisclosed ||
      (currentEncounter.type !== 'BUYER' && currentEncounter.type !== 'TRADE_IN')
    ) {
      return;
    }
    const { updatedEncounter, reputationBonus: reputationDelta } =
      applyBuyerDisclosureTactic(currentEncounter);
    soundFX.playScanOk();
    pushFeedback(
      bi(
        'Dürüst Beyan Verildi (+0.08★ İtibar · Şikayet Kalkanı!)',
        'Honest Disclosure (+0.08★ Rep · Return Shield!)'
      ),
      'positive'
    );
    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = updatedEncounter;
      return {
        ...prev,
        reputation: Math.max(1, Math.min(5, prev.reputation + reputationDelta)),
        dailyQueue: nextQueue,
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + reputationDelta,
        },
      };
    });
  };

  const currentEncounter =
    shop.currentQueueIndex < shop.dailyQueue.length
      ? shop.dailyQueue[shop.currentQueueIndex]
      : null;

  const updateCurrentEncounter = (
    updater: (
      enc: NonNullable<typeof currentEncounter>
    ) => NonNullable<typeof currentEncounter>
  ) => {
    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc) return prev;
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = updater(enc);
      return { ...prev, dailyQueue: nextQueue };
    });
  };

  const handleInspect = (
    category: InspectionCategory,
    silentOverlay = false
  ) => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    const isTradeIn =
      currentEncounter.type === 'TRADE_IN' &&
      Boolean(currentEncounter.tradeInDevice);
    const targetDevice = isTradeIn
      ? currentEncounter.tradeInDevice!
      : currentEncounter.device;

    const wasAllChecked =
      targetDevice.inspected.screen &&
      targetDevice.inspected.battery &&
      targetDevice.inspected.imei &&
      targetDevice.inspected.hardware;

    const { updatedDevice, foundDefects, stolenJustExposed } = inspectPhoneCategory(
      targetDevice,
      category
    );

    const isNowAllChecked =
      updatedDevice.inspected.screen &&
      updatedDevice.inspected.battery &&
      updatedDevice.inspected.imei &&
      updatedDevice.inspected.hardware;

    if (!silentOverlay) {
      // Trigger Framer Motion Magnifying Glass & HATA visual overlay!
      setInspectionOverlay({
        id: `insp_${Date.now()}`,
        category,
        categoryLabel: CATEGORY_LABELS[category],
        deviceName: `${targetDevice.brand} ${targetDevice.model}`,
        foundDefects,
        stolenAlert: stolenJustExposed,
      });

      window.setTimeout(() => {
        if (foundDefects.length > 0 || stolenJustExposed) {
          soundFX.playScanDefect();
          setShakeTrigger((n) => n + 1);
        } else {
          soundFX.playScanOk();
        }
      }, 360);
    } else if (foundDefects.length > 0 || stolenJustExposed) {
      setShakeTrigger((n) => n + 1);
    }

    if (stolenJustExposed) {
      pushFeedback(
        '🚨 BTK ÇALINTI İHBARI! Bu cihaz çalıntı kayıtlı — reddedip ihbar ederek itibar kazan!',
        'negative'
      );
    }

    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc) return prev;
      const nextQueue = [...prev.dailyQueue];
      const nextMessages = stolenJustExposed
        ? [
            ...enc.messages,
            {
              id: `stolen_warn_${Date.now()}`,
              speaker: 'system' as const,
              text: '⚠️ BTK & FATURA KONTROLÜ: Bu cihazın IMEI numarası ÇALINTI/KAYIP ihbarlı! Satın alırsan birkaç gün içinde polis tutanağıyla el konulur. Reddedip ihbar edersen +İtibar kazanırsın!',
              tone: 'danger' as const,
            },
          ]
        : enc.messages;
      nextQueue[prev.currentQueueIndex] = isTradeIn
        ? { ...enc, tradeInDevice: updatedDevice, messages: nextMessages }
        : { ...enc, device: updatedDevice, messages: nextMessages };
      let nextState: ShopState = {
        ...prev,
        dailyQueue: nextQueue,
        discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, updatedDevice.specId),
      };
      if (!wasAllChecked && isNowAllChecked) {
        nextState = applyQuestProgress(nextState, 'INSPECT_FULL', 1);
        nextState = applyXpGain(nextState, 15);
      }
      return nextState;
    });
  };

  const handlePhysicalInspectBonus = () => {
    soundFX.playQuestClaim();
    pushFeedback(
      bi(
        'Dedektif Gözü · Fiziksel Büyüteç Ekspertizi Tamamlandı!',
        'Detective Eye · Physical Loupe Inspection Complete!'
      ),
      'amber'
    );
    setShop((prev) => applyXpGain(prev, 25));
  };

  const handleInspectAll = () => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    const isTradeIn =
      currentEncounter.type === 'TRADE_IN' &&
      Boolean(currentEncounter.tradeInDevice);
    const targetDevice = isTradeIn
      ? currentEncounter.tradeInDevice!
      : currentEncounter.device;

    const wasAllChecked =
      targetDevice.inspected.screen &&
      targetDevice.inspected.battery &&
      targetDevice.inspected.imei &&
      targetDevice.inspected.hardware;

    const stolenJustExposed =
      Boolean(targetDevice.isStolenSuspect) && !targetDevice.stolenExposed;
    const isSeller = currentEncounter.type === 'SELLER';
    const shouldCheckAccount = isSeller && !currentEncounter.accountLockChecked;
    const hadAccountLock = Boolean(targetDevice.accountLocked);
    const sellerCanSignOut =
      hadAccountLock &&
      !targetDevice.isStolenSuspect &&
      currentEncounter.archetypeId !== 'hustler' &&
      Math.random() < 0.58;
    const accountExposedNow = shouldCheckAccount && hadAccountLock && !sellerCanSignOut;
    const updatedDevice: PhoneDevice = {
      ...targetDevice,
      receiptChecked: true,
      stolenExposed: targetDevice.isStolenSuspect ? true : targetDevice.stolenExposed,
      accountLocked: shouldCheckAccount
        ? sellerCanSignOut
          ? false
          : targetDevice.accountLocked
        : targetDevice.accountLocked,
      inspected: { screen: true, battery: true, imei: true, hardware: true },
    };

    setInspectionOverlay({
      id: `insp_all_${Date.now()}`,
      category: 'hardware',
      categoryLabel: 'Pro Tam Ekspertiz + aCloud/FRP Taraması',
      deviceName: `${updatedDevice.brand} ${updatedDevice.model}`,
      foundDefects: updatedDevice.defects,
      stolenAlert: stolenJustExposed,
    });

    window.setTimeout(() => {
      if (updatedDevice.defects.length > 0 || stolenJustExposed || accountExposedNow) {
        soundFX.playScanDefect();
        setShakeTrigger((n) => n + 1);
      } else {
        soundFX.playScanOk();
      }
    }, 360);

    if (stolenJustExposed) {
      pushFeedback(
        '🚨 BTK ÇALINTI İHBARI! Bu cihaz çalıntı kayıtlı — reddedip ihbar ederek itibar kazan!',
        'negative'
      );
    } else if (accountExposedNow) {
      pushFeedback(
        '🔒 Pro Tarayıcı aCloud/FRP kilidi yakaladı! Fiyat -%25 düştü — reddedebilir veya ucuza hurdaya alabilirsin.',
        'amber'
      );
    } else if (shouldCheckAccount && sellerCanSignOut) {
      pushFeedback(
        '✓ Pro Tarayıcı aCloud kilidini fark etti; satıcı tezgahta çıkış yapıp cihazı sıfırladı!',
        'positive'
      );
    }

    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc) return prev;
      const nextQueue = [...prev.dailyQueue];
      const extraMsgs = [...enc.messages];
      if (stolenJustExposed) {
        extraMsgs.push({
          id: `stolen_warn_${Date.now()}`,
          speaker: 'system' as const,
          text: '⚠️ BTK & FATURA KONTROLÜ: Bu cihazın IMEI numarası ÇALINTI/KAYIP ihbarlı! Satın alırsan polis tutanağıyla el konulur. Reddedip ihbar edersen +İtibar kazanırsın!',
          tone: 'danger' as const,
        });
      }
      if (accountExposedNow) {
        extraMsgs.push({
          id: `acloud_warn_${Date.now()}`,
          speaker: 'system' as const,
          text: '🔒 aCloud/FRP KİLİDİ TESPİT EDİLDİ: Satıcı şifreyi hatırlamıyor! Teklif -%25 düştü; reddedebilir veya atölyede satıcıyı aramayı deneyebilirsin.',
          tone: 'warning' as const,
        });
      } else if (shouldCheckAccount && sellerCanSignOut) {
        extraMsgs.push({
          id: `acloud_ok_${Date.now()}`,
          speaker: 'customer' as const,
          text: 'Pardon usta, hesabım açık kalmış! Hemen şifremi girip çıkış yaptım ve sıfırladım.',
          tone: 'positive' as const,
        });
      }
      const nextPrice = accountExposedNow
        ? Math.max(1500, roundPrice(enc.customerPrice * 0.75))
        : enc.customerPrice;
      const nextLimit = accountExposedNow
        ? Math.max(1200, roundPrice(enc.secretLimit * 0.72))
        : enc.secretLimit;
      nextQueue[prev.currentQueueIndex] = isTradeIn
        ? { ...enc, tradeInDevice: updatedDevice, messages: extraMsgs }
        : {
            ...enc,
            device: updatedDevice,
            customerPrice: nextPrice,
            secretLimit: nextLimit,
            accountLockChecked: isSeller ? true : enc.accountLockChecked,
            accountLockExposed: accountExposedNow ? true : enc.accountLockExposed,
            messages: extraMsgs,
          };
      let nextState: ShopState = {
        ...prev,
        dailyQueue: nextQueue,
        discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, updatedDevice.specId),
      };
      if (!wasAllChecked) {
        nextState = applyQuestProgress(nextState, 'INSPECT_FULL', 1);
        nextState = applyXpGain(nextState, 15);
      }
      return nextState;
    });
  };

  const handleUseLeverage = (defectId: DefectId) => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    const prevPrice = currentEncounter.customerPrice;
    const targetDev =
      currentEncounter.type === 'TRADE_IN' && currentEncounter.tradeInDevice
        ? currentEncounter.tradeInDevice
        : currentEncounter.device;
    const def = DEFECT_CATALOG[defectId];
    const caughtLying =
      Boolean(targetDev.sellerClaim) &&
      targetDev.sellerClaimCategory === def.category;

    const updatedEnc = applyDefectLeverage(
      currentEncounter,
      defectId,
      shop.equippedOutfit
    );
    const delta = Math.abs(updatedEnc.customerPrice - prevPrice);

    if (caughtLying) {
      soundFX.playLieCaught();
      triggerHaptic(shop.hapticsEnabled, 'success');
      pushFeedback(
        currentEncounter.type === 'TRADE_IN'
          ? `YALAN YAKALANDI! Fark +${formatTRY(delta)} · 0 Sabır Kaybı!`
          : `YALAN YAKALANDI! Fiyat -${formatTRY(delta)} Kırıldı (0 Sabır Kaybı)!`,
        'positive'
      );
    } else {
      soundFX.playLeverage();
      triggerHaptic(shop.hapticsEnabled, 'medium');
      pushFeedback(
        currentEncounter.type === 'TRADE_IN'
          ? `Takas Kozu Vuruldu! Nakit Fark +${formatTRY(delta)} Arttı!`
          : `Koz Masaya Kondu! Fiyat -${formatTRY(delta)} Kırıldı!`,
        'amber'
      );
    }
    setShakeTrigger((n) => n + 1);
    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = updatedEnc;
      const updated: ShopState = {
        ...prev,
        dailyQueue: nextQueue,
        totalDefectsExposed: prev.totalDefectsExposed + 1,
      };
      return applyQuestProgress(updated, 'USE_LEVERAGE', 1);
    });
  };

  const handleServeTea = () => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE' || currentEncounter.teaServed) {
      return;
    }
    const nextEncounter = applyTeaTactic(
      currentEncounter,
      shop.upgrades,
      shop.staff
    );
    const refused = nextEncounter.moodScore < currentEncounter.moodScore;
    if (refused) {
      soundFX.playCustomerAngry();
      setShakeTrigger((n) => n + 1);
      pushFeedback('Müşteri Çayı Geri Çevirdi!', 'negative');
    } else {
      soundFX.playTea();
      pushFeedback('Çay İkram Edildi · Sabır Arttı', 'positive');
    }
    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc) return prev;
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = nextEncounter;
      const updated: ShopState = {
        ...prev,
        dailyQueue: nextQueue,
        totalTeasServed: refused ? prev.totalTeasServed : prev.totalTeasServed + 1,
      };
      if (refused) return updated;
      const withQuest = applyQuestProgress(updated, 'SERVE_TEA', 1);
      return advanceDramaProgress(withQuest, 'SERVE_TEAS', 1);
    });
  };

  const handleTeaBoilerFreshMotivation = () => {
    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc || enc.outcome !== 'ACTIVE') return prev;
      const nextQueue = [...prev.dailyQueue];
      const boostedMood = Math.min(100, enc.moodScore + 4);
      const boostedPatience = Math.min(100, enc.patience + 5);
      nextQueue[prev.currentQueueIndex] = {
        ...enc,
        moodScore: boostedMood,
        patience: boostedPatience,
        mood:
          boostedMood >= 82
            ? 'excited'
            : boostedMood >= 62
            ? 'happy'
            : boostedMood >= 40
            ? 'calm'
            : enc.mood,
      };
      return {
        ...prev,
        dailyQueue: nextQueue,
      };
    });
  };

  const handleBluffOrPitch = () => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    const { updatedEncounter, reputationDelta, succeeded } =
      applyBluffOrPitchTactic(currentEncounter);
    if (updatedEncounter.outcome === 'WALKED_OUT') {
      soundFX.playAngryLeave();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        currentEncounter.type === 'SELLER'
          ? 'Blöf Yakalandı · Müşteri Kalktı!'
          : 'Abartılı Övgü Geri Tepti · Müşteri Kalktı!',
        'negative'
      );
    } else if (!succeeded) {
      soundFX.playCustomerAngry();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        currentEncounter.type === 'SELLER'
          ? 'Blöf Tutmadı · Fiyat Geri Çekildi!'
          : 'Övgü İnandırıcı Bulunmadı!',
        'negative'
      );
    } else {
      soundFX.playLeverage();
      pushFeedback(
        currentEncounter.type === 'SELLER'
          ? 'Blöf Tuttu! Fiyat Biraz Kırıldı'
          : 'Güven Verildi! Teklif Biraz Arttı',
        'positive'
      );
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = updatedEncounter;
      const nextRep = Math.max(1, Math.min(5, prev.reputation + reputationDelta));
      const nextReviews =
        updatedEncounter.outcome === 'WALKED_OUT'
          ? [
              generateCustomerReview(prev.day, updatedEncounter, prev.legacyPath),
              ...prev.reviews,
            ].slice(0, 12)
          : prev.reviews;
      return {
        ...prev,
        reputation: nextRep,
        dealStreak:
          updatedEncounter.outcome === 'WALKED_OUT' ? 0 : prev.dealStreak,
        dailyQueue: nextQueue,
        reviews: nextReviews,
        neighborhoodGossip:
          updatedEncounter.outcome === 'WALKED_OUT'
            ? updateNeighborhoodGossip(
                prev.neighborhoodGossip,
                -1,
                prev.day,
                updatedEncounter.customerName
              )
            : prev.neighborhoodGossip,
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + reputationDelta,
          dealsLost:
            prev.todayStats.dealsLost +
            (updatedEncounter.outcome === 'WALKED_OUT' ? 1 : 0),
        },
      };
    });
  };

  const handleUseLegacyDialogue = () => {
    if (
      !currentEncounter ||
      currentEncounter.outcome !== 'ACTIVE' ||
      currentEncounter.legacyDialogueUsed
    ) {
      return;
    }
    const { updatedEncounter, reputationDelta, succeeded } = applyLegacyDialogueTactic(
      currentEncounter,
      shop.legacyPath
    );
    const legacyInfo = LEGACY_PATHS[shop.legacyPath];
    if (updatedEncounter.outcome === 'WALKED_OUT') {
      soundFX.playAngryLeave();
      setShakeTrigger((n) => n + 1);
      pushFeedback('Baskı Geri Tepti · Müşteri Kalktı!', 'negative');
    } else if (!succeeded) {
      soundFX.playCustomerAngry();
      setShakeTrigger((n) => n + 1);
      pushFeedback(`${legacyInfo.dialogueName} İkna Etmedi!`, 'negative');
    } else {
      soundFX.playScanOk();
      pushFeedback(`${legacyInfo.dialogueName} Etkili Oldu!`, 'positive');
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = updatedEncounter;
      const nextRep = Math.max(1, Math.min(5, prev.reputation + reputationDelta));
      const nextReviews =
        updatedEncounter.outcome === 'WALKED_OUT'
          ? [
              generateCustomerReview(prev.day, updatedEncounter, prev.legacyPath),
              ...prev.reviews,
            ].slice(0, 12)
          : prev.reviews;
      return {
        ...prev,
        reputation: nextRep,
        dealStreak:
          updatedEncounter.outcome === 'WALKED_OUT' ? 0 : prev.dealStreak,
        dailyQueue: nextQueue,
        reviews: nextReviews,
        neighborhoodGossip:
          updatedEncounter.outcome === 'WALKED_OUT'
            ? updateNeighborhoodGossip(
                prev.neighborhoodGossip,
                -1,
                prev.day,
                updatedEncounter.customerName
              )
            : prev.neighborhoodGossip,
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + reputationDelta,
          dealsLost:
            prev.todayStats.dealsLost +
            (updatedEncounter.outcome === 'WALKED_OUT' ? 1 : 0),
        },
      };
    });
  };

  const handleAcceptPosInstallment = (planDays: InstallmentPlanDays = 3) => {
    if (
      !currentEncounter ||
      currentEncounter.outcome !== 'ACTIVE' ||
      (currentEncounter.type !== 'BUYER' && currentEncounter.type !== 'TRADE_IN') ||
      currentEncounter.posAccepted
    ) {
      return;
    }
    const plan = getInstallmentPlanSpec(planDays);
    soundFX.playScanOk();
    const zeroFee = shop.upgrades.includes('smart_pos_zero');
    pushFeedback(
      zeroFee
        ? `💳 ${plan.days} Gün Taksit (+%${plan.vadePct} Vade · %0 POS · %${plan.downPct} peşin + ${plan.payoutDays} gün) — Teklif yükseldi!`
        : `💳 ${plan.days} Gün Taksit (+%${plan.vadePct} Vade · %${plan.downPct} peşin + ${plan.payoutDays} gün) — Teklif yükseldi!`,
      'positive'
    );
    updateCurrentEncounter((enc) => applyPosInstallmentTactic(enc, plan.days));
  };

  const finalizeWarrantyResolution = (
    choice: 'REPAIR' | 'REFUND' | 'REJECT',
    repairQuality?: RepairQuality,
    qcPassed?: boolean
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'WARRANTY_CLAIM' ||
      currentEncounter.outcome !== 'ACTIVE'
    ) {
      return;
    }
    const repairCost = currentEncounter.warrantyRepairCost ?? 1000;
    const refundCost = currentEncounter.warrantyRefundCost ?? 1500;
    const recordId = currentEncounter.warrantyRecord?.id;

    if (choice === 'REPAIR' && shop.cash < repairCost) return;
    if (choice === 'REFUND' && shop.cash < refundCost) return;

    const cost = choice === 'REPAIR' ? repairCost : choice === 'REFUND' ? refundCost : 0;
    const repDelta =
      choice === 'REPAIR'
        ? repairQuality === 'MASTER' && qcPassed
          ? 0.32
          : repairQuality === 'MASTER'
          ? 0.28
          : repairQuality === 'ROUGH'
          ? 0.08
          : 0.22
        : choice === 'REFUND'
        ? 0.08
        : -0.35;
    const playerMsg =
      choice === 'REPAIR'
        ? repairQuality === 'MASTER'
          ? 'Malımızın arkasındayız kardeşim! Tezgâhta usta işçiliğiyle sıfırdan onardım, son kontrolleri de tamam.'
          : 'Malımızın arkasındayız kardeşim! Tezgâhta parçasını ücretsiz değiştirip test ettim.'
        : choice === 'REFUND'
        ? 'Mağdur olmanı istemem, tamir masrafına karşılık kısmi nakit iadesi yapıyorum.'
        : 'Baktım cihaz darbe almış, bu kullanıcı hatası. Garanti kapsamına girmez!';
    const customerMsg =
      choice === 'REPAIR'
        ? repairQuality === 'ROUGH'
          ? 'Sağ olasın usta ama biraz aceleye gelmiş gibi duruyor, inşallah tekrar sorun çıkarmaz.'
          : 'Helal olsun usta, gözümün önünde tezgâhta tertemiz hallettin! Bundan sonra tüm eş dostu sana yönlendireceğim!'
        : choice === 'REFUND'
        ? 'Eyvallah abi, en azından yarı yolda bırakmadın. Teşekkür ederim.'
        : 'Yazıklar olsun! Pasajdaki herkese ve internete bu rezaleti yazacağım!';

    if (choice === 'REJECT') {
      soundFX.playAngryLeave();
      setShakeTrigger((n) => n + 1);
      pushFeedback('Garanti Reddedildi (-0.35★ İtibar)', 'negative');
    } else {
      soundFX.playRepair();
      pushFeedback(
        choice === 'REPAIR'
          ? `Tezgâhta Ücretsiz Garanti Onarımı Tamam (+${repDelta.toFixed(2)}★ İtibar)`
          : `Kısmi İade Yapıldı (+0.08★ İtibar)`,
        'positive'
      );
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: choice === 'REJECT' ? 'WALKED_OUT' : 'DEAL_CLOSED',
        finalPrice: cost,
        moodScore: choice === 'REPAIR' ? 92 : choice === 'REFUND' ? 68 : 4,
        mood: choice === 'REPAIR' ? 'excited' : choice === 'REFUND' ? 'happy' : 'angry',
        messages: [
          ...currentEncounter.messages,
          { id: `wp_${Date.now()}`, speaker: 'player', text: playerMsg },
          {
            id: `wc_${Date.now()}`,
            speaker: 'customer',
            text: customerMsg,
            tone: choice === 'REJECT' ? 'danger' : 'positive',
          },
        ],
      };

      const nextSoldHistory = (prev.soldHistory ?? []).map((r) =>
        r.id === recordId
          ? { ...r, warrantyResolved: true, wasHappy: choice !== 'REJECT' }
          : r
      );

      const warrantyRec = currentEncounter.warrantyRecord;
      const complaintDefect = currentEncounter.warrantyDefectId ?? 'screen_crack';
      const newComplaintEntry: CustomerComplaintRecord = {
        id: `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        soldRecordId: recordId ?? `unk_${Date.now()}`,
        certificateNo:
          warrantyRec?.certificateNo ??
          `GSM-G${String(warrantyRec?.daySold ?? prev.day).padStart(2, '0')}`,
        dayReported: prev.day,
        daySold: warrantyRec?.daySold ?? prev.day,
        customerName: currentEncounter.customerName,
        deviceName: warrantyRec?.deviceName ?? currentEncounter.device.model,
        defectId: complaintDefect,
        faultHeadline: DEFECT_CATALOG[complaintDefect]?.name ?? 'Donanım Arızası',
        faultDetail:
          currentEncounter.warrantyFaultDetail ??
          'Müşteri tekrar arıza bildirimiyle tezgaha geldi.',
        customerQuote:
          currentEncounter.messages[0]?.text ??
          'Usta tamir edildi demiştin ama yine arıza verdi!',
        repairQualityAtSale: warrantyRec?.repairQuality,
        wasDisclosed: warrantyRec?.wasDisclosed,
        wasOverseas: warrantyRec?.wasOverseas,
        resolution:
          choice === 'REPAIR'
            ? 'FREE_REPAIR'
            : choice === 'REFUND'
            ? 'PARTIAL_REFUND'
            : 'REJECTED',
        costPaid: cost,
        reputationDelta: repDelta,
      };

      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - cost,
        reputation: Math.max(1, Math.min(5, prev.reputation + repDelta)),
        soldHistory: nextSoldHistory,
        complaintHistory: [newComplaintEntry, ...(prev.complaintHistory ?? [])].slice(
          0,
          40
        ),
        dailyQueue: nextQueue,
        totalPhonesRepaired:
          prev.totalPhonesRepaired + (choice === 'REPAIR' ? 1 : 0),
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + cost,
          reputationDelta: prev.todayStats.reputationDelta + repDelta,
          dealsLost: prev.todayStats.dealsLost + (choice === 'REJECT' ? 1 : 0),
        },
      };
      if (choice !== 'REJECT') {
        nextState = applyXpGain(nextState, choice === 'REPAIR' ? 40 : 20);
      }
      return nextState;
    });
  };

  const handleResolveWarranty = (choice: 'REPAIR' | 'REFUND' | 'REJECT') => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'WARRANTY_CLAIM' ||
      currentEncounter.outcome !== 'ACTIVE'
    ) {
      return;
    }
    if (choice === 'REPAIR') {
      const repairCost = currentEncounter.warrantyRepairCost ?? 1000;
      if (shop.cash < repairCost) return;
      soundFX.playClick();
      const faultDefect: DefectId =
        currentEncounter.warrantyDefectId ?? 'screen_crack';
      setMiniRepairJob({
        mode: 'WARRANTY',
        phone: currentEncounter.device,
        defectIds: [faultDefect],
        cost: repairCost,
        partQuality: 'GENUINE_SERVICE',
      });
      return;
    }
    finalizeWarrantyResolution(choice);
  };

  const handleStampWarrantyCertificate = (recordId: string) => {
    soundFX.playScanOk();
    pushFeedback(
      bi(
        'Garanti Belgesi Mühürlendi & Sunuldu (+0.03★ Güven)',
        'Warranty Certificate Stamped & Handed Over (+0.03★ Trust)'
      ),
      'positive'
    );
    setShop((prev) => ({
      ...prev,
      reputation: Math.min(5, prev.reputation + 0.03),
      soldHistory: (prev.soldHistory ?? []).map((r) =>
        r.id === recordId ? { ...r, warrantyPresented: true } : r
      ),
      todayStats: {
        ...prev.todayStats,
        reputationDelta: prev.todayStats.reputationDelta + 0.03,
      },
    }));
  };

  const handleResolveDataRecovery = (
    mode: 'SOFTWARE' | 'CLEAN_ROOM',
    forcedSuccess?: boolean,
    meta?: SoftwareRecoveryResultMeta
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'DATA_RECOVERY' ||
      !currentEncounter.dataRecoveryJob ||
      currentEncounter.outcome !== 'ACTIVE'
    ) {
      return;
    }
    const job = currentEncounter.dataRecoveryJob;
    // Both software tool license and clean room lab have real operating fees
    const cost =
      mode === 'CLEAN_ROOM' ? job.cleanRoomCost : job.softwareCost || 850;
    if (shop.cash < cost) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          mode === 'CLEAN_ROOM'
            ? `Temiz Oda için ${formatTRY(cost)} gerekli!`
            : `Kurtarma yazılımı için ${formatTRY(cost)} gerekli!`,
          mode === 'CLEAN_ROOM'
            ? `Need ${formatTRY(cost)} for Clean Room Lab!`
            : `Need ${formatTRY(cost)} for Software Recovery tool!`
        ),
        'negative'
      );
      return;
    }

    const succeeded =
      typeof forcedSuccess === 'boolean'
        ? forcedSuccess
        : mode === 'CLEAN_ROOM'
        ? Math.random() < 0.94
        : Math.random() < job.softwareSuccessRate;
    const perfectTip =
      succeeded && meta?.perfectSync
        ? meta.tipBonus ?? job.perfectTipBonus ?? 500
        : 0;
    const dataWiped = !succeeded && Boolean(meta?.dataWiped);
    const grossPayout = succeeded
      ? (mode === 'CLEAN_ROOM' ? job.cleanRoomPayout : job.softwarePayout) +
        perfectTip
      : 0;
    const { taxAmount: saleTax, netAmount: netPayout } = succeeded
      ? calculateSaleTax(grossPayout, shop.staff, shop.staffLevels)
      : { taxAmount: 0, netAmount: 0 };
    const netProfit = netPayout - cost;
    const repDelta = succeeded
      ? mode === 'CLEAN_ROOM'
        ? 0.18
        : meta?.perfectSync
        ? 0.16
        : 0.1
      : dataWiped
      ? -0.22
      : -0.08;

    if (succeeded) {
      soundFX.playCashRegister();
      pushFeedback(
        perfectTip > 0
          ? `+${formatTRY(netProfit)} · Kusursuz USB İşlemi (+${formatTRY(perfectTip)} bahşiş)!`
          : `+${formatTRY(netProfit)} · İşlem Başarılı (-${formatTRY(cost)} işlem, -${formatTRY(saleTax)} vergi)!`,
        'positive'
      );
    } else {
      soundFX.playScanDefect();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        dataWiped
          ? bi(
              `KRİZ: Müşteri Verisi Silindi! (-0.22★ İtibar · -${formatTRY(cost)})`,
              `CRISIS: Customer Data Wiped! (-0.22★ Rep · -${formatTRY(cost)})`
            )
          : bi(
              `Yazılım Yetmedi (-${formatTRY(cost)} Lisans Maliyeti)`,
              `Software Failed (-${formatTRY(cost)} Tool Fee)`
            ),
        'negative'
      );
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: succeeded ? 'DEAL_CLOSED' : 'WALKED_OUT',
        finalPrice: grossPayout,
        profitDelta: netProfit,
        moodScore: succeeded ? 96 : dataWiped ? 5 : 18,
        mood: succeeded ? 'excited' : 'annoyed',
        messages: [
          ...currentEncounter.messages,
          {
            id: `drp_${Date.now()}`,
            speaker: 'player',
            text:
              mode === 'CLEAN_ROOM'
                ? 'Cihazı temiz oda mikro-okuma istasyonuna alıyorum, %100 garantili kurtaracağım.'
                : job.jobKind === 'FRP_UNLOCK'
                ? 'USB kablosuyla kilidi sıfırlayıp verini koruyarak cihazı açıyorum.'
                : job.jobKind === 'FIRMWARE_FLASH'
                ? 'USB üzerinden orijinal ROM yazılımını flaşlıyorum, şebeke ve boot düzelecek.'
                : 'Özel kurtarma yazılımıyla bellek bloklarını tarıyorum, bakalım kurtarabilecek miyiz.',
          },
          {
            id: `drc_${Date.now()}`,
            speaker: 'customer',
            text: succeeded
              ? perfectTip > 0
                ? `Ellerine sağlık usta, tek bir dosya bile kaybolmadı! ${formatTRY(grossPayout)} (içinde +${formatTRY(perfectTip)} bahşişin) helali hoş olsun!`
                : `Hayatımı kurtardın usta! Bütün işlem tertemiz bitti, ${formatTRY(grossPayout)} helali hoş olsun!`
              : dataWiped
              ? 'NE YAPTIN USTA?! Bütün fotoğraf ve verilerim silindi! Bu nasıl iş, pasajda herkese söyleyeceğim!'
              : 'Ah be usta yazılım yetmedi, veriler gelmedi... Neyse uğraştığın için sağ ol ama üzgünüm.',
            tone: succeeded ? 'positive' : 'danger',
          },
        ],
      };

      const nextStreak = succeeded ? prev.dealStreak + 1 : 0;
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - cost + netPayout,
        reputation: Math.max(1, Math.min(5, prev.reputation + repDelta)),
        dealStreak: nextStreak,
        bestDealStreak: Math.max(prev.bestDealStreak, nextStreak),
        dailyQueue: nextQueue,
        totalProfitEarned: prev.totalProfitEarned + Math.max(0, netProfit),
        bestSingleDealProfit: Math.max(prev.bestSingleDealProfit, netProfit),
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + cost,
          serviceRevenue: prev.todayStats.serviceRevenue + grossPayout,
          salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
          reputationDelta: prev.todayStats.reputationDelta + repDelta,
          dealsLost: prev.todayStats.dealsLost + (succeeded ? 0 : 1),
        },
      };
      if (succeeded) {
        nextState = applyXpGain(
          nextState,
          mode === 'CLEAN_ROOM' ? 48 : meta?.perfectSync ? 44 : 34
        );
      }
      return nextState;
    });
  };

  const finalizeDeal = (
    updatedEncounter: NonNullable<typeof currentEncounter>,
    finalPrice: number,
    reputationDelta: number
  ) => {
    soundFX.playBargainSuccess();
    const hasNeon = shop.upgrades.includes('neon_sign');
    const repBonus =
      reputationDelta > 0 && hasNeon ? reputationDelta * 1.45 : reputationDelta;

    // Evaluate post-purchase realistic surprises (overlooked uninspected flaws / subtle shop traps) ONCE outside setShop!
    const sellerSurprise =
      updatedEncounter.type === 'SELLER'
        ? evaluatePostPurchaseSurprise(
            updatedEncounter.device,
            updatedEncounter.archetypeId,
            shop.upgrades,
            shop.legacyPath,
            shop.dailyNews
          )
        : null;
    const tradeInSurprise =
      updatedEncounter.type === 'TRADE_IN' && updatedEncounter.tradeInDevice
        ? evaluatePostPurchaseSurprise(
            updatedEncounter.tradeInDevice,
            updatedEncounter.archetypeId,
            shop.upgrades,
            shop.legacyPath,
            shop.dailyNews
          )
        : null;

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      const nextRep = Math.max(1, Math.min(5, prev.reputation + repBonus));
      const nextStreak = prev.dealStreak + 1;
      const streakBonus = getStreakBonusCash(nextStreak, prev.level);
      const nextBestStreak = Math.max(prev.bestDealStreak, nextStreak);
      const nextDiscovered = discoverSpec(
        prev.discoveredSpecIds,
        updatedEncounter.device.specId
      );
      const newReview = generateCustomerReview(
        prev.day,
        updatedEncounter,
        prev.legacyPath
      );
      const nextReviews = [newReview, ...prev.reviews].slice(0, 12);

      if (updatedEncounter.type === 'SELLER') {
        const postSurprisePhone = sellerSurprise
          ? sellerSurprise.updatedDevice
          : updatedEncounter.device;
        const fairVal = calculateMarketValue(
          postSurprisePhone,
          false,
          prev.dailyNews,
          prev.upgrades,
          prev.day,
          prev.marketSupplyWave,
          prev.fxRate
        );
        const boughtPhone: PhoneDevice = {
          ...postSurprisePhone,
          purchasePrice: finalPrice,
          dayAcquired: prev.day,
          contractSigned: Boolean(updatedEncounter.contractSigned),
          policeSeizureDay: postSurprisePhone.isStolenSuspect
            ? prev.day + 2 + Math.floor(Math.random() * 3)
            : undefined,
          inspected: { screen: true, battery: true, imei: true, hardware: true },
          listedForSale: false,
          askingPrice: roundPrice(fairVal * 1.15),
        };
        const extraBenchCost = sellerSurprise?.extraBenchCost ?? 0;
        const cashDeductExtra = Math.min(
          Math.max(0, prev.cash - finalPrice + streakBonus),
          extraBenchCost
        );
        nextQueue[prev.currentQueueIndex] = {
          ...updatedEncounter,
          streakBonus,
          postBuySurpriseAlert: sellerSurprise?.surpriseAlert,
        };

        let nextState: ShopState = {
          ...prev,
          cash: prev.cash - finalPrice + streakBonus - cashDeductExtra,
          reputation: nextRep,
          dealStreak: nextStreak,
          bestDealStreak: nextBestStreak,
          discoveredSpecIds: nextDiscovered,
          inventory: [boughtPhone, ...prev.inventory],
          dailyQueue: nextQueue,
          reviews: nextReviews,
          todayStats: {
            ...prev.todayStats,
            phonesBought: prev.todayStats.phonesBought + 1,
            buySpend: prev.todayStats.buySpend + finalPrice,
            repairSpend: prev.todayStats.repairSpend + cashDeductExtra,
            questRewards: prev.todayStats.questRewards + streakBonus,
            reputationDelta: prev.todayStats.reputationDelta + repBonus,
          },
        };
        nextState = applyXpGain(nextState, finalPrice < fairVal ? 35 : 22);
        const fullyInspectedSeller =
          updatedEncounter.device.inspected.screen &&
          updatedEncounter.device.inspected.battery &&
          updatedEncounter.device.inspected.imei &&
          updatedEncounter.device.inspected.hardware;
        if (fullyInspectedSeller) {
          nextState = applyQuestProgress(nextState, 'CLEAN_INSPECT_DEALS', 1);
        }
        return finalPrice < fairVal
          ? applyQuestProgress(nextState, 'BUY_BARGAIN', 1)
          : nextState;
      } else {
        const costBasis =
          updatedEncounter.device.purchasePrice +
          updatedEncounter.device.repairSpend;
        const crossSellList =
          updatedEncounter.crossSellAttachments &&
          updatedEncounter.crossSellAttachments.length > 0
            ? updatedEncounter.crossSellAttachments
            : updatedEncounter.crossSellAttached
            ? [updatedEncounter.crossSellAttached]
            : [];
        const crossSellRev = crossSellList.reduce((s, a) => s + a.retailPrice, 0);
        const crossSellProfit = crossSellList.reduce((s, a) => s + a.profit, 0);
        const posRate = prev.upgrades.includes('smart_pos_zero') ? 0 : 0.05;
        const posCommission = updatedEncounter.posAccepted
          ? Math.round(finalPrice * posRate)
          : 0;
        const { taxAmount: saleTax } = calculateSaleTax(
          finalPrice + crossSellRev,
          prev.staff,
          prev.staffLevels
        );
        const isTradeIn =
          updatedEncounter.type === 'TRADE_IN' &&
          Boolean(updatedEncounter.tradeInDevice);

        let tradeInPhone: PhoneDevice | null = null;
        let tradeInBookValue = 0;
        const tradeBenchCost = tradeInSurprise?.extraBenchCost ?? 0;
        if (isTradeIn && updatedEncounter.tradeInDevice) {
          const postTradeDev = tradeInSurprise
            ? tradeInSurprise.updatedDevice
            : updatedEncounter.tradeInDevice;
          const tradeInEstimatedVal = calculateMarketValue(
            postTradeDev,
            false,
            prev.dailyNews,
            prev.upgrades
          );
          // Book value of trade-in phone is 85% of current as-is value;
          // setting purchasePrice = tradeInBookValue prevents double-counting profit when resold later!
          tradeInBookValue = Math.max(500, roundPrice(tradeInEstimatedVal * 0.85));
          tradeInPhone = {
            ...postTradeDev,
            purchasePrice: tradeInBookValue,
            dayAcquired: prev.day,
            policeSeizureDay: postTradeDev.isStolenSuspect
              ? prev.day + 2 + Math.floor(Math.random() * 3)
              : undefined,
            inspected: { screen: true, battery: true, imei: true, hardware: true },
            listedForSale: false,
            askingPrice: roundPrice(tradeInEstimatedVal * 1.15),
          };
        }

        const consignmentPay =
          updatedEncounter.device.isConsigned && updatedEncounter.device.consignmentOwnerCost
            ? updatedEncounter.device.consignmentOwnerCost
            : 0;
        const profit =
          finalPrice -
          posCommission -
          saleTax -
          tradeBenchCost -
          consignmentPay +
          (tradeInPhone ? tradeInBookValue : 0) -
          costBasis +
          crossSellProfit;
        const encWithProfit = {
          ...updatedEncounter,
          profitDelta: profit,
          streakBonus,
          postBuySurpriseAlert: tradeInSurprise?.surpriseAlert,
        };
        nextQueue[prev.currentQueueIndex] = encWithProfit;

        const remainingInv = prev.inventory.filter(
          (p) => p.uid !== updatedEncounter.device.uid
        );
        const nextInv = tradeInPhone
          ? [tradeInPhone, ...remainingInv]
          : remainingInv;
        const nextStateForQueue: ShopState = { ...prev, inventory: nextInv };
        // Instead of shrinking the daily queue when another buyer wanted the same phone,
        // replace that slot with a fresh buyer (for another listed phone), accessory buyer, or seller!
        const cleanedQueue = nextQueue.map((q, idx) => {
          if (
            idx <= prev.currentQueueIndex ||
            !(
              (q.type === 'BUYER' || q.type === 'TRADE_IN') &&
              q.device.uid === updatedEncounter.device.uid
            )
          ) {
            return q;
          }
          const otherListed = nextInv.filter((p) => p.listedForSale && !p.assignedToStaff);
          if (otherListed.length > 0) {
            const pickAlt = otherListed[Math.floor(Math.random() * otherListed.length)];
            return q.type === 'TRADE_IN' && !pickAlt.isConsigned
              ? createTradeInEncounter(nextStateForQueue, pickAlt)
              : createBuyerEncounter(nextStateForQueue, pickAlt);
          }
          const accFallback = createAccessoryBuyerEncounter(nextStateForQueue);
          return accFallback ?? createSellerEncounter(nextStateForQueue);
        });

        const nextAccessories = { ...prev.accessories };
        for (const cs of crossSellList) {
          const cur = nextAccessories[cs.id];
          if (cur && cur.quantity > 0) {
            nextAccessories[cs.id] = {
              ...cur,
              quantity: cur.quantity - 1,
              totalSold: cur.totalSold + 1,
            };
          }
        }

        const isBrandNewSale = Boolean(updatedEncounter.device.isBrandNew);
        const salesRepHighRepBonus =
          prev.staff.includes('sales_rep') && (prev.staffLevels?.sales_rep ?? 1) >= 8
            ? 0.04
            : 0;
        const finalRepWithStaff = Math.max(1, Math.min(5, nextRep + salesRepHighRepBonus));
        const soldRepairedDefects = updatedEncounter.device.repairedDefects ?? [];
        const soldQuality = updatedEncounter.device.lastRepairQuality;
        const soldOverseas = updatedEncounter.device.defects.includes('imei_unregistered');
        const soldDisclosed = Boolean(updatedEncounter.buyerDisclosed);
        const soldOtherDefects = updatedEncounter.device.defects.some(
          (d) => d !== 'imei_unregistered'
        );
        const soldPartTier = updatedEncounter.device.partQualityUsed;
        const partRiskDelta = soldPartTier
          ? PART_QUALITY_SPECS[soldPartTier].comebackRiskDelta
          : 0;
        // Schedule realistic 3-5 day customer comeback for rough/aftermarket repairs or undisclosed overseas/defects!
        let scheduledComebackDay: number | undefined;
        const delayDays = 3 + Math.floor(Math.random() * 3); // 3, 4, or 5 days later
        if (soldQuality === 'ROUGH' && Math.random() < Math.min(0.95, 0.7 + partRiskDelta)) {
          scheduledComebackDay = prev.day + delayDays;
        } else if (soldOverseas && !soldDisclosed && Math.random() < 0.58) {
          scheduledComebackDay = prev.day + delayDays;
        } else if (soldOtherDefects && !soldDisclosed && Math.random() < 0.45) {
          scheduledComebackDay = prev.day + delayDays;
        } else if (
          soldRepairedDefects.length > 0 &&
          soldQuality !== 'MASTER' &&
          Math.random() <
            Math.max(0.02, (soldDisclosed ? 0.14 : 0.34) + partRiskDelta)
        ) {
          scheduledComebackDay = prev.day + delayDays;
        } else if (
          soldPartTier === 'AFTERMARKET' &&
          soldRepairedDefects.length > 0 &&
          Math.random() < 0.28
        ) {
          scheduledComebackDay = prev.day + delayDays;
        }

        const wittyMeta = buildWittyEsnafReportNote(updatedEncounter.device);
        const soldRecord: SoldPhoneRecord = {
          id: `sold_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          daySold: prev.day,
          customerName: updatedEncounter.customerName,
          archetypeId: updatedEncounter.archetypeId,
          deviceName: `${updatedEncounter.device.brand} ${updatedEncounter.device.model}`,
          salePrice: isTradeIn ? updatedEncounter.device.askingPrice : finalPrice,
          hadDefects: updatedEncounter.device.defects.length > 0,
          wasHappy: updatedEncounter.moodScore >= 58,
          warrantyResolved: false,
          repairedDefects: soldRepairedDefects,
          repairQuality: soldQuality,
          partQualityUsed: soldPartTier,
          wasOverseas: soldOverseas,
          wasDisclosed: soldDisclosed,
          comebackDay: scheduledComebackDay,
          certificateNo: generateCertificateNumber(prev.day),
          imeiNumber: updatedEncounter.device.imeiNumber,
          warrantyDays: wittyMeta.warrantyDays,
          partBreakdown: buildDevicePartBreakdown(updatedEncounter.device),
          craftsmanNote: wittyMeta.tr,
          warrantyPresented: false,
          wasStolen: Boolean(updatedEncounter.device.isStolenSuspect),
          policeSeizureDay: updatedEncounter.device.isStolenSuspect
            ? updatedEncounter.device.policeSeizureDay ?? prev.day + 2
            : undefined,
          policeSeizureResolved: false,
        };

        const cleanedQueueWithCert = cleanedQueue.map((q, idx) =>
          idx === prev.currentQueueIndex
            ? { ...q, deliveredCertificateId: soldRecord.id }
            : q
        );

        if (soldRepairedDefects.length > 0) {
          window.setTimeout(() => {
            setActiveWarrantyModal({ record: soldRecord, mode: 'HANDOVER' });
          }, 180);
        }

        const finalDiscovered = tradeInPhone
          ? discoverSpec(nextDiscovered, tradeInPhone.specId)
          : nextDiscovered;

        const baseAdBonus = Math.max(
          500,
          profit > 0 ? profit : Math.round(finalPrice * 0.25)
        );
        const adBoost = consume2xCashMultiplier(prev, baseAdBonus);
        if (adBoost.extraCash > 0) {
          window.setTimeout(() => {
            pushFeedback(
              `⚡ 2x Reklam Çarpanı: +${formatTRY(adBoost.extraCash)} ekstra kasa! (${adBoost.remainingDeals} kaldı)`,
              'amber'
            );
          }, 90);
        }

        if (consignmentPay > 0) {
          window.setTimeout(() => {
            pushFeedback(
              `🤝 ${updatedEncounter.device.consignmentOwnerName ?? 'Komşu Esnaf'} konsinye payı (-${formatTRY(consignmentPay)}) ödendi, kâr kasanda!`,
              'amber'
            );
          }, 160);
        }

        // Day-based Installment Split: upfront down payment today + remaining auto-collected over (planDays - 1) mornings
        const isInstallmentSplit =
          Boolean(updatedEncounter.posAccepted) &&
          (updatedEncounter.installmentPlanDays ?? 0) >= 2 &&
          finalPrice >= 1500;
        const instSplit = isInstallmentSplit
          ? computeInstallmentSplit(
              finalPrice,
              updatedEncounter.installmentPlanDays ?? 3,
              updatedEncounter.installmentDownRatio
            )
          : null;
        const cashReceivedNow = instSplit ? instSplit.downCash : finalPrice;
        const deferredTotal = instSplit ? instSplit.deferredTotal : 0;
        const nextPendingInstallments =
          instSplit && deferredTotal > 0
            ? [
                ...(prev.pendingInstallments ?? []),
                {
                  id: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                  customerName: updatedEncounter.customerName,
                  deviceName: `${updatedEncounter.device.brand} ${updatedEncounter.device.model}`,
                  remainingDays: instSplit.payoutDays,
                  dailyAmount: instSplit.dailyAmount,
                  totalAmount: deferredTotal,
                  planDays: updatedEncounter.installmentPlanDays ?? 3,
                  vadeRate: updatedEncounter.installmentVadeRate ?? 0.08,
                  soldDay: prev.day,
                  totalPayoutDays: instSplit.payoutDays,
                },
              ]
            : prev.pendingInstallments ?? [];

        let nextState: ShopState = {
          ...prev,
          cash:
            prev.cash +
            cashReceivedNow -
            posCommission -
            saleTax -
            tradeBenchCost -
            consignmentPay +
            crossSellRev +
            streakBonus +
            adBoost.extraCash,
          pendingInstallments: nextPendingInstallments,
          reputation: finalRepWithStaff,
          dealStreak: nextStreak,
          bestDealStreak: nextBestStreak,
          discoveredSpecIds: finalDiscovered,
          accessories: nextAccessories,
          inventory: nextInv,
          soldHistory: [soldRecord, ...(prev.soldHistory ?? [])].slice(0, 35),
          dailyQueue: cleanedQueueWithCert,
          reviews: nextReviews,
          neighborhoodGossip:
            updatedEncounter.mood === 'happy' || updatedEncounter.isRegular
              ? updateNeighborhoodGossip(
                  prev.neighborhoodGossip,
                  1,
                  prev.day,
                  updatedEncounter.customerName
                )
              : prev.neighborhoodGossip,
          adState: adBoost.nextAdState,
          totalProfitEarned:
            prev.totalProfitEarned + profit + adBoost.extraCash,
          totalPhonesSold: prev.totalPhonesSold + 1,
          totalBrandNewSold: prev.totalBrandNewSold + (isBrandNewSale ? 1 : 0),
          totalAccessoriesSold: prev.totalAccessoriesSold + crossSellList.length,
          totalTradeInsDone: (prev.totalTradeInsDone ?? 0) + (isTradeIn ? 1 : 0),
          bestSingleDealProfit: Math.max(
            prev.bestSingleDealProfit,
            profit + adBoost.extraCash
          ),
          todayStats: {
            ...prev.todayStats,
            phonesSold: prev.todayStats.phonesSold + 1,
            phonesBought: prev.todayStats.phonesBought + (tradeInPhone ? 1 : 0),
            buySpend: prev.todayStats.buySpend + consignmentPay,
            accessoriesSold: prev.todayStats.accessoriesSold + crossSellList.length,
            salesRevenue: prev.todayStats.salesRevenue + finalPrice + adBoost.extraCash,
            accessoryRevenue: prev.todayStats.accessoryRevenue + crossSellRev,
            repairSpend: prev.todayStats.repairSpend + tradeBenchCost,
            posCommission: (prev.todayStats.posCommission ?? 0) + posCommission,
            salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
            questRewards: prev.todayStats.questRewards + streakBonus,
            reputationDelta: prev.todayStats.reputationDelta + repBonus,
          },
        };
        nextState = applyXpGain(
          nextState,
          (profit > 0 ? 42 : 22) +
            (isBrandNewSale ? 15 : 0) +
            (isTradeIn ? 18 : 0) +
            crossSellList.length * 10
        );
        nextState = applyQuestProgress(nextState, 'SELL_PHONE', 1);
        if (isTradeIn) {
          nextState = applyQuestProgress(nextState, 'COMPLETE_TRADE_IN', 1);
          const td = updatedEncounter.tradeInDevice;
          if (
            td &&
            td.inspected.screen &&
            td.inspected.battery &&
            td.inspected.imei &&
            td.inspected.hardware
          ) {
            nextState = applyQuestProgress(nextState, 'CLEAN_INSPECT_DEALS', 1);
          }
        }
        nextState = advanceDramaProgress(nextState, 'SELL_PHONES', 1);
        if (profit + adBoost.extraCash > 0) {
          nextState = advanceDramaProgress(
            nextState,
            'EARN_PROFIT',
            profit + adBoost.extraCash
          );
        }
        if (isBrandNewSale) {
          nextState = applyQuestProgress(nextState, 'SELL_BRAND_NEW', 1);
        }
        if (crossSellList.length > 0) {
          nextState = applyQuestProgress(
            nextState,
            'SELL_ACCESSORY',
            crossSellList.length
          );
        }

        if (checkVictoryCondition(nextState)) {
          window.setTimeout(() => {
            soundFX.playDayComplete();
            setScreen('VICTORY');
          }, 450);
        }

        return nextState;
      }
    });

    if (updatedEncounter.type === 'SELLER') {
      const savedAmount = Math.max(0, updatedEncounter.initialCustomerPrice - finalPrice);
      if (savedAmount >= 3000) {
        pushBadgeNotification({
          kicker: 'PAZARLIK KURDU ROZETİ',
          title: `${formatTRY(savedAmount)} Fiyat Kırdın!`,
          subtitle: `${updatedEncounter.device.brand} ${updatedEncounter.device.model} alışında usta pazarlık!`,
          accent: 'amber',
          icon: 'gavel',
        });
      }
      if (updatedEncounter.device.accountLocked) {
        soundFX.playScanDefect();
        pushFeedback(
          `🔒 Dikkat! ${updatedEncounter.device.model} aCloud/FRP kilitli çıktı — Atölyeden satıcıyı arayıp açtırmayı dene!`,
          'negative'
        );
      } else if (sellerSurprise?.surpriseAlert) {
        soundFX.playScanDefect();
        pushFeedback(`Dikkat! Atölye kontrolünde sürpriz çıktı!`, 'negative');
      } else {
        pushFeedback(`-${formatTRY(finalPrice)} · Cihaz Alındı`, 'amber');
      }
    } else if (updatedEncounter.type === 'TRADE_IN') {
      const isTradeInst =
        Boolean(updatedEncounter.posAccepted) &&
        (updatedEncounter.installmentPlanDays ?? 0) >= 2 &&
        finalPrice >= 1500;
      if (tradeInSurprise?.surpriseAlert) {
        soundFX.playScanDefect();
        pushFeedback(`Takas Tamam · Ama Takas Cihazında Sürpriz Çıktı!`, 'negative');
      } else if (isTradeInst) {
        const planDays = updatedEncounter.installmentPlanDays ?? 3;
        const vadePct = Math.round((updatedEncounter.installmentVadeRate ?? 0.08) * 100);
        const split = computeInstallmentSplit(
          finalPrice,
          planDays,
          updatedEncounter.installmentDownRatio
        );
        pushFeedback(
          `💳 Takas + ${planDays}g Taksit (+%${vadePct} Vade): +${formatTRY(split.downCash)} peşin, kalan ${formatTRY(split.deferredTotal)} ${split.payoutDays} günde (${formatTRY(split.dailyAmount)}/gün) yatar!`,
          'positive'
        );
      } else {
        pushFeedback(`+${formatTRY(finalPrice)} Fark + Takas Cihazı Alındı!`, 'positive');
      }
    } else {
      const csCount =
        updatedEncounter.crossSellAttachments?.length ??
        (updatedEncounter.crossSellAttached ? 1 : 0);
      const extra = csCount > 0 ? ` (+${csCount} Aksesuar)` : '';
      const isInstSplit =
        Boolean(updatedEncounter.posAccepted) &&
        (updatedEncounter.installmentPlanDays ?? 0) >= 2 &&
        finalPrice >= 1500;
      if (isInstSplit) {
        const planDays = updatedEncounter.installmentPlanDays ?? 3;
        const vadePct = Math.round((updatedEncounter.installmentVadeRate ?? 0.08) * 100);
        const split = computeInstallmentSplit(
          finalPrice,
          planDays,
          updatedEncounter.installmentDownRatio
        );
        pushFeedback(
          `💳 ${planDays} Gün Taksit (+%${vadePct} Vade): +${formatTRY(split.downCash)} peşin, kalan ${formatTRY(split.deferredTotal)} ${split.payoutDays} günde (${formatTRY(split.dailyAmount)}/gün) yatar${extra}!`,
          'positive'
        );
      } else {
        pushFeedback(`+${formatTRY(finalPrice)} · Satış Tamam${extra}!`, 'positive');
      }

      // High-profit single phone sale celebratory badge popup
      const costBasis =
        updatedEncounter.device.purchasePrice + updatedEncounter.device.repairSpend;
      const csList =
        updatedEncounter.crossSellAttachments &&
        updatedEncounter.crossSellAttachments.length > 0
          ? updatedEncounter.crossSellAttachments
          : updatedEncounter.crossSellAttached
          ? [updatedEncounter.crossSellAttached]
          : [];
      const csRev = csList.reduce((s, a) => s + a.retailPrice, 0);
      const csProf = csList.reduce((s, a) => s + a.profit, 0);
      const posRate = shop.upgrades.includes('smart_pos_zero') ? 0 : 0.05;
      const posCut = updatedEncounter.posAccepted ? Math.round(finalPrice * posRate) : 0;
      const { taxAmount } = calculateSaleTax(
        finalPrice + csRev,
        shop.staff,
        shop.staffLevels
      );
      const netSaleProfit = finalPrice - posCut - taxAmount - costBasis + csProf;
      if (netSaleProfit >= 4000) {
        pushBadgeNotification({
          kicker: netSaleProfit >= 7500 ? 'EFSANE VURGUN ROZETİ' : 'YÜKSEK KÂR ROZETİ',
          title: `+${formatTRY(netSaleProfit)} Net Kâr!`,
          subtitle: `${updatedEncounter.device.brand} ${updatedEncounter.device.model} satışında müthiş marj!`,
          accent: netSaleProfit >= 7500 ? 'gold' : 'emerald',
          icon: 'coins',
        });
      }
    }

    const nextDealStreak = shop.dealStreak + 1;
    if (nextDealStreak >= 5 && nextDealStreak % 5 === 0) {
      pushBadgeNotification({
        kicker: 'ATEŞLİ SERİ ROZETİ',
        title: `${nextDealStreak}x Kesintisiz Anlaşma!`,
        subtitle: 'Tezgahta durdurulamaz bir pazarlık rüzgarı estirdin!',
        accent: 'amber',
        icon: 'flame',
      });
    }
  };

  const handleSubmitOffer = (
    offerPrice: number,
    tone: NegotiationTone = 'friendly',
    elapsedSec = 5,
    instantAcceptRequested = false
  ) => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    if (currentEncounter.type === 'SELLER' && offerPrice > shop.cash) return;

    const result = evaluatePlayerOffer(currentEncounter, offerPrice, {
      tone,
      elapsedSec,
      legacyPath: shop.legacyPath,
      instantAcceptRequested,
      dailyNews: shop.dailyNews,
      upgrades: shop.upgrades,
    });

    if (result.accepted) {
      finalizeDeal(
        result.updatedEncounter,
        result.finalPrice,
        result.reputationDelta
      );
      return;
    }

    if (result.walkedOut) {
      soundFX.playAngryLeave();
      setShakeTrigger((n) => n + 1);
      pushFeedback('Müşteri Kızıp Dükkanı Terk Etti', 'negative');
    } else if (
      result.updatedEncounter.mood === 'annoyed' ||
      result.updatedEncounter.mood === 'angry'
    ) {
      soundFX.playCustomerAngry();
      setShakeTrigger((n) => n + 1);
    } else {
      soundFX.playCounterOffer();
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = result.updatedEncounter;
      const nextRep = Math.max(
        1,
        Math.min(5, prev.reputation + result.reputationDelta)
      );
      const nextReviews = result.walkedOut
        ? [
            generateCustomerReview(prev.day, result.updatedEncounter, prev.legacyPath),
            ...prev.reviews,
          ].slice(0, 12)
        : prev.reviews;
      let nextState: ShopState = {
        ...prev,
        reputation: nextRep,
        dealStreak: result.walkedOut ? 0 : prev.dealStreak,
        dailyQueue: nextQueue,
        reviews: nextReviews,
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + result.reputationDelta,
          dealsLost: prev.todayStats.dealsLost + (result.walkedOut ? 1 : 0),
        },
      };
      if (result.walkedOut) {
        nextState = resetRepairNoLossQuests(nextState);
      }
      return nextState;
    });
  };

  const handleCustomerWaitTick = useCallback((decayAmount: number) => {
    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc || enc.outcome !== 'ACTIVE' || enc.patience <= 0) return prev;
      const nextPatience = Math.max(0, enc.patience - decayAmount);
      if (nextPatience === enc.patience) return prev;
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...enc,
        patience: nextPatience,
        mood: nextPatience <= 20 ? 'angry' : nextPatience <= 42 ? 'annoyed' : enc.mood,
      };
      return { ...prev, dailyQueue: nextQueue };
    });
  }, []);

  const handleCustomerWaitTimeout = useCallback(() => {
    soundFX.playAngryLeave();
    setShakeTrigger((n) => n + 1);
    pushFeedback(
      bi(
        'Müşteri çok beklediği için ayrıldı (-0.12★ İtibar)!',
        'Customer left after waiting too long (-0.12★ Rep)!'
      ),
      'negative'
    );
    setShop((prev) => {
      const enc = prev.dailyQueue[prev.currentQueueIndex];
      if (!enc || enc.outcome !== 'ACTIVE') return prev;
      const repDelta = -0.12;
      const timedOutEnc = {
        ...enc,
        patience: 0,
        mood: 'angry' as const,
        moodScore: 0,
        outcome: 'WALKED_OUT' as const,
        messages: [
          ...enc.messages,
          {
            id: `wait_out_${Date.now()}`,
            speaker: 'customer' as const,
            text: 'Çok beklettin usta, vaktim yok başka dükkana gidiyorum!',
            tone: 'danger' as const,
          },
        ],
      };
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = timedOutEnc;
      const nextRep = Math.max(1, Math.min(5, prev.reputation + repDelta));
      const review = generateCustomerReview(prev.day, timedOutEnc, prev.legacyPath);
      const nextState: ShopState = {
        ...prev,
        reputation: nextRep,
        dealStreak: 0,
        dailyQueue: nextQueue,
        reviews: [review, ...prev.reviews].slice(0, 12),
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + repDelta,
          dealsLost: prev.todayStats.dealsLost + 1,
        },
      };
      return resetRepairNoLossQuests(nextState);
    });
  }, [bi, pushFeedback]);

  const handleAcceptCurrentPrice = () => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    handleSubmitOffer(currentEncounter.customerPrice, 'friendly', 4, true);
  };

  const completeExpressRepair = (
    bonusTip: number,
    extraExpressFee = 0,
    quality: RepairQuality = 'STANDARD',
    partQuality: PartQualityTier = 'OEM_PULLED',
    qcPassed = false
  ) => {
    if (!currentEncounter || currentEncounter.type !== 'EXPRESS_REPAIR') return;
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const expDefects =
      currentEncounter.expressDefectIds && currentEncounter.expressDefectIds.length > 0
        ? currentEncounter.expressDefectIds
        : currentEncounter.expressDefectId
        ? [currentEncounter.expressDefectId]
        : [];
    const stockCalc = getRepairCostWithStock(
      expDefects,
      shop.spareParts,
      shop.upgrades,
      shop.dailyNews,
      false,
      shop.level,
      shop.legacyPath,
      shop.prestigePerks
    );
    const rawBasePartCost =
      stockCalc.usedStockCount > 0
        ? stockCalc.cashCost
        : currentEncounter.expressPartCost ?? 0;
    const effectiveBasePartCost =
      rawBasePartCost > 0
        ? Math.max(
            100,
            Math.round((rawBasePartCost * partSpec.costMultiplier) / 50) * 50
          )
        : 0;
    const partCost = effectiveBasePartCost + extraExpressFee;
    const qcBonus = qcPassed ? 250 : 0;
    const adjustedBasePayout = roundPrice(
      currentEncounter.customerPrice * partSpec.payoutMultiplier
    );
    const totalPayout = adjustedBasePayout + bonusTip + qcBonus;
    const { taxAmount: saleTax, netAmount: netPayout } = calculateSaleTax(
      totalPayout,
      shop.staff,
      shop.staffLevels
    );
    const isQuickExpress = extraExpressFee > 0;
    const repairAccident = evaluateRepairAccident({
      isQuickRepair: isQuickExpress,
      missingPartsCount: stockCalc.missingStockCount,
      partQuality,
      upgrades: shop.upgrades,
      legacyPath: shop.legacyPath,
      referenceValue: totalPayout,
      isCustomerDevice: true,
    });
    const resolvedQuality: RepairQuality = repairAccident.happened
      ? 'ROUGH'
      : quality;
    const accidentPenalty = repairAccident.happened ? repairAccident.penaltyCost : 0;
    const accidentRep = repairAccident.happened ? repairAccident.repPenalty : 0;
    const netProfit = netPayout - partCost - accidentPenalty;

    if (repairAccident.happened) {
      soundFX.playScanDefect();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        lang === 'en' ? repairAccident.noteEn : repairAccident.noteTr,
        'negative'
      );
    } else {
      soundFX.playCashRegister();
      pushFeedback(
        resolvedQuality === 'ROUGH'
          ? `+${formatTRY(netProfit)} · Onarım Tamam (Dikkat: Kaba İşçilik — Geri Dönüş Riski!)`
          : qcPassed
          ? `+${formatTRY(netProfit)} · Test Edildi ✓ (+${formatTRY(qcBonus)} QC · ${partSpec.shortTr})!`
          : stockCalc.usedStockCount > 0
          ? `+${formatTRY(netProfit)} · Stok Parçasıyla Servis Tamam (${partSpec.shortTr})!`
          : extraExpressFee > 0
          ? `+${formatTRY(netProfit)} · Hızlı Onarım Tamam (${partSpec.shortTr})!`
          : `+${formatTRY(netProfit)} · Acil Servis Tamam (-${formatTRY(saleTax)} vergi)!`,
        resolvedQuality === 'ROUGH' ? 'amber' : 'positive'
      );
    }

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'DEAL_CLOSED',
        finalPrice: totalPayout,
        profitDelta: netProfit,
        mood: resolvedQuality === 'ROUGH' ? 'calm' : 'happy',
        messages: [
          ...currentEncounter.messages,
          {
            id: `exp_${Date.now()}`,
            speaker: 'customer',
            text: repairAccident.happened
              ? 'Usta işlem sırasında parça hasar görmüş, tazminat kestin ama bir dahakine dikkat et!'
              : bonusTip + qcBonus > 0
              ? `${DEAL_ACCEPTED_LINES.EXPRESS_REPAIR[0]} ${qcPassed ? 'Teslim öncesi testi gözümün önünde yapman çok güven verdi, ' : ''}+${formatTRY(bonusTip + qcBonus)} bahşiş de benden!`
              : DEAL_ACCEPTED_LINES.EXPRESS_REPAIR[0],
            tone: repairAccident.happened ? 'danger' : 'positive',
          },
        ],
      };

      const nextParts = {
        screen: Math.max(0, (prev.spareParts?.screen ?? 0) - (stockCalc.usedParts.screen ?? 0)),
        battery: Math.max(0, (prev.spareParts?.battery ?? 0) - (stockCalc.usedParts.battery ?? 0)),
        board_kit: Math.max(0, (prev.spareParts?.board_kit ?? 0) - (stockCalc.usedParts.board_kit ?? 0)),
      };

      // Schedule realistic 3-5 day customer repair comeback based on repair quality & part quality!
      let comebackDay: number | undefined;
      const riskAdj = partSpec.comebackRiskDelta;
      if (resolvedQuality === 'ROUGH' && Math.random() < Math.min(0.95, 0.72 + riskAdj)) {
        comebackDay = prev.day + 3 + Math.floor(Math.random() * 3);
      } else if (
        resolvedQuality === 'STANDARD' &&
        Math.random() < Math.max(0.02, 0.26 + riskAdj)
      ) {
        comebackDay = prev.day + 4 + Math.floor(Math.random() * 2);
      } else if (partQuality === 'AFTERMARKET' && Math.random() < 0.25) {
        comebackDay = prev.day + 3 + Math.floor(Math.random() * 3);
      }

      const expOrigins: Partial<Record<DefectId, 'OEM_STOCK' | 'SERVICE_PART'>> = {};
      for (const d of expDefects) {
        const neededPart = getSparePartForDefect(d);
        expOrigins[d] =
          neededPart && (stockCalc.usedParts[neededPart] ?? 0) > 0
            ? 'OEM_STOCK'
            : 'SERVICE_PART';
      }
      const repairedExpDevice: PhoneDevice = {
        ...currentEncounter.device,
        defects: currentEncounter.device.defects.filter((d) => !expDefects.includes(d)),
        repairedDefects: [...(currentEncounter.device.repairedDefects ?? []), ...expDefects],
        repairedPartOrigins: {
          ...(currentEncounter.device.repairedPartOrigins ?? {}),
          ...expOrigins,
        },
        lastRepairQuality: resolvedQuality,
        partQualityUsed: partQuality,
        qcTested: qcPassed,
        masterCrafted: resolvedQuality === 'MASTER',
      };
      const expWitty = buildWittyEsnafReportNote(repairedExpDevice);

      const expressRecord: SoldPhoneRecord = {
        id: `exp_rec_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        daySold: prev.day,
        customerName: currentEncounter.customerName,
        archetypeId: currentEncounter.archetypeId,
        deviceName: `${currentEncounter.device.brand} ${currentEncounter.device.model}`,
        salePrice: totalPayout,
        hadDefects: false,
        wasHappy: resolvedQuality !== 'ROUGH',
        warrantyResolved: false,
        repairedDefects: expDefects,
        repairQuality: resolvedQuality,
        partQualityUsed: partQuality,
        wasOverseas: currentEncounter.device.imeiStatus === 'UNREGISTERED_OVERSEAS',
        comebackDay,
        isExpressRepair: true,
        certificateNo: generateCertificateNumber(prev.day),
        imeiNumber: currentEncounter.device.imeiNumber,
        warrantyDays: expWitty.warrantyDays,
        partBreakdown: buildDevicePartBreakdown(repairedExpDevice),
        craftsmanNote: expWitty.tr,
        warrantyPresented: false,
      };

      nextQueue[prev.currentQueueIndex] = {
        ...nextQueue[prev.currentQueueIndex],
        deliveredCertificateId: expressRecord.id,
      };

      window.setTimeout(() => {
        setActiveWarrantyModal({ record: expressRecord, mode: 'HANDOVER' });
      }, 180);

      const prefBonus =
        currentEncounter.customerPreferredPart === partQuality ? 0.04 : 0;
      const repGain = repairAccident.happened
        ? accidentRep
        : Math.max(
            0.02,
            (bonusTip > 0 ? 0.22 : resolvedQuality === 'ROUGH' ? 0.04 : 0.12) +
              partSpec.repBonus +
              (qcPassed ? 0.04 : 0) +
              prefBonus
          );
      const nextStreak = prev.dealStreak + 1;
      const adBoost = consume2xCashMultiplier(prev, Math.max(250, netPayout));
      if (adBoost.extraCash > 0) {
        window.setTimeout(() => {
          pushFeedback(
            `⚡ 2x Reklam Çarpanı: +${formatTRY(adBoost.extraCash)} servis bonusu! (${adBoost.remainingDeals} kaldı)`,
            'amber'
          );
        }, 90);
      }
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - partCost - accidentPenalty + netPayout + adBoost.extraCash,
        reputation: Math.max(1, Math.min(5, prev.reputation + repGain)),
        dealStreak: nextStreak,
        bestDealStreak: Math.max(prev.bestDealStreak, nextStreak),
        cleanRepairStreakToday: (prev.cleanRepairStreakToday ?? 0) + 1,
        discoveredSpecIds: discoverSpec(
          prev.discoveredSpecIds,
          currentEncounter.device.specId
        ),
        spareParts: nextParts,
        soldHistory: [expressRecord, ...(prev.soldHistory ?? [])].slice(0, 35),
        dailyQueue: nextQueue,
        adState: adBoost.nextAdState,
        totalPhonesRepaired: prev.totalPhonesRepaired + 1,
        totalProfitEarned: prev.totalProfitEarned + netProfit + adBoost.extraCash,
        bestSingleDealProfit: Math.max(
          prev.bestSingleDealProfit,
          netProfit + adBoost.extraCash
        ),
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + partCost,
          repairAccidentCost: (prev.todayStats.repairAccidentCost ?? 0) + accidentPenalty,
          serviceRevenue: prev.todayStats.serviceRevenue + totalPayout + adBoost.extraCash,
          salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
          reputationDelta: prev.todayStats.reputationDelta + repGain,
        },
      };
      nextState = applyXpGain(nextState, bonusTip >= 1000 ? 55 : 30);
      nextState = applyQuestProgress(nextState, 'REPAIR_PHONE', 1);
      nextState = applyQuestProgress(nextState, 'REPAIR_NO_LOSS', 1);
      nextState = advanceDramaProgress(nextState, 'REPAIR_PHONES', 1);
      if (netProfit + adBoost.extraCash > 0) {
        nextState = advanceDramaProgress(
          nextState,
          'EARN_PROFIT',
          netProfit + adBoost.extraCash
        );
      }

      if (checkVictoryCondition(nextState)) {
        window.setTimeout(() => {
          soundFX.playDayComplete();
          setScreen('VICTORY');
        }, 450);
      }
      return nextState;
    });
  };

  const handleExpressRepairQuick = (
    partQuality: PartQualityTier = 'OEM_PULLED'
  ) => {
    if (!currentEncounter || currentEncounter.type !== 'EXPRESS_REPAIR') return;
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const basePartCost = Math.max(
      100,
      Math.round(
        ((currentEncounter.expressPartCost ?? 0) * partSpec.costMultiplier) / 50
      ) * 50
    );
    const expressFee = getQuickRepairExpressFee(basePartCost);
    if (shop.cash < basePartCost + expressFee) return;
    completeExpressRepair(0, expressFee, 'STANDARD', partQuality, false);
  };

  const handleExpressOpenTest = () => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'EXPRESS_REPAIR' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      !currentEncounter.secondaryHiddenDefectId ||
      currentEncounter.secondaryApprovalStatus !== 'UNOPENED'
    ) {
      return;
    }
    const secDef = DEFECT_CATALOG[currentEncounter.secondaryHiddenDefectId];
    soundFX.playScanDefect();
    setShakeTrigger((n) => n + 1);
    pushFeedback(
      `🔍 Ek Arıza Bulundu: ${secDef.name}! Müşteriyi arayıp ek onay isteyebilirsin.`,
      'amber'
    );
    updateCurrentEncounter((enc) => ({
      ...enc,
      secondaryApprovalStatus: 'DISCOVERED',
      messages: [
        ...enc.messages,
        {
          id: `sec_disc_${Date.now()}`,
          speaker: 'system',
          text: `Cihazı açtığında müşterinin söylemediği ikinci bir arıza tespit ettin: "${secDef.name}". Ek parça ${formatTRY(enc.secondaryDefectCost ?? 0)}, ek servis ücreti +${formatTRY(enc.secondaryDefectExtraPayout ?? 0)}. Müşteriyi arayıp onay isteyebilirsin!`,
          tone: 'warning',
        },
      ],
    }));
  };

  const handleExpressSecondaryDecision = (askCustomer: boolean) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'EXPRESS_REPAIR' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      !currentEncounter.secondaryHiddenDefectId ||
      currentEncounter.secondaryApprovalStatus !== 'DISCOVERED'
    ) {
      return;
    }
    const secDefId = currentEncounter.secondaryHiddenDefectId;
    const secDef = DEFECT_CATALOG[secDefId];
    const extraCost = currentEncounter.secondaryDefectCost ?? 0;
    const extraPayout = currentEncounter.secondaryDefectExtraPayout ?? 0;

    if (!askCustomer) {
      soundFX.playClick();
      updateCurrentEncounter((enc) => ({
        ...enc,
        secondaryApprovalStatus: 'SKIPPED',
        messages: [
          ...enc.messages,
          {
            id: `sec_skip_${Date.now()}`,
            speaker: 'system',
            text: 'Sadece ilk belirtilen arızayı onarmaya karar verdin.',
            tone: 'neutral',
          },
        ],
      }));
      return;
    }

    const combinedPartCost = (currentEncounter.expressPartCost ?? 0) + extraCost;
    if (shop.cash < combinedPartCost) {
      soundFX.playScanDefect();
      pushFeedback(
        `Ek parça için kasada toplam ${formatTRY(combinedPartCost)} olmalı — şimdilik sadece ilk arızayı yapabilirsin.`,
        'amber'
      );
      return;
    }

    const approved = Math.random() < 0.76;
    if (approved) {
      soundFX.playScanOk();
      pushFeedback(
        `📞 Müşteri ek onayı verdi! +${formatTRY(extraPayout)} ekstra servis ücreti eklendi!`,
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const enc = nextQueue[prev.currentQueueIndex];
        if (!enc) return prev;
        const nextDefIds = Array.from(
          new Set([
            ...(enc.expressDefectIds ?? (enc.expressDefectId ? [enc.expressDefectId] : [])),
            secDefId,
          ])
        );
        nextQueue[prev.currentQueueIndex] = {
          ...enc,
          secondaryApprovalStatus: 'APPROVED',
          expressDefectIds: nextDefIds,
          expressPartCost: (enc.expressPartCost ?? 0) + extraCost,
          customerPrice: enc.customerPrice + extraPayout,
          secretLimit: enc.secretLimit + extraPayout,
          moodScore: Math.min(100, enc.moodScore + 10),
          mood: 'happy',
          device: {
            ...enc.device,
            defects: Array.from(new Set([...enc.device.defects, secDefId])),
          },
          messages: [
            ...enc.messages,
            {
              id: `sec_ask_${Date.now()}`,
              speaker: 'player',
              text: `Alo, cihazı açtık ama "${secDef.name}" arızası da çıktı. +${formatTRY(extraPayout)} farkla ikisini birden halledelim mi?`,
            },
            {
              id: `sec_ok_${Date.now() + 1}`,
              speaker: 'customer',
              text: `İyi ki arayıp haber verdin usta, açılmışken onu da hallet! +${formatTRY(extraPayout)} benden, eline sağlık.`,
              tone: 'positive',
            },
          ],
        };
        return {
          ...prev,
          reputation: Math.min(5, prev.reputation + 0.08),
          dailyQueue: nextQueue,
        };
      });
    } else {
      soundFX.playClick();
      pushFeedback(
        '📞 Müşteri bütçesi yetmediği için sadece ilk arızayı istedi (+0.05★ dürüstlük itibarı).',
        'amber'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const enc = nextQueue[prev.currentQueueIndex];
        if (!enc) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...enc,
          secondaryApprovalStatus: 'DECLINED_BY_CUSTOMER',
          messages: [
            ...enc.messages,
            {
              id: `sec_ask_${Date.now()}`,
              speaker: 'player',
              text: `Alo, cihazın içinde "${secDef.name}" da çıktı, +${formatTRY(extraPayout)} farkla yapalım mı?`,
            },
            {
              id: `sec_no_${Date.now() + 1}`,
              speaker: 'customer',
              text: 'Sağ olasın usta haber verdiğin için ama bütçem şu an ona yetmez, sadece ilk söylediğim arızayı yap yeter.',
              tone: 'neutral',
            },
          ],
        };
        return {
          ...prev,
          reputation: Math.min(5, prev.reputation + 0.05),
          dailyQueue: nextQueue,
        };
      });
    }
  };

  const handleExpressRepairMini = (
    partQuality: PartQualityTier = 'OEM_PULLED'
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'EXPRESS_REPAIR' ||
      !currentEncounter.expressDefectId
    ) {
      return;
    }
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const partCost = Math.max(
      100,
      Math.round(
        ((currentEncounter.expressPartCost ?? 0) * partSpec.costMultiplier) / 50
      ) * 50
    );
    if (shop.cash < partCost) return;
    const allDefects =
      currentEncounter.expressDefectIds && currentEncounter.expressDefectIds.length > 0
        ? currentEncounter.expressDefectIds
        : [currentEncounter.expressDefectId];
    setMiniRepairJob({
      mode: 'EXPRESS',
      phone: currentEncounter.device,
      defectIds: allDefects,
      cost: partCost,
      partQuality,
    });
  };

  const handleIssueRepairTicket = (
    partQuality: PartQualityTier = 'OEM_PULLED'
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'EXPRESS_REPAIR' ||
      !currentEncounter.expressDefectId ||
      currentEncounter.outcome !== 'ACTIVE'
    ) {
      return;
    }
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const allDefects =
      currentEncounter.expressDefectIds &&
      currentEncounter.expressDefectIds.length > 0
        ? currentEncounter.expressDefectIds
        : [currentEncounter.expressDefectId];
    const nextNum = shop.nextTicketNumber ?? 101;
    const ticketCode = `#EMN-${nextNum}`;
    const agreedPayout = roundPrice(
      currentEncounter.customerPrice * partSpec.payoutMultiplier
    );
    const ticket: RepairTicket = {
      id: `tkt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      ticketCode,
      customerName: currentEncounter.customerName,
      archetypeId: currentEncounter.archetypeId,
      portraitPath: currentEncounter.portraitPath,
      device: currentEncounter.device,
      defectIds: allDefects,
      agreedPayout,
      partCost: currentEncounter.expressPartCost ?? 800,
      acceptedDay: shop.day,
      dueDay: shop.day + 1,
      status: 'PENDING_REPAIR',
      partQualityUsed: partQuality,
    };

    soundFX.playClick();
    pushFeedback(
      `🎫 ${ticketCode} Emanet Fişi Kesildi! Atölye > Emanet sekmesinden yarın gelmeden onar.`,
      'positive'
    );

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'DEAL_CLOSED',
        finalPrice: 0,
        mood: 'happy',
        messages: [
          ...currentEncounter.messages,
          {
            id: `tkt_p_${Date.now()}`,
            speaker: 'player',
            text: `Buyur ${ticketCode} numaralı emanet tamir fişin. Cihazı rafa aldım, yarına hazır edip testten geçireceğim.`,
          },
          {
            id: `tkt_c_${Date.now() + 1}`,
            speaker: 'customer',
            text: `Süper usta, ${ticketCode} fişini cebime koydum. Yarın gelip teslim alırım, kolay gelsin!`,
            tone: 'positive',
          },
        ],
      };
      return {
        ...prev,
        repairTickets: [ticket, ...(prev.repairTickets ?? [])],
        nextTicketNumber: nextNum + 1,
        dailyQueue: nextQueue,
      };
    });
  };

  const deliverRepairTicket = (
    ticket: RepairTicket,
    opts?: {
      lateDiscountPct?: number;
      extraPartCostDeducted?: number;
      overrideQuality?: RepairQuality;
      overridePartQuality?: PartQualityTier;
      overrideQcTested?: boolean;
    }
  ) => {
    const lateDiscountPct = opts?.lateDiscountPct ?? 0;
    const isOnTime = lateDiscountPct === 0;
    const trustBonus = isOnTime ? 450 : 0;
    const basePayout = roundPrice(ticket.agreedPayout * (1 - lateDiscountPct));
    const grossPayout = basePayout + trustBonus;
    const { taxAmount: saleTax, netAmount: netPayout } = calculateSaleTax(
      grossPayout,
      shop.staff,
      shop.staffLevels
    );
    const partTier =
      opts?.overridePartQuality ?? ticket.partQualityUsed ?? 'OEM_PULLED';
    const partSpec = PART_QUALITY_SPECS[partTier];
    const quality = opts?.overrideQuality ?? ticket.repairQuality ?? 'STANDARD';
    const qcTested = opts?.overrideQcTested ?? Boolean(ticket.qcTested);
    const extraPartCost = opts?.extraPartCostDeducted ?? 0;
    const netDelta = netPayout - extraPartCost;
    const repGain = isOnTime
      ? 0.12 + partSpec.repBonus + (qcTested ? 0.04 : 0)
      : 0.02;

    soundFX.playCashRegister();
    pushFeedback(
      isOnTime
        ? bi(
            `+${formatTRY(netDelta, 'tr')} · ${ticket.ticketCode} Zamanında Teslim (+450₺ Güven Bonusu)!`,
            `+${formatTRY(netDelta, 'en')} · ${ticket.ticketCode} On-Time Delivery (+${formatTRY(450, 'en')} Trust Bonus)!`
          )
        : `+${formatTRY(netDelta)} · ${ticket.ticketCode} Geç Teslim (-%${Math.round(lateDiscountPct * 100)})`,
      isOnTime ? 'positive' : 'amber'
    );

    setShop((prev) => {
      const nextTickets = (prev.repairTickets ?? []).filter(
        (t) => t.id !== ticket.id
      );

      const repairedDevice: PhoneDevice = {
        ...ticket.device,
        defects: ticket.device.defects.filter(
          (d) => !ticket.defectIds.includes(d)
        ),
        repairedDefects: [
          ...(ticket.device.repairedDefects ?? []),
          ...ticket.defectIds,
        ],
        lastRepairQuality: quality,
        partQualityUsed: partTier,
        qcTested,
        masterCrafted: quality === 'MASTER',
      };
      const witty = buildWittyEsnafReportNote(repairedDevice);
      const record: SoldPhoneRecord = {
        id: `tkt_rec_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        daySold: prev.day,
        customerName: ticket.customerName,
        archetypeId: ticket.archetypeId,
        deviceName: `${ticket.device.brand} ${ticket.device.model}`,
        salePrice: grossPayout,
        hadDefects: false,
        wasHappy: isOnTime,
        warrantyResolved: false,
        repairedDefects: ticket.defectIds,
        repairQuality: quality,
        partQualityUsed: partTier,
        wasOverseas: ticket.device.imeiStatus === 'UNREGISTERED_OVERSEAS',
        isExpressRepair: true,
        certificateNo: generateCertificateNumber(prev.day),
        imeiNumber: ticket.device.imeiNumber,
        warrantyDays: witty.warrantyDays,
        partBreakdown: buildDevicePartBreakdown(repairedDevice),
        craftsmanNote: witty.tr,
        warrantyPresented: false,
      };

      const nextQueue = [...prev.dailyQueue];
      const curEnc = nextQueue[prev.currentQueueIndex];
      if (curEnc && curEnc.type === 'TICKET_PICKUP') {
        nextQueue[prev.currentQueueIndex] = {
          ...curEnc,
          outcome: 'DEAL_CLOSED',
          finalPrice: grossPayout,
          profitDelta: netDelta,
          deliveredCertificateId: record.id,
          mood: isOnTime ? 'excited' : 'calm',
          moodScore: isOnTime ? 95 : 64,
          messages: [
            ...curEnc.messages,
            {
              id: `tp_p_${Date.now()}`,
              speaker: 'player',
              text: isOnTime
                ? `${ticket.ticketCode} hazır! Son kontrol testlerinden de geçti, güle güle kullan.`
                : `Kusura bakma biraz beklettim ama hemen tezgâhta hallettim, -%15 indirimle teslim ediyorum.`,
            },
            {
              id: `tp_c_${Date.now() + 1}`,
              speaker: 'customer',
              text: isOnTime
                ? `Sözünün erisin usta! Tam vaktinde hazır etmişsin, +450₺ güven bahşişi de benden, eline sağlık!`
                : `Neyse ki hallettin usta, indirim için de sağ ol. Bir dahakine vaktinde hazır olsun ama!`,
              tone: isOnTime ? 'positive' : 'neutral',
            },
          ],
        };
      }

      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - extraPartCost + netPayout,
        reputation: Math.max(1, Math.min(5, prev.reputation + repGain)),
        repairTickets: nextTickets,
        soldHistory: [record, ...(prev.soldHistory ?? [])].slice(0, 35),
        dailyQueue: nextQueue,
        totalProfitEarned: prev.totalProfitEarned + Math.max(0, netDelta),
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + extraPartCost,
          serviceRevenue: prev.todayStats.serviceRevenue + grossPayout,
          salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
          reputationDelta: prev.todayStats.reputationDelta + repGain,
        },
      };
      nextState = applyXpGain(nextState, isOnTime ? 40 : 20);
      return nextState;
    });
  };

  const handleResolveTicketPickup = (
    action: 'DELIVER' | 'RUSH_REPAIR' | 'EXTEND_DISCOUNT' | 'RETURN_UNFIXED'
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'TICKET_PICKUP' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      !currentEncounter.repairTicketId
    ) {
      return;
    }
    const ticket = (shop.repairTickets ?? []).find(
      (t) => t.id === currentEncounter.repairTicketId
    );
    if (!ticket) return;

    if (action === 'DELIVER') {
      if (ticket.status !== 'READY') return;
      deliverRepairTicket(ticket, { lateDiscountPct: 0 });
      return;
    }

    if (action === 'RUSH_REPAIR') {
      const partTier = ticket.partQualityUsed ?? 'OEM_PULLED';
      const partCost = ticket.partCost;
      if (shop.cash < partCost) return;
      if (shop.upgrades.includes('repair_bench')) {
        soundFX.playClick();
        setMiniRepairJob({
          mode: 'TICKET',
          phone: ticket.device,
          defectIds: ticket.defectIds,
          cost: partCost,
          partQuality: partTier,
          ticketId: ticket.id,
          isRushPickup: true,
        });
      } else {
        deliverRepairTicket(ticket, {
          lateDiscountPct: 0.15,
          extraPartCostDeducted: partCost,
          overrideQuality: 'STANDARD',
          overridePartQuality: partTier,
        });
      }
      return;
    }

    if (action === 'EXTEND_DISCOUNT') {
      const nextPayout = roundPrice(ticket.agreedPayout * 0.75);
      soundFX.playClick();
      pushFeedback(
        `⏳ ${ticket.ticketCode} Yarına Ertelendi (-%25 İndirim · Yeni Ücret: ${formatTRY(nextPayout)})`,
        'amber'
      );
      setShop((prev) => {
        const nextTickets = (prev.repairTickets ?? []).map((t) =>
          t.id === ticket.id
            ? {
                ...t,
                dueDay: prev.day + 1,
                agreedPayout: nextPayout,
                lateDiscountApplied: true,
              }
            : t
        );
        const nextQueue = [...prev.dailyQueue];
        nextQueue[prev.currentQueueIndex] = {
          ...currentEncounter,
          outcome: 'DEAL_CLOSED',
          finalPrice: 0,
          mood: 'annoyed',
          moodScore: 34,
          messages: [
            ...currentEncounter.messages,
            {
              id: `te_p_${Date.now()}`,
              speaker: 'player',
              text: `Çok özür dilerim, parça yetişmedi. -%25 indirim yapayım (${formatTRY(nextPayout)}), yarın kesin teslim edeyim.`,
            },
            {
              id: `te_c_${Date.now() + 1}`,
              speaker: 'customer',
              text: 'Mecburen kabul ediyorum ama yarın mutlaka hazır olsun usta, söz!',
              tone: 'warning',
            },
          ],
        };
        return {
          ...prev,
          reputation: Math.max(1, prev.reputation - 0.05),
          repairTickets: nextTickets,
          dailyQueue: nextQueue,
          todayStats: {
            ...prev.todayStats,
            reputationDelta: prev.todayStats.reputationDelta - 0.05,
          },
        };
      });
      return;
    }

    // RETURN_UNFIXED
    soundFX.playScanDefect();
    setShakeTrigger((n) => n + 1);
    pushFeedback(
      `❌ ${ticket.ticketCode} Onarılmadan İade Edildi (-0.20★ İtibar)`,
      'negative'
    );
    setShop((prev) => {
      const nextTickets = (prev.repairTickets ?? []).filter(
        (t) => t.id !== ticket.id
      );
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'WALKED_OUT',
        mood: 'annoyed',
        moodScore: 10,
        messages: [
          ...currentEncounter.messages,
          {
            id: `tu_c_${Date.now()}`,
            speaker: 'customer',
            text: 'Bir gün boşuna beklettin usta, bir de yapmadan veriyorsun! Bir daha adımımı atmam!',
            tone: 'danger',
          },
        ],
      };
      return {
        ...prev,
        reputation: Math.max(1, prev.reputation - 0.2),
        dealStreak: 0,
        repairTickets: nextTickets,
        dailyQueue: nextQueue,
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta - 0.2,
          dealsLost: prev.todayStats.dealsLost + 1,
        },
      };
    });
  };

  const handleDelegateExpressRepair = () => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'EXPRESS_REPAIR' ||
      !currentEncounter.expressDefectId ||
      currentEncounter.outcome !== 'ACTIVE' ||
      !shop.staff.includes('master_tech')
    ) {
      return;
    }
    const masterSpecs = getMasterTechSpecs(
      shop.staffLevels?.master_tech ?? 1,
      shop.upgrades
    );
    if ((shop.staffRepairQueue?.length ?? 0) >= masterSpecs.maxParallelJobs) return;
    const partCost = currentEncounter.expressPartCost ?? 0;
    if (shop.cash < partCost) return;

    const job: StaffRepairJob = {
      id: `srep_${Date.now()}`,
      mode: 'EXPRESS_CUSTOMER',
      customerName: currentEncounter.customerName,
      deviceName: `${currentEncounter.device.brand} ${currentEncounter.device.model}`,
      defectIds: [currentEncounter.expressDefectId],
      turnsRemaining: masterSpecs.turnsPerJob,
      totalTurns: masterSpecs.turnsPerJob,
      payout: currentEncounter.customerPrice,
    };

    soundFX.playRepair();
    pushFeedback(
      `Hasan Usta’ya Aktarıldı (${masterSpecs.turnsPerJob} turda otomatik teslim)!`,
      'positive'
    );

    const { taxAmount: estTax } = calculateSaleTax(
      currentEncounter.customerPrice,
      shop.staff,
      shop.staffLevels
    );
    const estNetProfit = currentEncounter.customerPrice - estTax - partCost;

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      const nextStreak = prev.dealStreak + 1;
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'DEAL_CLOSED',
        finalPrice: currentEncounter.customerPrice,
        profitDelta: estNetProfit,
        mood: 'happy',
        messages: [
          ...currentEncounter.messages,
          {
            id: `del_${Date.now()}`,
            speaker: 'player',
            text: `Cihazı hemen Baş Ustam Hasan’a teslim ediyorum, ${masterSpecs.turnsPerJob} tur içinde bitirip sana ulaştıracak!`,
          },
          {
            id: `delc_${Date.now()}`,
            speaker: 'customer',
            text: 'Süper usta, Hasan Usta’nın eline güveniyorum. Bitince ödemeyi hemen geçerim!',
            tone: 'positive',
          },
        ],
      };
      return {
        ...prev,
        cash: prev.cash - partCost,
        dealStreak: nextStreak,
        bestDealStreak: Math.max(prev.bestDealStreak, nextStreak),
        dailyQueue: nextQueue,
        staffRepairQueue: [...(prev.staffRepairQueue ?? []), job],
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + partCost,
        },
      };
    });
  };

  const handleAcceptBulkAuction = () => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'BULK_AUCTION' ||
      !currentEncounter.bundleDevices
    ) {
      return;
    }
    const price = currentEncounter.customerPrice;
    if (shop.cash < price) return;
    soundFX.playCashRegister();
    pushFeedback(`-${formatTRY(price)} · 2 Gizemli Cihaz Alındı!`, 'amber');

    const perPhoneCost = Math.round(price / 2);
    const revealedPhones: PhoneDevice[] = currentEncounter.bundleDevices.map((d) => ({
      ...d,
      purchasePrice: perPhoneCost,
      inspected: { screen: true, battery: true, imei: true, hardware: true },
      listedForSale: false,
      askingPrice: roundPrice(
        calculateMarketValue(d, false, shop.dailyNews, shop.upgrades) * 1.15
      ),
    }));

    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'DEAL_CLOSED',
        finalPrice: price,
        mood: 'happy',
        messages: [
          ...currentEncounter.messages,
          {
            id: `auc_${Date.now()}`,
            speaker: 'customer',
            text: DEAL_ACCEPTED_LINES.BULK_AUCTION[0],
            tone: 'positive',
          },
        ],
      };

      let nextDiscovered = prev.discoveredSpecIds;
      for (const p of revealedPhones) {
        nextDiscovered = discoverSpec(nextDiscovered, p.specId);
      }
      const nextStreak = prev.dealStreak + 1;
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - price,
        dealStreak: nextStreak,
        bestDealStreak: Math.max(prev.bestDealStreak, nextStreak),
        discoveredSpecIds: nextDiscovered,
        inventory: [...revealedPhones, ...prev.inventory],
        dailyQueue: nextQueue,
        todayStats: {
          ...prev.todayStats,
          phonesBought: prev.todayStats.phonesBought + revealedPhones.length,
          buySpend: prev.todayStats.buySpend + price,
        },
      };
      return applyXpGain(nextState, 40);
    });
  };

  const handleDismiss = () => {
    if (!currentEncounter || currentEncounter.outcome !== 'ACTIVE') return;
    const caughtStolen =
      (currentEncounter.type === 'SELLER' && Boolean(currentEncounter.device.stolenExposed)) ||
      (currentEncounter.type === 'TRADE_IN' &&
        Boolean(currentEncounter.tradeInDevice?.stolenExposed));
    if (caughtStolen) {
      soundFX.playQuestClaim();
      pushFeedback(
        '🛡️ Çalıntı Cihaz Reddedildi & İhbar Edildi! +0.18★ İtibar & +45 XP!',
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const enc = nextQueue[prev.currentQueueIndex];
        if (!enc) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...enc,
          outcome: 'DISMISSED',
          mood: 'angry',
          messages: [
            ...enc.messages,
            {
              id: `dismiss_stolen_${Date.now()}`,
              speaker: 'player',
              text: 'Bu cihaz BTK kayıtlarında çalıntı görünüyor! Dükkanıma faturasız çalıntı mal sokmam, tutanak için bildiriyorum!',
              tone: 'positive',
            },
          ],
        };
        const updated: ShopState = {
          ...prev,
          reputation: Math.min(5, prev.reputation + 0.18),
          dailyQueue: nextQueue,
          neighborhoodGossip: updateNeighborhoodGossip(
            prev.neighborhoodGossip,
            1,
            prev.day
          ),
          todayStats: {
            ...prev.todayStats,
            reputationDelta: prev.todayStats.reputationDelta + 0.18,
          },
        };
        return applyXpGain(updated, 45);
      });
      return;
    }

    soundFX.playClick();
    updateCurrentEncounter((enc) => ({
      ...enc,
      outcome: 'DISMISSED',
      mood: 'calm',
      messages: [
        ...enc.messages,
        {
          id: `dismiss_${Date.now()}`,
          speaker: 'player',
          text: 'Bugün anlaşamadık, başka zaman yine beklerim. Hayırlı günler!',
        },
      ],
    }));
  };

  const handlePlaceOnDeskReaction = (line: string) => {
    updateCurrentEncounter((enc) => {
      if (enc.messages.some((m) => m.id.startsWith('desk_'))) {
        return enc;
      }
      return {
        ...enc,
        messages: [
          ...enc.messages,
          {
            id: `desk_${Date.now()}`,
            speaker: 'player',
            text: line,
            tone: 'neutral',
          },
        ],
      };
    });
  };

  const handlePitchCrossSell = (accessoryId: AccessoryId) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'BUYER' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      (currentEncounter.crossSellTriedIds ?? []).includes(accessoryId)
    ) {
      return;
    }
    const stock = shop.accessories[accessoryId];
    if (!stock || stock.quantity <= 0) return;

    const crossSellBonus = getCrossSellBonusChance(
      shop.upgrades,
      shop.staff,
      shop.staffLevels
    );
    const result = evaluateCrossSellPitch(
      currentEncounter,
      accessoryId,
      stock,
      shop.level,
      shop.legacyPath,
      crossSellBonus
    );

    if (result.accepted) {
      soundFX.playScanOk();
      pushFeedback(`Aksesuar Sepete Eklendi (+${formatTRY(result.retailPrice)})!`, 'positive');
    } else {
      soundFX.playClick();
      pushFeedback('Bu Aksesuarı İstemedi · Başka Ürün Öner!', 'amber');
    }

    updateCurrentEncounter(() => result.updatedEncounter);
  };

  const handleCompleteAccessoryOrder = () => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'ACCESSORY_BUYER' ||
      !currentEncounter.accessoryOrder ||
      currentEncounter.outcome !== 'ACTIVE'
    ) {
      return;
    }

    const order = currentEncounter.accessoryOrder;
    let totalRev = 0;
    let totalProfit = 0;
    let totalUnits = 0;

    for (const line of order) {
      const stock = shop.accessories[line.id];
      const unitWholesale = getAccessoryWholesaleCost(line.id, shop.legacyPath);
      const sellQty = Math.min(line.quantity, stock?.quantity ?? 0);
      if (sellQty > 0) {
        totalUnits += sellQty;
        totalRev += sellQty * line.unitPrice;
        totalProfit += sellQty * (line.unitPrice - unitWholesale);
      }
    }

    if (totalUnits === 0) {
      pushFeedback('Reyonda stok tükendi!', 'negative');
      handleDismiss();
      return;
    }

    const { taxAmount: saleTax, netAmount: netRev } = calculateSaleTax(
      totalRev,
      shop.staff,
      shop.staffLevels
    );
    const netProfit = totalProfit - saleTax;

    soundFX.playCashRegister();
    pushFeedback(
      `+${formatTRY(netRev)} · ${totalUnits} Aksesuar Satıldı (-${formatTRY(saleTax)} vergi)!`,
      'positive'
    );

    setShop((prev) => {
      const nextAccessories = { ...prev.accessories };
      for (const line of order) {
        const cur = nextAccessories[line.id];
        if (!cur) continue;
        const sellQty = Math.min(line.quantity, cur.quantity);
        nextAccessories[line.id] = {
          ...cur,
          quantity: cur.quantity - sellQty,
          totalSold: cur.totalSold + sellQty,
        };
      }

      const nextQueue = [...prev.dailyQueue];
      nextQueue[prev.currentQueueIndex] = {
        ...currentEncounter,
        outcome: 'DEAL_CLOSED',
        finalPrice: totalRev,
        profitDelta: netProfit,
        mood: 'happy',
        messages: [
          ...currentEncounter.messages,
          {
            id: `acc_done_${Date.now()}`,
            speaker: 'customer',
            text: DEAL_ACCEPTED_LINES.ACCESSORY_BUYER[0],
            tone: 'positive',
          },
        ],
      };

      const repGain = 0.06;
      const nextStreak = prev.dealStreak + 1;
      const adBoost = consume2xCashMultiplier(prev, Math.max(150, netRev));
      if (adBoost.extraCash > 0) {
        window.setTimeout(() => {
          pushFeedback(
            `⚡ 2x Reklam Çarpanı: +${formatTRY(adBoost.extraCash)} aksesuar bonusu! (${adBoost.remainingDeals} kaldı)`,
            'amber'
          );
        }, 90);
      }
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash + netRev + adBoost.extraCash,
        reputation: Math.min(5, prev.reputation + repGain),
        dealStreak: nextStreak,
        bestDealStreak: Math.max(prev.bestDealStreak, nextStreak),
        accessories: nextAccessories,
        dailyQueue: nextQueue,
        adState: adBoost.nextAdState,
        totalAccessoriesSold: prev.totalAccessoriesSold + totalUnits,
        totalProfitEarned: prev.totalProfitEarned + netProfit + adBoost.extraCash,
        todayStats: {
          ...prev.todayStats,
          accessoriesSold: prev.todayStats.accessoriesSold + totalUnits,
          accessoryRevenue: prev.todayStats.accessoryRevenue + totalRev + adBoost.extraCash,
          salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
          reputationDelta: prev.todayStats.reputationDelta + repGain,
        },
      };
      nextState = applyXpGain(nextState, 18 + totalUnits * 6);
      return applyQuestProgress(nextState, 'SELL_ACCESSORY', totalUnits);
    });
  };

  const handleBuyAccessoryStock = (
    accessoryId: AccessoryId,
    quantity: number,
    expressDelivery: boolean
  ) => {
    const spec = getAccessorySpec(accessoryId);
    const locSpec = getLocalizedAccessory(accessoryId, lang);
    if (!hasAccessoryLicense(shop.upgrades)) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          'Önce Aksesuar Reyonu Lisansı satın almalısın!',
          'Purchase the Accessory Counter License first!'
        ),
        'amber'
      );
      return;
    }
    if (!isAccessoryUnlocked(accessoryId, shop.shopTier, shop.upgrades)) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          `${locSpec.name} ${spec.minShopTier}. Dükkan kademesinde açılır!`,
          `${locSpec.name} unlocks at Shop Tier ${spec.minShopTier}!`
        ),
        'amber'
      );
      return;
    }
    const unitCost = getAccessoryWholesaleCost(accessoryId, shop.legacyPath);
    const shippingFee = expressDelivery ? EXPRESS_ACCESSORY_FEE : 0;
    const totalCost = unitCost * quantity + shippingFee;
    if (shop.cash < totalCost) return;
    soundFX.playCashRegister();

    if (expressDelivery) {
      pushFeedback(
        bi(
          `-${formatTRY(totalCost)} · +${quantity} ${locSpec.name} (Hemen Geldi!)`,
          `-${formatTRY(totalCost)} · +${quantity} ${locSpec.name} (Delivered!)`
        ),
        'amber'
      );
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - totalCost,
        accessories: {
          ...prev.accessories,
          [accessoryId]: {
            ...prev.accessories[accessoryId],
            quantity: prev.accessories[accessoryId].quantity + quantity,
          },
        },
        todayStats: {
          ...prev.todayStats,
          wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
        },
      }));
    } else {
      pushFeedback(
        bi(
          `-${formatTRY(totalCost)} · ${quantity}x ${locSpec.name} Kargoya Verildi (1 Gün)`,
          `-${formatTRY(totalCost)} · ${quantity}x ${locSpec.name} Ordered (1 Day)`
        ),
        'amber'
      );
      const order: PendingWholesaleOrder = {
        id: `wh_acc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        kind: 'ACCESSORY',
        label: `${quantity}x ${locSpec.name}`,
        daysRemaining: 1,
        totalDays: 1,
        accessoryId,
        quantity,
        wholesaleCost: totalCost,
      };
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - totalCost,
        pendingWholesaleOrders: [...(prev.pendingWholesaleOrders ?? []), order],
        todayStats: {
          ...prev.todayStats,
          wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
        },
      }));
    }
  };

  const handleUpdateAccessoryPrice = (accessoryId: AccessoryId, newPrice: number) => {
    setShop((prev) => ({
      ...prev,
      accessories: {
        ...prev.accessories,
        [accessoryId]: {
          ...prev.accessories[accessoryId],
          retailPrice: newPrice,
        },
      },
    }));
  };

  const handleOrderBrandNewPhone = (
    spec: PhoneModelSpec,
    wholesaleCost: number,
    expressDelivery: boolean,
    isPreOrder = false
  ) => {
    if (!hasBrandNewLicense(shop.upgrades)) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          'Önce Sıfır Telefon Bayilik Lisansı almalısın!',
          'Purchase the Sealed Phone Dealership License first!'
        ),
        'amber'
      );
      return;
    }
    const dailyStockLeft = shop.dailyWholesaleStock?.[spec.id] ?? 1;
    if (dailyStockLeft <= 0) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          `${spec.brand} ${spec.model} günlük toptancı stoğu tükendi! Yarın yenilenecek.`,
          `${spec.brand} ${spec.model} daily wholesale stock is sold out! Restocks tomorrow.`
        ),
        'amber'
      );
      return;
    }
    const useFastTicket =
      expressDelivery && !isPreOrder && (shop.fastCargoTickets ?? 0) > 0;
    const shippingFee =
      expressDelivery && !isPreOrder && !useFastTicket ? EXPRESS_PHONE_FEE : 0;
    const totalCost = wholesaleCost + shippingFee;
    if (shop.cash < totalCost) return;
    soundFX.playCashRegister();

    const matchingDist = BRAND_DISTRIBUTORS.find((d) =>
      d.brands.includes(spec.brand)
    );
    const leadDays = getWholesaleLeadDays(spec.tier, isPreOrder);

    setShop((prev) => {
      const nextLoyalty = { ...(prev.distributorLoyalty ?? {}) };
      if (matchingDist) {
        nextLoyalty[matchingDist.id] = (nextLoyalty[matchingDist.id] ?? 0) + 1;
      }
      const nextStockMap = {
        ...(prev.dailyWholesaleStock ?? {}),
        [spec.id]: Math.max(0, (prev.dailyWholesaleStock?.[spec.id] ?? 1) - 1),
      };

      // If buying from an active Flash Wholesale Deal, decrement remaining stock!
      let nextFlash = prev.flashWholesaleDeal;
      if (
        nextFlash &&
        !nextFlash.expired &&
        nextFlash.brand === spec.brand &&
        nextFlash.remainingStock > 0
      ) {
        const rem = nextFlash.remainingStock - 1;
        nextFlash = {
          ...nextFlash,
          remainingStock: rem,
          expired: rem <= 0,
        };
      }

      if (expressDelivery && !isPreOrder) {
        const newPhone = generateBrandNewPhone(
          spec,
          wholesaleCost,
          prev.dailyNews,
          prev.upgrades,
          prev.marketSupplyWave
        );
        const nextState: ShopState = {
          ...prev,
          cash: prev.cash - totalCost,
          fastCargoTickets: useFastTicket
            ? Math.max(0, (prev.fastCargoTickets ?? 0) - 1)
            : prev.fastCargoTickets ?? 0,
          dailyWholesaleStock: nextStockMap,
          inventory: [newPhone, ...prev.inventory],
          distributorLoyalty: nextLoyalty,
          flashWholesaleDeal: nextFlash,
          discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, spec.id),
          todayStats: {
            ...prev.todayStats,
            wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
          },
        };
        return applyXpGain(nextState, 18);
      } else {
        const cargoOrder: PendingWholesaleOrder = {
          id: `wh_ph_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          kind: 'PHONE',
          label: isPreOrder
            ? `Ön Sipariş · Sıfır ${spec.brand} ${spec.model}`
            : `Sıfır ${spec.brand} ${spec.model}`,
          daysRemaining: leadDays,
          totalDays: leadDays,
          specId: spec.id,
          wholesaleCost,
          isPreOrder,
        };
        const nextState: ShopState = {
          ...prev,
          cash: prev.cash - totalCost,
          dailyWholesaleStock: nextStockMap,
          pendingWholesaleOrders: [...(prev.pendingWholesaleOrders ?? []), cargoOrder],
          distributorLoyalty: nextLoyalty,
          flashWholesaleDeal: nextFlash,
          discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, spec.id),
          todayStats: {
            ...prev.todayStats,
            wholesaleSpend: prev.todayStats.wholesaleSpend + totalCost,
          },
        };
        return applyXpGain(nextState, isPreOrder ? 22 : 18);
      }
    });

    pushFeedback(
      isPreOrder
        ? `📦 Ön Sipariş Kilitlendi: Sıfır ${spec.brand} ${spec.model} (${formatTRY(wholesaleCost)}) — ${leadDays} günde teslim!`
        : expressDelivery
        ? useFastTicket
          ? `🎫 Hızlı Kargo Bileti · -${formatTRY(totalCost)} · Sıfır ${spec.brand} ${spec.model} Hemen Geldi!`
          : `-${formatTRY(totalCost)} · Sıfır ${spec.brand} ${spec.model} Hemen Geldi!`
        : `-${formatTRY(totalCost)} · Sıfır ${spec.brand} ${spec.model} Kargoya Verildi (${leadDays} Gün)!`,
      'positive'
    );
  };

  const handleBorrowNeighborPart = (partId: SparePartId) => {
    const borrowedToday = shop.neighborPartsBorrowedToday ?? 0;
    if (borrowedToday >= 3) {
      pushFeedback('Komşu Ahmet Usta bugünlük 3 parça ödünç verdi, yarın yine sorabilirsin!', 'amber');
      return;
    }
    const cost = getNeighborBorrowPartCost(partId);
    if (shop.cash < cost) {
      pushFeedback(`Yetersiz kasa (${formatTRY(cost)} gerekli)!`, 'negative');
      return;
    }
    const partLabels: Record<SparePartId, string> = {
      screen: 'Ekran',
      battery: 'Pil',
      board_kit: 'Anakart Kiti',
    };
    soundFX.playCashRegister();
    pushFeedback(
      `🤝 Komşu Ahmet Usta'dan +1 ${partLabels[partId]} ödünç alındı (-${formatTRY(cost)} komisyon)!`,
      'positive'
    );
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      neighborPartsBorrowedToday: (prev.neighborPartsBorrowedToday ?? 0) + 1,
      spareParts: {
        screen: (prev.spareParts?.screen ?? 0) + (partId === 'screen' ? 1 : 0),
        battery: (prev.spareParts?.battery ?? 0) + (partId === 'battery' ? 1 : 0),
        board_kit: (prev.spareParts?.board_kit ?? 0) + (partId === 'board_kit' ? 1 : 0),
      },
      todayStats: {
        ...prev.todayStats,
        repairSpend: prev.todayStats.repairSpend + cost,
      },
    }));
  };

  const handleAcceptNeighborConsignment = () => {
    const offer = shop.neighborConsignmentOffer;
    if (!offer || offer.accepted) return;
    if (shop.cash < offer.depositCost) {
      pushFeedback(`Konsinye kaporası için ${formatTRY(offer.depositCost)} gerekli!`, 'negative');
      return;
    }
    const spec = PHONE_CATALOG.find((p) => p.id === offer.specId);
    if (!spec) return;

    const maxSlots = getShowcaseCapacity(
      shop.shopTier,
      shop.upgrades,
      shop.showcaseUpgradeLevel ?? 0
    );
    const currentListed = shop.inventory.filter((p) => p.listedForSale).length;
    const canAutoList = currentListed < maxSlots;

    soundFX.playCashRegister();
    pushFeedback(
      canAutoList
        ? `🤝 ${offer.ownerName}'dan ${spec.brand} ${spec.model} konsinye çekilip vitrine kondu! Satılınca payı otomatik ödenir.`
        : `🤝 ${offer.ownerName}'dan ${spec.brand} ${spec.model} konsinye alındı! Vitrin dolu olduğu için Atölye'ye eklendi.`,
      'positive'
    );
    setShop((prev) => {
      const prevMaxSlots = getShowcaseCapacity(
        prev.shopTier,
        prev.upgrades,
        prev.showcaseUpgradeLevel ?? 0
      );
      const prevListed = prev.inventory.filter((p) => p.listedForSale).length;
      const autoList = prevListed < prevMaxSlots;
      const consignedPhone: PhoneDevice = {
        uid: `consign_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        specId: spec.id,
        brand: spec.brand,
        model: spec.model,
        storage: spec.storage,
        tier: spec.tier,
        bodyColor: spec.bodyColor,
        accentColor: spec.accentColor,
        cameraLayout: spec.cameraLayout,
        baseValue: spec.baseValue,
        batteryHealth: 94,
        reportedBatteryHealth: 94,
        batteryCycles: 85,
        imeiNumber: `35${Math.floor(1000000000000 + Math.random() * 8999999999999)}`,
        imeiStatus: 'TR_REGISTERED',
        warrantyMonths: 6,
        defects: [],
        repairedDefects: [],
        inspected: { screen: true, battery: true, imei: true, hardware: true },
        purchasePrice: offer.depositCost,
        repairSpend: 0,
        listedForSale: autoList,
        askingPrice: offer.retailEstimate,
        hasBoxAndCharger: true,
        dayAcquired: prev.day,
        isConsigned: true,
        consignmentOwnerCost: offer.ownerShare,
        consignmentOwnerName: offer.ownerName,
      };
      return {
        ...prev,
        cash: prev.cash - offer.depositCost,
        inventory: [consignedPhone, ...prev.inventory],
        discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, spec.id),
        neighborConsignmentOffer: { ...offer, accepted: true },
        todayStats: {
          ...prev.todayStats,
          buySpend: prev.todayStats.buySpend + offer.depositCost,
        },
      };
    });
  };

  const handleClaimStoryChapter = (chapterId: string) => {
    const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
    if (
      !ch ||
      shop.claimedChapterIds.includes(chapterId) ||
      getStoryChapterCurrentValue(shop, ch) < ch.target
    ) {
      return;
    }
    soundFX.playQuestClaim();
    pushFeedback(
      `Hikaye Bölümü Tamam! +${formatTRY(ch.rewardCash)}${ch.rewardXp > 0 ? ` · +${ch.rewardXp} XP` : ''}`,
      'positive'
    );
    setShop((prev) => {
      const updated: ShopState = {
        ...prev,
        cash: prev.cash + ch.rewardCash,
        claimedChapterIds: [...prev.claimedChapterIds, chapterId],
        todayStats: {
          ...prev.todayStats,
          questRewards: prev.todayStats.questRewards + ch.rewardCash,
        },
      };
      return applyXpGain(updated, ch.rewardXp);
    });
  };

  const handleNextCustomer = () => {
    soundFX.playClick();
    if (shop.currentQueueIndex + 1 < shop.dailyQueue.length) {
      // Compute turn ticks ONCE (prevents double-random desync between toast and state!)
      const staffTick = advanceStaffRepairsOnTurn(shop);
      const rivalTick = tickRivalFlashSnatch(shop.flashWholesaleDeal);

      if (staffTick.notifications.length > 0) {
        pushFeedback(staffTick.notifications[0], 'positive');
      }
      if (rivalTick.justSoldOut && shop.flashWholesaleDeal) {
        pushFeedback(
          `Rakipler ${shop.flashWholesaleDeal.brand} indirim stoğunu tüketti!`,
          'negative'
        );
      }

      setShop((prev) => {
        const nextIdx = prev.currentQueueIndex + 1;
        const nextQueue = [...prev.dailyQueue];

        // Guard against ghost/unlisted/staff-assigned phone buyers in the queue!
        const incoming = nextQueue[nextIdx];
        if (incoming && (incoming.type === 'BUYER' || incoming.type === 'TRADE_IN')) {
          const liveDevice = staffTick.updatedInventory.find(
            (p) => p.uid === incoming.device.uid && p.listedForSale && !p.assignedToStaff
          );
          if (liveDevice) {
            // Sync live askingPrice if player updated it in Workshop
            if (liveDevice.askingPrice !== incoming.device.askingPrice) {
              nextQueue[nextIdx] =
                incoming.type === 'TRADE_IN'
                  ? createTradeInEncounter(
                      { ...prev, inventory: staffTick.updatedInventory },
                      liveDevice
                    )
                  : createBuyerEncounter(
                      { ...prev, inventory: staffTick.updatedInventory },
                      liveDevice
                    );
            }
          } else {
            const fallbackListed = staffTick.updatedInventory.find(
              (p) => p.listedForSale && !p.assignedToStaff
            );
            nextQueue[nextIdx] = fallbackListed
              ? incoming.type === 'TRADE_IN'
                ? createTradeInEncounter(
                    { ...prev, inventory: staffTick.updatedInventory },
                    fallbackListed
                  )
                : createBuyerEncounter(
                    { ...prev, inventory: staffTick.updatedInventory },
                    fallbackListed
                  )
              : createSellerEncounter({ ...prev, inventory: staffTick.updatedInventory });
          }
        }

        // Apply any queued store-event modifier to the incoming customer
        if (prev.nextCustomerEventEffect && nextQueue[nextIdx]) {
          nextQueue[nextIdx] = applyEventEffectToEncounter(
            nextQueue[nextIdx],
            prev.nextCustomerEventEffect
          );
        }

        // Possibly trigger a fresh mid-day Random Store Event for the following customer
        const newEvent = maybeTriggerRandomStoreEvent(prev);
        const queuedEffect = newEvent
          ? {
              title: newEvent.title,
              moodDelta: newEvent.moodDelta,
              patienceDelta: newEvent.patienceDelta,
              budgetMultiplier: newEvent.budgetMultiplier,
              visualKind: newEvent.visualKind,
            }
          : null;

        const netStaffPayout =
          staffTick.completedPayoutGross - staffTick.completedTax;

        let nextState: ShopState = {
          ...prev,
          cash: prev.cash + netStaffPayout,
          inventory: staffTick.updatedInventory,
          staffRepairQueue: staffTick.updatedQueue,
          flashWholesaleDeal: rivalTick.updatedDeal,
          dailyQueue: nextQueue,
          currentQueueIndex: nextIdx,
          activeStoreEvent: newEvent ?? null,
          nextCustomerEventEffect: queuedEffect,
          storeEventsTriggeredToday:
            (prev.storeEventsTriggeredToday ?? 0) + (newEvent ? 1 : 0),
          totalPhonesRepaired: prev.totalPhonesRepaired + staffTick.completedCount,
          totalProfitEarned: prev.totalProfitEarned + netStaffPayout,
          todayStats: {
            ...prev.todayStats,
            serviceRevenue:
              prev.todayStats.serviceRevenue + staffTick.completedPayoutGross,
            salesTaxPaid:
              (prev.todayStats.salesTaxPaid ?? 0) + staffTick.completedTax,
          },
        };
        if (staffTick.xpEarned > 0) {
          nextState = applyXpGain(nextState, staffTick.xpEarned);
        }
        if (staffTick.completedCount > 0) {
          nextState = applyQuestProgress(nextState, 'REPAIR_PHONE', staffTick.completedCount);
          nextState = advanceDramaProgress(
            nextState,
            'REPAIR_PHONES',
            staffTick.completedCount
          );
        }
        return nextState;
      });
    } else {
      // Also advance Hasan Usta's queue on the final customer turn of the day!
      const finalStaffTick = advanceStaffRepairsOnTurn(shop);
      for (const note of finalStaffTick.notifications) {
        pushFeedback(note, 'positive');
      }
      const netFinalStaffPayout =
        finalStaffTick.completedPayoutGross - finalStaffTick.completedTax;
      const stateAfterFinalStaff: ShopState = {
        ...shop,
        cash: shop.cash + netFinalStaffPayout,
        inventory: finalStaffTick.updatedInventory,
        staffRepairQueue: finalStaffTick.updatedQueue,
      };

      const rawRent = getDailyRent(stateAfterFinalStaff.day, stateAfterFinalStaff.shopTier);
      const rentDiscountPct = Math.max(0, Math.min(0.6, stateAfterFinalStaff.todayRentDiscountPct ?? 0));
      const rent = Math.round(rawRent * (1 - rentDiscountPct));
      const utilityBill = getDailyUtilityBill(
        stateAfterFinalStaff.day,
        stateAfterFinalStaff.shopTier,
        stateAfterFinalStaff.upgrades.length,
        stateAfterFinalStaff.branches.length
      );
      const wages = getDailyStaffWages(stateAfterFinalStaff.staff);
      const techWork = applyMasterTechEndOfDay(stateAfterFinalStaff);
      const passiveAcc = simulateEndOfDayAccessorySales(stateAfterFinalStaff);
      const { taxAmount: passiveAccTax } = calculateSaleTax(
        passiveAcc.revenue,
        stateAfterFinalStaff.staff,
        stateAfterFinalStaff.staffLevels
      );
      const empireEod = processEmpireEndOfDay(stateAfterFinalStaff);
      const nextCash =
        stateAfterFinalStaff.cash +
        passiveAcc.revenue -
        passiveAccTax +
        empireEod.branchIncome -
        rent -
        utilityBill -
        wages -
        techWork.cost -
        empireEod.loanPayments;
      soundFX.playDayComplete();

      if (empireEod.passive2xApplied) {
        pushFeedback(
          `⚡ 2x Pasif Gelir Çarpanı Uygulandı (+${formatTRY(empireEod.branchIncome)})!`,
          'positive'
        );
      }

      if (empireEod.overdueTaxNotice) {
        pushFeedback('Maliye Gecikme Cezası Uygulandı (-0.15★)!', 'negative');
      }

      const remainingAccessoryUnits = Object.values(passiveAcc.updatedAccessories).reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      const hasPendingOrders = (shop.pendingWholesaleOrders?.length ?? 0) > 0;

      setShop((prev) => {
        const nextRepAfterTax = Math.max(
          1,
          Math.min(5, prev.reputation + empireEod.overdueTaxRepDelta)
        );
        const finalStats = {
          ...prev.todayStats,
          rentCost: rent,
          utilityBillsCost: utilityBill,
          staffWages: wages,
          serviceRevenue:
            prev.todayStats.serviceRevenue + finalStaffTick.completedPayoutGross,
          repairSpend: prev.todayStats.repairSpend + techWork.cost,
          accessoriesSold: prev.todayStats.accessoriesSold + passiveAcc.unitsSold,
          accessoryRevenue: prev.todayStats.accessoryRevenue + passiveAcc.revenue,
          salesTaxPaid:
            (prev.todayStats.salesTaxPaid ?? 0) +
            finalStaffTick.completedTax +
            passiveAccTax,
          branchIncome: (prev.todayStats.branchIncome ?? 0) + empireEod.branchIncome,
          loanPayments: (prev.todayStats.loanPayments ?? 0) + empireEod.loanPayments,
          reputationDelta:
            prev.todayStats.reputationDelta + empireEod.overdueTaxRepDelta,
          autoRepairedNote: techWork.note,
          passiveAccessoryNote: passiveAcc.note,
        };
        const historyEntry = buildDayHistoryEntry(
          finalStats,
          prev.dailyNews.headline,
          nextRepAfterTax,
          nextCash
        );
        const qualifiedProfitHighRep =
          historyEntry.netCashFlow > 0 && nextRepAfterTax >= 4.5;
        const nextProfitHighRepStreak = qualifiedProfitHighRep
          ? (prev.consecutiveProfitHighRepDays ?? 0) + 1
          : 0;
        const filteredHistory = prev.history.filter(
          (entry) => entry.day !== prev.day
        );
        const eodLoansClosedCount = empireEod.paidOffLoans.length;
        const eodPrestigeBonusAdd =
          eodLoansClosedCount > 0
            ? eodLoansClosedCount * 4 + (empireEod.allLoansCleared ? 4 : 0)
            : 0;
        const nextDebtFreePrestige =
          (prev.debtFreePrestigeBonus ?? 0) + eodPrestigeBonusAdd;

        if (eodLoansClosedCount > 0) {
          const clearedLoanName =
            empireEod.paidOffLoans.length === 1
              ? empireEod.paidOffLoans[0].name
              : `${empireEod.paidOffLoans.length} Ticari Kredi`;
          const clearedTotal = empireEod.paidOffLoans.reduce(
            (sum, l) => sum + l.remainingBalance,
            0
          );
          window.setTimeout(() => {
            soundFX.playQuestClaim();
            triggerHaptic(prev.hapticsEnabled, 'success');
            setDebtClearedOverlay({
              id: Date.now(),
              loanName: clearedLoanName,
              amountCleared: clearedTotal,
              prestigeBonusAdded: eodPrestigeBonusAdd,
              totalDebtFreePrestige: nextDebtFreePrestige,
              allLoansZero: empireEod.allLoansCleared,
            });
          }, 260);
        }

        const syncedWeeklyChallenges = (prev.weeklyChallenges ?? []).map((q) => {
          if (q.kind !== 'PROFIT_STREAK_HIGH_REP' || q.claimed || q.progress >= q.target) {
            return q;
          }
          return {
            ...q,
            progress: Math.min(q.target, nextProfitHighRepStreak),
          };
        });

        let nextState: ShopState = {
          ...prev,
          cash: nextCash,
          reputation: nextRepAfterTax,
          consecutiveProfitHighRepDays: nextProfitHighRepStreak,
          weeklyChallenges: syncedWeeklyChallenges,
          inventory: techWork.updatedInventory,
          staffRepairQueue: finalStaffTick.updatedQueue,
          accessories: passiveAcc.updatedAccessories,
          activeLoans: empireEod.updatedLoans,
          loansPaidOffCount:
            (prev.loansPaidOffCount ?? 0) + eodLoansClosedCount,
          debtFreePrestigeBonus: nextDebtFreePrestige,
          weeklyTaxDue: empireEod.newWeeklyTaxDue,
          rival: empireEod.updatedRival,
          morningNotifications: empireEod.overdueTaxNotice
            ? [empireEod.overdueTaxNotice, ...(prev.morningNotifications ?? [])]
            : prev.morningNotifications,
          totalPhonesRepaired:
            prev.totalPhonesRepaired + finalStaffTick.completedCount + techWork.fixedCount,
          totalAccessoriesSold:
            prev.totalAccessoriesSold + passiveAcc.unitsSold,
          totalProfitEarned:
            prev.totalProfitEarned +
            netFinalStaffPayout +
            (passiveAcc.profit - passiveAccTax) +
            empireEod.branchIncome,
          todayStats: finalStats,
          history: [...filteredHistory, historyEntry],
        };
        if (finalStaffTick.xpEarned > 0) {
          nextState = applyXpGain(nextState, finalStaffTick.xpEarned);
        }
        if (finalStaffTick.completedCount > 0) {
          nextState = applyQuestProgress(
            nextState,
            'REPAIR_PHONE',
            finalStaffTick.completedCount
          );
        }
        if (passiveAcc.unitsSold > 0) {
          nextState = applyXpGain(nextState, passiveAcc.unitsSold * 4);
          nextState = applyQuestProgress(
            nextState,
            'SELL_ACCESSORY',
            passiveAcc.unitsSold
          );
        }
        return nextState;
      });

      if (
        nextCash < 0 &&
        techWork.updatedInventory.length === 0 &&
        remainingAccessoryUnits === 0 &&
        !hasPendingOrders
      ) {
        setScreen('GAME_OVER');
      } else {
        setScreen('DAY_SUMMARY');
        // Low-frequency Interstitial Ad: triggers automatically at day end once every 5–7 game days
        const completedDay = stateAfterFinalStaff.day;
        const adSnapshot = stateAfterFinalStaff.adState;
        void maybeShowEndOfDayInterstitial(completedDay, adSnapshot, adsRemoved).then((res) => {
          if (res.shown) {
            setShop((prev) => {
              const ad = normalizeAdState(prev.adState, prev.day);
              return {
                ...prev,
                adState: {
                  ...ad,
                  lastInterstitialDay: res.lastInterstitialDay,
                  nextInterstitialDay: res.nextInterstitialDay,
                  totalInterstitialsShown: ad.totalInterstitialsShown + 1,
                },
              };
            });
          }
        });
      }
    }
  };

  const handleClaimDaySummaryAdBonus = (bonusCash: number) => {
    if (screen !== 'DAY_SUMMARY' || !Number.isFinite(bonusCash) || bonusCash <= 0) return;
    const claimDay = shop.day;
    if (daySummaryBonusClaimedDayRef.current === claimDay) return;
    daySummaryBonusClaimedDayRef.current = claimDay;

    soundFX.playCashRegister();
    triggerHaptic(shop.hapticsEnabled, 'success');
    pushFeedback(`Ödüllü Reklam Primi: +${formatTRY(bonusCash)} Kasaya Eklendi!`, 'positive');
    setShop((prev) => {
      if (prev.day !== claimDay) return prev;
      const ad = normalizeAdState(prev.adState, prev.day);
      return {
        ...prev,
        cash: prev.cash + bonusCash,
        totalProfitEarned: prev.totalProfitEarned + bonusCash,
        adState: {
          ...ad,
          totalRewardedAdsWatched: ad.totalRewardedAdsWatched + 1,
        },
      };
    });
  };

  const handleStartNextDay = () => {
    soundFX.playClick();
    daySummaryBonusClaimedDayRef.current = null;
    setShop((prev) => {
      const nextDay = prev.day + 1;
      const nextNews = pickDailyNewspaper(nextDay, prev.dailyNews.id);
      const supplyTick = tickMarketSupplyWave(prev.marketSupplyWave, nextDay);
      const fxTick = advanceDailyFxRate(
        prev.fxRate ?? BASE_USD_TRY,
        prev.fxHistory ?? [BASE_USD_TRY],
        nextDay,
        supplyTick.wave
      );
      const timers = advanceDayTimers(prev, nextNews, supplyTick.wave);
      let nextDiscovered = prev.discoveredSpecIds;
      for (const specId of timers.arrivedSpecIds) {
        nextDiscovered = discoverSpec(nextDiscovered, specId);
      }
      const carriedTaxAlerts = (prev.morningNotifications ?? []).filter((n) =>
        n.startsWith('Maliye Gecikme İhbarı')
      );
      const policeRepPenalty = timers.policeSeizedCount * 0.25;
      const contractRepBonus = (timers.contractProtectedCount ?? 0) * 0.08;
      const nextRepAfterPolice = Math.max(
        1,
        Math.min(5, prev.reputation - policeRepPenalty + contractRepBonus)
      );
      const nextGossipAfterPolice =
        timers.policeSeizedCount > 0
          ? updateNeighborhoodGossip(prev.neighborhoodGossip, -2, nextDay)
          : prev.neighborhoodGossip;
      const supplyAlerts =
        supplyTick.changed && supplyTick.wave.kind !== 'NORMAL'
          ? [
              `KUR & TEDARİK DALGASI: ${supplyTick.wave.title} (${supplyTick.wave.daysRemaining} gün) — ${supplyTick.wave.description}`,
            ]
          : [];
      const fxAlerts =
        Math.abs(fxTick.fxDeltaPct) >= 1.3
          ? [
              fxTick.fxDeltaPct > 0
                ? bi(
                    `DOLAR KURU YÜKSELDİ: $${fxTick.fxRate.toFixed(2)}₺ (+%${fxTick.fxDeltaPct}) — Vitrindeki telefonların piyasa değeri arttı!`,
                    `IMPORT INDEX SURGED: IDX ${formatFxIndexValue(fxTick.fxRate)} (+${fxTick.fxDeltaPct}%) — Showcase phone market values rose!`
                  )
                : bi(
                    `DOLAR KURU GERİLEDİ: $${fxTick.fxRate.toFixed(2)}₺ (%${fxTick.fxDeltaPct}) — Toptan ve 2. el stok çekmek için fırsat günü!`,
                    `IMPORT INDEX DROPPED: IDX ${formatFxIndexValue(fxTick.fxRate)} (${fxTick.fxDeltaPct}%) — Great day to restock wholesale & used phones!`
                  ),
            ]
          : [];
      const criticalAlerts = timers.notifications.filter(
        (n) =>
          n.startsWith('POLİS TUTANAĞI') ||
          n.startsWith('SENET GECİKTİ') ||
          n.startsWith('SENET VADESİ')
      );
      const regularTimerNotifs = timers.notifications.filter(
        (n) =>
          !n.startsWith('POLİS TUTANAĞI') &&
          !n.startsWith('SENET GECİKTİ') &&
          !n.startsWith('SENET VADESİ')
      );
      let nextSpecialOrders = [...timers.specialOrders];
      const orderAlerts: string[] = [];
      if (nextDay >= 2 && nextSpecialOrders.length === 0 && (nextDay === 2 || Math.random() < 0.6)) {
        const freshOrder = generateSpecialCustomerOrder({
          ...prev,
          day: nextDay,
          shopTier: timers.shopTier,
        });
        if (freshOrder) {
          nextSpecialOrders = [freshOrder];
          orderAlerts.push(
            `YENİ ÖZEL SİPARİŞ (${freshOrder.customerName}): Kusursuz ${freshOrder.brand} ${freshOrder.model} (+%${freshOrder.bonusPct} Prim, ${freshOrder.expiresDay - nextDay} gün vade) — Atölye sekmesinden takip et!`
          );
        }
      }
      let nextCorporateOrders = [...timers.corporateOrders];
      if (nextCorporateOrders.length === 0) {
        const freshCorp = generateCorporateFleetOrder(
          {
            ...prev,
            day: nextDay,
            reputation: nextRepAfterPolice,
            shopTier: timers.shopTier,
            corporateOrders: nextCorporateOrders,
          },
          nextDay
        );
        if (freshCorp) {
          nextCorporateOrders = [freshCorp];
          orderAlerts.push(
            `KURUMSAL İHALE (${freshCorp.companyName}): ${freshCorp.requiredCount} adet kusursuz ${freshCorp.tierLabelTr} telefon hazırla (+%${Math.round(freshCorp.bonusRatio * 100)} toplu kâr, 5 gün vade)!`
          );
        }
      }
      const marketFluct = generateDailyMarketFluctuation();
      const marketSwingAlerts =
        Math.abs(marketFluct.wholesalePct) >= 8 || Math.abs(marketFluct.sparePartPct) >= 8
          ? [
              `PİYASA DALGALANMASI: Toptan telefon alışları ${marketFluct.wholesalePct > 0 ? `+${marketFluct.wholesalePct}` : marketFluct.wholesalePct}%, yedek parça ${marketFluct.sparePartPct > 0 ? `+${marketFluct.sparePartPct}` : marketFluct.sparePartPct}% güncellendi!`,
            ]
          : [];
      const nextBase: ShopState = {
        ...prev,
        day: nextDay,
        cash: Math.max(
          0,
          prev.cash - timers.policeCashFine + timers.installmentCashCollected
        ),
        reputation: nextRepAfterPolice,
        fxRate: fxTick.fxRate,
        fxPrevRate: fxTick.fxPrevRate,
        fxHistory: fxTick.fxHistory,
        dailyWholesalePriceMult: marketFluct.wholesaleMult,
        dailySparePartPriceMult: marketFluct.sparePartMult,
        dailyWholesaleStock: generateDailyWholesaleStock(timers.shopTier),
        cleanRepairStreakToday: 0,
        wholesaleCreditTabs: timers.wholesaleCreditTabs,
        specialOrders: nextSpecialOrders,
        corporateOrders: nextCorporateOrders,
        pendingInstallments: timers.pendingInstallments,
        installmentHistory: [
          ...timers.installmentLogsToday,
          ...(prev.installmentHistory ?? []),
        ].slice(0, 40),
        lastMorningInstallmentCollected: timers.installmentCashCollected,
        shopTier: timers.shopTier,
        showcaseUpgradeLevel: timers.showcaseUpgradeLevel,
        upgrades: timers.upgrades,
        branches: timers.branches,
        staffLevels: timers.staffLevels,
        pendingProjects: timers.pendingProjects,
        pendingWholesaleOrders: timers.pendingWholesaleOrders,
        accessories: timers.accessories,
        spareParts: timers.spareParts,
        inventory: timers.inventory,
        soldHistory: timers.soldHistory,
        discoveredSpecIds: nextDiscovered,
        morningNotifications: [
          ...criticalAlerts,
          ...carriedTaxAlerts,
          ...fxAlerts,
          ...marketSwingAlerts,
          ...orderAlerts,
          ...supplyAlerts,
          ...regularTimerNotifs,
        ],
        dailyNews: nextNews,
        marketSupplyWave: supplyTick.wave,
        neighborhoodGossip: nextGossipAfterPolice,
        neighborConsignmentOffer: generateNeighborConsignmentOffer({
          day: nextDay,
          shopTier: timers.shopTier,
          dailyNews: nextNews,
          upgrades: timers.upgrades,
        }),
        neighborPartsBorrowedToday: 0,
        dailyWholesaleDiscountBrand: pickDailyWholesaleDiscountBrand(nextDay),
        flashWholesaleDeal: generateFlashWholesaleDeal(nextDay, prev.level),
        activeStoreEvent: null,
        nextCustomerEventEffect: null,
        storeEventsTriggeredToday: 0,
        todayRentDiscountPct: 0,
        dailyQuests: generateDailyQuests(
          nextDay,
          timers.upgrades,
          prev.level,
          detectPlayerPlaystyle(prev),
          prev.prestigeLevel ?? 0
        ),
        weeklyChallenges:
          getWeeklyCycleInfo(nextDay).weekNumber !== (prev.weeklyCycleNumber ?? 1)
            ? generateWeeklyChallenges(
                nextDay,
                timers.upgrades,
                prev.level,
                prev.prestigeLevel ?? 0
              )
            : prev.weeklyChallenges ??
              generateWeeklyChallenges(
                nextDay,
                timers.upgrades,
                prev.level,
                prev.prestigeLevel ?? 0
              ),
        weeklyCycleNumber: getWeeklyCycleInfo(nextDay).weekNumber,
        currentQueueIndex: 0,
        todayStats: createEmptyDayStats(
          nextDay,
          timers.shopTier,
          prev.staff,
          timers.upgrades.length,
          timers.branches.length
        ),
      };
      if (getWeeklyCycleInfo(nextDay).weekNumber !== (prev.weeklyCycleNumber ?? 1)) {
        nextBase.morningNotifications = [
          `Hafta ${getWeeklyCycleInfo(nextDay).weekNumber} Pasaj Görevleri yenilendi! Yüksek ödüllü 3 yeni meydan okuma Görevler > Haftalık sekmesinde.`,
          ...nextBase.morningNotifications,
        ];
      }
      nextBase.dailyQueue = generateDailyQueue(nextBase);
      nextBase.onlineListings = [
        ...timers.onlineListings,
        ...generateOnlineClassifieds(nextBase),
      ];
      nextBase.shippingOrders = generateShippingOrders(nextBase);
      const lots = generateDailyAuctionLots(nextBase);
      nextBase.dailyAuctionLots = lots;
      nextBase.dailyAuctionLot = lots[0] ?? null;

      if (getWeekdayInfo(nextDay).isSunday) {
        nextBase.sundayKermes = generateSundayKermes(nextBase);
        nextBase.morningNotifications = [
          isWeekendFairDay(nextDay)
            ? 'HAFTA SONU PAZARI & 2. EL FUARI! Tezgaha nadir koleksiyon cihazları geliyor, alıcı bütçeleri +%10 yüksek ve Piyasa sekmesinde Esnaf Kermesi açık!'
            : 'Bugün PAZAR! Piyasa sekmesinde Esnaf Kermesi açıldı — stoktaki cihazları hızlıca elden çıkar veya yarı fiyatına nadir parça topla!',
          ...nextBase.morningNotifications,
        ];
      } else {
        nextBase.sundayKermes = null;
      }

      // Tick active multi-day Esnaf Draması or trigger a fresh morning story arc based on live shop state
      let finalNext = tickDramaOnNewDay(nextBase);
      if (!finalNext.activeDrama) {
        const morningDrama = maybeTriggerMorningDrama(
          finalNext,
          calculatePrestige(finalNext)
        );
        if (morningDrama) {
          finalNext = {
            ...finalNext,
            activeDrama: morningDrama,
            morningNotifications: [
              `Esnaf Draması Başladı: ${morningDrama.titleTr} — Gazeteyi kapatınca kararını ver!`,
              ...finalNext.morningNotifications,
            ],
          };
        }
      }

      return finalNext;
    });
    setInspectingActiveDrama(false);
    setActiveTab('COUNTER');
    setScreen('MORNING_NEWS');
  };

  const handleKermesSellPhone = (phoneUid: string) => {
    if (!getWeekdayInfo(shop.day).isSunday || !shop.sundayKermes) return;
    const phone = shop.inventory.find((p) => p.uid === phoneUid && !p.assignedToStaff);
    if (!phone) return;
    const fairVal = calculateMarketValue(
      phone,
      false,
      shop.dailyNews,
      shop.upgrades,
      shop.day
    );
    const salePrice = Math.max(
      1000,
      roundPrice(fairVal * shop.sundayKermes.clearanceMultiplier)
    );
    const netProfit = salePrice - (phone.purchasePrice + phone.repairSpend);

    soundFX.playCashRegister();
    triggerHaptic(shop.hapticsEnabled, 'success');
    pushFeedback(
      `Kermeste Elden Çıkarıldı: +${formatTRY(salePrice)} (${netProfit >= 0 ? '+' : ''}${formatTRY(netProfit)})`,
      'positive'
    );

    setShop((prev) => {
      if (!prev.sundayKermes) return prev;
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash + salePrice,
        inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
        totalPhonesSold: prev.totalPhonesSold + 1,
        totalProfitEarned: prev.totalProfitEarned + Math.max(0, netProfit),
        bestSingleDealProfit: Math.max(prev.bestSingleDealProfit, netProfit),
        sundayKermes: {
          ...prev.sundayKermes,
          clearanceSoldCount: prev.sundayKermes.clearanceSoldCount + 1,
        },
        todayStats: {
          ...prev.todayStats,
          phonesSold: prev.todayStats.phonesSold + 1,
          salesRevenue: prev.todayStats.salesRevenue + salePrice,
        },
      };
      nextState = applyXpGain(nextState, 25);
      nextState = applyQuestProgress(nextState, 'SELL_PHONE', 1);
      nextState = advanceDramaProgress(nextState, 'SELL_PHONES', 1);
      if (netProfit > 0) {
        nextState = advanceDramaProgress(nextState, 'EARN_PROFIT', netProfit);
      }
      return nextState;
    });
  };

  const handleBuyKermesDeal = (dealId: string) => {
    if (!getWeekdayInfo(shop.day).isSunday || !shop.sundayKermes) return;
    const deal = shop.sundayKermes.deals.find((d) => d.id === dealId && !d.bought);
    if (!deal || shop.cash < deal.kermesPrice) return;

    soundFX.playCashRegister();
    triggerHaptic(shop.hapticsEnabled, 'success');
    pushFeedback(
      `Kermes Fırsatı Kapıldı! ${deal.title} (-${formatTRY(deal.kermesPrice)})`,
      'positive'
    );

    setShop((prev) => {
      if (!prev.sundayKermes) return prev;
      const target = prev.sundayKermes.deals.find((d) => d.id === dealId && !d.bought);
      if (!target || prev.cash < target.kermesPrice) return prev;

      let nextSpareParts = {
        screen: prev.spareParts?.screen ?? 0,
        battery: prev.spareParts?.battery ?? 0,
        board_kit: prev.spareParts?.board_kit ?? 0,
      };
      let nextAccessories = { ...prev.accessories };
      let nextInventory = prev.inventory;
      let nextDiscovered = prev.discoveredSpecIds;

      if (target.kind === 'SPARE_PART_BUNDLE' && target.partId && target.partQty) {
        nextSpareParts = {
          ...nextSpareParts,
          [target.partId]: nextSpareParts[target.partId] + target.partQty,
        };
      } else if (
        target.kind === 'ACCESSORY_BUNDLE' &&
        target.accessoryId &&
        target.accessoryQty
      ) {
        const curAcc = nextAccessories[target.accessoryId];
        if (curAcc) {
          nextAccessories = {
            ...nextAccessories,
            [target.accessoryId]: {
              ...curAcc,
              quantity: curAcc.quantity + target.accessoryQty,
            },
          };
        }
      } else if (target.kind === 'BARGAIN_PHONE' && target.phone) {
        const acquiredPhone = {
          ...target.phone,
          dayAcquired: prev.day,
          purchasePrice: target.kermesPrice,
        };
        nextInventory = [acquiredPhone, ...prev.inventory];
        nextDiscovered = discoverSpec(nextDiscovered, acquiredPhone.specId);
      }

      const nextDeals = prev.sundayKermes.deals.map((d) =>
        d.id === dealId ? { ...d, bought: true } : d
      );

      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - target.kermesPrice,
        spareParts: nextSpareParts,
        accessories: nextAccessories,
        inventory: nextInventory,
        discoveredSpecIds: nextDiscovered,
        sundayKermes: {
          ...prev.sundayKermes,
          deals: nextDeals,
        },
        todayStats: {
          ...prev.todayStats,
          wholesaleSpend: prev.todayStats.wholesaleSpend + target.kermesPrice,
        },
      };
      nextState = applyXpGain(nextState, 20);
      return nextState;
    });
  };

  const applyInventoryRepair = (
    phoneUid: string,
    defectIds: DefectId[],
    cost: number,
    masterCrafted: boolean,
    quality: RepairQuality = masterCrafted ? 'MASTER' : 'STANDARD',
    usedParts?: Partial<Record<SparePartId, number>>,
    partQuality: PartQualityTier = 'OEM_PULLED',
    qcPassed = false,
    isQuickRepair = false,
    missingStockCount = 0
  ) => {
    if (defectIds.length === 0) return;
    const targetPhone = shop.inventory.find((p) => p.uid === phoneUid);
    const repairAccident = evaluateRepairAccident({
      isQuickRepair,
      missingPartsCount: missingStockCount,
      partQuality,
      upgrades: shop.upgrades,
      legacyPath: shop.legacyPath,
      referenceValue: targetPhone?.baseValue ?? Math.max(4000, cost * 3),
      isCustomerDevice: false,
    });
    const resolvedQuality: RepairQuality = repairAccident.happened ? 'ROUGH' : quality;
    const effectiveMaster = repairAccident.happened ? false : masterCrafted;
    const accidentPenalty = repairAccident.happened ? repairAccident.penaltyCost : 0;
    const accidentRep = repairAccident.happened ? repairAccident.repPenalty : 0;
    const craftPct = getMasterCraftBonusPercent(shop.upgrades);
    const partSpec = PART_QUALITY_SPECS[partQuality];

    if (repairAccident.happened) {
      soundFX.playScanDefect();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        lang === 'en' ? repairAccident.noteEn : repairAccident.noteTr,
        'negative'
      );
    } else {
      soundFX.playRepair();
      pushFeedback(
        effectiveMaster
          ? `${cost === 0 ? 'Stoktan' : `-${formatTRY(cost)}`} · Usta İşi (+%${craftPct}) · ${partSpec.shortTr}${qcPassed ? ' · Test ✓' : ''}`
          : resolvedQuality === 'ROUGH'
          ? `${cost === 0 ? 'Stoktan' : `-${formatTRY(cost)}`} · Onarıldı (Kaba İşçilik · Geri Dönüş Riski!)`
          : `${cost === 0 ? 'Stoktan' : `-${formatTRY(cost)}`} · ${defectIds.length} Arıza Onarıldı (${partSpec.shortTr}${qcPassed ? ' · Test ✓' : ''})`,
        resolvedQuality === 'ROUGH' ? 'amber' : 'positive'
      );
    }

    setShop((prev) => {
      const fixedBattery =
        defectIds.includes('battery_degraded') ||
        defectIds.includes('battery_fake_chip');
      const nextInv = prev.inventory.map((phone) => {
        if (phone.uid !== phoneUid) return phone;
        const nextDefects = phone.defects.filter((d) => !defectIds.includes(d));
        const nextOrigins = { ...(phone.repairedPartOrigins ?? {}) };
        const usedQuota: Record<SparePartId, number> = {
          screen: usedParts?.screen ?? 0,
          battery: usedParts?.battery ?? 0,
          board_kit: usedParts?.board_kit ?? 0,
        };
        for (const d of defectIds) {
          const partType = getSparePartForDefect(d);
          if (partType && usedQuota[partType] > 0) {
            usedQuota[partType] -= 1;
            nextOrigins[d] = 'OEM_STOCK';
          } else {
            nextOrigins[d] = 'SERVICE_PART';
          }
        }
        const updatedPhone: PhoneDevice = {
          ...phone,
          defects: nextDefects,
          repairedDefects: [...phone.repairedDefects, ...defectIds],
          repairedPartOrigins: nextOrigins,
          repairSpend: phone.repairSpend + cost + accidentPenalty,
          masterCrafted: phone.masterCrafted || effectiveMaster,
          lastRepairQuality: resolvedQuality,
          partQualityUsed: partQuality,
          qcTested: Boolean(phone.qcTested) || qcPassed,
          batteryHealth: fixedBattery ? 100 : phone.batteryHealth,
          reportedBatteryHealth: fixedBattery ? 100 : phone.reportedBatteryHealth,
          batteryCycles: fixedBattery ? 1 : phone.batteryCycles,
        };
        const newFair = calculateMarketValue(
          updatedPhone,
          false,
          prev.dailyNews,
          prev.upgrades,
          prev.day
        );
        return {
          ...updatedPhone,
          askingPrice: Math.max(updatedPhone.askingPrice, roundPrice(newFair * 1.15)),
        };
      });

      const nextSpareParts = usedParts
        ? {
            screen: Math.max(0, (prev.spareParts?.screen ?? 0) - (usedParts.screen ?? 0)),
            battery: Math.max(0, (prev.spareParts?.battery ?? 0) - (usedParts.battery ?? 0)),
            board_kit: Math.max(0, (prev.spareParts?.board_kit ?? 0) - (usedParts.board_kit ?? 0)),
          }
        : prev.spareParts;

      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - cost - accidentPenalty,
        reputation: Math.max(1, Math.min(5, prev.reputation + accidentRep)),
        cleanRepairStreakToday: (prev.cleanRepairStreakToday ?? 0) + 1,
        inventory: nextInv,
        spareParts: nextSpareParts,
        totalPhonesRepaired: prev.totalPhonesRepaired + 1,
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + cost,
          repairAccidentCost: (prev.todayStats.repairAccidentCost ?? 0) + accidentPenalty,
          reputationDelta: prev.todayStats.reputationDelta + accidentRep,
        },
      };
      nextState = applyXpGain(
        nextState,
        (effectiveMaster ? 55 : 25) +
          (defectIds.length - 1) * 15 +
          (qcPassed ? 10 : 0)
      );
      nextState = applyQuestProgress(nextState, 'REPAIR_PHONE', 1);
      nextState = applyQuestProgress(nextState, 'REPAIR_NO_LOSS', 1);
      return advanceDramaProgress(nextState, 'REPAIR_PHONES', 1);
    });
  };

  const handleQuickRepairDefects = (
    phoneUid: string,
    defectIds: DefectId[],
    external: boolean,
    partQuality: PartQualityTier = 'OEM_PULLED'
  ) => {
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const stockCalc = external
      ? {
          cashCost: getMultiRepairCost(
            defectIds,
            shop.upgrades,
            shop.dailyNews,
            true,
            shop.level,
            shop.legacyPath,
            shop.prestigePerks
          ),
          baseCost: 0,
          usedParts: {} as Partial<Record<SparePartId, number>>,
          usedStockCount: 0,
          missingStockCount: 0,
        }
      : getRepairCostWithStock(
          defectIds,
          shop.spareParts,
          shop.upgrades,
          shop.dailyNews,
          false,
          shop.level,
          shop.legacyPath,
          shop.prestigePerks
        );
    const scaledCashCost =
      stockCalc.cashCost > 0
        ? Math.max(
            100,
            Math.round((stockCalc.cashCost * partSpec.costMultiplier) / 50) * 50
          )
        : 0;
    const expressFee = external
      ? 0
      : getQuickRepairExpressFee(
          scaledCashCost > 0 ? scaledCashCost : stockCalc.baseCost
        );
    const totalCost = scaledCashCost + expressFee;
    if (shop.cash < totalCost) return;
    applyInventoryRepair(
      phoneUid,
      defectIds,
      totalCost,
      false,
      'STANDARD',
      stockCalc.usedParts,
      partQuality,
      false,
      !external,
      external ? 0 : stockCalc.missingStockCount
    );
  };

  const handleStartMiniRepair = (
    phone: PhoneDevice,
    defectIds: DefectId[],
    cost: number,
    partQuality: PartQualityTier = 'OEM_PULLED'
  ) => {
    if (shop.cash < cost || defectIds.length === 0) return;
    soundFX.playClick();
    setMiniRepairJob({ mode: 'INVENTORY', phone, defectIds, cost, partQuality });
  };

  const handleStartTicketMiniRepair = (
    ticketId: string,
    partQuality: PartQualityTier
  ) => {
    const ticket = (shop.repairTickets ?? []).find((t) => t.id === ticketId);
    if (!ticket || ticket.status !== 'PENDING_REPAIR') return;
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const partCost = Math.max(
      100,
      Math.round((ticket.partCost * partSpec.costMultiplier) / 50) * 50
    );
    if (shop.cash < partCost) return;
    soundFX.playClick();
    setMiniRepairJob({
      mode: 'TICKET',
      phone: ticket.device,
      defectIds: ticket.defectIds,
      cost: partCost,
      partQuality,
      ticketId: ticket.id,
      isRushPickup: false,
    });
  };

  const handleQuickRepairTicket = (
    ticketId: string,
    partQuality: PartQualityTier
  ) => {
    const ticket = (shop.repairTickets ?? []).find((t) => t.id === ticketId);
    if (!ticket || ticket.status !== 'PENDING_REPAIR') return;
    const partSpec = PART_QUALITY_SPECS[partQuality];
    const partCost = Math.max(
      100,
      Math.round((ticket.partCost * partSpec.costMultiplier) / 50) * 50
    );
    const totalCost = partCost + getQuickRepairExpressFee(partCost);
    if (shop.cash < totalCost) return;
    soundFX.playRepair();
    pushFeedback(
      `-${formatTRY(totalCost)} · ${ticket.ticketCode} Onarıldı & Rafa Hazırlandı!`,
      'positive'
    );
    setShop((prev) => {
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - totalCost,
        repairTickets: (prev.repairTickets ?? []).map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: 'READY' as const,
                repairQuality: 'STANDARD' as const,
                partQualityUsed: partQuality,
                qcTested: false,
              }
            : t
        ),
        totalPhonesRepaired: prev.totalPhonesRepaired + 1,
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + totalCost,
        },
      };
      nextState = applyXpGain(nextState, 25);
      nextState = applyQuestProgress(nextState, 'REPAIR_PHONE', 1);
      return advanceDramaProgress(nextState, 'REPAIR_PHONES', 1);
    });
  };

  const handleDelegateRepairToMaster = (
    phoneUid: string,
    defectIds: DefectId[]
  ) => {
    if (!shop.staff.includes('master_tech') || defectIds.length === 0) return;
    const phone = shop.inventory.find((p) => p.uid === phoneUid);
    if (!phone || phone.assignedToStaff) return;
    const masterLevel = shop.staffLevels?.master_tech ?? 1;
    const masterSpecs = getMasterTechSpecs(masterLevel, shop.upgrades);
    if ((shop.staffRepairQueue?.length ?? 0) >= masterSpecs.maxParallelJobs) return;
    const rawCost = getMultiRepairCost(
      defectIds,
      shop.upgrades,
      shop.dailyNews,
      false,
      shop.level,
      shop.legacyPath
    );
    const partCost = calculateMasterDelegateCost(rawCost, masterLevel, shop.upgrades);
    if (shop.cash < partCost) return;

    const job: StaffRepairJob = {
      id: `srep_${Date.now()}`,
      mode: 'INVENTORY',
      phoneUid: phone.uid,
      deviceName: `${phone.brand} ${phone.model}`,
      defectIds,
      turnsRemaining: masterSpecs.turnsPerJob,
      totalTurns: masterSpecs.turnsPerJob,
      payout: 0,
    };

    soundFX.playRepair();
    pushFeedback(
      `Hasan Usta’ya Verildi (-${formatTRY(partCost)} · ${masterSpecs.turnsPerJob} Tur)`,
      'positive'
    );

    setShop((prev) => ({
      ...prev,
      cash: prev.cash - partCost,
      inventory: prev.inventory.map((p) =>
        p.uid === phoneUid
          ? { ...p, assignedToStaff: true, listedForSale: false, repairSpend: p.repairSpend + partCost }
          : p
      ),
      staffRepairQueue: [...(prev.staffRepairQueue ?? []), job],
      todayStats: {
        ...prev.todayStats,
        repairSpend: prev.todayStats.repairSpend + partCost,
      },
    }));
  };

  const handleMiniRepairSuccess = (
    masterCrafted: boolean,
    quality?: RepairQuality,
    qcPassed?: boolean
  ) => {
    if (!miniRepairJob) return;
    const job = miniRepairJob;
    const resolvedQuality: RepairQuality =
      quality ?? (masterCrafted ? 'MASTER' : 'STANDARD');
    const resolvedPartQuality: PartQualityTier = job.partQuality ?? 'OEM_PULLED';
    const resolvedQc = Boolean(qcPassed);
    setMiniRepairJob(null);

    if (job.mode === 'INVENTORY') {
      const partSpec = PART_QUALITY_SPECS[resolvedPartQuality];
      const stockCalc = getRepairCostWithStock(
        job.defectIds,
        shop.spareParts,
        shop.upgrades,
        shop.dailyNews,
        false,
        shop.level,
        shop.legacyPath,
        shop.prestigePerks
      );
      const scaledCost =
        stockCalc.cashCost > 0
          ? Math.max(
              100,
              Math.round((stockCalc.cashCost * partSpec.costMultiplier) / 50) *
                50
            )
          : 0;
      applyInventoryRepair(
        job.phone.uid,
        job.defectIds,
        scaledCost,
        resolvedQuality === 'MASTER',
        resolvedQuality,
        stockCalc.usedParts,
        resolvedPartQuality,
        resolvedQc,
        false,
        stockCalc.missingStockCount
      );
    } else if (job.mode === 'TICKET' && job.ticketId) {
      const ticket = (shop.repairTickets ?? []).find(
        (t) => t.id === job.ticketId
      );
      if (!ticket) return;
      if (job.isRushPickup) {
        deliverRepairTicket(ticket, {
          lateDiscountPct: 0.15,
          extraPartCostDeducted: job.cost,
          overrideQuality: resolvedQuality,
          overridePartQuality: resolvedPartQuality,
          overrideQcTested: resolvedQc,
        });
      } else {
        soundFX.playRepair();
        pushFeedback(
          `-${formatTRY(job.cost)} · ${ticket.ticketCode} Onarıldı${resolvedQc ? ' & Test Edildi ✓' : ''}! Yarına Hazır!`,
          'positive'
        );
        setShop((prev) => {
          let nextState: ShopState = {
            ...prev,
            cash: prev.cash - job.cost,
            repairTickets: (prev.repairTickets ?? []).map((t) =>
              t.id === job.ticketId
                ? {
                    ...t,
                    status: 'READY' as const,
                    repairQuality: resolvedQuality,
                    partQualityUsed: resolvedPartQuality,
                    qcTested: resolvedQc,
                  }
                : t
            ),
            totalPhonesRepaired: prev.totalPhonesRepaired + 1,
            todayStats: {
              ...prev.todayStats,
              repairSpend: prev.todayStats.repairSpend + job.cost,
            },
          };
          nextState = applyXpGain(
            nextState,
            (resolvedQuality === 'MASTER' ? 50 : 30) + (resolvedQc ? 10 : 0)
          );
          nextState = applyQuestProgress(nextState, 'REPAIR_PHONE', 1);
          return advanceDramaProgress(nextState, 'REPAIR_PHONES', 1);
        });
      }
    } else if (job.mode === 'WARRANTY') {
      finalizeWarrantyResolution('REPAIR', resolvedQuality, resolvedQc);
    } else {
      const tip =
        resolvedQuality === 'MASTER'
          ? 1000
          : resolvedQuality === 'STANDARD'
          ? 350
          : 0;
      completeExpressRepair(
        tip,
        0,
        resolvedQuality,
        resolvedPartQuality,
        resolvedQc
      );
    }
  };

  const handleTriggerPrestige = () => {
    const earned = getPrestigePointsEarned(shop);
    if (earned <= 0) return;
    soundFX.playDayComplete();
    const nextState = executePrestigeReset(shop);
    setShop(nextState);
    setActiveTab('COUNTER');
    setScreen('MORNING_NEWS');
    pushFeedback(
      `PRESTİJ DÖNEMİ #${nextState.prestigeLevel}! +${earned} Prestij Puanı Kazanıldı!`,
      'positive'
    );
    pushBadgeNotification({
      kicker: `PRESTİJ DÖNEMİ #${nextState.prestigeLevel}`,
      title: `+${earned} Prestij Puanı!`,
      subtitle: 'Müze, seviye ve kalıcı avantajlarınla yeni döneme geçtin!',
      accent: 'gold',
      icon: 'trophy',
    });
  };

  const handleBuyPrestigePerk = (perkId: PrestigePerkId) => {
    const perk = PRESTIGE_PERKS.find((p) => p.id === perkId);
    if (!perk) return;
    const owned = shop.prestigePerks ?? [];
    if (owned.includes(perkId)) return;
    if ((shop.prestigePoints ?? 0) < perk.cost) return;

    soundFX.playDayComplete();
    pushFeedback(`Kalıcı Prestij Avantajı Açıldı: ${perk.trName}!`, 'positive');
    setShop((prev) => {
      const nextUpgrades = [...prev.upgrades];
      if (perkId === 'golden_pliers' && !nextUpgrades.includes('repair_bench')) {
        nextUpgrades.push('repair_bench');
      }
      if (perkId === 'seed_capital' && !nextUpgrades.includes('accessory_license')) {
        nextUpgrades.push('accessory_license');
      }
      if (perkId === 'vip_network' && !nextUpgrades.includes('classifieds_license')) {
        nextUpgrades.push('classifieds_license');
      }
      return {
        ...prev,
        prestigePoints: (prev.prestigePoints ?? 0) - perk.cost,
        prestigePerks: [...(prev.prestigePerks ?? []), perkId],
        upgrades: nextUpgrades,
      };
    });
  };

  const handleClaimDailyQuest = (questId: string) => {
    const quest = shop.dailyQuests.find((q) => q.id === questId);
    if (!quest || quest.claimed || quest.progress < quest.target) return;
    soundFX.playQuestClaim();
    pushFeedback(
      `+${formatTRY(quest.reward)} Görev Ödülü!`,
      'positive'
    );
    setShop((prev) => {
      const nextQuests = prev.dailyQuests.map((q) =>
        q.id === questId ? { ...q, claimed: true } : q
      );
      const updated: ShopState = {
        ...prev,
        cash: prev.cash + quest.reward,
        dailyQuests: nextQuests,
        todayStats: {
          ...prev.todayStats,
          questRewards: prev.todayStats.questRewards + quest.reward,
        },
      };
      return applyXpGain(updated, quest.xpReward);
    });
  };

  const handleClaimWeeklyChallenge = (challengeId: string) => {
    const challenge = (shop.weeklyChallenges ?? []).find((q) => q.id === challengeId);
    if (!challenge || challenge.claimed || challenge.progress < challenge.target) return;
    soundFX.playQuestClaim();
    pushFeedback(
      `+${formatTRY(challenge.reward)} Haftalık Görev Ödülü!`,
      'positive'
    );
    setShop((prev) => {
      const nextWeekly = (prev.weeklyChallenges ?? []).map((q) =>
        q.id === challengeId ? { ...q, claimed: true } : q
      );
      const updated: ShopState = {
        ...prev,
        cash: prev.cash + challenge.reward,
        weeklyChallenges: nextWeekly,
        todayStats: {
          ...prev.todayStats,
          questRewards: prev.todayStats.questRewards + challenge.reward,
        },
      };
      return applyXpGain(updated, challenge.xpReward);
    });
  };

  const handleClaimMilestone = (milestoneId: string) => {
    const ms = CAREER_MILESTONES.find((m) => m.id === milestoneId);
    if (
      !ms ||
      shop.claimedMilestoneIds.includes(milestoneId) ||
      getMilestoneCurrentValue(shop, ms) < ms.target
    ) {
      return;
    }
    soundFX.playQuestClaim();
    pushFeedback(
      `Kariyer Ödülü: +${formatTRY(ms.rewardCash)}!`,
      'positive'
    );
    setShop((prev) => {
      const updated: ShopState = {
        ...prev,
        cash: prev.cash + ms.rewardCash,
        claimedMilestoneIds: [...prev.claimedMilestoneIds, milestoneId],
        todayStats: {
          ...prev.todayStats,
          questRewards: prev.todayStats.questRewards + ms.rewardCash,
        },
      };
      return applyXpGain(updated, ms.rewardXp);
    });
  };

  const handleAddBoxKit = (phoneUid: string) => {
    const cost = shop.upgrades.includes('parts_wholesale') ? 420 : BOX_KIT_COST;
    if (shop.cash < cost) return;
    soundFX.playRepair();
    pushFeedback(`-${formatTRY(cost)} · Kutu & Şarj Seti Eklendi`, 'positive');

    setShop((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      inventory: prev.inventory.map((phone) => {
        if (phone.uid !== phoneUid) return phone;
        const updated = {
          ...phone,
          hasBoxAndCharger: true,
          repairSpend: phone.repairSpend + cost,
        };
        return {
          ...updated,
          askingPrice: roundPrice(
            calculateMarketValue(updated, false, prev.dailyNews, prev.upgrades) * 1.15
          ),
        };
      }),
      todayStats: {
        ...prev.todayStats,
        repairSpend: prev.todayStats.repairSpend + cost,
      },
    }));
  };

  const handleCosmeticDetailPhone = (phoneUid: string) => {
    const cost = COSMETIC_DETAIL_COST;
    const target = shop.inventory.find((p) => p.uid === phoneUid);
    if (
      !target ||
      target.cosmeticRefurbished ||
      target.isBrandNew ||
      target.assignedToStaff ||
      shop.cash < cost
    ) {
      return;
    }
    soundFX.playRepair();
    pushFeedback(
      `-${formatTRY(cost)} · Kozmetik Bakım Tamam! "Sıfır Ayarında" (+%10 Değer)`,
      'positive'
    );
    setShop((prev) => {
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash - cost,
        inventory: prev.inventory.map((phone) => {
          if (phone.uid !== phoneUid) return phone;
          const hadWorn = phone.defects.includes('cosmetic_worn');
          const updated: PhoneDevice = {
            ...phone,
            cosmeticRefurbished: true,
            defects: hadWorn
              ? phone.defects.filter((d) => d !== 'cosmetic_worn')
              : phone.defects,
            repairedDefects: hadWorn
              ? Array.from(new Set([...phone.repairedDefects, 'cosmetic_worn']))
              : phone.repairedDefects,
            repairSpend: phone.repairSpend + cost,
          };
          return {
            ...updated,
            askingPrice: Math.max(
              updated.askingPrice,
              roundPrice(
                calculateMarketValue(
                  updated,
                  false,
                  prev.dailyNews,
                  prev.upgrades,
                  prev.day
                ) * 1.15
              )
            ),
          };
        }),
        todayStats: {
          ...prev.todayStats,
          repairSpend: prev.todayStats.repairSpend + cost,
        },
      };
      nextState = applyXpGain(nextState, 15);
      return nextState;
    });
  };

  const handleUpdateListing = (
    phoneUid: string,
    listed: boolean,
    askingPrice: number
  ) => {
    setShop((prev) => {
      const targetBefore = prev.inventory.find((p) => p.uid === phoneUid);
      if (targetBefore && targetBefore.listedForSale !== listed) {
        soundFX.playClick();
      }
      return {
        ...prev,
        inventory: prev.inventory.map((p) =>
          p.uid === phoneUid ? { ...p, listedForSale: listed, askingPrice } : p
        ),
      };
    });
  };

  const handleScrapSellPhone = (phoneUid: string) => {
    const target = shop.inventory.find((p) => p.uid === phoneUid);
    if (!target || target.assignedToStaff) return;
    if (target.isConsigned) {
      soundFX.playScanDefect();
      pushFeedback(
        'Konsinye emanet cihaz parçacıya satılamaz, sadece vitrinden satılabilir!',
        'amber'
      );
      return;
    }
    const payout = getScrapSaleValue(target, shop.dailyNews, shop.upgrades, shop.day);
    const totalCost = target.purchasePrice + target.repairSpend;
    const netDelta = payout - totalCost;
    soundFX.playCashRegister();
    triggerHaptic(shop.hapticsEnabled, 'medium');
    pushFeedback(
      `Parçacıya Satıldı: +${formatTRY(payout)} (${netDelta >= 0 ? '+' : ''}${formatTRY(netDelta)})`,
      netDelta >= 0 ? 'positive' : 'amber'
    );
    setShop((prev) => ({
      ...prev,
      cash: prev.cash + payout,
      inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
      todayStats: {
        ...prev.todayStats,
        salesRevenue: prev.todayStats.salesRevenue + payout,
      },
    }));
  };

  const handleBuyUpgrade = (upgradeId: UpgradeId) => {
    const upg = SHOP_UPGRADES.find((u) => u.id === upgradeId);
    if (
      !upg ||
      shop.upgrades.includes(upgradeId) ||
      shop.cash < upg.cost ||
      (shop.pendingProjects ?? []).some(
        (p) => p.kind === 'UPGRADE' && p.targetId === upgradeId
      )
    ) {
      return;
    }
    soundFX.playCashRegister();
    const installDays = upg.installDays ?? 0;
    if (installDays > 0) {
      pushFeedback(
        `${upg.name} Sipariş Edildi · Kurulum ${installDays} Gün Sürecek`,
        'positive'
      );
      const proj: TimedProject = {
        id: `proj_upg_${Date.now()}`,
        kind: 'UPGRADE',
        targetId: upgradeId,
        label: upg.name,
        daysRemaining: installDays,
        totalDays: installDays,
      };
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - upg.cost,
        pendingProjects: [...(prev.pendingProjects ?? []), proj],
      }));
    } else {
      pushFeedback(`${upg.name} Kuruldu!`, 'positive');
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - upg.cost,
        upgrades: [...prev.upgrades, upgradeId],
      }));
    }
  };

  const handleBuyShowcaseUpgrade = () => {
    const curLvl = shop.showcaseUpgradeLevel ?? 0;
    if (curLvl >= SHOWCASE_UPGRADE_MAX_LEVEL) return;
    if ((shop.pendingProjects ?? []).some((p) => p.kind === 'SHOWCASE_UPGRADE')) {
      return;
    }
    const cost = getShowcaseUpgradeCost(curLvl);
    if (shop.cash < cost) return;
    soundFX.playCashRegister();
    pushFeedback(
      `Vitrin Rafı Sv.${curLvl + 1} Montajı Başladı (1 Gün · +2 Yuva)!`,
      'positive'
    );
    const proj: TimedProject = {
      id: `proj_show_${Date.now()}`,
      kind: 'SHOWCASE_UPGRADE',
      targetId: String(curLvl + 1),
      label: `Vitrin Rafı Sv.${curLvl + 1} (+2 Yuva)`,
      daysRemaining: 1,
      totalDays: 1,
    };
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      pendingProjects: [...(prev.pendingProjects ?? []), proj],
    }));
  };

  const handleUpgradeShopTier = (targetTier: ShopTier) => {
    const info = SHOP_TIERS[targetTier];
    if (
      targetTier !== shop.shopTier + 1 ||
      shop.cash < info.cost ||
      shop.reputation < info.minReputation ||
      (shop.pendingProjects ?? []).some((p) => p.kind === 'SHOP_TIER')
    ) {
      return;
    }
    const renDays = info.renovationDays ?? 0;
    soundFX.playDayComplete();
    if (renDays > 0) {
      pushFeedback(
        `${info.name} Tadilatı Başladı (${renDays} Gün Sonra Açılacak)!`,
        'positive'
      );
      const proj: TimedProject = {
        id: `proj_tier_${Date.now()}`,
        kind: 'SHOP_TIER',
        targetId: String(targetTier),
        label: info.name,
        daysRemaining: renDays,
        totalDays: renDays,
      };
      setShop((prev) => ({
        ...prev,
        cash: prev.cash - info.cost,
        pendingProjects: [...(prev.pendingProjects ?? []), proj],
      }));
    } else {
      pushFeedback(`Yeni Dükkan Açıldı: ${info.name}!`, 'positive');
      setShop((prev) => {
        const nextState: ShopState = {
          ...prev,
          cash: prev.cash - info.cost,
          shopTier: targetTier,
        };
        if (checkVictoryCondition(nextState)) {
          window.setTimeout(() => setScreen('VICTORY'), 500);
        }
        return nextState;
      });
    }
  };

  const handleBuyDecoration = (decorId: DecorationId) => {
    const dec = SHOP_DECORATIONS.find((d) => d.id === decorId);
    if (
      !dec ||
      shop.decorations.includes(decorId) ||
      shop.cash < dec.cost
    ) {
      return;
    }
    soundFX.playCashRegister();
    pushFeedback(`${dec.name} Asıldı (+${dec.prestige} Prestij)`, 'positive');

    setShop((prev) => ({
      ...prev,
      cash: prev.cash - dec.cost,
      decorations: [...prev.decorations, decorId],
      activeDecorations: [...prev.activeDecorations, decorId],
    }));
  };

  const handleToggleDecoration = (decorId: DecorationId) => {
    soundFX.playClick();
    setShop((prev) => {
      const isActive = prev.activeDecorations.includes(decorId);
      return {
        ...prev,
        activeDecorations: isActive
          ? prev.activeDecorations.filter((id) => id !== decorId)
          : [...prev.activeDecorations, decorId],
      };
    });
  };

  const handleHireStaff = (staffId: StaffId) => {
    const member = SHOP_STAFF.find((s) => s.id === staffId);
    if (
      !member ||
      shop.staff.includes(staffId) ||
      shop.cash < member.hireCost
    ) {
      return;
    }
    soundFX.playCashRegister();
    pushFeedback(`${member.name} Ekibe Katıldı!`, 'positive');

    setShop((prev) => ({
      ...prev,
      cash: prev.cash - member.hireCost,
      staff: [...prev.staff, staffId],
      staffLevels: {
        ...prev.staffLevels,
        [staffId]: prev.staffLevels?.[staffId] ?? 1,
      },
    }));
  };

  const handleTrainStaff = (staffId: StaffId) => {
    if (!shop.staff.includes(staffId)) return;
    const currentLvl = shop.staffLevels?.[staffId] ?? 1;
    if (currentLvl >= STAFF_MAX_LEVEL) return;
    if (
      (shop.pendingProjects ?? []).some(
        (p) => p.kind === 'STAFF_TRAIN' && p.targetId === staffId
      )
    ) {
      return;
    }
    const cost = getStaffTrainingCost(currentLvl);
    const days = getStaffTrainingDays(currentLvl);
    if (shop.cash < cost) return;
    const member = SHOP_STAFF.find((s) => s.id === staffId);
    soundFX.playLevelUp();
    pushFeedback(
      `${member?.name ?? 'Ekip'} Eğitime Başladı (${days} Gün → Sv.${currentLvl + 1})!`,
      'positive'
    );
    const proj: TimedProject = {
      id: `proj_stf_${Date.now()}`,
      kind: 'STAFF_TRAIN',
      targetId: staffId,
      label: member?.name ?? staffId,
      daysRemaining: days,
      totalDays: days,
    };
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      pendingProjects: [...(prev.pendingProjects ?? []), proj],
    }));
  };

  const handleAttachAccessoryBundle = (
    phoneUid: string,
    accessoryId: AccessoryId
  ) => {
    const stock = shop.accessories[accessoryId];
    if (!stock || stock.quantity <= 0) return;
    const target = shop.inventory.find((p) => p.uid === phoneUid);
    if (!target || (target.bundledAccessories ?? []).includes(accessoryId)) return;
    const spec = getAccessorySpec(accessoryId);

    const bundleValueAdd = Math.round(spec.recommendedPrice * 1.1);
    soundFX.playRepair();
    pushFeedback(
      `${spec.name} Kutu Paketine Eklendi (+${formatTRY(bundleValueAdd)} Değer)!`,
      'positive'
    );
    setShop((prev) => {
      const nextAccessories = {
        ...prev.accessories,
        [accessoryId]: {
          ...prev.accessories[accessoryId],
          quantity: prev.accessories[accessoryId].quantity - 1,
        },
      };
      const nextInv = prev.inventory.map((phone) => {
        if (phone.uid !== phoneUid) return phone;
        const nextBundles = [...(phone.bundledAccessories ?? []), accessoryId];
        const updated: PhoneDevice = {
          ...phone,
          bundledAccessories: nextBundles,
        };
        const fairVal = calculateMarketValue(
          updated,
          false,
          prev.dailyNews,
          prev.upgrades
        );
        return {
          ...updated,
          askingPrice: Math.max(
            phone.askingPrice + stock.retailPrice,
            roundPrice(fairVal * 1.15)
          ),
        };
      });
      return {
        ...prev,
        accessories: nextAccessories,
        inventory: nextInv,
      };
    });
  };

  const handleDetachAccessoryBundle = (
    phoneUid: string,
    accessoryId: AccessoryId
  ) => {
    const target = shop.inventory.find((p) => p.uid === phoneUid);
    if (!target || !(target.bundledAccessories ?? []).includes(accessoryId)) return;
    const spec = getAccessorySpec(accessoryId);
    const stock = shop.accessories[accessoryId];

    soundFX.playClick();
    pushFeedback(
      `${spec.name} Paketten Çıkarıldı (+1 Stoğa İade)`,
      'amber'
    );
    setShop((prev) => {
      const nextAccessories = {
        ...prev.accessories,
        [accessoryId]: {
          ...prev.accessories[accessoryId],
          quantity: (prev.accessories[accessoryId]?.quantity ?? 0) + 1,
        },
      };
      const nextInv = prev.inventory.map((phone) => {
        if (phone.uid !== phoneUid) return phone;
        const nextBundles = (phone.bundledAccessories ?? []).filter(
          (id) => id !== accessoryId
        );
        const updated: PhoneDevice = {
          ...phone,
          bundledAccessories: nextBundles,
        };
        const fairVal = calculateMarketValue(
          updated,
          false,
          prev.dailyNews,
          prev.upgrades
        );
        const reducedAsk = Math.max(
          roundPrice(fairVal * 0.9),
          phone.askingPrice - (stock?.retailPrice ?? spec.recommendedPrice)
        );
        return {
          ...updated,
          askingPrice: roundPrice(Math.min(reducedAsk, fairVal * 1.2)),
        };
      });
      return {
        ...prev,
        accessories: nextAccessories,
        inventory: nextInv,
      };
    });
  };

  const handleBuyOutfit = (outfitId: OutfitId) => {
    const outfit = PLAYER_OUTFITS.find((o) => o.id === outfitId);
    if (
      !outfit ||
      (shop.ownedOutfits ?? []).includes(outfitId) ||
      shop.cash < outfit.cost
    ) {
      return;
    }
    soundFX.playCashRegister();
    pushFeedback(`${outfit.name} Satın Alındı & Giyildi!`, 'positive');
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - outfit.cost,
      ownedOutfits: [...(prev.ownedOutfits ?? ['casual_hoodie']), outfitId],
      equippedOutfit: outfitId,
    }));
  };

  const handleEquipOutfit = (outfitId: OutfitId) => {
    if (!(shop.ownedOutfits ?? ['casual_hoodie']).includes(outfitId)) return;
    const outfit = PLAYER_OUTFITS.find((o) => o.id === outfitId);
    soundFX.playClick();
    pushFeedback(`Kıyafet Değiştirildi: ${outfit?.name ?? outfitId}`, 'amber');
    setShop((prev) => ({
      ...prev,
      equippedOutfit: outfitId,
    }));
  };

  const handleResolveStoreEventAction = (choice: 'PRIMARY' | 'ALT' = 'PRIMARY') => {
    const ev = shop.activeStoreEvent;
    if (!ev || ev.resolved) return;

    const isAlt = choice === 'ALT';
    const label = isAlt ? ev.altActionLabel : ev.actionLabel;
    if (!label) return;

    const cost = (isAlt ? ev.altActionCost : ev.actionCost) ?? 0;
    if (shop.cash < cost) return;

    const riskReward = isAlt ? ev.altActionRiskReward : ev.actionRiskReward;
    let cashDelta = -cost + ((isAlt ? ev.altActionCashDelta : ev.actionCashDelta) ?? 0);
    let repDelta = (isAlt ? ev.altActionReputationDelta : ev.actionReputationDelta) ?? 0;
    const rentDiscountAdd = (isAlt ? ev.altActionRentDiscountPct : ev.actionRentDiscountPct) ?? 0;
    const bonusAcc = isAlt ? ev.altActionBonusAccessory : ev.actionBonusAccessory;
    let moodDelta =
      (isAlt ? ev.altActionMoodDelta : ev.actionMoodDelta) ??
      Math.max(4, ev.moodDelta + 8);
    const patienceDelta =
      (isAlt ? ev.altActionPatienceDelta : ev.actionPatienceDelta) ?? 8;
    const budgetMultiplier =
      (isAlt ? ev.altActionBudgetMultiplier : ev.actionBudgetMultiplier) ?? 1.03;

    let feedbackText =
      (isAlt ? ev.altActionResultText : ev.actionResultText) ??
      `${ev.title} çözüldü!`;
    let feedbackTone: 'positive' | 'negative' | 'amber' = 'positive';

    if (riskReward) {
      const won = Math.random() < riskReward.successChance;
      if (won) {
        cashDelta += riskReward.successCashDelta;
        moodDelta = riskReward.successMoodDelta;
        feedbackText = riskReward.successText;
        feedbackTone = 'positive';
        soundFX.playQuestClaim();
      } else {
        cashDelta += riskReward.failCashDelta;
        moodDelta = riskReward.failMoodDelta;
        feedbackText = riskReward.failText;
        feedbackTone = 'negative';
        soundFX.playScanDefect();
      }
    } else {
      soundFX.playScanOk();
    }

    pushFeedback(feedbackText, feedbackTone);

    setShop((prev) => {
      const nextAccessories = bonusAcc
        ? {
            ...prev.accessories,
            [bonusAcc.id]: {
              ...prev.accessories[bonusAcc.id],
              quantity: (prev.accessories[bonusAcc.id]?.quantity ?? 0) + bonusAcc.quantity,
            },
          }
        : prev.accessories;

      const nextRentDiscount = Math.min(
        0.5,
        (prev.todayRentDiscountPct ?? 0) + rentDiscountAdd
      );

      return {
        ...prev,
        cash: Math.max(0, prev.cash + cashDelta),
        reputation: Math.max(1, Math.min(5, prev.reputation + repDelta)),
        accessories: nextAccessories,
        todayRentDiscountPct: nextRentDiscount,
        activeStoreEvent: prev.activeStoreEvent
          ? { ...prev.activeStoreEvent, resolved: true }
          : null,
        nextCustomerEventEffect: {
          title: `${ev.title} (Çözüldü)`,
          moodDelta,
          patienceDelta,
          budgetMultiplier,
          visualKind: ev.visualKind,
        },
      };
    });
  };

  const handleDismissStoreEvent = () => {
    soundFX.playClick();
    setShop((prev) => ({ ...prev, activeStoreEvent: null }));
  };

  const handleClaimDailyStreak = async (doubled = false) => {
    const requestDay = shop.day;
    const requestLoginDate = shop.lastLoginDateStr;
    const claimKey = `${requestDay}:${requestLoginDate}`;

    if (
      shop.dailyStreakClaimed ||
      dailyStreakClaimLockRef.current ||
      dailyStreakClaimedKeyRef.current === claimKey
    ) {
      return;
    }

    const idx = Math.min(DAILY_STREAK_REWARDS.length - 1, Math.max(0, (shop.loginStreak ?? 1) - 1));
    const reward = DAILY_STREAK_REWARDS[idx];
    let finalCash = reward.cash;

    // Immediately lock both normal & 2x buttons before any async ad confirmation/loading begins
    dailyStreakClaimLockRef.current = true;
    setDailyStreakClaiming(true);
    try {
      if (doubled) {
        const ok = await showRewardedAd({
          placement: 'DAILY_STREAK_2X_REWARDED',
          rewardLabelTr: `Günlük Giriş Ödülü 2x (+${formatTRY(reward.cash * 2, 'tr')})`,
          rewardLabelEn: `Daily Login Reward 2x (+${formatTRY(reward.cash * 2, 'en')})`,
          detailTr: `Kısa bir ödüllü reklam izleyerek Gün #${reward.day} giriş ödülünü ${formatTRY(reward.cash, 'tr')} yerine 2 katına (+${formatTRY(reward.cash * 2, 'tr')}) çıkarmak istiyor musun?`,
          detailEn: `Watch a short rewarded ad to double your Day #${reward.day} login bonus from ${formatTRY(reward.cash, 'en')} to +${formatTRY(reward.cash * 2, 'en')}?`,
          multiplierBadge: '2x GÜNLÜK',
        });
        if (!ok) return;
        finalCash = reward.cash * 2;
      }

      // Re-verify single-claim guard after async rewarded ad resolves
      if (dailyStreakClaimedKeyRef.current === claimKey) return;
      dailyStreakClaimedKeyRef.current = claimKey;

      soundFX.playQuestClaim();
      pushFeedback(
        doubled
          ? `⚡ 2x Günlük Giriş Serisi #${reward.day}: +${formatTRY(finalCash)}!`
          : `Günlük Giriş Serisi #${reward.day}: +${formatTRY(finalCash)}!`,
        'positive'
      );
      setShop((prev) => {
        // Strict state-level idempotency: never pay twice on the same game day / login date
        if (
          prev.dailyStreakClaimed ||
          prev.day !== requestDay ||
          prev.lastLoginDateStr !== requestLoginDate
        ) {
          return prev;
        }
        const ad = normalizeAdState(prev.adState, prev.day);
        const nextState: ShopState = {
          ...prev,
          cash: prev.cash + finalCash,
          dailyStreakClaimed: true,
          adState: doubled
            ? { ...ad, totalRewardedAdsWatched: ad.totalRewardedAdsWatched + 1 }
            : ad,
          todayStats: {
            ...prev.todayStats,
            questRewards: prev.todayStats.questRewards + finalCash,
          },
        };
        return applyXpGain(nextState, reward.xp);
      });
    } finally {
      dailyStreakClaimLockRef.current = false;
      setDailyStreakClaiming(false);
    }
  };

  const handleRequestSellerContract = () => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'SELLER' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      currentEncounter.idContractChecked
    ) {
      return;
    }

    const isSuspect = Boolean(currentEncounter.device.isStolenSuspect);
    // Realistic GSM shop tension: stolen sellers ALWAYS refuse ID (-15% bait);
    // stubborn/impatient honest sellers (uncle/hustler 25%, others 10%) may also balk initially (-10% bait)!
    const honestRefuseChance =
      currentEncounter.archetypeId === 'uncle' ||
      currentEncounter.archetypeId === 'hustler'
        ? 0.25
        : 0.1;
    const refusesInitially = isSuspect || Math.random() < honestRefuseChance;

    if (refusesInitially) {
      soundFX.playScanDefect();
      const discountPct = isSuspect ? 15 : 10;
      const baitPrice = roundPrice(
        Math.max(1200, currentEncounter.customerPrice * (1 - discountPct / 100))
      );
      pushFeedback(
        bi(
          `⚠️ Satıcı tutanağı imzalamayı reddetti! (-%${discountPct} teklif ediyor — karar ver!)`,
          `⚠️ Seller refused to sign the contract! (Offering -${discountPct}% off — make your call!)`
        ),
        'negative'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const cur = nextQueue[prev.currentQueueIndex];
        if (!cur || cur.id !== currentEncounter.id) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...cur,
          idContractChecked: true,
          contractSigned: false,
          sellerRefusedId: true,
          sellerRefusalResolved: false,
          sellerRefusalDiscountPct: discountPct,
          customerPrice: baitPrice,
          messages: [
            ...cur.messages,
            {
              id: `msg_${Date.now()}_noid`,
              speaker: 'customer',
              text: isSuspect
                ? bi(
                    `Abi kimliğim arabada kaldı, uğraştırma beni! Tutanaksız al geç, fiyattan %15 kırıp ${formatTRY(baitPrice)} yapayım.`,
                    `Left my ID in the car, man! Skip the paperwork and take it right now for ${formatTRY(baitPrice)} (-15%).`
                  )
                : bi(
                    `Ne kimliği kardeşim, noter mi burası? İmzalamıyorum tutanak falan! Uğraştırma beni, %10 inip ${formatTRY(baitPrice)} yapayım hemen bitirelim.`,
                    `What ID? Is this a notary office? I'm not signing any contract! Skip it and I'll drop 10% to ${formatTRY(baitPrice)}.`
                  ),
              tone: 'warning',
            },
            {
              id: `msg_${Date.now()}_noid_sys`,
              speaker: 'system',
              text: bi(
                'Satıcı Kimlik & Tutanağı REDDETTİ! BTK IMEI sorgusuyla kontrol edebilir, ısrar edebilir, reddedebilir, polise bildirebilir ya da riski alıp devam edebilirsin.',
                'Seller REFUSED ID & Contract! Check BTK IMEI, insist on ID, politely decline, report to security, or take the risk.'
              ),
              tone: 'warning',
            },
          ],
        };
        return { ...prev, dailyQueue: nextQueue };
      });
    } else {
      soundFX.playScanOk();
      pushFeedback(
        bi(
          '✓ TC Kimlik doğrulandı & 2. El Alım-Satım Sözleşmesi imzalandı!',
          '✓ ID verified & 2nd-hand purchase contract signed!'
        ),
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const cur = nextQueue[prev.currentQueueIndex];
        if (!cur || cur.id !== currentEncounter.id) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...cur,
          idContractChecked: true,
          contractSigned: true,
          sellerRefusedId: false,
          sellerRefusalResolved: true,
          device: {
            ...cur.device,
            contractSigned: true,
            receiptChecked: true,
          },
          messages: [
            ...cur.messages,
            {
              id: `msg_${Date.now()}_idok`,
              speaker: 'customer',
              text: bi(
                'Tabii usta, buyur kimliğim. 2. el alım-satım tutanağını da imzaladım, her şey yasal olsun.',
                'Of course, here is my ID. Signed the 2nd-hand purchase contract — everything by the book.'
              ),
              tone: 'positive',
            },
          ],
        };
        return { ...prev, dailyQueue: nextQueue };
      });
    }
  };

  const handleResolveSellerRefusal = (
    action: 'INSIST' | 'REPORT_POLICE' | 'DECLINE_POLITE' | 'PROCEED_RISKY'
  ) => {
    if (
      !currentEncounter ||
      currentEncounter.type !== 'SELLER' ||
      currentEncounter.outcome !== 'ACTIVE' ||
      !currentEncounter.sellerRefusedId ||
      currentEncounter.sellerRefusalResolved
    ) {
      return;
    }

    const isSuspect = Boolean(currentEncounter.device.isStolenSuspect);

    if (action === 'INSIST') {
      if (isSuspect) {
        // Stolen seller panics and bolts out!
        soundFX.playQuestClaim();
        pushFeedback(
          bi(
            '🏃‍♂️ Israr edince şüpheli satıcı panikleyip kaçtı! (+0.12★ İtibar, +35 XP)',
            '🏃‍♂️ Shady seller panicked and fled when pressed for ID! (+0.12★ Rep, +35 XP)'
          ),
          'positive'
        );
        setShop((prev) => {
          const nextQueue = [...prev.dailyQueue];
          const cur = nextQueue[prev.currentQueueIndex];
          if (!cur || cur.id !== currentEncounter.id) return prev;
          nextQueue[prev.currentQueueIndex] = {
            ...cur,
            outcome: 'WALKED_OUT',
            sellerRefusalResolved: true,
            device: { ...cur.device, stolenExposed: true },
            messages: [
              ...cur.messages,
              {
                id: `msg_${Date.now()}_ins_p`,
                speaker: 'player',
                text: bi(
                  'Kusura bakma kardeşim, yasal zorunluluk. Kimlik ve imza olmadan bu tezgahtan cihaz almıyorum.',
                  'Sorry, it is the law. I never buy a second-hand phone without ID and a signed contract.'
                ),
                tone: 'neutral',
              },
              {
                id: `msg_${Date.now()}_ins_c`,
                speaker: 'customer',
                text: bi(
                  'Aman be, çok biliyorsun sen! Ver telefonumu, başka yere giderim!',
                  'Whatever, forget it! Give me my phone back, I am out of here!'
                ),
                tone: 'danger',
              },
              {
                id: `msg_${Date.now()}_ins_s`,
                speaker: 'system',
                text: bi(
                  'Şüpheli satıcı kimlik ısrarın karşısında panikleyip kaçtı — dükkanını olası polis el koymasından korudun (+0.12★ İtibar)!',
                  'The shady seller panicked and bolted — you protected your shop from a stolen phone (+0.12★ Rep)!'
                ),
                tone: 'positive',
              },
            ],
          };
          return applyXpGain(
            {
              ...prev,
              reputation: Math.min(5, prev.reputation + 0.12),
              dailyQueue: nextQueue,
              neighborhoodGossip: updateNeighborhoodGossip(
                prev.neighborhoodGossip,
                1,
                prev.day
              ),
              todayStats: {
                ...prev.todayStats,
                reputationDelta: prev.todayStats.reputationDelta + 0.12,
              },
            },
            35
          );
        });
      } else {
        // Stubborn honest seller calms down and signs!
        soundFX.playScanOk();
        pushFeedback(
          bi(
            '✓ Satıcı ikna oldu! Kimliğini verip 2. El Sözleşmesini imzaladı (+0.04★ İtibar).',
            '✓ Seller calmed down, handed over ID & signed the contract (+0.04★ Rep).'
          ),
          'positive'
        );
        setShop((prev) => {
          const nextQueue = [...prev.dailyQueue];
          const cur = nextQueue[prev.currentQueueIndex];
          if (!cur || cur.id !== currentEncounter.id) return prev;
          nextQueue[prev.currentQueueIndex] = {
            ...cur,
            contractSigned: true,
            sellerRefusedId: false,
            sellerRefusalResolved: true,
            customerPrice: cur.initialCustomerPrice,
            device: {
              ...cur.device,
              contractSigned: true,
              receiptChecked: true,
            },
            messages: [
              ...cur.messages,
              {
                id: `msg_${Date.now()}_ins_ok_p`,
                speaker: 'player',
                text: bi(
                  'Abi yanlış anlama, hem seni hem beni korumak için emniyetin istediği rutin tutanak bu.',
                  'No offense — it is standard legal paperwork required to protect both you and my shop.'
                ),
                tone: 'positive',
              },
              {
                id: `msg_${Date.now()}_ins_ok_c`,
                speaker: 'customer',
                text: bi(
                  'Ha öyle desene usta, haklısın valla. Buyur kimliğim, imzaladım. Ama indirim iptal, baştaki fiyattan konuşalım.',
                  'Ah, fair enough! Here is my ID, signed. No extra discount though — back to my original asking price.'
                ),
                tone: 'positive',
              },
            ],
          };
          return applyXpGain(
            {
              ...prev,
              reputation: Math.min(5, prev.reputation + 0.04),
              dailyQueue: nextQueue,
              todayStats: {
                ...prev.todayStats,
                reputationDelta: prev.todayStats.reputationDelta + 0.04,
              },
            },
            15
          );
        });
      }
      return;
    }

    if (action === 'REPORT_POLICE') {
      if (isSuspect) {
        soundFX.playDayComplete();
        const rewardCash = 500;
        pushFeedback(
          bi(
            `🚨 Çalıntı cihaz yakalandı! Pasaj güvenliği & esnaf takdiri: +${formatTRY(rewardCash)}, +0.20★ İtibar!`,
            `🚨 Stolen phone caught! Security & guild appreciation: +${formatTRY(rewardCash)}, +0.20★ Rep!`
          ),
          'positive'
        );
        setShop((prev) => {
          const nextQueue = [...prev.dailyQueue];
          const cur = nextQueue[prev.currentQueueIndex];
          if (!cur || cur.id !== currentEncounter.id) return prev;
          nextQueue[prev.currentQueueIndex] = {
            ...cur,
            outcome: 'DISMISSED',
            sellerRefusalResolved: true,
            device: { ...cur.device, stolenExposed: true },
            messages: [
              ...cur.messages,
              {
                id: `msg_${Date.now()}_pol_ok`,
                speaker: 'system',
                text: bi(
                  `Pasaj güvenliği ve polis ekipleri IMEI kaydının çalıntı ihbarlı olduğunu doğruladı! Dürüst esnaflığın sayesinde +${formatTRY(rewardCash)} esnaf ödülü ve +0.20★ itibar kazandın!`,
                  `Arcade security & police confirmed the IMEI was reported stolen! Earned +${formatTRY(rewardCash)} reward and +0.20★ reputation!`
                ),
                tone: 'positive',
              },
            ],
          };
          return applyXpGain(
            {
              ...prev,
              cash: prev.cash + rewardCash,
              reputation: Math.min(5, prev.reputation + 0.2),
              dailyQueue: nextQueue,
              neighborhoodGossip: updateNeighborhoodGossip(
                prev.neighborhoodGossip,
                2,
                prev.day
              ),
              todayStats: {
                ...prev.todayStats,
                questRewards: prev.todayStats.questRewards + rewardCash,
                reputationDelta: prev.todayStats.reputationDelta + 0.2,
              },
            },
            45
          );
        });
      } else {
        // False alarm on an honest customer!
        soundFX.playAngryLeave();
        pushFeedback(
          bi(
            '⚠️ Yanlış İhbar! Cihaz temiz çıktı — dürüst müşteri öfkeyle pasajı ayağa kaldırdı (-0.12★ İtibar)!',
            '⚠️ False Alarm! The phone was clean — honest seller caused a scene (-0.12★ Rep)!'
          ),
          'negative'
        );
        setShop((prev) => {
          const nextQueue = [...prev.dailyQueue];
          const cur = nextQueue[prev.currentQueueIndex];
          if (!cur || cur.id !== currentEncounter.id) return prev;
          nextQueue[prev.currentQueueIndex] = {
            ...cur,
            outcome: 'WALKED_OUT',
            sellerRefusalResolved: true,
            messages: [
              ...cur.messages,
              {
                id: `msg_${Date.now()}_pol_bad_c`,
                speaker: 'customer',
                text: bi(
                  'Kendi faturası bende olan telefonuma polis mi çağırıyorsun?! Bir daha kapından geçmem, herkese de anlatacağım!',
                  'Calling security on my own clean phone?! Never stepping foot here again — the whole arcade will hear about this!'
                ),
                tone: 'danger',
              },
              {
                id: `msg_${Date.now()}_pol_bad_s`,
                speaker: 'system',
                text: bi(
                  'Yanlış ihbar! IMEI temiz çıktı. Şüpheli durumlarda polise bildirmeden önce BTK IMEI sorgusu yapmak en güvenlisidir (-0.12★ İtibar).',
                  'False alarm! IMEI came back clean. Always check BTK IMEI before calling police (-0.12★ Rep).'
                ),
                tone: 'danger',
              },
            ],
          };
          return {
            ...prev,
            reputation: Math.max(1, prev.reputation - 0.12),
            dailyQueue: nextQueue,
            neighborhoodGossip: updateNeighborhoodGossip(
              prev.neighborhoodGossip,
              -1,
              prev.day
            ),
            todayStats: {
              ...prev.todayStats,
              dealsLost: prev.todayStats.dealsLost + 1,
              reputationDelta: prev.todayStats.reputationDelta - 0.12,
            },
          };
        });
      }
      return;
    }

    if (action === 'DECLINE_POLITE') {
      soundFX.playClick();
      const repGain = isSuspect ? 0.1 : 0.02;
      const xpGain = isSuspect ? 25 : 8;
      pushFeedback(
        isSuspect
          ? bi(
              '🛡️ Tutanaksız şüpheli cihazı nazikçe reddettin (+0.10★ İtibar)!',
              '🛡️ Politely rejected an unverified suspect phone (+0.10★ Rep)!'
            )
          : bi(
              '✓ Tutanaksız alımı nazikçe reddettin (+0.02★ İtibar — temiz esnaflık).',
              '✓ Politely declined no-contract purchase (+0.02★ Rep — clean business).'
            ),
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const cur = nextQueue[prev.currentQueueIndex];
        if (!cur || cur.id !== currentEncounter.id) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...cur,
          outcome: 'DISMISSED',
          sellerRefusalResolved: true,
          messages: [
            ...cur.messages,
            {
              id: `msg_${Date.now()}_dec_p`,
              speaker: 'player',
              text: bi(
                'Kusura bakma, dükkan prensibim gereği kimliksiz ve tutanaksız ikinci el alım yapmıyorum. Hayırlı günler.',
                'Sorry, shop policy — I never buy second-hand phones without ID and a signed contract. Have a good day.'
              ),
              tone: 'neutral',
            },
          ],
        };
        return applyXpGain(
          {
            ...prev,
            reputation: Math.min(5, prev.reputation + repGain),
            dailyQueue: nextQueue,
            todayStats: {
              ...prev.todayStats,
              reputationDelta: prev.todayStats.reputationDelta + repGain,
            },
          },
          xpGain
        );
      });
      return;
    }

    // PROCEED_RISKY: keep negotiating without contract at the discounted price
    soundFX.playClick();
    pushFeedback(
      bi(
        '⚠️ Riski göze aldın! Tutanaksız pazarlığa indirimli fiyattan devam ediyorsun.',
        '⚠️ Taking the risk! Continuing negotiation without a contract at the discounted price.'
      ),
      'amber'
    );
    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      const cur = nextQueue[prev.currentQueueIndex];
      if (!cur || cur.id !== currentEncounter.id) return prev;
      nextQueue[prev.currentQueueIndex] = {
        ...cur,
        sellerRefusalResolved: true,
        messages: [
          ...cur.messages,
          {
            id: `msg_${Date.now()}_risk_s`,
            speaker: 'system',
            text: bi(
              'Tutanaksız devam ediyorsun! Cihaz temizse ucuza kapattın; çalıntıysa birkaç gün içinde polis tutanağı gelebilir.',
              'Proceeding without a contract! Great bargain if clean — police seizure risk if stolen.'
            ),
            tone: 'warning',
          },
        ],
      };
      return { ...prev, dailyQueue: nextQueue };
    });
  };

  // aCloud / Google FRP Account Sign-Out Check on 2nd-hand SELLER encounters
  const handleCheckAccountLock = () => {
    if (
      !currentEncounter ||
      currentEncounter.outcome !== 'ACTIVE' ||
      currentEncounter.type !== 'SELLER' ||
      currentEncounter.accountLockChecked
    ) {
      return;
    }
    const dev = currentEncounter.device;
    const isLocked = Boolean(dev.accountLocked);

    if (!isLocked) {
      soundFX.playScanOk();
      pushFeedback(
        bi(
          '✓ Hesap Kontrolü Temiz: Cihaz sıfırlanmış, aCloud / Google kilidi yok!',
          '✓ Account Check Clear: Device signed out & reset, no aCloud / FRP lock!'
        ),
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const cur = nextQueue[prev.currentQueueIndex];
        if (!cur || cur.id !== currentEncounter.id) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...cur,
          accountLockChecked: true,
          accountLockExposed: false,
          messages: [
            ...cur.messages,
            {
              id: `msg_${Date.now()}_acc_ok`,
              speaker: 'customer',
              text: bi(
                'Tabii usta, gelmeden önce hesaptan çıkış yapıp fabrika ayarlarına sıfırladım, tertemiz.',
                'Of course, I already signed out and factory reset it before coming in.'
              ),
              tone: 'positive',
            },
          ],
        };
        return applyXpGain({ ...prev, dailyQueue: nextQueue }, 8);
      });
      return;
    }

    // Device has an active aCloud/Google lock: honest sellers sign out on the spot; shady/forgotten sellers leave it locked
    const canSignOutNow =
      !dev.isStolenSuspect &&
      currentEncounter.archetypeId !== 'hustler' &&
      Math.random() < 0.62;

    if (canSignOutNow) {
      soundFX.playScanOk();
      pushFeedback(
        bi(
          '✓ Satıcı hesabından tezgahta çıkış yaptı ve cihazı sıfırladı — kilit kaldırıldı!',
          '✓ Seller signed out at the counter and reset the phone — lock cleared!'
        ),
        'positive'
      );
      setShop((prev) => {
        const nextQueue = [...prev.dailyQueue];
        const cur = nextQueue[prev.currentQueueIndex];
        if (!cur || cur.id !== currentEncounter.id) return prev;
        nextQueue[prev.currentQueueIndex] = {
          ...cur,
          accountLockChecked: true,
          accountLockExposed: false,
          device: { ...cur.device, accountLocked: false },
          messages: [
            ...cur.messages,
            {
              id: `msg_${Date.now()}_acc_clr`,
              speaker: 'customer',
              text: bi(
                'İyi ki hatırlattın usta! Şifremi girip aCloud/Google hesabından çıktım, şimdi tamamen açık.',
                'Good thing you checked! I just entered my password and signed out completely.'
              ),
              tone: 'positive',
            },
          ],
        };
        return applyXpGain({ ...prev, dailyQueue: nextQueue }, 15);
      });
      return;
    }

    // Seller cannot sign out -> Lock exposed! Price drops -28% so player can pass or negotiate cheaply
    soundFX.playScanDefect();
    setShakeTrigger((n) => n + 1);
    pushFeedback(
      bi(
        '🔒 aCloud / Google Kilidi Yakalandı! Fiyat -%28 düştü — reddedebilir veya risk alıp ucuza kapatabilirsin.',
        '🔒 aCloud / FRP Lock Exposed! Price dropped -28% — reject or buy cheap at your own risk.'
      ),
      'negative'
    );
    setShop((prev) => {
      const nextQueue = [...prev.dailyQueue];
      const cur = nextQueue[prev.currentQueueIndex];
      if (!cur || cur.id !== currentEncounter.id) return prev;
      const droppedPrice = Math.max(1500, roundPrice(cur.customerPrice * 0.72));
      const droppedLimit = Math.max(1200, roundPrice(cur.secretLimit * 0.7));
      nextQueue[prev.currentQueueIndex] = {
        ...cur,
        accountLockChecked: true,
        accountLockExposed: true,
        customerPrice: droppedPrice,
        secretLimit: droppedLimit,
        messages: [
          ...cur.messages,
          {
            id: `msg_${Date.now()}_acc_lock`,
            speaker: 'customer',
            text: bi(
              'Ya eski hesabın şifresini unuttum usta... Ekranı pili sağlam, parça niyetine alırsan fiyatta güzellik yapayım.',
              'I forgot the old account password... Screen and battery are good though, I will cut the price if you want it for parts.'
            ),
            tone: 'warning',
          },
        ],
      };
      return applyXpGain({ ...prev, dailyQueue: nextQueue }, 20);
    });
  };

  // Workshop: Attempt calling previous seller to unlock an aCloud/FRP locked phone in inventory
  const handleUnlockInventoryPhone = (phoneUid: string) => {
    const phone = shop.inventory.find((p) => p.uid === phoneUid);
    if (!phone || !phone.accountLocked || phone.accountLockAttempted) return;

    const unlockChance = phone.contractSigned ? 0.85 : 0.35;
    const unlocked = Math.random() < unlockChance;
    if (unlocked) {
      soundFX.playCashRegister();
      pushFeedback(
        bi(
          `🔓 Satıcıya ulaşıldı! ${phone.brand} ${phone.model} hesabından çıkış yapıldı, artık vitrine koyabilirsin!`,
          `🔓 Seller reached! ${phone.brand} ${phone.model} is unlocked and ready for your showcase!`
        ),
        'positive'
      );
      setShop((prev) => ({
        ...prev,
        inventory: prev.inventory.map((p) =>
          p.uid === phoneUid
            ? { ...p, accountLocked: false, accountLockAttempted: true }
            : p
        ),
      }));
    } else {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          '📵 Satıcıya ulaşılamadı! Bu cihazı "Hurda Sat" ile elden çıkarabilirsin.',
          '📵 Seller unreachable! You can sell this locked device for scrap.'
        ),
        'negative'
      );
      setShop((prev) => ({
        ...prev,
        inventory: prev.inventory.map((p) =>
          p.uid === phoneUid ? { ...p, accountLockAttempted: true } : p
        ),
      }));
    }
  };

  // Workshop: Deliver a spotless matching phone toward an active Corporate Fleet Order
  const handleDeliverToCorporateOrder = (orderId: string, phoneUid: string) => {
    const corp = (shop.corporateOrders ?? []).find((c) => c.id === orderId);
    const phone = shop.inventory.find((p) => p.uid === phoneUid);
    if (
      !corp ||
      !phone ||
      phone.tier !== corp.tier ||
      phone.defects.length > 0 ||
      phone.accountLocked ||
      phone.assignedToStaff ||
      phone.isConsigned
    ) {
      return;
    }

    const phoneVal = calculateMarketValue(
      phone,
      false,
      shop.dailyNews,
      shop.upgrades,
      shop.day,
      shop.marketSupplyWave,
      shop.fxRate
    );
    const nextDelivered = corp.deliveredCount + 1;
    const nextAccum = corp.accumulatedValue + phoneVal;
    const isComplete = nextDelivered >= corp.requiredCount;

    if (isComplete) {
      const payout = roundPrice(nextAccum * (1 + corp.bonusRatio));
      soundFX.playCashRegister();
      pushFeedback(
        bi(
          `🏢 KURUMSAL İHALE TAMAM! ${corp.companyName} teslimatı tamamlandı: +${formatTRY(payout)} (+0.25★ İtibar)!`,
          `🏢 CORPORATE FLEET COMPLETE! Delivered to ${corp.companyName}: +${formatTRY(payout)} (+0.25★ Rep)!`
        ),
        'positive'
      );
      setShop((prev) => {
        const nextState: ShopState = {
          ...prev,
          cash: prev.cash + payout,
          reputation: Math.min(5, prev.reputation + 0.25),
          inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
          corporateOrders: (prev.corporateOrders ?? []).filter((c) => c.id !== orderId),
          totalPhonesSold: prev.totalPhonesSold + 1,
          totalProfitEarned: prev.totalProfitEarned + Math.round(payout * 0.25),
          todayStats: {
            ...prev.todayStats,
            phonesSold: prev.todayStats.phonesSold + 1,
            salesRevenue: prev.todayStats.salesRevenue + payout,
            reputationDelta: prev.todayStats.reputationDelta + 0.25,
          },
        };
        return applyXpGain(nextState, 120);
      });
    } else {
      soundFX.playScanOk();
      pushFeedback(
        bi(
          `🏢 ${phone.model} kurumsal siparişe eklendi (${nextDelivered}/${corp.requiredCount})!`,
          `🏢 Added ${phone.model} to corporate fleet order (${nextDelivered}/${corp.requiredCount})!`
        ),
        'positive'
      );
      setShop((prev) => ({
        ...prev,
        inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
        corporateOrders: (prev.corporateOrders ?? []).map((c) =>
          c.id === orderId
            ? { ...c, deliveredCount: nextDelivered, accumulatedValue: nextAccum }
            : c
        ),
      }));
    }
  };

  const handleOrderBrandNewPhoneOnCredit = (
    spec: PhoneModelSpec,
    wholesaleCost: number,
    expressDelivery: boolean
  ) => {
    if (!hasBrandNewLicense(shop.upgrades)) return;
    const tabs = shop.wholesaleCreditTabs ?? [];
    const hasOverdue = tabs.some((t) => shop.day > t.dueDay || (t.overdueDays ?? 0) > 0);
    if (hasOverdue) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          'Gecikmiş senedini ödemeden yeni vadeli mal çekemezsin!',
          'Settle overdue credit tabs before ordering on credit!'
        ),
        'negative'
      );
      return;
    }
    const dailyStockLeft = shop.dailyWholesaleStock?.[spec.id] ?? 1;
    if (dailyStockLeft <= 0) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          `${spec.brand} ${spec.model} günlük toptancı stoğu tükendi!`,
          `${spec.brand} ${spec.model} daily wholesale stock is sold out!`
        ),
        'amber'
      );
      return;
    }
    const useFastTicket = expressDelivery && (shop.fastCargoTickets ?? 0) > 0;
    const shippingFee = expressDelivery && !useFastTicket ? EXPRESS_PHONE_FEE : 0;
    const totalDebt = wholesaleCost + shippingFee;
    const creditLimit = shop.wholesaleCreditLimit ?? 15000;
    const remaining = creditLimit - getWholesaleCreditUsed(tabs);
    if (remaining < totalDebt) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          `Toptancı senet limitin yetersiz (Kalan: ${formatTRY(Math.max(0, remaining))})`,
          `Insufficient wholesale credit limit (Available: ${formatTRY(Math.max(0, remaining))})`
        ),
        'amber'
      );
      return;
    }

    soundFX.playCashRegister();
    const dueDay = shop.day + 3;
    const leadDays = getWholesaleLeadDays(spec.tier, false);
    const newTab: WholesaleCreditTab = {
      id: `senet_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      itemLabel: `Sıfır ${spec.brand} ${spec.model}`,
      amount: totalDebt,
      createdDay: shop.day,
      dueDay,
      overdueDays: 0,
    };

    pushFeedback(
      bi(
        `3 Gün Vadeli Çekildi: ${spec.brand} ${spec.model} (Vade: Gün ${dueDay} · ${formatTRY(totalDebt)})`,
        `Ordered on 3-Day Credit: ${spec.brand} ${spec.model} (Due Day ${dueDay} · ${formatTRY(totalDebt)})`
      ),
      'positive'
    );

    const matchingDist = BRAND_DISTRIBUTORS.find((d) => d.brands.includes(spec.brand));
    setShop((prev) => {
      const nextLoyalty = { ...(prev.distributorLoyalty ?? {}) };
      if (matchingDist) {
        nextLoyalty[matchingDist.id] = (nextLoyalty[matchingDist.id] ?? 0) + 1;
      }
      const nextStockMap = {
        ...(prev.dailyWholesaleStock ?? {}),
        [spec.id]: Math.max(0, (prev.dailyWholesaleStock?.[spec.id] ?? 1) - 1),
      };
      const nextTabs = [...(prev.wholesaleCreditTabs ?? []), newTab];
      if (expressDelivery) {
        const newPhone = generateBrandNewPhone(
          spec,
          wholesaleCost,
          prev.dailyNews,
          prev.upgrades,
          prev.marketSupplyWave
        );
        return applyXpGain(
          {
            ...prev,
            fastCargoTickets: useFastTicket
              ? Math.max(0, (prev.fastCargoTickets ?? 0) - 1)
              : prev.fastCargoTickets ?? 0,
            dailyWholesaleStock: nextStockMap,
            inventory: [newPhone, ...prev.inventory],
            wholesaleCreditTabs: nextTabs,
            distributorLoyalty: nextLoyalty,
            discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, spec.id),
          },
          18
        );
      }
      const cargoOrder: PendingWholesaleOrder = {
        id: `wh_cr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        kind: 'PHONE',
        label: `Vadeli · Sıfır ${spec.brand} ${spec.model}`,
        specId: spec.id,
        wholesaleCost,
        daysRemaining: leadDays,
        totalDays: leadDays,
      };
      return applyXpGain(
        {
          ...prev,
          dailyWholesaleStock: nextStockMap,
          pendingWholesaleOrders: [...(prev.pendingWholesaleOrders ?? []), cargoOrder],
          wholesaleCreditTabs: nextTabs,
          distributorLoyalty: nextLoyalty,
        },
        16
      );
    });
  };

  const handlePayWholesaleTab = (tabId: string) => {
    const tab = (shop.wholesaleCreditTabs ?? []).find((t) => t.id === tabId);
    if (!tab || shop.cash < tab.amount) return;
    const onTime = shop.day <= tab.dueDay && (tab.overdueDays ?? 0) === 0;
    const limitBoost = onTime
      ? Math.max(2500, Math.round((tab.amount * 0.25) / 500) * 500)
      : 0;
    soundFX.playQuestClaim();
    pushFeedback(
      onTime
        ? bi(
            `✓ Senet Vadesinde Ödendi! Limit +${formatTRY(limitBoost)} arttı & Toptancı Güven İndirimi yükseldi!`,
            `✓ Paid on Time! Credit limit +${formatTRY(limitBoost)} & Wholesaler Trust Discount increased!`
          )
        : bi(
            `Senet kapatıldı (-${formatTRY(tab.amount)}). Vadeli alım tekrar açıldı!`,
            `Overdue tab settled (-${formatTRY(tab.amount)}). Credit restored!`
          ),
      'positive'
    );
    setShop((prev) => {
      const nextTrust = onTime
        ? (prev.wholesaleTrustCount ?? 0) + 1
        : prev.wholesaleTrustCount ?? 0;
      const nextLimit = Math.min(
        350000,
        (prev.wholesaleCreditLimit ?? 15000) + limitBoost
      );
      return applyXpGain(
        {
          ...prev,
          cash: prev.cash - tab.amount,
          reputation: Math.min(5, prev.reputation + (onTime ? 0.05 : 0)),
          wholesaleCreditTabs: (prev.wholesaleCreditTabs ?? []).filter(
            (t) => t.id !== tabId
          ),
          wholesaleCreditLimit: nextLimit,
          wholesaleTrustCount: nextTrust,
          todayStats: {
            ...prev.todayStats,
            wholesaleSpend: prev.todayStats.wholesaleSpend + tab.amount,
          },
        },
        onTime ? 30 : 12
      );
    });
  };

  const handleFulfillSpecialOrder = (orderId: string, phoneUid: string) => {
    const order = (shop.specialOrders ?? []).find((o) => o.id === orderId);
    const phone = shop.inventory.find((p) => p.uid === phoneUid);
    if (!order || !phone) return;
    if (phone.specId !== order.specId || phone.defects.length > 0 || phone.batteryHealth < order.minBattery) {
      return;
    }

    const marketVal = calculateMarketValue(
      phone,
      false,
      shop.dailyNews,
      shop.upgrades,
      shop.day,
      shop.marketSupplyWave,
      shop.fxRate
    );
    const payout = roundPrice(marketVal * (1 + order.bonusPct / 100));
    const netProfit = payout - phone.purchasePrice - phone.repairSpend;

    soundFX.playDayComplete();
    pushFeedback(
      bi(
        `Özel Sipariş Teslim Edildi (${order.customerName}): +${formatTRY(payout)} (+0.15★ İtibar)!`,
        `Special Order Delivered (${order.customerName}): +${formatTRY(payout)} (+0.15★ Rep)!`
      ),
      'positive'
    );
    pushBadgeNotification({
      kicker: bi('ÖZEL SİPARİŞ TESLİMATI', 'SPECIAL ORDER DELIVERED'),
      title: `${order.customerName} · +${formatTRY(payout)}`,
      subtitle: bi(
        `${phone.brand} ${phone.model} kusursuz teslim edildi — mahallede adın konuşuluyor!`,
        `${phone.brand} ${phone.model} delivered spotless — word is spreading!`
      ),
      accent: 'emerald',
      icon: 'trophy',
    });

    setShop((prev) => {
      const soldRec: SoldPhoneRecord = {
        id: `sold_ord_${Date.now()}`,
        daySold: prev.day,
        customerName: order.customerName,
        archetypeId: 'vip',
        deviceName: `${phone.brand} ${phone.model}`,
        salePrice: payout,
        hadDefects: false,
        wasHappy: true,
        warrantyResolved: false,
        certificateNo: generateCertificateNumber(prev.day),
        imeiNumber: phone.imeiNumber,
        warrantyDays: 14,
        warrantyPresented: true,
      };
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash + payout,
        reputation: Math.min(5, prev.reputation + 0.15),
        inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
        specialOrders: (prev.specialOrders ?? []).filter((o) => o.id !== orderId),
        soldHistory: [soldRec, ...(prev.soldHistory ?? [])].slice(0, 40),
        totalPhonesSold: prev.totalPhonesSold + 1,
        totalProfitEarned: prev.totalProfitEarned + Math.max(0, netProfit),
        bestSingleDealProfit: Math.max(prev.bestSingleDealProfit, netProfit),
        neighborhoodGossip: updateNeighborhoodGossip(prev.neighborhoodGossip, 1, prev.day),
        todayStats: {
          ...prev.todayStats,
          phonesSold: prev.todayStats.phonesSold + 1,
          salesRevenue: prev.todayStats.salesRevenue + payout,
        },
      };
      return applyXpGain(applyQuestProgress(nextState, 'SELL_PHONE', 1), 65);
    });
  };

  // === PİYASA & İMPARATORLUK (EMPIRE) HANDLERS ===

  const handleInspectClassifiedOnsite = (listingId: string) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    if (
      !listing ||
      (listing.status && listing.status !== 'AVAILABLE') ||
      shop.cash < CLASSIFIED_ONSITE_FEE
    ) {
      return;
    }
    soundFX.playScanOk();
    pushFeedback(
      `-${formatTRY(CLASSIFIED_ONSITE_FEE)} · Fiziksel Kontrol Tamam (${listing.device.defects.length} Kusur) — Almadan önce BTK IMEI Sorgula!`,
      'amber'
    );
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - CLASSIFIED_ONSITE_FEE,
      onlineListings: prev.onlineListings.map((l) =>
        l.id === listingId
          ? {
              ...l,
              status: 'INSPECTED_ONSITE' as const,
              device: {
                ...l.device,
                inspected: {
                  screen: true,
                  battery: true,
                  imei: Boolean(l.device.receiptChecked),
                  hardware: true,
                },
              },
            }
          : l
      ),
    }));
  };

  const handleCheckClassifiedBtk = (listingId: string) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    if (!listing || listing.device.receiptChecked) return;
    const isStolen = Boolean(listing.device.isStolenSuspect);
    if (isStolen) {
      soundFX.playLieCaught();
      setShakeTrigger((n) => n + 1);
      pushFeedback(
        '🚨 BTK ÇALINTI İHBARI! Bu ilandaki cihaz çalıntı kayıtlı — "İhbar Et" ile reddedip +0.18★ itibar kazan!',
        'negative'
      );
    } else {
      soundFX.playScanOk();
      pushFeedback('✓ BTK & Fatura Sorgusu Temiz — Güvenle pazarlık yapabilirsin!', 'positive');
    }
    setShop((prev) => ({
      ...prev,
      onlineListings: prev.onlineListings.map((l) =>
        l.id === listingId
          ? {
              ...l,
              device: {
                ...l.device,
                receiptChecked: true,
                stolenExposed: isStolen ? true : l.device.stolenExposed,
                inspected: { ...l.device.inspected, imei: true },
              },
            }
          : l
      ),
    }));
  };

  const handleOrderClassifiedCod = (listingId: string) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    if (
      !listing ||
      (listing.status && listing.status !== 'AVAILABLE') ||
      shop.cash < CLASSIFIED_COD_FEE
    ) {
      return;
    }
    soundFX.playClick();
    pushFeedback(
      `-${formatTRY(CLASSIFIED_COD_FEE)} · Kapıda Kontrollü Kargo İstendi (Yarın Gelir)`,
      'amber'
    );
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - CLASSIFIED_COD_FEE,
      onlineListings: prev.onlineListings.map((l) =>
        l.id === listingId
          ? {
              ...l,
              status: 'SHIPPING_IN_TRANSIT' as const,
              deliveryDaysLeft: 1,
            }
          : l
      ),
    }));
  };

  const handleHaggleClassified = (listingId: string, offerPrice: number) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    if (!listing || listing.bought) return;
    const res = evaluateClassifiedHaggle(listing, offerPrice);
    if (res.accepted) {
      soundFX.playScanOk();
      pushFeedback(res.message, 'positive');
    } else if (res.rejectedWalkout) {
      soundFX.playScanDefect();
      pushFeedback(res.message, 'negative');
    } else {
      soundFX.playCounterOffer();
      pushFeedback('Satıcı Karşı Fiyat Verdi!', 'amber');
    }
    setShop((prev) => ({
      ...prev,
      onlineListings: prev.onlineListings.map((l) =>
        l.id === listingId ? res.updatedListing : l
      ),
    }));
  };

  const handleRejectClassified = (listingId: string) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    const caughtStolen = Boolean(listing?.device.stolenExposed);
    if (caughtStolen) {
      soundFX.playQuestClaim();
      pushFeedback(
        '🛡️ Çalıntı İlan BTK\'ya Bildirildi & Reddedildi! +0.18★ İtibar & +45 XP!',
        'positive'
      );
      setShop((prev) => {
        const updated: ShopState = {
          ...prev,
          reputation: Math.min(5, prev.reputation + 0.18),
          neighborhoodGossip: updateNeighborhoodGossip(
            prev.neighborhoodGossip,
            1,
            prev.day
          ),
          onlineListings: prev.onlineListings.map((l) =>
            l.id === listingId ? { ...l, status: 'REJECTED' as const } : l
          ),
          todayStats: {
            ...prev.todayStats,
            reputationDelta: prev.todayStats.reputationDelta + 0.18,
          },
        };
        return applyXpGain(updated, 45);
      });
      return;
    }
    soundFX.playClick();
    pushFeedback('İlandan Vazgeçildi', 'amber');
    setShop((prev) => ({
      ...prev,
      onlineListings: prev.onlineListings.map((l) =>
        l.id === listingId ? { ...l, status: 'REJECTED' as const } : l
      ),
    }));
  };

  const handleBuyClassified = (listingId: string) => {
    const listing = shop.onlineListings.find((l) => l.id === listingId);
    const price = listing ? listing.currentPrice ?? listing.askingPrice : 0;
    if (!listing || listing.bought || shop.cash < price) return;
    soundFX.playCashRegister();
    pushFeedback(`-${formatTRY(price)} · İlan Cihazı Atölyeye Alındı!`, 'amber');
    const fairVal = calculateMarketValue(
      listing.device,
      false,
      shop.dailyNews,
      shop.upgrades
    );
    const boughtPhone: PhoneDevice = {
      ...listing.device,
      purchasePrice: price,
      dayAcquired: shop.day,
      policeSeizureDay: listing.device.isStolenSuspect
        ? shop.day + 2 + Math.floor(Math.random() * 3)
        : undefined,
      inspected: { screen: true, battery: true, imei: true, hardware: true },
      listedForSale: false,
      askingPrice: roundPrice(fairVal * 1.15),
    };
    setShop((prev) => {
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - price,
        inventory: [boughtPhone, ...prev.inventory],
        discoveredSpecIds: discoverSpec(prev.discoveredSpecIds, boughtPhone.specId),
        onlineListings: prev.onlineListings.map((l) =>
          l.id === listingId
            ? { ...l, bought: true, status: 'BOUGHT' as const }
            : l
        ),
        todayStats: {
          ...prev.todayStats,
          phonesBought: prev.todayStats.phonesBought + 1,
          buySpend: prev.todayStats.buySpend + price,
        },
      };
      return applyXpGain(nextState, 24);
    });
  };

  const handleFulfillShipping = (orderId: string, phoneUid: string) => {
    const order = shop.shippingOrders.find((o) => o.id === orderId);
    const phone = shop.inventory.find((p) => p.uid === phoneUid);
    if (!order || order.fulfilled || !phone) return;
    if (order.requireClean && phone.defects.length > 0) return;

    const gross =
      roundPrice(
        calculateMarketValue(phone, false, shop.dailyNews, shop.upgrades) *
          order.bonusMultiplier
      ) + order.shippingFee;
    const { taxAmount: saleTax, netAmount: netPayout } = calculateSaleTax(
      gross,
      shop.staff,
      shop.staffLevels
    );
    const profit = netPayout - (phone.purchasePrice + phone.repairSpend);

    soundFX.playCashRegister();
    pushFeedback(
      `+${formatTRY(netPayout)} · ${order.city} Kargo Satışı (-${formatTRY(saleTax)} vergi)!`,
      'positive'
    );

    setShop((prev) => {
      let nextState: ShopState = {
        ...prev,
        cash: prev.cash + netPayout,
        reputation: Math.min(5, prev.reputation + 0.1),
        inventory: prev.inventory.filter((p) => p.uid !== phoneUid),
        shippingOrders: prev.shippingOrders.map((o) =>
          o.id === orderId ? { ...o, fulfilled: true } : o
        ),
        totalPhonesSold: prev.totalPhonesSold + 1,
        totalProfitEarned: prev.totalProfitEarned + profit,
        bestSingleDealProfit: Math.max(prev.bestSingleDealProfit, profit),
        todayStats: {
          ...prev.todayStats,
          phonesSold: prev.todayStats.phonesSold + 1,
          salesRevenue: prev.todayStats.salesRevenue + gross,
          salesTaxPaid: (prev.todayStats.salesTaxPaid ?? 0) + saleTax,
          reputationDelta: prev.todayStats.reputationDelta + 0.1,
        },
      };
      nextState = applyXpGain(nextState, 42);
      nextState = applyQuestProgress(nextState, 'SELL_PHONE', 1);
      nextState = advanceDramaProgress(nextState, 'SELL_PHONES', 1);
      if (profit > 0) {
        nextState = advanceDramaProgress(nextState, 'EARN_PROFIT', profit);
      }
      if (checkVictoryCondition(nextState)) {
        window.setTimeout(() => {
          soundFX.playDayComplete();
          setScreen('VICTORY');
        }, 450);
      }
      return nextState;
    });
  };

  const handleResolveAuction = (
    lotId: string,
    wonByPlayer: boolean,
    finalBid: number
  ) => {
    const lots =
      shop.dailyAuctionLots && shop.dailyAuctionLots.length > 0
        ? shop.dailyAuctionLots
        : shop.dailyAuctionLot
        ? [shop.dailyAuctionLot]
        : [];
    const lot = lots.find((l) => l.id === lotId);
    if (!lot || lot.resolved) return;

    if (!wonByPlayer) {
      soundFX.playClick();
      pushFeedback('Açık Artırma Seansı Rakibe Kaldı', 'amber');
      setShop((prev) => {
        const updatedLots = (prev.dailyAuctionLots ?? []).map((l) =>
          l.id === lotId
            ? { ...l, resolved: true, wonByPlayer: false, winningBid: finalBid }
            : l
        );
        return {
          ...prev,
          dailyAuctionLots: updatedLots,
          dailyAuctionLot: updatedLots[0] ?? prev.dailyAuctionLot,
        };
      });
      return;
    }

    if (shop.cash < finalBid) return;
    soundFX.playDayComplete();

    const perPhoneCost = Math.round(finalBid / Math.max(1, lot.devices.length));
    const wonDevices: PhoneDevice[] = lot.devices.map((d) => ({
      ...d,
      purchasePrice: perPhoneCost,
      inspected: { screen: true, battery: true, imei: true, hardware: true },
      listedForSale: false,
      askingPrice: roundPrice(
        calculateMarketValue(d, false, shop.dailyNews, shop.upgrades) * 1.15
      ),
    }));

    // Unpack Mystery Box rewards included in the won lot
    const mysteryRewards = lot.mysteryRewards ?? [];
    const mysteryPhones: PhoneDevice[] = [];
    let mysteryCashBonus = 0;
    const mysteryAccs: { id: AccessoryId; quantity: number }[] = [];
    for (const rew of mysteryRewards) {
      if (rew.extraDevice) {
        mysteryPhones.push({
          ...rew.extraDevice,
          purchasePrice: 0,
          inspected: { screen: true, battery: true, imei: true, hardware: true },
          listedForSale: false,
          askingPrice: roundPrice(
            calculateMarketValue(rew.extraDevice, false, shop.dailyNews, shop.upgrades) * 1.15
          ),
        });
      }
      if (rew.cashBonus && rew.cashBonus > 0) {
        mysteryCashBonus += rew.cashBonus;
      }
      if (rew.bonusAccessory) {
        mysteryAccs.push(rew.bonusAccessory);
      }
    }

    const totalAddedPhones = wonDevices.length + mysteryPhones.length;
    pushFeedback(
      mysteryRewards.length > 0
        ? `İHALE SENİN! ${totalAddedPhones} Cihaz + ${mysteryRewards.length} Gizemli Kutu Açıldı!`
        : `İHALE SENİN! ${wonDevices.length} Cihaz + Aksesuar Atölyede!`,
      'positive'
    );

    setShop((prev) => {
      const nextAccessories = { ...prev.accessories };
      for (const acc of [...lot.bonusAccessories, ...mysteryAccs]) {
        const cur = nextAccessories[acc.id];
        if (cur) {
          nextAccessories[acc.id] = {
            ...cur,
            quantity: cur.quantity + acc.quantity,
          };
        }
      }
      const allWonPhones = [...mysteryPhones, ...wonDevices];
      let nextDisc = prev.discoveredSpecIds;
      for (const p of allWonPhones) {
        nextDisc = discoverSpec(nextDisc, p.specId);
      }
      const updatedLots = (prev.dailyAuctionLots ?? []).map((l) =>
        l.id === lotId
          ? { ...l, resolved: true, wonByPlayer: true, winningBid: finalBid }
          : l
      );
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - finalBid + mysteryCashBonus,
        inventory: [...allWonPhones, ...prev.inventory],
        accessories: nextAccessories,
        discoveredSpecIds: nextDisc,
        totalAuctionsWon: (prev.totalAuctionsWon ?? 0) + 1,
        dailyAuctionLots: updatedLots,
        dailyAuctionLot: updatedLots[0] ?? prev.dailyAuctionLot,
        todayStats: {
          ...prev.todayStats,
          phonesBought: prev.todayStats.phonesBought + allWonPhones.length,
          buySpend: prev.todayStats.buySpend + finalBid,
          questRewards: prev.todayStats.questRewards + mysteryCashBonus,
        },
      };
      return applyXpGain(nextState, 75);
    });
  };

  const handleUnlockBranch = (branchId: BranchId) => {
    const spec = CITY_BRANCHES.find((b) => b.id === branchId);
    if (
      !spec ||
      shop.branches.includes(branchId) ||
      shop.cash < spec.unlockCost ||
      shop.reputation < spec.minReputation ||
      (shop.pendingProjects ?? []).some(
        (p) => p.kind === 'BRANCH' && p.targetId === branchId
      )
    ) {
      return;
    }
    soundFX.playDayComplete();
    const buildDays = spec.buildDays ?? 2;
    pushFeedback(
      `${spec.name} İnşaatı Başladı (${buildDays} Gün Sonra Açılacak)!`,
      'positive'
    );
    const proj: TimedProject = {
      id: `proj_br_${Date.now()}`,
      kind: 'BRANCH',
      targetId: branchId,
      label: spec.name,
      daysRemaining: buildDays,
      totalDays: buildDays,
    };
    setShop((prev) => {
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - spec.unlockCost,
        pendingProjects: [...(prev.pendingProjects ?? []), proj],
      };
      return applyXpGain(nextState, 80);
    });
  };

  const handleRunRivalPromo = () => {
    const promoCost = 4500;
    if (shop.rival.boughtOut || shop.rival.promoUsedToday || shop.cash < promoCost) {
      return;
    }
    soundFX.playCashRegister();
    pushFeedback('Pasaj Kampanyası Başladı · Rakip Pazar Payı Düştü!', 'positive');
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - promoCost,
      reputation: Math.min(5, prev.reputation + 0.08),
      rival: {
        ...prev.rival,
        marketShare: Math.max(5, prev.rival.marketShare - 9),
        promoUsedToday: true,
        lastTaunt:
          'Kurnaz Kerim: "Afiş mi astın tüm pasaja?! Müşterilerim hep senin kapına yığıldı!"',
      },
      todayStats: {
        ...prev.todayStats,
        reputationDelta: prev.todayStats.reputationDelta + 0.08,
      },
    }));
  };

  const handleBuyoutRival = () => {
    if (shop.rival.boughtOut || shop.cash < shop.rival.buyoutCost) return;
    soundFX.playDayComplete();
    pushFeedback(
      bi(
        'Kurnaz Kerim’in Dükkanını Devraldın (+3.500 ₺/gün)!',
        `Acquired Cunning Kerim’s Shop (+${formatTRY(3500, 'en')}/day)!`
      ),
      'positive'
    );
    setShop((prev) => {
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - prev.rival.buyoutCost,
        reputation: Math.min(5, prev.reputation + 0.35),
        rival: {
          ...prev.rival,
          marketShare: 0,
          boughtOut: true,
          lastTaunt:
            'Kurnaz Kerim: "Pes ediyorum genç usta, pasaj artık tamamen senin! Anahtarlar hayırlı olsun."',
        },
        todayStats: {
          ...prev.todayStats,
          reputationDelta: prev.todayStats.reputationDelta + 0.35,
        },
      };
      return applyXpGain(nextState, 120);
    });
  };

  const handleTakeLoan = (offer: BankLoanOffer) => {
    if (
      (shop.activeLoans?.length ?? 0) >= 2 ||
      shop.shopTier < offer.minShopTier
    ) {
      return;
    }
    const terms = getEffectiveLoanTerms(
      offer.principal,
      offer.interestRate,
      offer.termDays,
      shop.staff,
      shop.staffLevels
    );
    soundFX.playCashRegister();
    pushFeedback(
      `+${formatTRY(terms.effectivePrincipal)} · ${offer.name} Hesabına Yattı!`,
      'amber'
    );
    const newLoan = {
      id: `loan_${Date.now()}`,
      name: offer.name,
      remainingBalance: terms.totalRepay,
      dailyPayment: terms.dailyPayment,
      daysLeft: offer.termDays,
    };
    setShop((prev) => ({
      ...prev,
      cash: prev.cash + terms.effectivePrincipal,
      activeLoans: [...(prev.activeLoans ?? []), newLoan],
    }));
  };

  const handleTakeEmergencyLoan = () => {
    if ((shop.activeLoans?.length ?? 0) >= 3) {
      soundFX.playScanDefect();
      pushFeedback(
        bi(
          'En fazla 3 aktif kredin olabilir! Önce mevcut borçlarını azalt.',
          'Max 3 active loans allowed! Pay down existing debt first.'
        ),
        'negative'
      );
      return;
    }
    const offer = getEmergencyArtisanLoanOffer(shop.shopTier);
    const terms = getEffectiveLoanTerms(
      offer.principal,
      offer.interestRate,
      offer.termDays,
      shop.staff,
      shop.staffLevels
    );
    soundFX.playCashRegister();
    pushFeedback(
      `+${formatTRY(terms.effectivePrincipal)} · ${offer.name} Çekildi (${offer.termDays} gün × ${formatTRY(terms.dailyPayment)})`,
      'amber'
    );
    const newLoan = {
      id: `eloan_${Date.now()}`,
      name: offer.name,
      remainingBalance: terms.totalRepay,
      dailyPayment: terms.dailyPayment,
      daysLeft: offer.termDays,
    };
    setShop((prev) => ({
      ...prev,
      cash: prev.cash + terms.effectivePrincipal,
      activeLoans: [...(prev.activeLoans ?? []), newLoan],
    }));
  };

  const handleRepayLoanEarly = (loanId: string) => {
    const loan = (shop.activeLoans ?? []).find((l) => l.id === loanId);
    if (!loan || shop.cash < loan.remainingBalance) return;
    const remainingLoansCount = (shop.activeLoans ?? []).filter(
      (l) => l.id !== loanId
    ).length;
    const allLoansZero = remainingLoansCount === 0;
    const prestigeBonusAdd = allLoansZero ? 8 : 4;
    const nextTotalDebtFreePrestige =
      (shop.debtFreePrestigeBonus ?? 0) + prestigeBonusAdd;

    soundFX.playQuestClaim();
    triggerHaptic(shop.hapticsEnabled, 'success');
    pushFeedback(
      allLoansZero
        ? `Mali Borç Bitti! +${prestigeBonusAdd} Kalıcı Prestij`
        : `Kredi Kapatıldı · +${prestigeBonusAdd} Kalıcı Prestij`,
      'positive'
    );
    setDebtClearedOverlay({
      id: Date.now(),
      loanName: loan.name,
      amountCleared: loan.remainingBalance,
      prestigeBonusAdded: prestigeBonusAdd,
      totalDebtFreePrestige: nextTotalDebtFreePrestige,
      allLoansZero,
    });
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - loan.remainingBalance,
      activeLoans: prev.activeLoans.filter((l) => l.id !== loanId),
      loansPaidOffCount: (prev.loansPaidOffCount ?? 0) + 1,
      debtFreePrestigeBonus:
        (prev.debtFreePrestigeBonus ?? 0) + prestigeBonusAdd,
      todayStats: {
        ...prev.todayStats,
        loanPayments: (prev.todayStats.loanPayments ?? 0) + loan.remainingBalance,
      },
    }));
  };

  const handlePayWeeklyTax = () => {
    if (shop.weeklyTaxDue <= 0 || shop.cash < shop.weeklyTaxDue) return;
    soundFX.playScanOk();
    pushFeedback(
      `Vergi & Faturalar Ödendi (-${formatTRY(shop.weeklyTaxDue)} · +0.10★)`,
      'positive'
    );
    setShop((prev) => ({
      ...prev,
      cash: prev.cash - prev.weeklyTaxDue,
      reputation: Math.min(5, prev.reputation + 0.1),
      weeklyTaxDue: 0,
      todayStats: {
        ...prev.todayStats,
        taxPaid: (prev.todayStats.taxPaid ?? 0) + prev.weeklyTaxDue,
        reputationDelta: prev.todayStats.reputationDelta + 0.1,
      },
    }));
  };

  const handleBuyMuseumItem = (itemId: MuseumItemId) => {
    const item = MUSEUM_ITEMS.find((m) => m.id === itemId);
    if (!item || shop.museumItems.includes(itemId) || shop.cash < item.cost) return;
    soundFX.playLevelUp();
    pushFeedback(`${item.name} Nostalji Müzesi’ne Eklendi (+${item.prestigeBonus} Prestij)!`, 'positive');
    setShop((prev) => {
      const nextState: ShopState = {
        ...prev,
        cash: prev.cash - item.cost,
        museumItems: [...prev.museumItems, itemId],
      };
      return applyXpGain(nextState, 50);
    });
  };

  // === GOOGLE PLAY / APP STORE COMPLIANCE & SETTINGS HANDLERS ===
  const handleToggleAmbientSound = () => {
    soundFX.playClick();
    setShop((prev) => {
      const next = !prev.ambientSoundEnabled;
      soundFX.setAmbientEnabled(next);
      return { ...prev, ambientSoundEnabled: next };
    });
  };

  const handleDismissDay1Guide = () => {
    soundFX.playClick();
    setShop((prev) => ({ ...prev, tutorialDismissed: true }));
  };

  const handleUnlockAllTabsEarly = () => {
    soundFX.playLevelUp();
    pushFeedback('Tüm Dükkan Sekmeleri Açıldı!', 'positive');
    setShop((prev) => ({
      ...prev,
      allTabsUnlockedEarly: true,
      tutorialDismissed: true,
    }));
  };

  const handleToggleHaptics = () => {
    soundFX.playClick();
    setShop((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }));
  };

  const handleSetTextSpeed = (speed: 'normal' | 'fast' | 'instant') => {
    soundFX.playClick();
    setShop((prev) => ({ ...prev, textSpeed: speed }));
  };

  const handleAcceptPrivacy = () => {
    soundFX.playScanOk();
    pushFeedback('KVKK & Gizlilik Tercihi Kaydedildi', 'positive');
    setShop((prev) => ({ ...prev, privacyAccepted: true }));
  };

  const handleImportSaveJson = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<ShopState>;
      if (!parsed || typeof parsed.cash !== 'number' || typeof parsed.day !== 'number') {
        return false;
      }
      saveShopState(parsed as ShopState);
      const migrated = loadShopState();
      if (!migrated) return false;
      setShop(migrated);
      setSavedSnapshot(migrated);
      soundFX.playLevelUp();
      pushFeedback('Kayıt Başarıyla Geri Yüklendi!', 'positive');
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteAllData = () => {
    clearSavedShopState();
    const fresh = createInitialShopState();
    setShop(fresh);
    setSavedSnapshot(null);
    setShowComplianceModal(false);
    setScreen('TITLE_MENU');
    pushFeedback('Tüm Kayıtlar Kalıcı Olarak Silindi', 'amber');
  };

  const handleRateApp = (stars: number) => {
    soundFX.playLevelUp();
    void requestNativeStoreReview();
    pushFeedback(`${stars}★ Değerlendirmen İçin Teşekkürler!`, 'positive');
    setShop((prev) => ({ ...prev, ratedApp: true }));
  };

  const handleSubmitFeedback = (note: string) => {
    soundFX.playScanOk();
    pushFeedback('Geri Bildirimin Kaydedildi!', 'positive');
    setShop((prev) => ({
      ...prev,
      feedbackNotes: [note, ...(prev.feedbackNotes ?? [])].slice(0, 15),
    }));
  };

  if (screen === 'TITLE_MENU') {
    return (
      <>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        <TitleScreen
          savedState={savedSnapshot}
          bannerBottomInset={adsRemoved ? 0 : bannerHeight}
          adsRemoved={adsRemoved}
          cloudConnected={Boolean(cloudUser)}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenCompliance={(tab = 'SETTINGS', legal = 'privacy') => {
            soundFX.playClick();
            openComplianceModal(tab, legal);
          }}
          onOpenRemoveAds={() => {
            soundFX.playClick();
            setShowRemoveAdsModal(true);
          }}
          onOpenCloudSave={() => {
            soundFX.playClick();
            setShowCloudSaveModal(true);
          }}
          onOpenWhatsNew={() => {
            soundFX.playClick();
            setShowWhatsNew(true);
          }}
        />
        {showWhatsNew && <WhatsNewModal onClose={handleCloseWhatsNew} />}
        {showComplianceModal && (
          <StoreComplianceModal
            shop={savedSnapshot ?? shop}
            muted={muted}
            initialTab={complianceInitialTab}
            initialLegalView={complianceInitialLegal}
            onToggleMute={handleToggleMute}
            onToggleAmbientSound={handleToggleAmbientSound}
            onToggleHaptics={handleToggleHaptics}
            onSetTextSpeed={handleSetTextSpeed}
            onAcceptPrivacy={handleAcceptPrivacy}
            onImportSaveJson={handleImportSaveJson}
            onDeleteAllData={handleDeleteAllData}
            onRateApp={handleRateApp}
            onSubmitFeedback={handleSubmitFeedback}
            onClose={() => {
              soundFX.playClick();
              setShowComplianceModal(false);
            }}
          />
        )}
        {showRemoveAdsModal && (
          <RemoveAdsModal
            adsRemoved={adsRemoved}
            shopTier={(savedSnapshot ?? shop).shopTier}
            ownedPermanentPacks={(savedSnapshot ?? shop).ownedIapPacks ?? []}
            canDeliverConsumables={Boolean(savedSnapshot)}
            onStorePackPurchased={handleStorePackPurchased}
            onPermanentPacksSynced={handlePermanentPacksSynced}
            onEntitlementChanged={handleRemoveAdsEntitlementChanged}
            onClose={() => {
              soundFX.playClick();
              setShowRemoveAdsModal(false);
            }}
          />
        )}
        {showCloudSaveModal && (
          <CloudSaveModal
            cloudUser={cloudUser}
            localShop={savedSnapshot}
            cloudSummary={cloudSummary}
            onCloudSummaryChange={setCloudSummary}
            onRestoreCloudShop={handleRestoreCloudShop}
            onClose={() => {
              soundFX.playClick();
              setShowCloudSaveModal(false);
            }}
          />
        )}
      </>
    );
  }

  const listedCount = shop.inventory.filter((p) => p.listedForSale).length;
  const prestige = calculatePrestige(shop);
  const claimableCount = countClaimableRewards(shop);
  const victoryProgress = Math.min(
    100,
    Math.round((shop.cash / VICTORY_CASH_GOAL) * 100)
  );
  const displayShopName = shop.shopName?.trim() || 'Pasaj GSM';
  const missionsTabUnlocked =
    shop.day >= 2 ||
    shop.totalPhonesSold >= 1 ||
    shop.totalPhonesRepaired >= 1 ||
    claimableCount > 0 ||
    activeTab === 'MISSIONS';
  const wholesaleTabUnlocked =
    shop.day >= 2 ||
    shop.shopTier >= 2 ||
    shop.totalPhonesSold >= 2 ||
    shop.upgrades.some((u) =>
      [
        'spare_parts_license',
        'accessory_license',
        'parts_wholesale',
        'brand_new_license',
      ].includes(u)
    ) ||
    activeTab === 'WHOLESALE';
  const empireTabUnlocked =
    shop.day >= 3 ||
    shop.shopTier >= 2 ||
    shop.branches.length > 0 ||
    shop.upgrades.some((u) =>
      ['classifieds_license', 'auction_license'].includes(u)
    ) ||
    activeTab === 'EMPIRE';

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-[#0E131A] text-slate-100 select-none">
      {/* COMPACT ZERO-SCROLL LANDSCAPE GAME HUD HEADER */}
      <header className="relative z-30 flex-shrink-0 border-b border-white/10 bg-[#121821]/95 backdrop-blur-md safe-px pt-[max(3px,env(safe-area-inset-top))] pb-[3px] min-h-[34px] [@media(min-height:560px)]:min-h-[40px] flex flex-nowrap items-center justify-between gap-1 overflow-hidden">
        {/* Left: Compact Brand (xl+) + Always-Visible Landscape Navigation Tabs */}
        <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
          <div className="hidden xl:flex items-center gap-1.5 flex-shrink-0">
            <BrandLogo size="compact" />
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('UPGRADES');
              }}
              title={bi(
                `${displayShopName} · Kademe ${shop.shopTier}/6 · Vitrin ${listedCount}`,
                `${displayShopName} · Tier ${shop.shopTier}/6 · Showcase ${listedCount}`
              )}
              className="inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/20 cursor-pointer whitespace-nowrap"
            >
              <Store className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="max-w-[96px] truncate">{displayShopName}</span>
            </button>
          </div>

          <nav
            aria-label="Dükkan bölümleri"
            className="flex items-center gap-0.5 rounded-lg bg-[#0B1017] p-0.5 border border-white/10 max-w-full overflow-hidden"
          >
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('COUNTER');
              }}
              className={`inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                activeTab === 'COUNTER'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white active:bg-white/5'
              }`}
            >
              <Users className="hidden md:block w-3 h-3 flex-shrink-0" />
              <span className="leading-none">{bi('Tezgah', 'Counter')}</span>
            </button>

            <button
              type="button"
              data-tour="tour-tab-workshop"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('WORKSHOP');
              }}
              className={`inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                activeTab === 'WORKSHOP'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white active:bg-white/5'
              }`}
            >
              <Wrench className="hidden md:block w-3 h-3 flex-shrink-0" />
              <span className="leading-none">
                {bi('Atölye', 'Workshop')}
                {shop.inventory.length > 0 && `(${shop.inventory.length})`}
              </span>
            </button>

            {wholesaleTabUnlocked && (
              <button
                type="button"
                data-tour="tour-tab-wholesale"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab('WHOLESALE');
                }}
                title={bi('Toptancı, Aksesuar & Sıfır Bayilik', 'Wholesale, Accessories & Flagship Supply')}
                className={`inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                  activeTab === 'WHOLESALE'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white active:bg-white/5'
                }`}
              >
                <Package className="hidden md:block w-3 h-3 flex-shrink-0" />
                <span className="leading-none">{bi('Toptan', 'Supply')}</span>
              </button>
            )}

            {empireTabUnlocked && (
              <button
                type="button"
                data-tour="tour-tab-empire"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab('EMPIRE');
                }}
                title={bi('Sarı İlan, İhale, Şube, Banka & Müze', 'Classifieds, Auctions, Branches, Bank & Museum')}
                className={`relative inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                  activeTab === 'EMPIRE'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white active:bg-white/5'
                }`}
              >
                <Building2 className="hidden md:block w-3 h-3 flex-shrink-0" />
                <span className="leading-none">{bi('Piyasa', 'Market')}</span>
                {shop.weeklyTaxDue > 0 && (
                  <span className="ml-0.5 inline-flex h-1.5 w-1.5 rounded-full bg-rose-400" />
                )}
              </button>
            )}

            {missionsTabUnlocked && (
              <button
                type="button"
                data-tour="tour-tab-missions"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab('MISSIONS');
                }}
                className={`inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                  activeTab === 'MISSIONS'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white active:bg-white/5'
                }`}
              >
                <Target className="hidden md:block w-3 h-3 flex-shrink-0" />
                <span className="leading-none">
                  {bi('Görev', 'Quests')}
                  {(claimableCount > 0 || !shop.dailyStreakClaimed) && (
                    <span className="ml-0.5 rounded bg-emerald-500 px-1 py-0.2 text-[8px] font-extrabold text-slate-950">
                      {claimableCount + (shop.dailyStreakClaimed ? 0 : 1)}
                    </span>
                  )}
                </span>
              </button>
            )}

            <button
              type="button"
              data-tour="tour-tab-upgrades"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('UPGRADES');
              }}
              title={bi('Ekipman, Dükkan, Dekor, Ekip & Gardırop', 'Equipment, Shops, Decor, Staff & Wardrobe')}
              className={`inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md px-1.5 md:px-2 text-[9px] md:text-[10.5px] font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation ${
                activeTab === 'UPGRADES'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white active:bg-white/5'
              }`}
            >
              <Sparkles className="hidden md:block w-3 h-3 flex-shrink-0" />
              <span className="leading-none">{bi('Büyüt', 'Upgrade')}</span>
            </button>
          </nav>
        </div>

        {/* Right: FX Ticker + Contextual Pills + Stats Badges + Store + Pause */}
        <div className="flex items-center justify-end gap-0.5 md:gap-1 tabular-nums flex-shrink-0">
          {/* USD/TRY Exchange Rate Ticker */}
          {(() => {
            const fx = shop.fxRate ?? BASE_USD_TRY;
            const prevFx =
              shop.fxHistory && shop.fxHistory.length >= 2
                ? shop.fxHistory[shop.fxHistory.length - 2]
                : BASE_USD_TRY;
            const fxUp = fx > prevFx;
            const fxDown = fx < prevFx;
            return (
              <span
                title={bi(
                  `Döviz Kuru: 1$ = ${fx.toFixed(2)}₺ (İthal cihaz & toptan fiyatları etkiler)`,
                  `Import Index: IDX ${formatFxIndexValue(fx)} (Baseline 100 · affects import & wholesale prices)`
                )}
                className={`hidden xl:inline-flex items-center gap-1 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border px-1.5 font-mono text-[9.5px] font-extrabold whitespace-nowrap ${
                  fxUp
                    ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                    : fxDown
                    ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                    : 'border-white/10 bg-[#17202D] text-slate-300'
                }`}
              >
                {lang === 'en' ? (
                  <>
                    <span className="text-[8px] opacity-75">IDX</span>
                    <span>{formatFxIndexValue(fx)}</span>
                  </>
                ) : (
                  <>
                    <span>$</span>
                    <span>{fx.toFixed(2)}₺</span>
                  </>
                )}
              </span>
            );
          })()}

          {(shop.wholesaleCreditTabs ?? []).some((t) => shop.day >= t.dueDay) &&
            wholesaleTabUnlocked && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab('WHOLESALE');
                }}
                title={bi(
                  'Vadesi gelen toptancı senedin var! Toptan > Senet sekmesinden öde.',
                  'You have a wholesale credit tab due! Pay it in Wholesale > Credit.'
                )}
                className="inline-flex items-center h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-rose-400/55 bg-rose-500/20 px-1 md:px-1.5 font-mono text-[8.5px] md:text-[9px] font-extrabold text-rose-200 hover:bg-rose-500/30 animate-pulse cursor-pointer whitespace-nowrap touch-manipulation"
              >
                {bi('Senet!', 'Tab!')}
              </button>
            )}

          {shop.activeDrama?.phase === 'ACTIVE_QUEST' && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setInspectingActiveDrama(true);
              }}
              title={
                lang === 'en'
                  ? shop.activeDrama.objectiveLabelEn
                  : shop.activeDrama.objectiveLabelTr
              }
              className="inline-flex items-center gap-0.5 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-amber-400/45 bg-amber-500/18 px-1 md:px-1.5 font-mono text-[8.5px] md:text-[9px] font-extrabold text-amber-200 hover:bg-amber-500/28 cursor-pointer whitespace-nowrap touch-manipulation"
            >
              <Flame className="w-2.5 h-2.5 text-amber-400 flex-shrink-0" />
              <span>
                {shop.activeDrama.objectiveKind === 'EARN_PROFIT'
                  ? `${Math.round((shop.activeDrama.progress / Math.max(1, shop.activeDrama.target)) * 100)}%`
                  : `${shop.activeDrama.progress}/${shop.activeDrama.target}`}
              </span>
            </button>
          )}

          {((shop.pendingInstallments?.length ?? 0) > 0 ||
            (shop.installmentHistory?.length ?? 0) > 0) && (() => {
            const activeList = shop.pendingInstallments ?? [];
            const totalDue = activeList.reduce(
              (sum, r) => sum + r.dailyAmount * r.remainingDays,
              0
            );
            return (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowInstallmentLedger(true);
                }}
                title={bi(
                  `Taksit & Alacak Defteri (${activeList.length} aktif · Alacak: ${formatTRY(totalDue)})`,
                  `Installment Ledger (${activeList.length} active · Due: ${formatTRY(totalDue)})`
                )}
                className="inline-flex items-center gap-0.5 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-sky-400/40 bg-sky-500/15 px-1 md:px-1.5 font-mono text-[8.5px] md:text-[9px] font-extrabold text-sky-200 hover:bg-sky-500/25 cursor-pointer whitespace-nowrap touch-manipulation"
              >
                <CreditCard className="w-2.5 h-2.5 text-sky-300 shrink-0" />
                <span>{activeList.length > 0 ? activeList.length : '0'}</span>
              </button>
            );
          })()}

          {(() => {
            const adBoostActive =
              (shop.adState?.cashMultiplier ?? 1) === 2 &&
              (shop.adState?.cashMultiplierDealsLeft ?? 0) > 0;
            return (
              <button
                type="button"
                onClick={() => void handleActivate2xCashAd()}
                title={
                  adBoostActive
                    ? bi(
                        `2x Para Çarpanı Aktif (${shop.adState?.cashMultiplierDealsLeft ?? 0} işlem kaldı)`,
                        `2x Cash Multiplier Active (${shop.adState?.cashMultiplierDealsLeft ?? 0} deals left)`
                      )
                    : bi(
                        'Ödüllü reklam izle · Sonraki 3 işlemde 2x Para Çarpanı aç',
                        'Watch Rewarded Ad · Unlock 2x Cash Multiplier for next 3 deals'
                      )
                }
                className={`inline-flex items-center gap-0.5 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border px-1 md:px-1.5 font-mono text-[8.5px] md:text-[9px] font-extrabold transition-colors cursor-pointer whitespace-nowrap touch-manipulation ${
                  adBoostActive
                    ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-200'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
              >
                {adBoostActive ? (
                  <>
                    <Zap className="w-2.5 h-2.5 text-emerald-300 flex-shrink-0" />
                    <span>2x({shop.adState?.cashMultiplierDealsLeft})</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-2.5 h-2.5 text-amber-300 flex-shrink-0" />
                    <span>2x</span>
                  </>
                )}
              </button>
            );
          })()}

          {/* Day / Weekday + Level Pill */}
          {(() => {
            const weekday = getWeekdayInfo(shop.day);
            return (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab('UPGRADES');
                }}
                title={bi(
                  `Gün ${shop.day} (${weekday.nameTr}) · Sv.${shop.level} · Dükkan Kademesi ${shop.shopTier}/6 · Vitrin ${listedCount} · Prestij ${prestige}`,
                  `Day ${shop.day} (${weekday.nameEn}) · Lv.${shop.level} · Shop Tier ${shop.shopTier}/6 · Showcase ${listedCount} · Prestige ${prestige}`
                )}
                className="inline-flex items-center gap-0.5 md:gap-1 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-white/10 bg-[#17202D] px-1 md:px-1.5 font-mono text-[9px] md:text-[9.5px] font-bold text-slate-200 hover:border-amber-400/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="text-amber-300">
                  {bi(`G${shop.day}`, `D${shop.day}`)}
                </span>
                <span className="hidden lg:inline text-slate-400 text-[9px]">
                  {lang === 'en' ? weekday.shortEn : weekday.shortTr}
                </span>
                <span className="text-white/20">·</span>
                <span className="text-sky-300">
                  {bi(`Sv.${shop.level}`, `Lv.${shop.level}`)}
                </span>
              </button>
            );
          })()}

          {/* Reputation Pill */}
          <span className="inline-flex items-center gap-0.5 h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-amber-400/25 bg-amber-500/10 px-1 md:px-1.5 font-mono text-[9px] md:text-[9.5px] font-extrabold text-amber-300 whitespace-nowrap">
            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400 flex-shrink-0" />
            {shop.reputation.toFixed(1)}
          </span>

          {/* Cash Pill with Goal Progress Bar */}
          <div
            title={bi(
              `Kasa: ${formatTRY(shop.cash)} · Büyük Hedef: %${victoryProgress}`,
              `Cash: ${formatTRY(shop.cash)} · Grand Goal: ${victoryProgress}%`
            )}
            className="flex flex-col justify-center h-[24px] [@media(min-height:560px)]:h-[26px] rounded-md border border-emerald-400/35 bg-emerald-500/12 px-1 md:px-1.5 min-w-[58px] md:min-w-[66px]"
          >
            <div className="font-mono text-[9.5px] md:text-[11px] font-extrabold text-emerald-300 leading-none whitespace-nowrap">
              {formatTRY(shop.cash)}
            </div>
            <div className="mt-0.5 h-[2px] w-full rounded-full bg-emerald-950 overflow-hidden">
              <div
                className="h-full bg-emerald-400"
                style={{ width: `${Math.max(4, victoryProgress)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowRemoveAdsModal(true);
            }}
            aria-label={bi('Esnaf Mağazası & Paketler', 'Shop Store & Packs')}
            title={bi('Esnaf Mağazası: Reklamsız Oyna & Destek Paketleri', 'Shop Store: Remove Ads & Boost Packs')}
            className="inline-flex items-center justify-center gap-1 h-[24px] [@media(min-height:560px)]:h-[28px] rounded-md border border-amber-400/40 bg-amber-500/15 px-1.5 text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer touch-manipulation flex-shrink-0"
          >
            <ShoppingBag className="w-3 h-3 text-amber-300" />
            <span className="hidden lg:inline text-[10px] font-extrabold leading-none">
              {bi('Mağaza', 'Store')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setScreen('PAUSED');
            }}
            aria-label={bi('Menü ve Ayarlar', 'Menu & Settings')}
            title={bi('Menü: Gazete, İstatistikler, Ses, Bulut Kayıt & Ayarlar', 'Menu: Gazette, Analytics, Sound, Cloud Save & Settings')}
            className="flex h-[24px] w-[24px] [@media(min-height:560px)]:h-[28px] [@media(min-height:560px)]:w-[28px] items-center justify-center rounded-md border border-white/12 bg-[#1A2433] text-slate-200 hover:text-white hover:bg-[#243247] transition-colors cursor-pointer touch-manipulation flex-shrink-0"
          >
            <Pause className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* Landscape-Only Rotate Hint Banner when opened in portrait */}
      {isPortraitMobile && !portraitHintDismissed && (
        <div className="shrink-0 z-30 flex items-center justify-between gap-2 border-b border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[10px] text-amber-100">
          <div className="flex items-center gap-1.5 min-w-0">
            <RotateCw className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate font-semibold">
              {bi(
                'Oyun yatay ekran içindir — lütfen telefonunu yan çevir.',
                'This game is designed for landscape — please rotate your phone.'
              )}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void attemptLandscapeLock(true)}
              className="rounded-md bg-amber-500 px-2 py-0.5 text-[9.5px] font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              {bi('Yatay Çevir', 'Rotate')}
            </button>
            <button
              type="button"
              onClick={() => setPortraitHintDismissed(true)}
              aria-label={bi('Kapat', 'Dismiss')}
              className="rounded p-0.5 text-amber-200 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE SHOP PLAYFIELD — STRICT ZERO-SCROLL FLEX CONTAINER */}
      <main className="relative flex-1 h-full min-h-0 flex flex-col overflow-hidden">
        {activeTab !== 'COUNTER' && (
          <TabFirstVisitTip tab={activeTab} resetSignal={tabTipsResetSignal} />
        )}
        {activeTab === 'COUNTER' && (
          <CounterView
            encounter={currentEncounter}
            day={shop.day}
            cash={shop.cash}
            shopName={shop.shopName}
            shopSignColor={shop.shopSignColor}
            shopTier={shop.shopTier}
            shopLevel={shop.level}
            prestigeLevel={shop.prestigeLevel ?? 0}
            radioStation={shop.radioStation ?? 'OFF'}
            vipStoreThemeEnabled={
              Boolean(shop.vipStoreThemeEnabled) || hasPatronVipPack(shop.ownedIapPacks)
            }
            legacyPath={shop.legacyPath}
            dealStreak={shop.dealStreak}
            upgrades={shop.upgrades}
            activeDecorations={shop.activeDecorations}
            listedPhones={shop.inventory.filter((p) => p.listedForSale)}
            showDay1Guide={!shop.tutorialDismissed && shop.day === 1}
            accessories={shop.accessories}
            dailyNews={shop.dailyNews}
            dailyQuests={shop.dailyQuests}
            queue={shop.dailyQueue}
            queueIndex={shop.currentQueueIndex}
            queueTotal={shop.dailyQueue.length}
            activeStoreEvent={shop.activeStoreEvent}
            nextCustomerEventEffect={shop.nextCustomerEventEffect}
            todayRentDiscountPct={shop.todayRentDiscountPct ?? 0}
            equippedOutfit={shop.equippedOutfit}
            hiredStaff={shop.staff}
            staffLevels={shop.staffLevels}
            staffRepairQueue={shop.staffRepairQueue ?? []}
            textSpeed={shop.textSpeed}
            onCycleRadio={handleCycleRadio}
            onTeaBoilerFresh={handleTeaBoilerFreshMotivation}
            onDiscloseBuyer={handleDiscloseBuyer}
            complaintCount={(shop.complaintHistory ?? []).length}
            openComplaintCount={
              currentEncounter?.type === 'WARRANTY_CLAIM' &&
              currentEncounter.outcome === 'ACTIVE'
                ? 1
                : 0
            }
            onOpenComplaintArchive={() => setShowComplaintArchive(true)}
            onOpenWarrantyCertificate={(rec) =>
              setActiveWarrantyModal({ record: rec, mode: 'INSPECT' })
            }
            onOpenCertificateById={(recId) => {
              const found = (shop.soldHistory ?? []).find((r) => r.id === recId);
              if (found) {
                setActiveWarrantyModal({
                  record: found,
                  mode: found.warrantyPresented ? 'INSPECT' : 'HANDOVER',
                });
              }
            }}
            onOpenNewspaper={() => {
              soundFX.playClick();
              setShowNewspaperReview(true);
            }}
            onOpenMissions={() => {
              soundFX.playClick();
              setActiveTab('MISSIONS');
            }}
            onOpenWardrobe={() => {
              soundFX.playClick();
              setActiveTab('UPGRADES');
            }}
            onDismissDay1Guide={handleDismissDay1Guide}
            onUnlockAllTabsEarly={handleUnlockAllTabsEarly}
            onClaimDailyQuest={handleClaimDailyQuest}
            onResolveStoreEventAction={handleResolveStoreEventAction}
            onDismissStoreEvent={handleDismissStoreEvent}
            onPlaceOnDeskReaction={handlePlaceOnDeskReaction}
            onInspect={handleInspect}
            onInspectAll={handleInspectAll}
            onPhysicalInspectBonus={handlePhysicalInspectBonus}
            onRequestSellerContract={handleRequestSellerContract}
            onCheckAccountLock={handleCheckAccountLock}
            onResolveSellerRefusal={handleResolveSellerRefusal}
            onUseLeverage={handleUseLeverage}
            onServeTea={handleServeTea}
            onBluffOrPitch={handleBluffOrPitch}
            onUseLegacyDialogue={handleUseLegacyDialogue}
            onAcceptPosInstallment={handleAcceptPosInstallment}
            onPitchCrossSell={handlePitchCrossSell}
            onCompleteAccessoryOrder={handleCompleteAccessoryOrder}
            onSubmitOffer={handleSubmitOffer}
            onAcceptCurrentPrice={handleAcceptCurrentPrice}
            onDismiss={handleDismiss}
            onNextCustomer={handleNextCustomer}
            onGoToWorkshop={() => {
              soundFX.playClick();
              setActiveTab('WORKSHOP');
            }}
            onExpressRepairQuick={handleExpressRepairQuick}
            onExpressRepairMini={handleExpressRepairMini}
            onDelegateExpressRepair={handleDelegateExpressRepair}
            onExpressOpenTest={handleExpressOpenTest}
            onExpressSecondaryDecision={handleExpressSecondaryDecision}
            repairTickets={shop.repairTickets ?? []}
            onIssueRepairTicket={handleIssueRepairTicket}
            onResolveTicketPickup={handleResolveTicketPickup}
            neighborhoodGossip={shop.neighborhoodGossip}
            marketSupplyWave={shop.marketSupplyWave}
            onAcceptBulkAuction={handleAcceptBulkAuction}
            onResolveWarranty={handleResolveWarranty}
            onResolveDataRecovery={handleResolveDataRecovery}
            spareParts={shop.spareParts}
            onCustomerWaitTick={handleCustomerWaitTick}
            onCustomerWaitTimeout={handleCustomerWaitTimeout}
            shakeTrigger={shakeTrigger}
          />
        )}

        {activeTab === 'WORKSHOP' && (
          <WorkshopView
            inventory={shop.inventory}
            repairTickets={shop.repairTickets ?? []}
            accessories={shop.accessories}
            cash={shop.cash}
            currentDay={shop.day}
            shopTier={shop.shopTier}
            showcaseUpgradeLevel={shop.showcaseUpgradeLevel ?? 0}
            shopLevel={shop.level}
            legacyPath={shop.legacyPath}
            upgrades={shop.upgrades}
            hiredStaff={shop.staff}
            staffLevels={shop.staffLevels}
            staffRepairQueue={shop.staffRepairQueue ?? []}
            dailyNews={shop.dailyNews}
            marketSupplyWave={shop.marketSupplyWave}
            fxRate={shop.fxRate}
            specialOrders={shop.specialOrders ?? []}
            onFulfillSpecialOrder={handleFulfillSpecialOrder}
            corporateOrders={shop.corporateOrders ?? []}
            onDeliverToCorporateOrder={handleDeliverToCorporateOrder}
            onUnlockInventoryPhone={handleUnlockInventoryPhone}
            spareParts={shop.spareParts}
            prestigePerks={shop.prestigePerks}
            onBuySparePart={handleBuySparePart}
            onBorrowNeighborPart={handleBorrowNeighborPart}
            neighborPartsBorrowedToday={shop.neighborPartsBorrowedToday ?? 0}
            onQuickRepairDefects={handleQuickRepairDefects}
            onStartMiniRepair={handleStartMiniRepair}
            onDelegateRepairToMaster={handleDelegateRepairToMaster}
            onCosmeticDetailPhone={handleCosmeticDetailPhone}
            onStartTicketMiniRepair={handleStartTicketMiniRepair}
            onQuickRepairTicket={handleQuickRepairTicket}
            onAddBoxKit={handleAddBoxKit}
            onAttachAccessoryBundle={handleAttachAccessoryBundle}
            onDetachAccessoryBundle={handleDetachAccessoryBundle}
            onUpdateListing={handleUpdateListing}
            onScrapSellPhone={handleScrapSellPhone}
            complaintCount={(shop.complaintHistory ?? []).length}
            onOpenComplaintArchive={() => {
              soundFX.playClick();
              setShowComplaintArchive(true);
            }}
            onBackToCounter={() => {
              soundFX.playClick();
              setActiveTab('COUNTER');
            }}
            onGoToUpgrades={() => {
              soundFX.playClick();
              setActiveTab('UPGRADES');
            }}
          />
        )}

        {activeTab === 'WHOLESALE' && (
          <WholesaleView
            shop={shop}
            onBuyAccessoryStock={handleBuyAccessoryStock}
            onUpdateAccessoryPrice={handleUpdateAccessoryPrice}
            onOrderBrandNewPhone={handleOrderBrandNewPhone}
            onOrderBrandNewPhoneOnCredit={handleOrderBrandNewPhoneOnCredit}
            onPayWholesaleTab={handlePayWholesaleTab}
            onBuySparePart={handleBuySparePart}
            onBorrowNeighborPart={handleBorrowNeighborPart}
            onAcceptNeighborConsignment={handleAcceptNeighborConsignment}
            onBuyUpgrade={handleBuyUpgrade}
            onBackToCounter={() => {
              soundFX.playClick();
              setActiveTab('COUNTER');
            }}
          />
        )}

        {activeTab === 'EMPIRE' && (
          <EmpireView
            shop={shop}
            onInspectClassifiedOnsite={handleInspectClassifiedOnsite}
            onOrderClassifiedCod={handleOrderClassifiedCod}
            onCheckClassifiedBtk={handleCheckClassifiedBtk}
            onHaggleClassified={handleHaggleClassified}
            onBuyClassified={handleBuyClassified}
            onRejectClassified={handleRejectClassified}
            onFulfillShipping={handleFulfillShipping}
            onResolveAuction={handleResolveAuction}
            onUnlockBranch={handleUnlockBranch}
            onRunRivalPromo={handleRunRivalPromo}
            onBuyoutRival={handleBuyoutRival}
            onTakeLoan={handleTakeLoan}
            onRepayLoanEarly={handleRepayLoanEarly}
            onPayWeeklyTax={handlePayWeeklyTax}
            onBuyMuseumItem={handleBuyMuseumItem}
            onBuyUpgrade={handleBuyUpgrade}
            onKermesSellPhone={handleKermesSellPhone}
            onBuyKermesDeal={handleBuyKermesDeal}
            onActivatePassive2xAd={() => void handleActivatePassive2xAd()}
            onGoToStaff={() => {
              soundFX.playClick();
              setActiveTab('UPGRADES');
            }}
            onBackToCounter={() => {
              soundFX.playClick();
              setActiveTab('COUNTER');
            }}
          />
        )}

        {activeTab === 'MISSIONS' && (
          <MissionsView
            shop={shop}
            onClaimDailyQuest={handleClaimDailyQuest}
            onClaimWeeklyChallenge={handleClaimWeeklyChallenge}
            onClaimMilestone={handleClaimMilestone}
            onClaimStoryChapter={handleClaimStoryChapter}
            onClaimDailyStreak={handleClaimDailyStreak}
            dailyStreakClaiming={dailyStreakClaiming}
            onTriggerPrestige={handleTriggerPrestige}
            onBuyPrestigePerk={handleBuyPrestigePerk}
            onBackToCounter={() => {
              soundFX.playClick();
              setActiveTab('COUNTER');
            }}
          />
        )}

        {activeTab === 'UPGRADES' && (
          <UpgradesView
            cash={shop.cash}
            reputation={shop.reputation}
            level={shop.level}
            shopTier={shop.shopTier}
            showcaseUpgradeLevel={shop.showcaseUpgradeLevel ?? 0}
            ownedUpgrades={shop.upgrades}
            ownedDecorations={shop.decorations}
            activeDecorations={shop.activeDecorations}
            hiredStaff={shop.staff}
            staffLevels={shop.staffLevels}
            branches={shop.branches}
            museumItems={shop.museumItems}
            pendingProjects={shop.pendingProjects ?? []}
            ownedOutfits={shop.ownedOutfits ?? ['casual_hoodie']}
            equippedOutfit={shop.equippedOutfit ?? 'casual_hoodie'}
            prestigeLevel={shop.prestigeLevel ?? 0}
            radioStation={shop.radioStation ?? 'OFF'}
            onCycleRadio={handleCycleRadio}
            onBuyUpgrade={handleBuyUpgrade}
            onBuyShowcaseUpgrade={handleBuyShowcaseUpgrade}
            onUpgradeShopTier={handleUpgradeShopTier}
            onBuyDecoration={handleBuyDecoration}
            onToggleDecoration={handleToggleDecoration}
            onHireStaff={handleHireStaff}
            onTrainStaff={handleTrainStaff}
            onBuyOutfit={handleBuyOutfit}
            onEquipOutfit={handleEquipOutfit}
            onBackToCounter={() => {
              soundFX.playClick();
              setActiveTab('COUNTER');
            }}
          />
        )}

        {/* Non-blocking Floating Feedback Delta Toasts */}
        <div className="pointer-events-none fixed top-10 right-2 sm:right-3 z-40 flex flex-col items-end gap-1 max-w-[calc(100vw-1rem)]">
          {feedbacks.map((fb) => (
            <div
              key={fb.id}
              className={`animate-float-delta rounded-md border px-2 py-0.5 text-[10px] sm:text-[10.5px] font-bold shadow-md tabular-nums leading-snug break-words max-w-[260px] sm:max-w-xs ${
                fb.tone === 'positive'
                  ? 'border-emerald-500/40 bg-[#102620]/95 text-emerald-300'
                  : fb.tone === 'negative'
                  ? 'border-rose-500/40 bg-[#2A151A]/95 text-rose-300'
                  : 'border-amber-500/40 bg-[#272013]/95 text-amber-300'
              }`}
            >
              {fb.text}
            </div>
          ))}
        </div>
      </main>

      {/* FRAMER MOTION MAGNIFIER & HATA INSPECTION OVERLAY */}
      <InspectionOverlay
        data={inspectionOverlay}
        onComplete={() => setInspectionOverlay(null)}
      />

      {/* INTERACTIVE SINGLE-SESSION MULTI-DEFECT MINI-REPAIR MODAL */}
      {miniRepairJob && (
        <MiniRepairModal
          phone={miniRepairJob.phone}
          defectIds={miniRepairJob.defectIds}
          cost={miniRepairJob.cost}
          isExpressJob={
            miniRepairJob.mode === 'EXPRESS' ||
            miniRepairJob.mode === 'TICKET' ||
            miniRepairJob.mode === 'WARRANTY'
          }
          partQuality={miniRepairJob.partQuality ?? 'OEM_PULLED'}
          upgrades={shop.upgrades}
          legacyPath={shop.legacyPath}
          shopLevel={shop.level}
          prestigeLevel={shop.prestigeLevel ?? 0}
          hasCleanRoomLab={shop.upgrades.includes('clean_room_lab')}
          repairSpeedMultiplier={getRepairSpeedMultiplier(shop.ownedIapPacks)}
          onSuccess={handleMiniRepairSuccess}
          onCancel={() => setMiniRepairJob(null)}
        />
      )}

      {/* 23-YEAR-OLD ORIGIN STORY + SHOP NAMING INTRO MODAL */}
      {screen === 'STORY_INTRO' && (
        <StoryIntroModal
          onComplete={(
            chosenLegacy: LegacyPathId,
            chosenShopName: string,
            chosenSignColor: ShopSignColor
          ) => {
            soundFX.playQuestClaim();
            setShop((prev) => {
              const updatedBase: ShopState = {
                ...prev,
                shopName: chosenShopName,
                shopSignColor: chosenSignColor,
                legacyPath: chosenLegacy,
                storyIntroSeen: true,
              };
              return {
                ...updatedBase,
                dailyQueue: generateDailyQueue(updatedBase),
              };
            });
            pushFeedback(
              bi(
                `${chosenShopName} kepenkleri açıldı! Bol kazançlar!`,
                `${chosenShopName} is open for business! Good luck!`
              ),
              'positive'
            );
            setScreen('MORNING_NEWS');
          }}
        />
      )}

      {/* MORNING NEWSPAPER (PASAJ POSTASI) */}
      {(screen === 'MORNING_NEWS' || showNewspaperReview) && (
        <MorningNewspaperModal
          day={shop.day}
          news={shop.dailyNews}
          quests={shop.dailyQuests}
          shopRank={getShopRank(shop)}
          fxRate={shop.fxRate}
          fxPrevRate={shop.fxPrevRate}
          flashWholesaleDeal={shop.flashWholesaleDeal}
          morningNotifications={shop.morningNotifications}
          todayInstallmentLogs={(shop.installmentHistory ?? []).filter(
            (l) => l.day === shop.day
          )}
          isMidDayReview={showNewspaperReview && screen !== 'MORNING_NEWS'}
          onClose={() => {
            soundFX.playClick();
            if (screen === 'MORNING_NEWS') {
              setScreen('PLAYING');
              const morningCollected = shop.lastMorningInstallmentCollected ?? 0;
              if (morningCollected > 0) {
                const countToday = (shop.installmentHistory ?? []).filter(
                  (l) => l.day === shop.day
                ).length;
                soundFX.playCashRegister();
                pushFeedback(
                  bi(
                    `💳 Taksit Tahsilatı Geldi! ${countToday} müşteriden +${formatTRY(morningCollected)} kasana yattı!`,
                    `💳 Installment Payout! +${formatTRY(morningCollected)} from ${countToday} customer(s) credited!`
                  ),
                  'positive'
                );
              }
            }
            setShowNewspaperReview(false);
          }}
        />
      )}

      {/* INSTALLMENT RECEIVABLES & PAYMENT HISTORY LEDGER MODAL */}
      {showInstallmentLedger && (
        <InstallmentLedgerModal
          currentDay={shop.day}
          pendingInstallments={shop.pendingInstallments ?? []}
          installmentHistory={shop.installmentHistory ?? []}
          todayCollectedAmount={shop.lastMorningInstallmentCollected ?? 0}
          onClose={() => {
            soundFX.playClick();
            setShowInstallmentLedger(false);
          }}
        />
      )}

      {/* LIVE D3 ANALYTICS MODAL */}
      {showAnalyticsModal && (
        <AnalyticsModal
          shop={shop}
          onClose={() => {
            soundFX.playClick();
            setShowAnalyticsModal(false);
          }}
        />
      )}

      {/* GOOGLE PLAY & APP STORE COMPLIANCE, SETTINGS & ACHIEVEMENTS MODAL */}
      {showComplianceModal && (
        <StoreComplianceModal
          shop={shop}
          muted={muted}
          initialTab={complianceInitialTab}
          initialLegalView={complianceInitialLegal}
          onToggleMute={handleToggleMute}
          onToggleAmbientSound={handleToggleAmbientSound}
          onToggleHaptics={handleToggleHaptics}
          onSetTextSpeed={handleSetTextSpeed}
          onAcceptPrivacy={handleAcceptPrivacy}
          onImportSaveJson={handleImportSaveJson}
          onDeleteAllData={handleDeleteAllData}
          onRateApp={handleRateApp}
          onSubmitFeedback={handleSubmitFeedback}
          onClose={() => {
            soundFX.playClick();
            setShowComplianceModal(false);
          }}
        />
      )}

      {/* GAME SHELL MODALS */}
      {screen === 'PAUSED' && (
        <PauseModal
          shopName={shop.shopName}
          shopSignColor={shop.shopSignColor}
          onRenameShop={(nextName, nextColor) => {
            soundFX.playQuestClaim();
            setShop((prev) => ({
              ...prev,
              shopName: nextName,
              shopSignColor: nextColor,
            }));
          }}
          onResume={() => {
            soundFX.playClick();
            setScreen('PLAYING');
          }}
          onOpenNewspaper={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowNewspaperReview(true);
          }}
          onOpenAnalytics={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowAnalyticsModal(true);
          }}
          onOpenLegacy={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowLegacyModal(true);
          }}
          onOpenCompliance={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            openComplianceModal('SETTINGS');
          }}
          adsRemoved={adsRemoved}
          onOpenRemoveAds={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowRemoveAdsModal(true);
          }}
          cloudConnected={Boolean(cloudUser)}
          onOpenCloudSave={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowCloudSaveModal(true);
          }}
          onOpenWhatsNew={() => {
            soundFX.playClick();
            setScreen('PLAYING');
            setShowWhatsNew(true);
          }}
          onReplayTour={() => {
            soundFX.playClick();
            resetSeenTabTips();
            setTabTipsResetSignal((n) => n + 1);
            setActiveTab('COUNTER');
            setScreen('PLAYING');
            setManualTourOpen(true);
          }}
          muted={muted}
          onToggleMute={handleToggleMute}
          onRestart={() => {
            resetSeenTabTips();
            setTabTipsResetSignal((n) => n + 1);
            handleStartNew();
          }}
          onTitle={() => {
            soundFX.playClick();
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {showWhatsNew && <WhatsNewModal onClose={handleCloseWhatsNew} />}

      {/* INTERACTIVE 5-STEP SPOTLIGHT SHOP TOUR (Day 1 First-Time + Replayable from Pause Menu) */}
      {(manualTourOpen ||
        (screen === 'PLAYING' &&
          !shop.tutorialDismissed &&
          shop.day === 1 &&
          activeTab === 'COUNTER' &&
          !offlineSummary &&
          !activeWebAd &&
          !showNewspaperReview &&
          !showAnalyticsModal &&
          !showComplianceModal &&
          !showRemoveAdsModal &&
          !showCloudSaveModal &&
          !showWhatsNew &&
          !miniRepairJob &&
          !showComplaintArchive &&
          !activeWarrantyModal)) && (
        <ShopTourOverlay
          showMarketStep={wholesaleTabUnlocked || empireTabUnlocked}
          onComplete={() => {
            setManualTourOpen(false);
            setShop((prev) => ({ ...prev, tutorialDismissed: true }));
          }}
          onSkip={() => {
            setManualTourOpen(false);
            setShop((prev) => ({ ...prev, tutorialDismissed: true }));
          }}
        />
      )}

      {screen === 'DAY_SUMMARY' && (
        <DaySummaryModal
          stats={shop.todayStats}
          shop={shop}
          adsRemoved={adsRemoved}
          onOpenRemoveAds={() => {
            soundFX.playClick();
            setShowRemoveAdsModal(true);
          }}
          onTakeEmergencyLoan={handleTakeEmergencyLoan}
          onClaimAdBonus={handleClaimDaySummaryAdBonus}
          onNextDay={handleStartNextDay}
        />
      )}

      {/* REMOVE ADS & ESNAF STORE IAP MODAL */}
      {showRemoveAdsModal && (
        <RemoveAdsModal
          adsRemoved={adsRemoved}
          shopTier={shop.shopTier}
          ownedPermanentPacks={shop.ownedIapPacks ?? []}
          canDeliverConsumables={true}
          onStorePackPurchased={handleStorePackPurchased}
          onPermanentPacksSynced={handlePermanentPacksSynced}
          onEntitlementChanged={handleRemoveAdsEntitlementChanged}
          onClose={() => {
            soundFX.playClick();
            setShowRemoveAdsModal(false);
          }}
        />
      )}

      {/* CLOUD SAVE & ANDROID AUTO BACKUP MODAL */}
      {showCloudSaveModal && (
        <CloudSaveModal
          cloudUser={cloudUser}
          localShop={shop}
          cloudSummary={cloudSummary}
          onCloudSummaryChange={setCloudSummary}
          onRestoreCloudShop={handleRestoreCloudShop}
          onClose={() => {
            soundFX.playClick();
            setShowCloudSaveModal(false);
          }}
        />
      )}

      {/* OFFLINE IDLE EARNINGS WELCOME BACK MODAL */}
      {offlineSummary && screen === 'PLAYING' && (
        <OfflineEarningsModal
          summary={offlineSummary}
          onClaim={handleClaimOfflineEarnings}
        />
      )}

      {/* ADMOB REWARDED / INTERSTITIAL WEB PREVIEW OVERLAY */}
      {activeWebAd && <AdOverlayModal session={activeWebAd} />}

      {showLegacyModal && screen === 'PLAYING' && (
        <EndModal
          mode="LEGACY"
          state={shop}
          onRestart={handleStartNew}
          onTriggerPrestige={() => {
            setShowLegacyModal(false);
            handleTriggerPrestige();
          }}
          onCloseLegacy={() => {
            soundFX.playClick();
            setShowLegacyModal(false);
          }}
        />
      )}

      {(screen === 'VICTORY' || screen === 'GAME_OVER') && (
        <EndModal
          mode={screen}
          state={shop}
          onRestart={handleStartNew}
          onTriggerPrestige={
            screen === 'VICTORY' ? handleTriggerPrestige : undefined
          }
          onContinueEndless={
            screen === 'VICTORY'
              ? () => {
                  soundFX.playClick();
                  setShop((prev) => ({ ...prev, endlessMode: true }));
                  setScreen('PLAYING');
                }
              : undefined
          }
        />
      )}
      {/* CUSTOMER COMPLAINT FILE & WARRANTY ARCHIVE PANEL */}
      {showComplaintArchive && screen === 'PLAYING' && (
        <ComplaintArchiveModal
          complaintHistory={shop.complaintHistory ?? []}
          soldHistory={shop.soldHistory ?? []}
          activeWarrantyEncounter={
            currentEncounter?.type === 'WARRANTY_CLAIM' ? currentEncounter : null
          }
          currentDay={shop.day}
          onInspectCertificate={(rec) => {
            soundFX.playClick();
            setActiveWarrantyModal({ record: rec, mode: 'INSPECT' });
          }}
          onClose={() => setShowComplaintArchive(false)}
        />
      )}

      {/* OFFICIAL PASAJ GSM WARRANTY CERTIFICATE MODAL */}
      {activeWarrantyModal && screen === 'PLAYING' && (
        <WarrantyCertificateModal
          record={activeWarrantyModal.record}
          shopName={
            shop.shopName?.trim()
              ? `${shop.shopName.trim().toUpperCase()} · TEKNİK SERVİS`
              : SHOP_TIERS[shop.shopTier]?.name.toUpperCase() ?? 'PASAJ GSM TEKNİK SERVİS'
          }
          mode={activeWarrantyModal.mode}
          onStampAndDeliver={handleStampWarrantyCertificate}
          onClose={() => setActiveWarrantyModal(null)}
        />
      )}

      {/* MULTI-DAY MORNING ESNAF DRAMASI STORY MODAL */}
      {screen === 'PLAYING' &&
        shop.activeDrama &&
        (shop.activeDrama.phase !== 'ACTIVE_QUEST' || inspectingActiveDrama) && (
          <EsnafDramaModal
            drama={shop.activeDrama}
            cash={shop.cash}
            onSelectChoice={handleSelectDramaChoice}
            onDismissResolved={handleDismissResolvedDrama}
            onCloseInspect={() => setInspectingActiveDrama(false)}
          />
        )}

      <DebtClearedOverlay
        data={debtClearedOverlay}
        onDismiss={() => setDebtClearedOverlay(null)}
      />
      <AchievementBadgeToast
        badge={badgeQueue[0] ?? null}
        onDismiss={dismissCurrentBadge}
      />
      <OfflineIndicator />
    </div>
  );
}
