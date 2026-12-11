import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  Award,
  Building2,
  Check,
  ClipboardCheck,
  Clock,
  CloudRain,
  Coffee,
  Coins,
  CreditCard,
  Database,
  DoorOpen,
  FileCheck2,
  Flame,
  FolderOpen,
  Gavel,
  Handshake,
  HelpCircle,
  Info,
  Music,
  Newspaper,
  Package,
  PhoneCall,
  Radio,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Ticket,
  UserCog,
  Video,
  WifiOff,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  ACCESSORY_CATALOG,
  DEFECT_CATALOG,
  LEGACY_PATHS,
  PART_QUALITY_SPECS,
  RADIO_STATIONS_META,
} from '../game/catalog';
import {
  calculateDeviceValuationBreakdown,
  calculateMarketValue,
  computeInstallmentSplit,
  formatTRY,
  getConditionInfo,
  getDiscoveredDefects,
  getMoodDisplay,
  getNegotiationResistance,
  getPatienceLabel,
  getQuickRepairExpressFee,
  getRepairAccidentRiskChance,
  getRepairCostWithStock,
  hasAccessoryLicense,
  INSTALLMENT_PLAN_OPTIONS,
  InstallmentPlanDays,
  isAccessoryUnlocked,
  isWeekendFairDay,
  roundPrice,
} from '../game/engine';
import {
  getLocalizedAccessory,
  getLocalizedArchetype,
  getLocalizedDefect,
  getLocalizedNews,
  getLocalizedQuest,
  getLocalizedRoleText,
  localizeDynamicLine,
  useLanguage,
} from '../game/i18n';
import { soundFX } from '../game/sound';
import {
  AccessoryId,
  AccessoryStockItem,
  CustomerEncounter,
  DailyMarketEvent,
  DailyQuest,
  DecorationId,
  DefectId,
  InspectionCategory,
  LegacyPathId,
  MarketSupplyWave,
  NegotiationTone,
  NeighborhoodGossipState,
  NextCustomerEventEffect,
  OutfitId,
  PartQualityTier,
  PhoneDevice,
  RadioStationId,
  RandomStoreEvent,
  RepairTicket,
  ShopSignColor,
  ShopTier,
  SoldPhoneRecord,
  SparePartId,
  StaffId,
  StaffRepairJob,
  UpgradeId,
} from '../game/types';
import { CustomerAvatar } from './CustomerAvatar';
import { EsnafReportModal } from './EsnafReportModal';
import { PhoneInspectSVG, PhoneModelThumb } from './PhoneInspectSVG';
import { PhysicalInspectModal } from './PhysicalInspectModal';
import { ShopDecorLayer, WaitingCustomerPreview } from './ShopDecorLayer';
import {
  SoftwareRecoveryModal,
  SoftwareRecoveryResultMeta,
} from './SoftwareRecoveryModal';
import { AccessoryProductArt } from './VisualShowcaseArt';
import { CUSTOMER_ARCHETYPES } from '../game/catalog';

const EXPRESS_PART_TIERS: PartQualityTier[] = [
  'AFTERMARKET',
  'OEM_PULLED',
  'GENUINE_SERVICE',
];

interface CounterViewProps {
  encounter: CustomerEncounter | null;
  day: number;
  cash: number;
  shopName?: string;
  shopSignColor?: ShopSignColor;
  shopTier: ShopTier;
  shopLevel: number;
  prestigeLevel?: number;
  radioStation?: RadioStationId;
  legacyPath: LegacyPathId;
  dealStreak: number;
  upgrades: UpgradeId[];
  activeDecorations: DecorationId[];
  listedPhones: PhoneDevice[];
  showDay1Guide?: boolean;
  accessories: Record<AccessoryId, AccessoryStockItem>;
  dailyNews: DailyMarketEvent;
  dailyQuests: DailyQuest[];
  queue: CustomerEncounter[];
  queueIndex: number;
  queueTotal: number;
  activeStoreEvent: RandomStoreEvent | null;
  nextCustomerEventEffect: NextCustomerEventEffect | null;
  todayRentDiscountPct?: number;
  equippedOutfit: OutfitId;
  hiredStaff: StaffId[];
  staffLevels: Record<StaffId, number>;
  staffRepairQueue: StaffRepairJob[];
  textSpeed?: 'normal' | 'fast' | 'instant';
  onCycleRadio?: () => void;
  onTeaBoilerFresh?: () => void;
  onDiscloseBuyer?: () => void;
  complaintCount?: number;
  openComplaintCount?: number;
  onOpenComplaintArchive?: () => void;
  onOpenWarrantyCertificate?: (record: SoldPhoneRecord) => void;
  onOpenCertificateById?: (recordId: string) => void;
  onOpenNewspaper: () => void;
  onOpenMissions: () => void;
  onOpenWardrobe?: () => void;
  onDismissDay1Guide?: () => void;
  onUnlockAllTabsEarly?: () => void;
  onClaimDailyQuest: (questId: string) => void;
  onResolveStoreEventAction: (choice?: 'PRIMARY' | 'ALT') => void;
  onDismissStoreEvent: () => void;
  onPlaceOnDeskReaction: (line: string) => void;
  onInspect: (category: InspectionCategory, silentOverlay?: boolean) => void;
  onInspectAll: () => void;
  onPhysicalInspectBonus?: () => void;
  onRequestSellerContract?: () => void;
  onCheckAccountLock?: () => void;
  onResolveSellerRefusal?: (
    action: 'INSIST' | 'REPORT_POLICE' | 'DECLINE_POLITE' | 'PROCEED_RISKY'
  ) => void;
  onUseLeverage: (defectId: DefectId) => void;
  onServeTea: () => void;
  onBluffOrPitch: () => void;
  onUseLegacyDialogue: () => void;
  onAcceptPosInstallment: (planDays: InstallmentPlanDays) => void;
  onPitchCrossSell: (accessoryId: AccessoryId) => void;
  onCompleteAccessoryOrder: () => void;
  onSubmitOffer: (
    offerPrice: number,
    tone: NegotiationTone,
    elapsedSec: number
  ) => void;
  onAcceptCurrentPrice: () => void;
  onDismiss: () => void;
  onNextCustomer: () => void;
  onGoToWorkshop: () => void;
  onExpressRepairQuick: (partQuality?: PartQualityTier) => void;
  onExpressRepairMini: (partQuality?: PartQualityTier) => void;
  onDelegateExpressRepair: () => void;
  onExpressOpenTest?: () => void;
  onExpressSecondaryDecision?: (askCustomer: boolean) => void;
  repairTickets?: RepairTicket[];
  onIssueRepairTicket?: (partQuality: PartQualityTier) => void;
  onResolveTicketPickup?: (
    action: 'DELIVER' | 'RUSH_REPAIR' | 'EXTEND_DISCOUNT' | 'RETURN_UNFIXED'
  ) => void;
  neighborhoodGossip?: NeighborhoodGossipState;
  marketSupplyWave?: MarketSupplyWave | null;
  onAcceptBulkAuction: () => void;
  onResolveWarranty: (choice: 'REPAIR' | 'REFUND' | 'REJECT') => void;
  onResolveDataRecovery: (
    mode: 'SOFTWARE' | 'CLEAN_ROOM',
    forcedSuccess?: boolean,
    meta?: SoftwareRecoveryResultMeta
  ) => void;
  spareParts?: Record<SparePartId, number>;
  onCustomerWaitTick?: (decayAmount: number) => void;
  onCustomerWaitTimeout?: () => void;
  vipStoreThemeEnabled?: boolean;
  shakeTrigger: number;
}

const INSPECTION_ORDER: InspectionCategory[] = [
  'screen',
  'battery',
  'imei',
  'hardware',
];

const ESNAF_PROVERBS_BY_TONE: Record<
  NegotiationTone,
  { tr: string[]; en: string[] }
> = {
  friendly: {
    tr: [
      'Pazarlık sünnettir, gönüller bir olsun!',
      'Çaylar bizden, kâr Allah’tan!',
      'Gülen yüz pasajın yarısını satar!',
      'Müşteri velinimetimizdir, yeter ki kasa boş kalmasın!',
      'Komşuda pişer, bize de düşer!',
      'Tatlı dil pasajda kilit açar!',
    ],
    en: [
      'A fair haggle warms the heart!',
      'Tea is on the house, profit is in fate!',
      'A warm smile sells half the arcade!',
      'Sweet words unlock every deal!',
    ],
  },
  analytical: {
    tr: [
      'Hesabını bilmeyen kasap, ne satır bırakır ne masat!',
      'Rakam konuşunca pazarlık susar!',
      'Ucuz etin yahnisi yavan, yan sanayi ekranı soluk olur!',
      'Esnafın terazisi milim şaşmaz!',
      'İyi mal kendini satar, temiz IMEI baş tacıdır!',
      'Ekranı sağlam olanın piyasası sağlam olur!',
    ],
    en: [
      'When numbers speak, haggling listens!',
      'A true appraiser’s scale never misses a dollar!',
      'Clean IMEI and original OLED speak for themselves!',
      'Cheap parts cost twice in the long run!',
    ],
  },
  firm: {
    tr: [
      'Gelen gideni aratır, bu fiyatı bir daha bulamazsın!',
      'Kurt esnaf malını ölü fiyata bırakmaz!',
      'Tezgâhta şaka olmaz, rakam son sözdür!',
      'Beleş peynir ancak fare kapanında olur!',
      'Son fiyatım budur; üstü zarar, altı ayıp!',
      'Pasajda herkes satıcı ama malın kıymetini bilen az!',
    ],
    en: [
      'Walk out and you’ll miss this price!',
      'A seasoned merchant never sells at a loss!',
      'Free cheese only exists in a mousetrap!',
      'Final figure — no jokes at this counter!',
    ],
  },
};

const TEA_PROVERBS = {
  tr: [
    'Bir fincan çayın kırk yıl hatırı, pazarlıkta %5 indirimi vardır!',
    'İnce bellide çay geldi mi buzlar erir!',
    'Çay taze, muhabbet koyu, fiyat tatlı!',
  ],
  en: [
    'A fresh tulip glass of tea melts any hard bargain!',
    'Hot tea poured — counter mood warmed!',
  ],
};

const SHOP_SPIRIT_META: Record<
  NegotiationTone,
  {
    btnTr: string;
    btnEn: string;
    spiritTr: string;
    spiritEn: string;
    activeCls: string;
    bubbleCls: string;
    textCls: string;
  }
> = {
  friendly: {
    btnTr: 'Dostane',
    btnEn: 'Friendly',
    spiritTr: 'Sıcak Pasaj Ruhu',
    spiritEn: 'Warm Hospitality',
    activeCls: 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200',
    bubbleCls: 'border-emerald-400/50 bg-[#12241E]/95 text-emerald-100',
    textCls: 'text-emerald-300',
  },
  analytical: {
    btnTr: 'Profesyonel',
    btnEn: 'Professional',
    spiritTr: 'Bilirkişi Ruhu',
    spiritEn: 'Pro Appraiser',
    activeCls: 'border-sky-400/60 bg-sky-500/20 text-sky-200',
    bubbleCls: 'border-sky-400/50 bg-[#111E2D]/95 text-sky-100',
    textCls: 'text-sky-300',
  },
  firm: {
    btnTr: 'Sert',
    btnEn: 'Firm',
    spiritTr: 'Kurt Esnaf Ruhu',
    spiritEn: 'Hardball Boss',
    activeCls: 'border-rose-400/60 bg-rose-500/20 text-rose-200',
    bubbleCls: 'border-rose-400/50 bg-[#28131A]/95 text-rose-100',
    textCls: 'text-rose-300',
  },
};

interface ProverbBubble {
  id: string;
  text: string;
  tone: NegotiationTone;
  spiritLabel: string;
}

const isEncounterOnDesk = (enc: CustomerEncounter | null): boolean => {
  if (!enc) return false;
  if (enc.outcome !== 'ACTIVE' || enc.rounds > 0) return true;
  if (enc.messages.some((m) => m.id.startsWith('desk_'))) return true;
  const target =
    enc.type === 'TRADE_IN' && enc.tradeInDevice ? enc.tradeInDevice : enc.device;
  return (
    target.inspected.screen ||
    target.inspected.battery ||
    target.inspected.imei ||
    target.inspected.hardware
  );
};

export const CounterView: React.FC<CounterViewProps> = ({
  encounter,
  day,
  cash,
  shopName,
  shopSignColor,
  shopTier,
  shopLevel,
  prestigeLevel = 0,
  radioStation = 'OFF',
  vipStoreThemeEnabled = false,
  legacyPath,
  dealStreak,
  upgrades,
  activeDecorations,
  listedPhones,
  accessories,
  dailyNews,
  dailyQuests,
  queue,
  queueIndex,
  queueTotal,
  activeStoreEvent,
  todayRentDiscountPct = 0,
  hiredStaff,
  onCycleRadio,
  onTeaBoilerFresh,
  onDiscloseBuyer,
  complaintCount = 0,
  openComplaintCount = 0,
  onOpenComplaintArchive,
  onOpenWarrantyCertificate,
  onOpenCertificateById,
  onOpenNewspaper,
  onOpenMissions,
  onClaimDailyQuest,
  onResolveStoreEventAction,
  onDismissStoreEvent,
  onPlaceOnDeskReaction,
  onInspect,
  onInspectAll,
  onPhysicalInspectBonus,
  onRequestSellerContract,
  onCheckAccountLock,
  onResolveSellerRefusal,
  onUseLeverage,
  onServeTea,
  onBluffOrPitch,
  onUseLegacyDialogue,
  onAcceptPosInstallment,
  onPitchCrossSell,
  onCompleteAccessoryOrder,
  onSubmitOffer,
  onAcceptCurrentPrice,
  onDismiss,
  onNextCustomer,
  onGoToWorkshop,
  onExpressRepairQuick,
  onExpressRepairMini,
  onDelegateExpressRepair,
  onExpressOpenTest,
  onExpressSecondaryDecision,
  repairTickets = [],
  onIssueRepairTicket,
  onResolveTicketPickup,
  neighborhoodGossip,
  marketSupplyWave,
  onAcceptBulkAuction,
  onResolveWarranty,
  onResolveDataRecovery,
  spareParts,
  onCustomerWaitTick,
  onCustomerWaitTimeout,
  shakeTrigger,
}) => {
  const { lang, bi } = useLanguage();
  const [stage, setStage] = useState<'ARRIVED' | 'ON_DESK'>(() =>
    isEncounterOnDesk(encounter) ? 'ON_DESK' : 'ARRIVED'
  );
  const [offerPrice, setOfferPrice] = useState(0);
  const [expressPartQuality, setExpressPartQuality] = useState<PartQualityTier>(
    encounter?.customerPreferredPart ?? 'OEM_PULLED'
  );
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [showLoupeModal, setShowLoupeModal] = useState(false);
  const [loupeInitialCategory, setLoupeInitialCategory] = useState<
    InspectionCategory | undefined
  >(undefined);
  const [recoveryStationMode, setRecoveryStationMode] = useState<
    'SOFTWARE' | 'CLEAN_ROOM' | null
  >(null);
  const showSoftwareRecoveryModal = recoveryStationMode !== null;
  const [showEsnafReportModal, setShowEsnafReportModal] = useState(false);
  const [showPricingGuideModal, setShowPricingGuideModal] = useState(false);
  const [showInstallmentModal, setShowInstallmentModal] = useState(false);
  const [showAppraisalTooltip, setShowAppraisalTooltip] = useState(false);
  const selectedTone: NegotiationTone = 'friendly';
  const [proverbBubbles, setProverbBubbles] = useState<ProverbBubble[]>([]);
  const [teaBoilerFreshActive, setTeaBoilerFreshActive] = useState(false);
  const [teaBoilerCooldownSec, setTeaBoilerCooldownSec] = useState(0);
  const turnStartRef = useRef<number>(Date.now());
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const teaBurstTimeoutRef = useRef<number | null>(null);
  const hasTeaBoilerActive = activeDecorations.includes('tea_boiler');

  const livePatienceRef = useRef<number>(encounter?.patience ?? 100);
  livePatienceRef.current = encounter?.patience ?? 100;

  const isWaitingTimerPaused =
    !encounter ||
    encounter.outcome !== 'ACTIVE' ||
    day === 1 ||
    showLoupeModal ||
    showSoftwareRecoveryModal ||
    showEsnafReportModal ||
    showPricingGuideModal ||
    showInstallmentModal ||
    Boolean(activeStoreEvent);

  useEffect(() => {
    if (isWaitingTimerPaused || !encounter || !onCustomerWaitTick) return;
    const decayPerStep = encounter.teaServed ? 2 : 3;
    const timer = window.setInterval(() => {
      const current = livePatienceRef.current;
      if (current <= 0) return;
      if (current - decayPerStep <= 0) {
        onCustomerWaitTimeout?.();
      } else {
        onCustomerWaitTick(decayPerStep);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [
    isWaitingTimerPaused,
    encounter?.id,
    encounter?.teaServed,
    onCustomerWaitTick,
    onCustomerWaitTimeout,
  ]);

  const triggerEsnafProverb = (
    tone: NegotiationTone,
    customPool?: { tr: string[]; en: string[] }
  ) => {
    const pool = customPool
      ? lang === 'en'
        ? customPool.en
        : customPool.tr
      : lang === 'en'
      ? ESNAF_PROVERBS_BY_TONE[tone].en
      : ESNAF_PROVERBS_BY_TONE[tone].tr;
    const text = pool[Math.floor(Math.random() * pool.length)];
    const meta = SHOP_SPIRIT_META[tone];
    const id = `prv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const bubble: ProverbBubble = {
      id,
      text,
      tone,
      spiritLabel: lang === 'en' ? meta.spiritEn : meta.spiritTr,
    };
    setProverbBubbles((prev) => [...prev.slice(-1), bubble]);
    window.setTimeout(() => {
      setProverbBubbles((prev) => prev.filter((b) => b.id !== id));
    }, 3600);
  };

  const triggerTeaBoilerFreshBrew = () => {
    if (!hasTeaBoilerActive) return;
    setTeaBoilerFreshActive(true);
    setTeaBoilerCooldownSec(18);
    soundFX.playTea();
    triggerEsnafProverb('friendly', {
      tr: [
        'Taze çay doldu! Tavşan kanı dem kokusu pasajı sardı (+4 Moral · +5 Sabır)',
        'Çay kazanı fokurdadı — taze dem hazır! Esnafın morali tavan (+4 Moral · +5 Sabır)',
        'Taze çay doldu! İnce belliler şıngırdadı, muhabbet ısındı (+4 Moral · +5 Sabır)',
      ],
      en: [
        'Fresh tea brewed! Warm aroma lifts the whole arcade (+4 Mood · +5 Patience)',
        'The copper boiler is steaming — fresh tea ready! (+4 Mood · +5 Patience)',
      ],
    });
    onTeaBoilerFresh?.();
    if (teaBurstTimeoutRef.current) {
      window.clearTimeout(teaBurstTimeoutRef.current);
    }
    teaBurstTimeoutRef.current = window.setTimeout(() => {
      setTeaBoilerFreshActive(false);
    }, 3800);
  };

  // Periodic automatic "Taze çay doldu!" brew cycle every 34s while Tea Boiler is active
  useEffect(() => {
    if (!hasTeaBoilerActive) return;
    const intervalId = window.setInterval(() => {
      triggerTeaBoilerFreshBrew();
    }, 34000);
    return () => {
      window.clearInterval(intervalId);
      if (teaBurstTimeoutRef.current) {
        window.clearTimeout(teaBurstTimeoutRef.current);
      }
    };
  }, [hasTeaBoilerActive, lang]);

  // Countdown tick for manual "Demle" button cooldown
  useEffect(() => {
    if (teaBoilerCooldownSec <= 0) return;
    const tick = window.setInterval(() => {
      setTeaBoilerCooldownSec((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [teaBoilerCooldownSec > 0]);

  const waitingCustomers: WaitingCustomerPreview[] = useMemo(() => {
    return queue.slice(queueIndex + 1, queueIndex + 3).map((q) => ({
      id: q.id,
      name: q.customerName,
      archetypeId: q.archetypeId,
      portraitPath: q.portraitPath,
      fallbackColor: CUSTOMER_ARCHETYPES[q.archetypeId]?.fallbackColor ?? '#475569',
    }));
  }, [queue, queueIndex]);

  const openHandsOnInspect = (category?: InspectionCategory) => {
    soundFX.playClick();
    setLoupeInitialCategory(category);
    setShowLoupeModal(true);
  };

  const activeEventVisual = activeStoreEvent?.visualKind ?? null;
  const locNews = getLocalizedNews(dailyNews, lang);

  useEffect(() => {
    if (!encounter) return;
    const alreadyOnDesk = isEncounterOnDesk(encounter);
    setStage(alreadyOnDesk ? 'ON_DESK' : 'ARRIVED');
    setPortraitFailed(false);
    setShowLoupeModal(false);
    setLoupeInitialCategory(undefined);
    setRecoveryStationMode(null);
    setShowEsnafReportModal(false);
    setShowPricingGuideModal(false);
    setShowInstallmentModal(false);
    setShowAppraisalTooltip(false);
    setExpressPartQuality(encounter.customerPreferredPart ?? 'OEM_PULLED');
    turnStartRef.current = Date.now();
    if (!alreadyOnDesk) {
      soundFX.playDoorBell();
    }

    if (encounter.type === 'SELLER') {
      setOfferPrice(roundPrice(encounter.customerPrice * 0.85));
    } else if (encounter.type === 'BUYER') {
      setOfferPrice(
        roundPrice(
          (encounter.customerPrice + encounter.device.askingPrice) / 2
        )
      );
    } else if (encounter.type === 'TRADE_IN') {
      const initIncomingVal = encounter.tradeInDevice
        ? calculateMarketValue(
            encounter.tradeInDevice,
            true,
            dailyNews,
            upgrades,
            day,
            marketSupplyWave
          )
        : 0;
      const initBookVal = Math.max(500, roundPrice(initIncomingVal * 0.85));
      const givenCost =
        encounter.device.purchasePrice + encounter.device.repairSpend;
      const vadeMult = 1 + (encounter.installmentVadeRate ?? 0);
      const maxCap = Math.max(
        encounter.customerPrice + 500,
        roundPrice(encounter.device.askingPrice * vadeMult - 500)
      );
      const maxBound = Math.max(
        encounter.customerPrice + 250,
        Math.min(
          maxCap,
          roundPrice(
            Math.max(encounter.customerPrice + 1000, encounter.secretLimit * 1.35)
          )
        )
      );
      const stickerTargetDiff = roundPrice(encounter.device.askingPrice - initBookVal);
      const safeProfitDiff = roundPrice(givenCost - initBookVal + 1000);
      const smartStart = Math.max(
        roundPrice(encounter.customerPrice * 1.15),
        Math.min(stickerTargetDiff, Math.max(safeProfitDiff, roundPrice((encounter.customerPrice + stickerTargetDiff) / 2)))
      );
      setOfferPrice(
        Math.max(encounter.customerPrice, Math.min(maxBound, smartStart))
      );
    } else {
      setOfferPrice(encounter.customerPrice);
    }
  }, [encounter?.id]);

  useEffect(() => {
    if (!encounter) return;
    if (encounter.type === 'SELLER' && offerPrice > encounter.customerPrice) {
      setOfferPrice(encounter.customerPrice);
    }
    if (
      (encounter.type === 'BUYER' || encounter.type === 'TRADE_IN') &&
      offerPrice < encounter.customerPrice
    ) {
      setOfferPrice(encounter.customerPrice);
    }
  }, [encounter?.customerPrice]);

  useEffect(() => {
    if (!showPricingGuideModal && !showAppraisalTooltip && !showInstallmentModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPricingGuideModal(false);
        setShowAppraisalTooltip(false);
        setShowInstallmentModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPricingGuideModal, showAppraisalTooltip, showInstallmentModal]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [encounter?.id, encounter?.messages.length, stage]);

  const sliderBounds = useMemo(() => {
    if (!encounter) return { min: 500, max: 10000, step: 250 };
    if (encounter.type === 'SELLER') {
      const min = roundPrice(Math.max(500, encounter.customerPrice * 0.45));
      const max = Math.max(min + 250, encounter.customerPrice);
      return { min, max, step: max > 20000 ? 500 : 250 };
    }
    if (encounter.type === 'TRADE_IN') {
      const min = encounter.customerPrice;
      const vadeMult = 1 + (encounter.installmentVadeRate ?? 0);
      const maxCap = Math.max(
        min + 500,
        roundPrice(encounter.device.askingPrice * vadeMult - 500)
      );
      const max = Math.min(
        maxCap,
        roundPrice(Math.max(min + 1000, encounter.secretLimit * 1.35))
      );
      return { min, max: Math.max(min + 250, max), step: 250 };
    }
    const min = encounter.customerPrice;
    const vadeCeiling = roundPrice(
      encounter.device.askingPrice * (1 + (encounter.installmentVadeRate ?? 0) + (encounter.posAccepted ? 0.05 : 0))
    );
    const max = Math.max(min + 250, encounter.device.askingPrice, vadeCeiling);
    return { min, max, step: max > 20000 ? 500 : 250 };
  }, [encounter]);

  // License & shop-tier-gated cross-sell options — requires accessory_license
  const stockedCrossSellOptions = useMemo(
    () =>
      ACCESSORY_CATALOG.filter(
        (spec) =>
          isAccessoryUnlocked(spec.id, shopTier, upgrades) &&
          (accessories[spec.id]?.quantity ?? 0) > 0
      ),
    [accessories, shopTier, upgrades]
  );

  const readyQuest = dailyQuests.find((q) => !q.claimed && q.progress >= q.target);
  const activeQuestRaw =
    readyQuest ?? dailyQuests.find((q) => !q.claimed) ?? dailyQuests[0];
  const activeQuest = activeQuestRaw
    ? getLocalizedQuest(activeQuestRaw, lang)
    : null;

  const totalAccessoryStock = useMemo(
    () =>
      Object.values(accessories).reduce(
        (sum, entry) => sum + (entry?.quantity ?? 0),
        0
      ),
    [accessories]
  );

  if (!encounter) {
    return (
      <div className="relative flex-1 h-full min-h-0 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
        <ShopDecorLayer
          shopName={shopName}
          shopSignColor={shopSignColor}
          shopTier={shopTier}
          activeDecorations={activeDecorations}
          upgrades={upgrades}
          totalAccessoryStock={totalAccessoryStock}
          activeEventVisual={activeEventVisual}
          listedPhones={listedPhones}
          prestigeLevel={prestigeLevel}
          radioStation={radioStation}
          waitingCustomers={[]}
          teaServedOnCounter={false}
          teaBoilerFreshActive={teaBoilerFreshActive}
          shopSpirit={selectedTone}
          vipStoreThemeEnabled={vipStoreThemeEnabled}
        />
        <div className="relative z-10 rounded-2xl border border-white/12 bg-[#141C27]/95 p-4 max-w-md shadow-2xl">
          <h2 className="font-display text-sm [@media(min-height:560px)]:text-base font-extrabold text-slate-100">
            {bi('Bugünkü Müşteriler Tamamlandı', 'All Customers Served Today')}
          </h2>
          <p className="text-[10.5px] [@media(min-height:560px)]:text-[11px] text-slate-300 mt-1 mb-3">
            {bi(
              'Kepenkleri indirmeden önce atölyeye uğrayıp cihazlarını tamir edip vitrine koyabilirsin.',
              'Before closing shutters, visit your workshop to repair and list phones on your showcase.'
            )}
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onGoToWorkshop}
              className="rounded-lg border border-white/15 bg-[#1D2634] px-3.5 py-1.5 text-[10.5px] [@media(min-height:560px)]:text-[11px] font-bold text-slate-200 hover:bg-[#273345] cursor-pointer whitespace-nowrap"
            >
              {bi('Atölyeye Göz At', 'Visit Workshop')}
            </button>
            <button
              type="button"
              onClick={onNextCustomer}
              className="rounded-lg bg-amber-500 px-4 py-1.5 text-[10.5px] [@media(min-height:560px)]:text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              {bi('Günü Bitir & Rapor', 'End Day & Report')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const archetype = getLocalizedArchetype(encounter.archetypeId, lang);
  const patienceInfo = getPatienceLabel(encounter.patience);
  const moodInfo = getMoodDisplay(encounter.mood);
  const inspectedTarget =
    encounter.type === 'TRADE_IN' && encounter.tradeInDevice
      ? encounter.tradeInDevice
      : encounter.device;
  const discoveredDefects = getDiscoveredDefects(inspectedTarget);
  const condition = getConditionInfo(
    inspectedTarget,
    encounter.type === 'SELLER' || encounter.type === 'TRADE_IN'
  );
  const isNegotiable =
    encounter.type === 'SELLER' ||
    encounter.type === 'BUYER' ||
    encounter.type === 'TRADE_IN';

  const valuation = calculateDeviceValuationBreakdown(
    inspectedTarget,
    offerPrice,
    upgrades,
    dailyNews,
    shopLevel,
    legacyPath,
    true
  );
  const sellerAsIsVal = calculateMarketValue(
    inspectedTarget,
    true,
    dailyNews,
    upgrades,
    day,
    marketSupplyWave
  );
  const resistance = isNegotiable
    ? getNegotiationResistance(encounter, offerPrice, selectedTone)
    : null;

  // Live deal margin & market-vs-offer visual guide for SELLER, BUYER, and TRADE_IN
  const dealGuide = (() => {
    if (!isNegotiable) return null;
    if (encounter.type === 'SELLER') {
      const marketVal = valuation.asIsValue;
      const marketGap = marketVal - offerPrice; // >0 means buying below current market
      const marketDiffPct =
        marketVal > 0 ? Math.round(((offerPrice - marketVal) / marketVal) * 100) : 0;
      const estProfit =
        valuation.postRepairValue - valuation.estimatedRepairCost - offerPrice;
      const marginPct =
        offerPrice > 0 ? Math.round((estProfit / offerPrice) * 100) : 0;
      const tone: 'loss' | 'low' | 'fair' | 'great' =
        estProfit < 0
          ? 'loss'
          : marginPct < 15
          ? 'low'
          : marginPct < 32
          ? 'fair'
          : 'great';
      const fillPct =
        estProfit < 0
          ? 12
          : Math.max(20, Math.min(100, Math.round(25 + marginPct * 1.6)));
      const label =
        tone === 'loss'
          ? bi('Zarar Riski', 'Loss Risk')
          : tone === 'low'
          ? bi('Dar Marj', 'Thin Margin')
          : tone === 'fair'
          ? bi('Dengeli Kâr', 'Balanced Deal')
          : bi('Yüksek Kâr', 'Great Margin');
      return {
        mode: 'SELLER' as const,
        marketVal,
        postRepairVal: valuation.postRepairValue,
        repairCost: valuation.estimatedRepairCost,
        costBasis: offerPrice,
        marketGap,
        marketDiffPct,
        estProfit,
        marginPct,
        tone,
        fillPct,
        label,
      };
    }

    if (encounter.type === 'TRADE_IN' && encounter.tradeInDevice) {
      const givenCost =
        encounter.device.purchasePrice + encounter.device.repairSpend;
      const givenMarket = calculateMarketValue(
        encounter.device,
        false,
        dailyNews,
        upgrades,
        day,
        marketSupplyWave
      );
      const incomingMarket = valuation.asIsValue;
      const estTradeBookVal = Math.max(
        500,
        roundPrice(valuation.asIsValue * 0.85)
      );
      const totalReceived = offerPrice + estTradeBookVal;
      const customerTotalReceived = encounter.customerPrice + estTradeBookVal;
      const customerOfferProfit = customerTotalReceived - givenCost;
      const breakEvenCashDiff = Math.max(0, roundPrice(givenCost - estTradeBookVal));
      const stickerCashDiff = Math.max(
        0,
        roundPrice(encounter.device.askingPrice - estTradeBookVal)
      );
      const marketGap = offerPrice + incomingMarket - givenMarket;
      const marketDiffPct =
        givenMarket > 0 ? Math.round((marketGap / givenMarket) * 100) : 0;
      const estProfit = totalReceived - givenCost;
      const marginPct =
        givenCost > 0 ? Math.round((estProfit / givenCost) * 100) : 0;
      const tone: 'loss' | 'low' | 'fair' | 'great' =
        estProfit < 0
          ? 'loss'
          : marginPct < 12
          ? 'low'
          : marginPct < 28
          ? 'fair'
          : 'great';
      const fillPct =
        estProfit < 0
          ? 12
          : Math.max(20, Math.min(100, Math.round(25 + marginPct * 1.7)));
      const label =
        tone === 'loss'
          ? bi('Zararlı Takas', 'Losing Trade')
          : tone === 'low'
          ? bi('Dar Marj', 'Thin Margin')
          : tone === 'fair'
          ? bi('Adil Takas', 'Fair Trade')
          : bi('Kârlı Takas', 'Strong Trade');
      return {
        mode: 'TRADE_IN' as const,
        givenCost,
        givenMarket,
        givenSticker: encounter.device.askingPrice,
        incomingMarket,
        estTradeBookVal,
        totalReceived,
        customerTotalReceived,
        customerOfferProfit,
        breakEvenCashDiff,
        stickerCashDiff,
        marketGap,
        marketDiffPct,
        estProfit,
        marginPct,
        tone,
        fillPct,
        label,
      };
    }

    // BUYER
    const consignmentCost =
      encounter.device.isConsigned && encounter.device.consignmentOwnerCost
        ? encounter.device.consignmentOwnerCost
        : 0;
    const costBasis =
      encounter.device.purchasePrice + encounter.device.repairSpend + consignmentCost;
    const marketVal = sellerAsIsVal;
    const marketGap = offerPrice - marketVal; // >0 means selling above market
    const marketDiffPct =
      marketVal > 0 ? Math.round((marketGap / marketVal) * 100) : 0;
    const estProfit = offerPrice - costBasis;
    const marginPct =
      costBasis > 0 ? Math.round((estProfit / costBasis) * 100) : 0;
    const tone: 'loss' | 'low' | 'fair' | 'great' =
      estProfit < 0
        ? 'loss'
        : marginPct < 12
        ? 'low'
        : marginPct < 28
        ? 'fair'
        : 'great';
    const fillPct =
      estProfit < 0
        ? 12
        : Math.max(20, Math.min(100, Math.round(25 + marginPct * 1.7)));
    const label =
      tone === 'loss'
        ? bi('Maliyet Altı', 'Below Cost')
        : tone === 'low'
        ? bi('Düşük Marj', 'Thin Margin')
        : tone === 'fair'
        ? bi('İyi Satış', 'Solid Sale')
        : bi('Yüksek Kâr', 'High Profit');
    return {
      mode: 'BUYER' as const,
      marketVal,
      costBasis,
      stickerPrice: encounter.device.askingPrice,
      marketGap,
      marketDiffPct,
      estProfit,
      marginPct,
      tone,
      fillPct,
      label,
    };
  })();

  const roleText = getLocalizedRoleText(encounter.type, lang, {
    isBrandNew: encounter.device.isBrandNew,
    isVip: encounter.archetypeId === 'vip',
  });

  const all4Inspected =
    inspectedTarget.inspected.screen &&
    inspectedTarget.inspected.battery &&
    inspectedTarget.inspected.imei &&
    inspectedTarget.inspected.hardware;

  const hasRepairBench = upgrades.includes('repair_bench');
  const hasSamovar = upgrades.includes('tea_samovar');
  const hasMasterTech = hiredStaff.includes('master_tech');
  const hasSmartPos = upgrades.includes('smart_pos_zero');
  const legacyInfo = LEGACY_PATHS[legacyPath];
  const teaCost = hasSamovar ? 0 : 120;

  const handlePlaceOnDesk = () => {
    soundFX.playClick();
    setStage('ON_DESK');
    turnStartRef.current = Date.now();
    onPlaceOnDeskReaction(
      bi(
        'Buyur bakalım, cihazı tezgaha aldım. Hemen inceleyelim.',
        'Alright, placed it on the counter — let’s inspect it!'
      )
    );
  };

  const handleOfferClick = () => {
    if (encounter.type === 'SELLER' && offerPrice > cash) return;
    const elapsedSec = (Date.now() - turnStartRef.current) / 1000;
    turnStartRef.current = Date.now();
    triggerEsnafProverb(selectedTone);
    onSubmitOffer(offerPrice, selectedTone, elapsedSec);
  };

  const adjustOffer = (delta: number) => {
    setOfferPrice((prev) =>
      Math.max(sliderBounds.min, Math.min(sliderBounds.max, prev + delta))
    );
  };


  const queueCode = (t: CustomerEncounter['type']) => {
    if (t === 'SELLER') return 'S';
    if (t === 'BUYER') return lang === 'en' ? 'B' : 'A';
    if (t === 'TRADE_IN') return 'T';
    if (t === 'EXPRESS_REPAIR') return 'R';
    if (t === 'TICKET_PICKUP') return 'F';
    if (t === 'ACCESSORY_BUYER') return 'K';
    return '★';
  };

  const moodMarkerLeft = Math.max(4, Math.min(96, Math.round(encounter.moodScore)));

  return (
    <div className="relative flex-1 h-full min-h-0 flex flex-col overflow-hidden bg-[#0F141B]">
      <ShopDecorLayer
        shopName={shopName}
        shopSignColor={shopSignColor}
        shopTier={shopTier}
        activeDecorations={activeDecorations}
        upgrades={upgrades}
        totalAccessoryStock={totalAccessoryStock}
        activeEventVisual={activeEventVisual}
        listedPhones={listedPhones}
        prestigeLevel={prestigeLevel}
        radioStation={radioStation}
        waitingCustomers={waitingCustomers}
        teaServedOnCounter={encounter.teaServed}
        teaBoilerFreshActive={teaBoilerFreshActive}
        shopSpirit={selectedTone}
        vipStoreThemeEnabled={vipStoreThemeEnabled}
      />

      {/* FLOATING ESNAF VECİZELERİ SPEECH BUBBLES (NON-BLOCKING, COMPACT) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-10 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1 w-full max-w-[260px] sm:max-w-xs px-2"
      >
        <AnimatePresence>
          {proverbBubbles.map((bubble) => {
            const meta = SHOP_SPIRIT_META[bubble.tone];
            return (
              <motion.div
                key={bubble.id}
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.94 }}
                transition={{ duration: 0.2 }}
                className={`relative rounded-xl border px-2.5 py-1 shadow-xl backdrop-blur-md text-center ${meta.bubbleCls}`}
              >
                <div className={`text-[8px] font-extrabold tracking-wide uppercase ${meta.textCls}`}>
                  {bubble.spiritLabel}
                </div>
                <div className="text-[10px] font-bold leading-tight mt-0.5 italic">
                  “{bubble.text}”
                </div>
                {/* Small Speech Bubble Tail */}
                <div
                  className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b ${meta.bubbleCls}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* TOP TICKER STRIP: NEWS HEADLINE · RADIO · TEA BOILER · RENT/STREAK · QUEUE CHIPS · QUEST */}
      <div className="relative z-10 shrink-0 flex items-center justify-between gap-1.5 border-b border-white/10 bg-[#121822]/92 backdrop-blur-sm px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[10.5px]">
        <button
          type="button"
          onClick={onOpenNewspaper}
          className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-amber-100 hover:bg-amber-500/20 min-w-0 flex-1 cursor-pointer transition-colors"
        >
          <Newspaper className="w-3 h-3 text-amber-400 shrink-0" />
          <span className="truncate font-bold">
            {isWeekendFairDay(day) ? `🎪 ${bi('Hafta Sonu Fuarı', 'Weekend Fair')} · ` : ''}
            {locNews.headline}
          </span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
          {onCycleRadio && activeDecorations.includes('vintage_radio') && (
            <button
              type="button"
              onClick={onCycleRadio}
              title={bi('Eski Pasaj Radyosu', 'Vintage Arcade Radio')}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                radioStation !== 'OFF'
                  ? 'border-fuchsia-400/45 bg-fuchsia-500/18 text-fuchsia-200 animate-pulse'
                  : 'border-white/10 bg-[#17202D] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3 h-3 shrink-0" />
              <span className="hidden md:inline">
                {radioStation === 'OFF' ? bi('Radyo', 'Radio') : RADIO_STATIONS_META[radioStation].freq}
              </span>
            </button>
          )}

          {hasTeaBoilerActive && (
            <button
              type="button"
              disabled={teaBoilerCooldownSec > 0}
              onClick={triggerTeaBoilerFreshBrew}
              title={bi('Bakır Çay Kazanı: Taze dem çek (+4 Moral / +5 Sabır)', 'Copper Tea Boiler: Brew fresh tea')}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold transition-colors whitespace-nowrap ${
                teaBoilerFreshActive
                  ? 'border-amber-300 bg-amber-500/25 text-amber-100 animate-bounce'
                  : teaBoilerCooldownSec > 0
                  ? 'border-white/10 bg-[#17202D] text-slate-500 cursor-default'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 cursor-pointer'
              }`}
            >
              <Coffee className="w-3 h-3 shrink-0" />
              <span className="hidden md:inline">
                {teaBoilerCooldownSec > 0 ? `${teaBoilerCooldownSec}s` : bi('Dem Çek', 'Brew Tea')}
              </span>
            </button>
          )}

          {todayRentDiscountPct > 0 && (
            <span className="hidden xl:inline-flex items-center rounded-md border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-emerald-300 whitespace-nowrap">
              {bi(`Kira -%${todayRentDiscountPct}`, `Rent -${todayRentDiscountPct}%`)}
            </span>
          )}

          {dealStreak >= 2 && (
            <span className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-orange-400/40 bg-orange-500/18 px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-orange-200 whitespace-nowrap">
              <Flame className="w-3 h-3 text-orange-400" />
              {dealStreak}x
            </span>
          )}

          {onOpenComplaintArchive && (openComplaintCount > 0 || complaintCount > 0) && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenComplaintArchive();
              }}
              title={bi('Müşteri Şikayet Dosyası & Garanti Belgeleri', 'Customer Complaint File & Warranties')}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                openComplaintCount > 0
                  ? 'border-rose-400/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                  : 'border-white/10 bg-[#17202D] text-slate-300 hover:text-white'
              }`}
            >
              <FolderOpen className="w-3 h-3 shrink-0" />
              <span className="font-mono">
                {openComplaintCount > 0 ? `${openComplaintCount}!` : complaintCount}
              </span>
            </button>
          )}

          {/* Queue Letter Chips + Counter */}
          <div className="hidden lg:flex items-center gap-0.5 rounded-md border border-white/10 bg-[#0D131C] px-1.5 py-0.5">
            {queue.slice(0, 8).map((q, idx) => (
              <span
                key={q.id}
                className={`inline-flex h-4 w-4 items-center justify-center rounded text-[8.5px] font-mono font-extrabold ${
                  idx === queueIndex
                    ? 'bg-amber-500 text-slate-950'
                    : idx < queueIndex
                    ? 'bg-white/5 text-slate-500'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {queueCode(q.type)}
              </span>
            ))}
          </div>

          <span className="rounded-md border border-white/10 bg-[#0D131C] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-300 whitespace-nowrap">
            #{queueIndex + 1}/{queueTotal}
          </span>

          {activeQuest &&
            (readyQuest ? (
              <button
                type="button"
                onClick={() => onClaimDailyQuest(readyQuest.id)}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[9.5px] font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
              >
                <Target className="w-3 h-3" />
                {bi('Ödül Al', 'Claim')} +{formatTRY(readyQuest.reward)}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenMissions}
                className="hidden sm:inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/12 px-2 py-0.5 text-[9.5px] font-bold text-sky-200 hover:bg-sky-500/20 cursor-pointer whitespace-nowrap"
              >
                <Target className="w-3 h-3 text-sky-300" />
                <span className="max-w-[120px] truncate">{activeQuest.title}</span>
                <span className="font-mono text-amber-300">
                  {activeQuest.progress}/{activeQuest.target}
                </span>
              </button>
            ))}
        </div>
      </div>

      {/* LIVE PASAJ MINI-EVENT INTERACTIVE BANNER */}
      {activeStoreEvent && !activeStoreEvent.resolved && (() => {
        const primaryCost = activeStoreEvent.actionCost ?? 0;
        const altCost = activeStoreEvent.altActionCost ?? 0;
        const canAffordPrimary = cash >= primaryCost;
        const canAffordAlt = cash >= altCost;
        const EventIcon =
          activeStoreEvent.visualKind === 'coin_jam'
            ? Coins
            : activeStoreEvent.visualKind === 'rent_meeting'
            ? Building2
            : activeStoreEvent.visualKind === 'wifi_outage'
            ? WifiOff
            : activeStoreEvent.visualKind === 'tea_war' ||
              activeStoreEvent.visualKind === 'tea_aroma'
            ? Coffee
            : activeStoreEvent.visualKind === 'parcel_mixup'
            ? Package
            : activeStoreEvent.visualKind === 'music'
            ? Music
            : activeStoreEvent.visualKind === 'power_surge'
            ? Zap
            : activeStoreEvent.visualKind === 'rain'
            ? CloudRain
            : activeStoreEvent.visualKind === 'livestream'
            ? Video
            : activeStoreEvent.visualKind === 'inspection'
            ? ShieldAlert
            : Sparkles;

        return (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-20 shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/45 bg-gradient-to-r from-[#261E11]/95 via-[#1C1822]/95 to-[#141D2A]/95 px-3 py-1.5 text-[10.5px] shadow-md"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/20 text-amber-300 shrink-0">
                <EventIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="rounded bg-amber-500/25 px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-wide text-amber-300">
                    {activeStoreEvent.badgeLabel ?? bi('PASAJ OLAYI', 'ARCADE EVENT')}
                  </span>
                  <strong className="text-amber-100 font-bold truncate">
                    {activeStoreEvent.title}
                  </strong>
                </div>
                <div className="text-slate-200/90 text-[10px] leading-snug line-clamp-1">
                  {activeStoreEvent.description}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
              {activeStoreEvent.actionLabel && (
                <button
                  type="button"
                  disabled={!canAffordPrimary}
                  onClick={() => onResolveStoreEventAction('PRIMARY')}
                  title={activeStoreEvent.effectSummary}
                  className="rounded-lg bg-amber-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap transition-colors"
                >
                  {activeStoreEvent.actionLabel}
                </button>
              )}
              {activeStoreEvent.altActionLabel && (
                <button
                  type="button"
                  disabled={!canAffordAlt}
                  onClick={() => onResolveStoreEventAction('ALT')}
                  title={activeStoreEvent.effectSummary}
                  className="rounded-lg border border-sky-400/45 bg-sky-500/18 px-2.5 py-1 text-[10px] font-extrabold text-sky-100 hover:bg-sky-500/28 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap transition-colors"
                >
                  {activeStoreEvent.altActionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={onDismissStoreEvent}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label={bi('Olayı geç', 'Dismiss event')}
                title={bi('Görmezden gel', 'Ignore')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        );
      })()}

      {/* MAIN PLAYFIELD — ZERO VERTICAL SCROLL */}
      <AnimatePresence mode="wait">
        {stage === 'ARRIVED' ? (
          <motion.div
            key={`arrived_${encounter.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 flex-1 h-full min-h-0 flex items-center justify-center px-2.5 py-2 sm:pb-12 overflow-hidden"
          >
            <div className="w-full max-w-[460px] sm:max-w-[520px] max-h-full rounded-2xl border border-white/12 bg-[#141C27]/95 shadow-2xl overflow-hidden flex flex-col">
              <div className="shrink-0 border-b border-white/8 bg-[#101720] px-3 py-1.5 flex items-center justify-between text-responsive-sm">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold truncate">
                  <DoorOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  {bi(
                    'Kapı zili çaldı · Müşteri tezgaha geldi',
                    'Doorbell chimed · Customer approached counter'
                  )}
                </span>
                <span className="font-mono text-slate-400 tabular-nums shrink-0">
                  #{queueIndex + 1} / {queueTotal}
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden p-2.5 sm:p-3 flex flex-row items-center gap-2.5">
                <CustomerAvatar
                  name={encounter.customerName}
                  title={archetype.title}
                  portraitPath={encounter.portraitPath}
                  fallbackColor={archetype.fallbackColor}
                  mood={encounter.mood}
                  moodScore={encounter.moodScore}
                  isVip={encounter.archetypeId === 'vip'}
                  isAccessoryBuyer={encounter.type === 'ACCESSORY_BUYER'}
                  size="sm"
                  portraitFailed={portraitFailed}
                  onPortraitError={() => setPortraitFailed(true)}
                />

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-responsive-sm">
                    <span className="font-bold text-emerald-300">{roleText}</span>
                    <span className="text-white/25">·</span>
                    <span className="text-slate-400">{archetype.title}</span>
                    {encounter.isRegular && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.2 font-bold text-amber-300">
                        {bi('Müdavim ★', 'Regular ★')}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-responsive-title font-extrabold text-slate-50 leading-tight">
                    {bi(
                      `${encounter.customerName} içeri girdi`,
                      `${encounter.customerName} walked in`
                    )}
                  </h2>

                  <div className="rounded-lg border border-amber-400/20 bg-[#1C2634] px-2 py-1 text-responsive text-slate-100 leading-snug break-words">
                    “{localizeDynamicLine(encounter.messages[0]?.text ?? '', lang)}”
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-responsive-sm text-slate-400 tabular-nums">
                    {encounter.type === 'TRADE_IN' && encounter.tradeInDevice ? (
                      <>
                        <span>
                          {bi('Senin Cihazın', 'Your Phone')}:{' '}
                          <strong className="text-amber-300">
                            {encounter.device.model} ({formatTRY(encounter.device.askingPrice)})
                          </strong>
                        </span>
                        <span>
                          {bi('Müşteri Veriyor', 'Customer Offers')}:{' '}
                          <strong className="text-sky-200">
                            {encounter.tradeInDevice.model}
                          </strong>{' '}
                          +{' '}
                          <strong className="font-mono text-emerald-400">
                            {formatTRY(encounter.customerPrice)} {bi('nakit', 'cash')}
                          </strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          {bi('Konu', 'Item')}:{' '}
                          <strong className="text-slate-100">
                            {encounter.type === 'BULK_AUCTION'
                              ? encounter.bundleDevices && encounter.bundleDevices.length > 0
                                ? `${bi('2’li Kapalı Koli', '2-Unit Sealed Box')}: ${encounter.bundleDevices
                                    .map((d) => `${d.brand} ${d.model}`)
                                    .join(' + ')}`
                                : bi('2’li Kapalı Toptancı Kolisi', '2-Unit Sealed Mystery Box')
                              : encounter.type === 'ACCESSORY_BUYER'
                              ? bi(
                                  `${encounter.accessoryOrder?.length ?? 1} Çeşit Aksesuar`,
                                  `${encounter.accessoryOrder?.length ?? 1} Accessory Item(s)`
                                )
                              : `${encounter.device.brand} ${encounter.device.model} (${encounter.device.storage})`}
                          </strong>
                        </span>
                        <span>
                          {bi('İlk Fiyat', 'Opening')}:{' '}
                          <strong className="font-mono text-amber-400">
                            {formatTRY(encounter.customerPrice)}
                          </strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Visual Preview of Incoming Phone / Accessory (visible on both portrait & landscape) */}
                <div className="flex shrink-0 rounded-xl border border-white/10 bg-[#0E141D] p-1.5 items-center justify-center gap-1">
                  {encounter.type === 'ACCESSORY_BUYER' &&
                  encounter.accessoryOrder &&
                  encounter.accessoryOrder[0] ? (
                    <AccessoryProductArt
                      id={encounter.accessoryOrder[0].id}
                      className="w-10 h-10"
                    />
                  ) : encounter.type === 'BULK_AUCTION' &&
                    encounter.bundleDevices ? (
                    <div className="flex items-center gap-1">
                      {encounter.bundleDevices.slice(0, 2).map((d) => (
                        <PhoneModelThumb
                          key={d.uid}
                          device={d}
                          showBack
                          className="w-8 h-14"
                        />
                      ))}
                    </div>
                  ) : encounter.type === 'TRADE_IN' && encounter.tradeInDevice ? (
                    <div className="flex items-center gap-1">
                      <PhoneModelThumb
                        device={encounter.tradeInDevice}
                        showBack
                        className="w-8 h-12"
                      />
                      <ArrowLeftRight className="w-3 h-3 text-sky-400 shrink-0" />
                      <PhoneModelThumb
                        device={encounter.device}
                        showBack
                        className="w-8 h-12"
                      />
                    </div>
                  ) : (
                    <PhoneModelThumb
                      device={encounter.device}
                      showBack
                      className="w-9 h-16"
                    />
                  )}
                </div>
              </div>

              <div className="shrink-0 border-t border-white/10 bg-[#1B1713]/92 px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-responsive-sm text-amber-200/85 line-clamp-1">
                  {encounter.type === 'TRADE_IN'
                    ? bi(
                        'Müşteri eski cihazını + nakit farkı verir; vitrindeki cihazını alır.',
                        'Customer gives old phone + cash difference for your showcase phone.'
                      )
                    : bi(
                        'Cihazı tezgaha alıp incele ve pazarlığa başla.',
                        'Place the device on the counter to inspect and negotiate.'
                      )}
                </span>
                <button
                  type="button"
                  onClick={handlePlaceOnDesk}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-responsive font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  {bi('Tezgaha Al', 'Place on Counter')}
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ZERO-SCROLL 3-COLUMN LANDSCAPE WORKBENCH */
          <motion.div
            key={`desk_${encounter.id}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 flex-1 h-full min-h-0 grid grid-cols-12 gap-1.5 [@media(min-height:560px)]:gap-2 p-1.5 [@media(min-height:560px)]:p-2 overflow-hidden"
          >
            {/* COLUMN 1: CUSTOMER, PATIENCE, MOOD & CHAT (4 cols) */}
            <section className="col-span-4 flex flex-col min-h-0 h-full rounded-xl border border-white/10 bg-[#121822]/92 backdrop-blur-sm p-1.5 [@media(min-height:560px)]:p-2 gap-1 [@media(min-height:560px)]:gap-1.5 overflow-hidden">
              {/* Avatar + Name + Patience & Mood Bars */}
              <div className="shrink-0 rounded-xl border border-white/8 bg-[#0E141D] p-1.5 [@media(min-height:560px)]:p-2 flex items-center gap-2">
                <CustomerAvatar
                  name={encounter.customerName}
                  title={archetype.title}
                  portraitPath={encounter.portraitPath}
                  fallbackColor={archetype.fallbackColor}
                  mood={encounter.mood}
                  moodScore={encounter.moodScore}
                  isVip={encounter.archetypeId === 'vip'}
                  isAccessoryBuyer={encounter.type === 'ACCESSORY_BUYER'}
                  size="sm"
                  portraitFailed={portraitFailed}
                  onPortraitError={() => setPortraitFailed(true)}
                  shakeKey={shakeTrigger}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-responsive font-extrabold text-slate-50 truncate">
                      {encounter.customerName}
                    </span>
                    <span className="rounded bg-amber-500/18 border border-amber-400/35 px-1.5 py-0.2 text-[8.5px] font-extrabold text-amber-300 shrink-0">
                      {roleText}
                    </span>
                  </div>
                  <div className="text-responsive-sm text-slate-400 truncate">
                    {archetype.title}
                  </div>

                  {/* Patience Bar */}
                  <div className="space-y-0.5 tabular-nums">
                    <div className="flex items-center justify-between text-[8.5px]">
                      <span className="text-slate-400 font-semibold inline-flex items-center gap-0.5">
                        {bi('Sabır', 'Patience')}
                        {!isWaitingTimerPaused && (
                          <span
                            title={bi('Müşteri bekliyor — çok bekletirsen ayrılır!', 'Customer waiting — don’t keep them waiting too long!')}
                            className="text-[8px] text-amber-300/90"
                          >
                            ⏳
                          </span>
                        )}
                      </span>
                      <span
                        className={`font-mono font-extrabold ${
                          patienceInfo.tone === 'positive'
                            ? 'text-emerald-300'
                            : patienceInfo.tone === 'warning'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }`}
                      >
                        %{Math.round(encounter.patience)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          patienceInfo.tone === 'positive'
                            ? 'bg-emerald-400'
                            : patienceInfo.tone === 'warning'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                        }`}
                        style={{
                          width: `${Math.max(0, Math.min(100, encounter.patience))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Mood Gradient Bar */}
                  <div className="space-y-0.5 tabular-nums">
                    <div className="flex items-center justify-between text-[8.5px]">
                      <span className="text-slate-400 font-semibold">
                        {bi('Moral', 'Mood')}
                      </span>
                      <span className="font-bold text-amber-200">
                        {moodInfo.simpleLabel} ({Math.round(encounter.moodScore)})
                      </span>
                    </div>
                    <div className="relative h-1.5 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400">
                      <div
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-white border border-slate-950 shadow transition-all"
                        style={{ left: `${moodMarkerLeft}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Log — Zero-Scroll Latest Messages */}
              <div
                ref={chatScrollRef}
                className="flex-1 min-h-0 overflow-hidden"
              >
                <div className="h-full flex flex-col justify-end gap-1">
                  {encounter.messages.slice(-3).map((msg) => (
                    <div
                      key={msg.id}
                      className={`shrink-0 rounded-xl border px-2 py-1 text-responsive leading-tight break-words whitespace-pre-wrap ${
                        msg.speaker === 'player'
                          ? 'ml-3 border-amber-400/30 bg-amber-500/14 text-amber-50'
                          : msg.tone === 'positive'
                          ? 'mr-2 border-emerald-400/30 bg-emerald-500/14 text-emerald-50'
                          : msg.tone === 'danger'
                          ? 'mr-2 border-rose-400/35 bg-rose-500/14 text-rose-100'
                          : 'mr-2 border-white/10 bg-[#1A2331] text-slate-100'
                      }`}
                    >
                      {localizeDynamicLine(msg.text, lang)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Archetype Tip Box (hidden on short landscape screens to keep chat spacious) */}
              <div className="hidden [@media(min-height:500px)]:block shrink-0 rounded-lg border border-white/8 bg-[#0E141D] px-2 py-1 text-responsive-sm text-slate-300 truncate">
                <span className="font-bold text-amber-300">{bi('İpucu:', 'Tip:')}</span>{' '}
                {archetype.traitSummary}
              </div>
            </section>

            {/* COLUMN 2: INTERACTIVE PHONE MODEL VISUAL & INSPECTION MAT (4 cols) */}
            <section
              data-tour="tour-inspect"
              className="col-span-4 flex flex-col min-h-0 h-full rounded-xl border border-white/10 bg-[#121822]/92 backdrop-blur-sm p-1.5 [@media(min-height:560px)]:p-2 gap-1 [@media(min-height:560px)]:gap-1.5 overflow-hidden"
            >
              {encounter.type === 'ACCESSORY_BUYER' && encounter.accessoryOrder ? (
                <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1.5 text-responsive font-extrabold text-emerald-300">
                      <ShoppingBag className="w-4 h-4" />
                      {bi('Aksesuar Sepeti', 'Accessory Basket')}
                    </div>
                    <span className="text-responsive-sm text-slate-400">
                      {encounter.accessoryOrder.length} {bi('ürün', 'items')}
                    </span>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-1">
                    {encounter.accessoryOrder.map((line) => (
                      <div
                        key={line.id}
                        className="shrink-0 rounded-xl border border-white/10 bg-[#0E141D] px-2.5 py-1.5 flex items-center gap-2.5 tabular-nums"
                      >
                        <div className="w-10 h-10 rounded-lg bg-[#151F2C] border border-white/8 p-1 flex items-center justify-center shrink-0">
                          <AccessoryProductArt id={line.id} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-responsive font-bold text-slate-100 truncate">
                            {getLocalizedAccessory(line.id, lang).name}
                          </div>
                          <div className="text-responsive-sm text-slate-400">
                            {line.quantity} × {formatTRY(line.unitPrice)}
                          </div>
                        </div>
                        <span className="font-mono text-responsive text-amber-300 font-extrabold shrink-0">
                          {formatTRY(line.quantity * line.unitPrice)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="shrink-0 rounded-lg bg-[#0E141D] border border-white/6 px-2.5 py-1.5 text-responsive-sm text-slate-400 text-center">
                    {bi(
                      'Müşteri reyon etiketinden nakit almaya hazır.',
                      'Customer is ready to pay full shelf tag price.'
                    )}
                  </div>
                </div>
              ) : encounter.type === 'BULK_AUCTION' && encounter.bundleDevices ? (
                <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
                  <div className="shrink-0 inline-flex items-center gap-1.5 text-responsive font-extrabold text-amber-300">
                    <Package className="w-4 h-4" />
                    {bi('2’li Kapalı Toptancı Kolisi', '2-Unit Sealed Mystery Box')}
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-2 gap-1.5">
                    {encounter.bundleDevices.map((d, idx) => (
                      <div
                        key={d.uid}
                        className="rounded-xl border border-amber-400/20 bg-[#0E141D] p-1.5 flex flex-col items-center justify-between text-center min-h-0 overflow-hidden"
                      >
                        <span className="font-mono text-responsive-sm font-bold text-amber-300">
                          #{idx + 1} · {bi('Kapalı', 'Sealed')}
                        </span>
                        <div className="flex-1 min-h-0 flex items-center justify-center py-1">
                          <PhoneModelThumb
                            device={d}
                            showBack
                            className="h-full max-h-24 w-auto"
                          />
                        </div>
                        <div className="w-full">
                          <div className="text-responsive font-extrabold text-slate-100 truncate">
                            {d.brand} {d.model}
                          </div>
                          <div className="text-responsive-sm text-slate-400">
                            {d.storage}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="shrink-0 rounded-lg bg-[#0E141D] border border-white/6 px-2.5 py-1.5 text-responsive-sm text-slate-400 text-center">
                    {bi(
                      'Koli açılmadan alınır — içeride temiz cihaz da çıkabilir arızalı da!',
                      'Sold sight unseen — may contain clean gems or fixable defects!'
                    )}
                  </div>
                </div>
              ) : encounter.type === 'WARRANTY_CLAIM' && encounter.warrantyRecord ? (
                <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-responsive font-extrabold text-rose-300">
                      <ShieldAlert className="w-4 h-4" />
                      {bi('Garanti & İade Talebi', 'Warranty Claim')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {onOpenWarrantyCertificate && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            onOpenWarrantyCertificate(encounter.warrantyRecord!);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-responsive-sm font-extrabold text-amber-200 hover:bg-amber-500/25 cursor-pointer whitespace-nowrap"
                        >
                          <FileCheck2 className="w-3 h-3" />
                          {bi('Garanti Belgesi', 'Certificate')}
                        </button>
                      )}
                      <span className="font-mono text-responsive font-extrabold text-amber-300 tabular-nums">
                        {formatTRY(encounter.warrantyRecord.salePrice)}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-1">
                    <div className="shrink-0 rounded-lg border border-rose-400/40 bg-rose-500/12 px-2 py-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1 text-responsive-sm">
                        <span className="font-bold uppercase tracking-wide text-rose-300">
                          {bi('Bildirilen Arıza', 'Reported Fault')}
                        </span>
                        <span className="font-extrabold text-rose-100 truncate">
                          {encounter.warrantyDefectId
                            ? getLocalizedDefect(encounter.warrantyDefectId, lang).name
                            : bi('Donanım Arızası', 'Hardware Fault')}
                        </span>
                      </div>
                      {encounter.warrantyFaultDetail && (
                        <p className="text-responsive-sm text-slate-200 leading-tight line-clamp-1">
                          {encounter.warrantyFaultDetail}
                        </p>
                      )}
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden">
                      <PhoneInspectSVG device={encounter.device} revealAll fluid />
                    </div>
                  </div>
                  <div className="shrink-0 rounded-lg border border-white/10 bg-[#0E141D] px-2.5 py-1 text-responsive-sm text-slate-300 text-center">
                    {bi(
                      'Ücretsiz onarım itibar kazandırır; reddetmek puan düşürür.',
                      'Free repair boosts reputation; rejecting harms shop rating.'
                    )}
                  </div>
                </div>
              ) : encounter.type === 'DATA_RECOVERY' && encounter.dataRecoveryJob ? (
                <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-responsive font-extrabold text-sky-300 truncate">
                      <Database className="w-4 h-4 shrink-0" />
                      <span className="truncate">{encounter.dataRecoveryJob.title}</span>
                    </span>
                    <span className="font-mono text-responsive font-extrabold text-emerald-400 shrink-0 tabular-nums">
                      +{formatTRY(encounter.customerPrice)}
                    </span>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                    <div className="flex-1 min-h-0 overflow-hidden">
                      <PhoneInspectSVG device={encounter.device} revealAll fluid />
                    </div>
                  </div>
                  <div className="shrink-0 rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1.5 text-responsive-sm text-slate-200 text-center">
                    {encounter.dataRecoveryJob.wipeRisk
                      ? bi(
                          'Teşhis + Manuel Senkron: Kusursuz senkronda yüksek bahşiş; hatalı senkron veriyi SİLEBİLİR!',
                          'Diagnostic + Sync: High tip on perfect sync; failed sync can WIPE customer data!'
                        )
                      : bi(
                          'Ön teşhis ve canlı müdahale gerekir · Temiz Oda Lab BGA çip okuma ile yüksek başarı sunar.',
                          'Live diagnostic & bench action required · Clean Room Lab uses BGA chip-off for high accuracy.'
                        )}
                  </div>
                </div>
              ) : encounter.type === 'TICKET_PICKUP' ? (() => {
                const ticket = repairTickets.find(
                  (t) => t.id === encounter.repairTicketId
                );
                const isReady = ticket?.status === 'READY';
                return (
                  <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1.5 text-responsive font-extrabold text-sky-300 truncate">
                        <Ticket className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {ticket?.ticketCode ?? '#EMN'} · {encounter.device.brand} {encounter.device.model}
                        </span>
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold shrink-0 ${
                          isReady
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                        }`}
                      >
                        {isReady ? bi('HAZIR ✓', 'READY ✓') : bi('GECİKTİ!', 'NOT READY!')}
                      </span>
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden">
                      <PhoneInspectSVG device={encounter.device} revealAll fluid />
                    </div>
                    <div
                      className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-responsive-sm text-center ${
                        isReady
                          ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                          : 'border-amber-400/35 bg-amber-500/12 text-amber-200'
                      }`}
                    >
                      {isReady
                        ? bi(
                            'Cihaz zamanında onarıldı! Teslim edince +450₺ güven bonusu ve +0.12★ itibar kazanırsın.',
                            `Repaired on time! Hand it over for +${formatTRY(450, 'en')} trust bonus and +0.12★ reputation.`
                          )
                        : bi(
                            'Cihaz henüz onarılmadı! Şimdi tezgâhta (-%15) onarabilir veya -%25 indirimle yarına erteleyebilirsin.',
                            'Device is still waiting! Rush-fix now (-15%) or extend to tomorrow (-25% discount).'
                          )}
                    </div>
                  </div>
                );
              })() : (
                /* STANDARD DEVICE INSPECTION & LIVE PHONE MODEL VISUAL */
                <>
                  {/* Compact Device Header Box */}
                  <div className="shrink-0 rounded-xl border border-white/8 bg-[#0E141D] px-2.5 py-1.5 space-y-1 tabular-nums">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="text-responsive font-extrabold text-slate-50 truncate leading-tight">
                          {encounter.type === 'TRADE_IN' && encounter.tradeInDevice && (
                            <span className="text-sky-300 font-semibold mr-1">
                              {bi('Gelen:', 'In:')}
                            </span>
                          )}
                          {inspectedTarget.brand} {inspectedTarget.model}
                        </div>
                        <div className="text-responsive-sm text-slate-400 truncate leading-tight">
                          {inspectedTarget.storage} · {condition.label} ({condition.score})
                        </div>
                      </div>
                      <div className="relative text-right shrink-0">
                        <div className="flex items-center justify-end gap-1 text-[8.5px] text-slate-400 leading-tight">
                          <span>
                            {encounter.type === 'TRADE_IN'
                              ? bi('Gelen Piyasa', 'Trade Market')
                              : bi('Piyasa Değeri', 'Market Value')}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              setShowAppraisalTooltip((v) => !v);
                            }}
                            className="inline-flex items-center justify-center rounded-full text-sky-300 hover:text-amber-300 focus-visible:outline focus-visible:outline-amber-400 cursor-pointer touch-manipulation"
                            aria-label={bi(
                              'Ekspertiz tahmini hakkında bilgi',
                              'About appraisal market estimate'
                            )}
                            aria-expanded={showAppraisalTooltip}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="font-mono text-responsive font-extrabold text-amber-300 leading-tight">
                          ~{formatTRY(sellerAsIsVal)}
                        </div>

                        {showAppraisalTooltip && (() => {
                          const inspectedCount = [
                            inspectedTarget.inspected.screen,
                            inspectedTarget.inspected.battery,
                            inspectedTarget.inspected.imei,
                            inspectedTarget.inspected.hardware,
                          ].filter(Boolean).length;
                          const hasScanner = upgrades.includes('ai_appraisal_scanner');
                          return (
                            <div
                              role="tooltip"
                              className="absolute right-0 top-full mt-1 z-40 w-56 rounded-xl border border-sky-400/35 bg-[#0B111B] p-2.5 text-left shadow-2xl space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-extrabold text-sky-300">
                                  {bi(
                                    `Ekspertiz Tahmini (${inspectedCount}/4 Test)`,
                                    `Appraisal Estimate (${inspectedCount}/4)`
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowAppraisalTooltip(false)}
                                  className="text-slate-400 hover:text-white cursor-pointer"
                                  aria-label={bi('Kapat', 'Close')}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                              <p className="text-[10px] leading-snug text-slate-200">
                                {bi(
                                  'Bu rakam ekspertiz yeteneğine ve tamamlanan testlere dayalı tahmini piyasa değeridir.',
                                  'This figure is an estimated market value based on your appraisal skill and completed tests.'
                                )}
                              </p>
                              <p className="text-[9.5px] leading-snug text-amber-200/90">
                                {inspectedCount < 4 &&
                                (encounter.type === 'SELLER' ||
                                  encounter.type === 'TRADE_IN')
                                  ? bi(
                                      'Eksik testlerde gizli arıza çıkarsa gerçek değer düşebilir — teklif vermeden önce tüm testleri tamamla!',
                                      'Undiscovered defects can lower real value — finish all 4 checks before bidding!'
                                    )
                                  : bi(
                                      'Tüm kontroller tamam! Gördüğün tahmini piyasa değeri en yüksek doğrulukta.',
                                      'All checks complete! Your market estimate is at peak accuracy.'
                                    )}
                              </p>
                              {hasScanner && (
                                <p className="text-[9px] font-bold text-emerald-300 border-t border-white/10 pt-1">
                                  {bi(
                                    'Akıllı Ekspertiz Tarayıcı aktif (+%25 pazarlık avantajı)',
                                    'Smart Appraisal Scanner active (+25% deal leverage)'
                                  )}
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {encounter.type === 'TRADE_IN' && encounter.tradeInDevice && (
                      <div className="flex items-center justify-between gap-1.5 border-t border-white/8 pt-1 text-responsive-sm text-sky-200 min-w-0">
                        <span className="inline-flex items-center gap-1 font-bold truncate min-w-0">
                          <ArrowLeftRight className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                          <span className="truncate text-amber-200">
                            {bi('Verdiğin:', 'Yours:')} {encounter.device.model}
                          </span>
                        </span>
                        <span className="font-mono text-[9px] font-bold text-slate-200 whitespace-nowrap shrink-0">
                          {bi('Etiket', 'Tag')} <strong className="text-amber-300">{formatTRY(encounter.device.askingPrice)}</strong>
                          {' · '}
                          <span className="text-slate-400">
                            {bi('Mal.', 'Cost')} {formatTRY(encounter.device.purchasePrice + encounter.device.repairSpend)}
                          </span>
                        </span>
                      </div>
                    )}

                    {/* Customer Fault Report ("Arıza Bildirim") Note */}
                    {encounter.customerFaultReport && (
                      <div
                        className={`rounded-md border px-1.5 py-0.5 text-responsive-sm leading-tight ${
                          encounter.customerFaultReport.honesty === 'HIDING'
                            ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
                            : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                        }`}
                      >
                        <div className="flex items-center gap-1 font-extrabold truncate">
                          <AlertTriangle className="w-2.5 h-2.5 shrink-0 text-amber-300" />
                          <span className="truncate">
                            {bi('Bildirim:', 'Report:')} {encounter.customerFaultReport.headline}
                          </span>
                        </div>
                        <p className="text-[8.5px] text-slate-200/90 line-clamp-1 italic">
                          {encounter.customerFaultReport.symptomText}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* ADAPTIVE ZERO-SCROLL MAIN CARD BODY: PHONE VISUAL + DEFECTS / HISTORY / CROSS-SELL */}
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-1">
                    {/* LIVE INTERACTIVE SMARTPHONE VISUAL MODEL */}
                    <div className="relative flex-1 min-h-0 overflow-hidden">
                      <PhoneInspectSVG
                        device={inspectedTarget}
                        revealAll={
                          encounter.type === 'BUYER' ||
                          encounter.type === 'EXPRESS_REPAIR'
                        }
                        fluid
                      />
                    </div>

                    {/* SELLER / TRADE-IN: DISCOVERED DEFECTS LEVERAGE GRID */}
                    {(encounter.type === 'SELLER' ||
                      (encounter.type === 'TRADE_IN' && encounter.tradeInDevice)) &&
                      discoveredDefects.length > 0 && (
                        <div className="shrink-0 grid grid-cols-2 gap-1">
                          {discoveredDefects.map((d) => {
                            const locDef = getLocalizedDefect(d, lang);
                            const used = encounter.usedLeverageDefects.includes(d);
                            return (
                              <div
                                key={d}
                                className="rounded-lg border border-rose-400/40 bg-rose-500/14 px-1.5 py-1 flex items-center justify-between gap-1 min-w-0"
                              >
                                <span
                                  className="text-responsive-sm font-bold text-rose-100 truncate min-w-0"
                                  title={locDef.name}
                                >
                                  ⚠ {locDef.shortLabel}
                                </span>
                                <button
                                  type="button"
                                  disabled={used || encounter.outcome !== 'ACTIVE'}
                                  onClick={() => onUseLeverage(d)}
                                  className="rounded bg-rose-500 px-1.5 py-0.5 text-[8.5px] sm:text-[9px] font-extrabold text-white hover:bg-rose-400 active:scale-95 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
                                >
                                  {used
                                    ? bi('OK ✓', 'Used ✓')
                                    : bi('Koz Vur', 'Leverage')}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    {/* BUYER / TRADE-IN: TRANSPARENT DEVICE HISTORY & HONEST DISCLOSURE */}
                    {(encounter.type === 'BUYER' || encounter.type === 'TRADE_IN') && (() => {
                      const outDevice = encounter.device;
                      const repairedList = outDevice.repairedDefects ?? [];
                      const isOverseas = outDevice.defects.includes('imei_unregistered');
                      const otherDefects = outDevice.defects.filter(
                        (d) => d !== 'imei_unregistered'
                      );
                      const needsDisclosure =
                        repairedList.length > 0 || isOverseas || otherDefects.length > 0;

                      return (
                        <div className="shrink-0 rounded-lg border border-white/10 bg-[#0E141D] p-1.5 space-y-1 text-responsive-sm">
                          <div className="flex flex-wrap items-center gap-1">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[8.5px] font-extrabold ${
                                isOverseas
                                  ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                                  : 'border border-emerald-400/35 bg-emerald-500/12 text-emerald-300'
                              }`}
                            >
                              {isOverseas
                                ? bi(`Yurtdışı · ${outDevice.overseasDaysLeft ?? 6}g`, `Overseas · ${outDevice.overseasDaysLeft ?? 6}d`)
                                : bi('TR Kayıtlı', 'TR IMEI')}
                            </span>
                            <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[8.5px] font-bold text-slate-200 truncate max-w-[140px]">
                              {repairedList.length > 0
                                ? `${bi('Değişen:', 'Fixed:')} ${repairedList.map((d) => getLocalizedDefect(d, lang).shortLabel).join(', ')}`
                                : bi('Orijinal', 'Original')}
                            </span>
                            {outDevice.qcTested && (
                              <span className="rounded border border-sky-400/35 bg-sky-500/15 px-1.5 py-0.5 text-[8.5px] font-extrabold text-sky-200">
                                {bi('Testli ✓', 'QC ✓')}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                setShowEsnafReportModal(true);
                              }}
                              className="flex-1 rounded-md border border-amber-400/35 bg-amber-500/12 px-2 py-1 text-responsive-sm font-extrabold text-amber-200 hover:bg-amber-500/20 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                            >
                              <ClipboardCheck className="w-3 h-3 text-amber-300 shrink-0" />
                              {bi('Onarım Raporu', 'Report')}
                            </button>

                            {needsDisclosure && encounter.outcome === 'ACTIVE' && onDiscloseBuyer && (
                              encounter.buyerDisclosed ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-1 text-emerald-200 font-extrabold shrink-0">
                                  <ShieldCheck className="w-3 h-3 shrink-0" />
                                  {bi('Beyan ✓', 'Disclosed ✓')}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={onDiscloseBuyer}
                                  className="flex-1 rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-1 text-responsive-sm font-extrabold text-sky-200 hover:bg-sky-500/25 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                                >
                                  <ShieldCheck className="w-3 h-3 text-sky-300 shrink-0" />
                                  {bi('Dürüst Beyan', 'Disclose')}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* BUYER: COMPACT CROSS-SELL ACCESSORY BAR */}
                    {encounter.type === 'BUYER' && encounter.outcome === 'ACTIVE' && (
                      <div className="shrink-0 rounded-lg border border-white/8 bg-[#0E141D] p-2 space-y-1.5">
                        <div className="flex items-center justify-between text-responsive-sm font-bold text-sky-300">
                          <span className="inline-flex items-center gap-1">
                            <ShoppingBag className="w-3 h-3" />
                            {bi('Yanına Aksesuar Öner', 'Cross-Sell Add-Ons')}
                          </span>
                          <span className="font-mono text-responsive-sm text-slate-400">
                            {encounter.crossSellAttachments?.length ?? 0}{' '}
                            {bi('eklendi', 'added')}
                          </span>
                        </div>
                        {stockedCrossSellOptions.length === 0 ? (
                          <div className="text-center text-responsive-sm text-slate-400 py-0.5">
                            {!hasAccessoryLicense(upgrades)
                              ? bi(
                                  'Aksesuar satışı için Toptan sekmesinden Aksesuar Lisansı al.',
                                  'Purchase the Accessory License in Supply to cross-sell.'
                                )
                              : bi(
                                  'Reyonda stok yok — Toptancıdan aksesuar al.',
                                  'Out of stock — order accessories from Wholesale.'
                                )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-1">
                            {stockedCrossSellOptions.slice(0, 4).map((spec) => {
                              const loc = getLocalizedAccessory(spec.id, lang);
                              const tried = encounter.crossSellTriedIds?.includes(
                                spec.id
                              );
                              const accepted =
                                encounter.crossSellAttachments?.some(
                                  (a) => a.id === spec.id
                                );
                              return (
                                <button
                                  key={spec.id}
                                  type="button"
                                  disabled={tried}
                                  onClick={() => onPitchCrossSell(spec.id)}
                                  className={`rounded-md border px-1.5 py-1 flex items-center gap-1.5 text-left text-responsive-sm font-bold transition-colors ${
                                    accepted
                                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                                      : tried
                                      ? 'border-white/5 bg-white/5 text-slate-500'
                                      : 'border-white/10 bg-[#17202D] text-slate-100 hover:border-amber-400/50 cursor-pointer'
                                  }`}
                                >
                                  <AccessoryProductArt
                                    id={spec.id}
                                    className="w-5 h-5 shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate leading-tight">
                                      {loc.name}
                                    </div>
                                    <div className="font-mono text-[9px] text-amber-300 leading-tight">
                                      +
                                      {formatTRY(
                                        accessories[spec.id]?.retailPrice ??
                                          spec.recommendedPrice
                                      )}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* EXPRESS REPAIR INFO STRIP */}
                    {encounter.type === 'EXPRESS_REPAIR' && encounter.expressDefectId && (
                      <div className="shrink-0 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 flex items-center justify-between gap-2 text-responsive">
                        <span className="font-bold text-amber-200 truncate">
                          {bi('Arıza', 'Fault')}:{' '}
                          {getLocalizedDefect(encounter.expressDefectId, lang).shortLabel}
                        </span>
                        <span className="font-mono font-extrabold text-emerald-300 shrink-0">
                          +{formatTRY(encounter.customerPrice)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* PINNED BOTTOM CTA: ELLE EKSPERTİZ (SELLER / TRADE-IN) */}
                  {(encounter.type === 'SELLER' ||
                    (encounter.type === 'TRADE_IN' && encounter.tradeInDevice)) && (() => {
                    const inspectedCount = INSPECTION_ORDER.filter(
                      (cat) => inspectedTarget.inspected[cat]
                    ).length;
                    const firstPending = INSPECTION_ORDER.find(
                      (cat) => !inspectedTarget.inspected[cat]
                    );
                    return (
                      <div className="shrink-0 space-y-1 pt-0.5">
                        {!all4Inspected && (
                          <div className="rounded-md border border-rose-400/35 bg-rose-500/10 px-1.5 py-0.5 text-[8.5px] font-bold text-rose-200 truncate">
                            {!inspectedTarget.inspected.imei
                              ? bi(
                                  '⚠ IMEI & Ekspertiz eksik (gizli arıza / klon riski!)',
                                  '⚠ IMEI & Inspection incomplete (hidden fault / clone risk!)'
                                )
                              : bi(
                                  `⚠ Ekspertiz ${inspectedCount}/4 (gizli arıza riski!)`,
                                  `⚠ Inspection ${inspectedCount}/4 (hidden fault risk!)`
                                )}
                          </div>
                        )}
                        {/* Row 1: Primary Ekspertiz CTA (+ Pro Auto-Scan if owned) */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openHandsOnInspect(firstPending)}
                            className={`flex-1 min-w-0 h-[28px] rounded-lg border px-2 flex items-center justify-between gap-1.5 text-[10px] font-extrabold transition-colors cursor-pointer touch-manipulation whitespace-nowrap ${
                              all4Inspected
                                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/22'
                                : 'border-amber-400/60 bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-sm'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              {all4Inspected ? (
                                <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              ) : (
                                <Search className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>
                                {all4Inspected
                                  ? bi('Ekspertiz Tamam', 'Inspected')
                                  : bi('Ekspertiz', 'Inspect')}
                              </span>
                            </span>
                            <span className="font-mono text-[9.5px] opacity-90 shrink-0 tabular-nums">
                              {inspectedCount}/4
                            </span>
                          </button>

                          {upgrades.includes('pro_diagnostic') && !all4Inspected && (
                            <button
                              type="button"
                              onClick={onInspectAll}
                              title={bi(
                                'Pro Ekspertiz İstasyonu: 4 kontrolü + aCloud/FRP kilidini tek tuşla tara!',
                                'Pro Diagnostic Station: Scan all 4 checks + aCloud/FRP lock in one click!'
                              )}
                              className="shrink-0 h-[28px] rounded-lg border border-sky-400/45 bg-sky-500/18 px-2 inline-flex items-center gap-1 text-[10px] font-extrabold text-sky-200 hover:bg-sky-500/28 cursor-pointer whitespace-nowrap touch-manipulation"
                            >
                              <Zap className="w-3 h-3 text-sky-300 shrink-0" />
                              <span>{bi('Tara', 'Scan')}</span>
                            </button>
                          )}
                        </div>

                        {/* Row 2: Secondary Seller Security Checks (aCloud + Tutanak) */}
                        {encounter.type === 'SELLER' &&
                          (onCheckAccountLock || onRequestSellerContract) && (
                            <div className="grid grid-cols-2 gap-1">
                              {onCheckAccountLock && (
                                <button
                                  type="button"
                                  disabled={Boolean(encounter.accountLockChecked)}
                                  onClick={onCheckAccountLock}
                                  title={bi(
                                    'Satıcıdan aCloud / Google Hesabından çıkış yapıp cihazı sıfırlamasını iste (Kilitsiz alım garantisi)',
                                    'Ask seller to sign out of aCloud / Google FRP & reset before buying'
                                  )}
                                  className={`h-[24px] rounded-md border px-1.5 inline-flex items-center justify-center gap-1 text-[9.5px] font-extrabold transition-colors whitespace-nowrap touch-manipulation ${
                                    encounter.accountLockExposed
                                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-200 cursor-default'
                                      : encounter.accountLockChecked
                                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 cursor-default'
                                      : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 cursor-pointer'
                                  }`}
                                >
                                  {encounter.accountLockExposed ? (
                                    <>
                                      <ShieldAlert className="w-3 h-3 text-rose-300 shrink-0" />
                                      <span>{bi('Kilitli!', 'Locked!')}</span>
                                    </>
                                  ) : encounter.accountLockChecked ? (
                                    <>
                                      <ShieldCheck className="w-3 h-3 text-emerald-300 shrink-0" />
                                      <span>aCloud ✓</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShieldCheck className="w-3 h-3 text-cyan-300 shrink-0" />
                                      <span>aCloud</span>
                                    </>
                                  )}
                                </button>
                              )}

                              {onRequestSellerContract && (
                                <button
                                  type="button"
                                  disabled={Boolean(encounter.idContractChecked)}
                                  onClick={onRequestSellerContract}
                                  title={bi(
                                    'Satıcıdan TC Kimlik iste & 2. El Alım-Satım Sözleşmesi imzalat (Çalıntı şüphesini yakalar, yasal koruma sağlar)',
                                    'Request Seller ID & sign 2nd-hand Purchase Contract (exposes stolen phones & provides legal protection)'
                                  )}
                                  className={`h-[24px] rounded-md border px-1.5 inline-flex items-center justify-center gap-1 text-[9.5px] font-extrabold transition-colors whitespace-nowrap touch-manipulation ${
                                    encounter.contractSigned
                                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 cursor-default'
                                      : encounter.sellerRefusedId
                                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-200 cursor-default'
                                      : 'border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 cursor-pointer'
                                  }`}
                                >
                                  {encounter.contractSigned ? (
                                    <>
                                      <FileCheck2 className="w-3 h-3 text-emerald-300 shrink-0" />
                                      <span>{bi('Tutanak ✓', 'Signed ✓')}</span>
                                    </>
                                  ) : encounter.sellerRefusedId ? (
                                    <>
                                      <ShieldAlert className="w-3 h-3 text-rose-300 shrink-0" />
                                      <span>{bi('Kimliksiz!', 'No ID!')}</span>
                                    </>
                                  ) : (
                                    <>
                                      <FileCheck2 className="w-3 h-3 text-violet-300 shrink-0" />
                                      <span>{bi('Tutanak', 'ID')}</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                      </div>
                    );
                  })()}
                </>
              )}
            </section>

            {/* COLUMN 3: NEGOTIATION DECK (4 cols) */}
            <section
              data-tour="tour-negotiate"
              className="col-span-4 flex flex-col min-h-0 h-full rounded-xl border border-white/10 bg-[#121822]/92 backdrop-blur-sm p-1.5 [@media(min-height:560px)]:p-2 gap-1 [@media(min-height:560px)]:gap-1.5 overflow-hidden"
            >
              {encounter.outcome !== 'ACTIVE' ? (
                /* DEAL / WALKED OUT / DISMISSED OUTCOME CARD */
                <div className="flex-1 h-full min-h-0 flex flex-col overflow-hidden">
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col items-center justify-center text-center gap-1.5 p-1.5">
                    <div
                      className={`animate-stamp-pop rounded-xl border-2 px-3 py-1 font-display text-responsive-title font-extrabold tracking-wide ${
                        encounter.outcome === 'DEAL_CLOSED'
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                          : 'border-rose-400 bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {encounter.outcome === 'DEAL_CLOSED'
                        ? bi('EL SIKIŞILDI', 'DEAL CLOSED')
                        : encounter.outcome === 'WALKED_OUT'
                        ? bi('MASADAN KALKTI', 'WALKED OUT')
                        : bi('GEÇİLDİ', 'PASSED')}
                    </div>

                    {encounter.outcome === 'DEAL_CLOSED' && (
                      <div className="font-mono text-responsive-title font-extrabold text-slate-50 tabular-nums">
                        {encounter.type === 'TRADE_IN' ? '+' : ''}
                        {formatTRY(encounter.finalPrice ?? encounter.customerPrice)}
                        {encounter.type === 'TRADE_IN' && (
                          <span className="ml-1 text-responsive-sm font-semibold text-emerald-300">
                            {bi('Nakit Fark', 'Cash Diff')}
                          </span>
                        )}
                      </div>
                    )}

                    <p className="text-responsive text-slate-300 max-w-xs">
                      {encounter.outcome === 'DEAL_CLOSED'
                        ? encounter.type === 'TRADE_IN' && encounter.tradeInDevice
                          ? bi(
                              `${encounter.device.model} verildi, kasana +${formatTRY(encounter.finalPrice ?? encounter.customerPrice)} nakit girdi ve ${encounter.tradeInDevice.model} atölyene eklendi.`,
                              `Traded ${encounter.device.model}, added +${formatTRY(encounter.finalPrice ?? encounter.customerPrice)} cash to your till, and sent ${encounter.tradeInDevice.model} to workshop.`
                            )
                          : encounter.type === 'SELLER' ||
                            encounter.type === 'BULK_AUCTION'
                          ? bi(
                              'Cihaz atölyene eklendi. Tamir edip vitrine koyabilirsin.',
                              'Device added to workshop. Repair and list it on your showcase!'
                            )
                          : bi(
                              'Satış kasaya işlendi!',
                              'Sale booked to your register!'
                            )
                        : bi(
                            'Bu müşteriyle anlaşma olmadı. Sıradaki müşteri seni bekliyor.',
                            'No deal this time. Next customer is waiting.'
                          )}
                    </p>
                  </div>

                  <div className="shrink-0 w-full flex flex-col gap-1.5 pt-1">
                    {((encounter.outcome === 'DEAL_CLOSED' &&
                      Boolean(encounter.deliveredCertificateId) &&
                      Boolean(onOpenCertificateById)) ||
                      ((encounter.type === 'SELLER' ||
                        encounter.type === 'TRADE_IN' ||
                        encounter.type === 'BULK_AUCTION') &&
                        encounter.outcome === 'DEAL_CLOSED')) && (
                      <div className="flex items-center gap-1.5 w-full">
                        {encounter.outcome === 'DEAL_CLOSED' &&
                          encounter.deliveredCertificateId &&
                          onOpenCertificateById && (
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                onOpenCertificateById(encounter.deliveredCertificateId!);
                              }}
                              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 py-1.5 px-1.5 text-[10px] font-extrabold text-amber-200 hover:bg-amber-500/25 cursor-pointer whitespace-nowrap min-w-0"
                            >
                              <FileCheck2 className="w-3 h-3 shrink-0" />
                              <span className="truncate">{bi('Garanti Belgesi', 'Warranty')}</span>
                            </button>
                          )}
                        {(encounter.type === 'SELLER' ||
                          encounter.type === 'TRADE_IN' ||
                          encounter.type === 'BULK_AUCTION') &&
                          encounter.outcome === 'DEAL_CLOSED' && (
                            <button
                              type="button"
                              onClick={onGoToWorkshop}
                              className="flex-1 rounded-lg border border-white/15 bg-[#1D2634] py-1.5 px-1.5 text-[10px] font-bold text-slate-100 hover:bg-[#273345] cursor-pointer whitespace-nowrap min-w-0"
                            >
                              {bi('Atölye', 'Workshop')}
                            </button>
                          )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={onNextCustomer}
                      className="w-full rounded-lg bg-amber-500 py-2 px-2 text-responsive font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
                    >
                      {bi('Sıradaki Müşteri →', 'Next Customer →')}
                    </button>
                  </div>
                </div>
              ) : isNegotiable ? (
                /* ACTIVE NEGOTIATION DECK — PINNED HEADER & FOOTER, SCROLLABLE CARD BODY */
                <>
                  {/* Block 1: Customer Ask + Resistance Box */}
                  <div className="shrink-0 rounded-xl border border-white/8 bg-[#0E141D] px-2.5 py-1.5 space-y-1 tabular-nums">
                    {dealGuide?.mode === 'TRADE_IN' ? (
                      <div className="space-y-0.5">
                        <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                          <span className="text-responsive-sm font-bold text-slate-300 truncate">
                            {bi('Müşteri Toplam Teklifi', 'Customer Total Offer')}
                          </span>
                          <span
                            className={`font-mono text-responsive-title font-extrabold whitespace-nowrap shrink-0 ${
                              dealGuide.customerOfferProfit < 0
                                ? 'text-rose-400'
                                : 'text-emerald-300'
                            }`}
                          >
                            ~{formatTRY(dealGuide.customerTotalReceived)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1.5 text-[9px] text-slate-400">
                          <span className="truncate">
                            {bi('Eski Cihaz', 'Old Phone')}{' '}
                            <strong className="font-mono text-sky-300">
                              ~{formatTRY(dealGuide.estTradeBookVal)}
                            </strong>{' '}
                            +{' '}
                            <strong className="font-mono text-emerald-300">
                              {formatTRY(encounter.customerPrice)}
                            </strong>{' '}
                            {bi('nakit', 'cash')}
                          </span>
                          <span
                            className={`font-mono font-extrabold whitespace-nowrap shrink-0 ${
                              dealGuide.customerOfferProfit < 0
                                ? 'text-rose-300'
                                : 'text-emerald-300'
                            }`}
                          >
                            {dealGuide.customerOfferProfit < 0
                              ? `${bi('Zarar', 'Loss')} ${formatTRY(dealGuide.customerOfferProfit)}`
                              : `${bi('Kâr', 'Net')} +${formatTRY(dealGuide.customerOfferProfit)}`}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-baseline justify-between gap-2 min-w-0">
                        <span className="text-responsive-sm font-bold text-slate-300 truncate">
                          {encounter.type === 'SELLER'
                            ? bi('Satıcı İstediği', 'Seller Asks')
                            : bi('Alıcı Teklifi', 'Buyer Offers')}
                        </span>
                        <span className="font-mono text-responsive-title font-extrabold whitespace-nowrap shrink-0 text-amber-300">
                          {formatTRY(encounter.customerPrice)}
                        </span>
                      </div>
                    )}

                    {resistance && (
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[9px]">
                          <span className="text-slate-400 truncate">
                            {resistance.resistanceLabel}
                          </span>
                          <span className="font-mono font-extrabold text-amber-200 shrink-0">
                            %{resistance.resistancePct}
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              resistance.resistancePct <= 35
                                ? 'bg-emerald-400'
                                : resistance.resistancePct <= 70
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                            }`}
                            style={{ width: `${Math.max(6, Math.min(100, resistance.resistancePct))}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Negotiation Controls Body */}
                  <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-between gap-1.5">
                    {/* Block 2: Colorful Esnaf Tactics Row */}
                    {(() => {
                      const usedTactics =
                        (encounter.teaServed ? 1 : 0) +
                        (encounter.legacyDialogueUsed ? 1 : 0) +
                        (encounter.bluffUsed || encounter.honestPitchUsed ? 1 : 0);
                      const highSpamRisk = usedTactics >= 2;
                      const isFourTactics =
                        encounter.type === 'BUYER' || encounter.type === 'TRADE_IN';
                      const tacticHeightClass = isFourTactics
                        ? 'h-[24px] [@media(min-height:560px)]:h-[28px]'
                        : 'h-[28px] [@media(min-height:560px)]:h-[30px]';
                      return (
                        <div
                          className={`shrink-0 grid gap-1 ${
                            isFourTactics ? 'grid-cols-2' : 'grid-cols-3'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={encounter.teaServed || cash < teaCost}
                            onClick={() => {
                              triggerEsnafProverb('friendly', TEA_PROVERBS);
                              onServeTea();
                            }}
                            title={
                              highSpamRisk && !encounter.teaServed
                                ? bi(
                                    'Dikkat: 3. ikna hamlesinde müşteri baskı hissedip çayı geri çevirebilir!',
                                    'Caution: Customer may refuse tea after 2 prior persuasion tactics!'
                                  )
                                : bi(
                                    'Sabrı ve keyfi toparlar, fiyatı hafifçe yumuşatır',
                                    'Calms customer patience & mood with a mild price soften'
                                  )
                            }
                            className={`${tacticHeightClass} inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 text-responsive-sm font-extrabold disabled:opacity-35 cursor-pointer whitespace-nowrap truncate touch-manipulation ${
                              highSpamRisk && !encounter.teaServed
                                ? 'border-rose-400/55 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                            }`}
                          >
                            <Coffee className="w-3 h-3 text-amber-300 shrink-0" />
                            <span className="truncate">
                              {encounter.teaServed
                                ? bi('Çay ✓', 'Tea ✓')
                                : teaCost === 0
                                ? bi('Çay', 'Tea')
                                : `${bi('Çay', 'Tea')} ${formatTRY(teaCost)}`}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={
                              encounter.bluffUsed || encounter.honestPitchUsed
                            }
                            onClick={() => {
                              triggerEsnafProverb(
                                encounter.type === 'SELLER' ? 'firm' : 'friendly'
                              );
                              onBluffOrPitch();
                            }}
                            title={
                              highSpamRisk && !(encounter.bluffUsed || encounter.honestPitchUsed)
                                ? bi(
                                    'Yüksek Risk: 3. ikna hamlesi geri tepip müşteriyi kızdırabilir!',
                                    'High Risk: 3rd persuasion tactic may backfire badly!'
                                  )
                                : encounter.type === 'SELLER'
                                ? bi(
                                    'Riskli piyasa blöfü: tutarsa fiyat kırar, yakalanırsa satıcı fiyatı yükseltir!',
                                    'Risky market bluff: lowers ask if believed, backfires if caught!'
                                  )
                                : bi(
                                    'Cihazı övüp garanti vurgula: şüpheci alıcılarda geri tepebilir!',
                                    'Pitch device quality: skeptical buyers may push back!'
                                  )
                            }
                            className={`${tacticHeightClass} inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 text-responsive-sm font-extrabold disabled:opacity-35 cursor-pointer whitespace-nowrap truncate touch-manipulation ${
                              highSpamRisk && !(encounter.bluffUsed || encounter.honestPitchUsed)
                                ? 'border-rose-400/55 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                : 'border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                            }`}
                          >
                            <Scale className="w-3 h-3 text-sky-300 shrink-0" />
                            <span className="truncate">
                              {encounter.type === 'SELLER'
                                ? bi('Blöf', 'Bluff')
                                : bi('Övgü', 'Pitch')}
                            </span>
                          </button>

                          {isFourTactics && (
                            <button
                              type="button"
                              disabled={Boolean(encounter.posAccepted)}
                              onClick={() => {
                                soundFX.playClick();
                                setShowInstallmentModal(true);
                              }}
                              title={bi(
                                hasSmartPos
                                  ? 'Gün sayısına göre vade farkıyla taksitlendir (3/6/9/12 Gün · %0 POS komisyonu!)'
                                  : 'Gün sayısına göre vade farkıyla taksitlendir (3/6/9/12 Gün · +%8 ile +%34 vade farkı)',
                                hasSmartPos
                                  ? 'Offer term-based installment plan (3/6/9/12 Days · 0% POS fee!)'
                                  : 'Offer term-based installment plan (3/6/9/12 Days · +8% to +34% term surcharge)'
                              )}
                              className={`${tacticHeightClass} inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 text-responsive-sm font-extrabold transition-colors disabled:opacity-55 cursor-pointer whitespace-nowrap truncate touch-manipulation ${
                                encounter.posAccepted
                                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                                  : 'border-emerald-400/35 bg-emerald-500/14 text-emerald-200 hover:bg-emerald-500/24'
                              }`}
                            >
                              <CreditCard className="w-3 h-3 text-emerald-300 shrink-0" />
                              <span className="truncate">
                                {encounter.posAccepted
                                  ? `${encounter.installmentPlanDays ?? 3}g ✓`
                                  : bi('Taksit', 'Plan')}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={encounter.legacyDialogueUsed}
                            onClick={() => {
                              triggerEsnafProverb(selectedTone);
                              onUseLegacyDialogue();
                            }}
                            className={`${tacticHeightClass} inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 text-responsive-sm font-extrabold disabled:opacity-35 cursor-pointer whitespace-nowrap truncate touch-manipulation ${
                              highSpamRisk && !encounter.legacyDialogueUsed
                                ? 'border-rose-400/55 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                : 'border-purple-400/40 bg-purple-500/15 text-purple-200 hover:bg-purple-500/25'
                            }`}
                            title={
                              highSpamRisk && !encounter.legacyDialogueUsed
                                ? bi(
                                    'Yüksek Risk: Müşteri art arda taktikten şüphelenip fiyatı geri çekebilir!',
                                    'High Risk: Customer may suspect tactic spam and pull back!'
                                  )
                                : `${legacyInfo.title} — ${bi(
                                    'Müşteri profiline göre ikna başarısı değişir',
                                    'Success depends on customer archetype'
                                  )}`
                            }
                          >
                            <Award className="w-3 h-3 text-purple-300 shrink-0" />
                            <span className="truncate">{bi('Söz', 'Perk')}</span>
                          </button>
                        </div>
                      );
                    })()}

                    {/* Block 3: Boxed Offer Slider + Quick Adjust */}
                    <div
                      className={`shrink-0 rounded-xl border p-2 space-y-1.5 tabular-nums ${
                        dealGuide?.mode === 'TRADE_IN' && dealGuide.estProfit < 0
                          ? 'border-rose-500/55 bg-[#1B1117]'
                          : 'border-white/8 bg-[#0E141D]'
                      }`}
                    >
                      {dealGuide?.mode === 'TRADE_IN' ? (
                        <div className="space-y-0.5">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="text-responsive-sm font-bold text-amber-200 truncate">
                              {bi('Telefonuna İstediğin Toplam', 'Total Asked for Your Phone')}
                            </span>
                            <span
                              className={`font-mono text-responsive-title font-extrabold whitespace-nowrap shrink-0 ${
                                dealGuide.estProfit < 0 ? 'text-rose-300' : 'text-white'
                              }`}
                            >
                              ~{formatTRY(dealGuide.totalReceived)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1.5 text-[9.5px]">
                            <span className="text-slate-400 truncate">
                              {bi('Gelen', 'In')} ~{formatTRY(dealGuide.estTradeBookVal)} +{' '}
                              <strong className="text-emerald-300">
                                {bi('İstediğin Fark', 'Cash Diff')}: +{formatTRY(offerPrice)}
                              </strong>
                            </span>
                            <span className="font-mono text-[8.5px] text-amber-300/90 whitespace-nowrap shrink-0">
                              {bi('Etiket', 'Tag')} {formatTRY(dealGuide.givenSticker)}
                            </span>
                          </div>
                          {dealGuide.estProfit < 0 && (
                            <div className="flex items-center justify-between gap-1.5 rounded-md bg-rose-500/18 border border-rose-400/40 px-1.5 py-0.5 text-[8.5px] text-rose-200">
                              <span className="truncate font-bold">
                                ⚠️ {bi(
                                  `Zarar! Kâr için en az +${formatTRY(dealGuide.breakEvenCashDiff)} fark iste`,
                                  `Loss! Ask at least +${formatTRY(dealGuide.breakEvenCashDiff)} cash diff`
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  soundFX.playClick();
                                  const target = Math.max(
                                    sliderBounds.min,
                                    Math.min(
                                      sliderBounds.max,
                                      roundPrice(dealGuide.breakEvenCashDiff + 500)
                                    )
                                  );
                                  setOfferPrice(target);
                                }}
                                className="rounded bg-rose-500 px-1.5 py-0.2 font-extrabold text-white hover:bg-rose-400 cursor-pointer shrink-0 whitespace-nowrap"
                              >
                                {bi('Kâra Çek', 'Fix')}
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-responsive-sm font-bold text-slate-300 truncate">
                            {bi('Senin Teklifin', 'Your Offer')}
                          </span>
                          <span className="font-mono text-responsive-title font-extrabold text-white whitespace-nowrap shrink-0">
                            {formatTRY(offerPrice)}
                          </span>
                        </div>
                      )}

                      {encounter.posAccepted &&
                        (encounter.type === 'BUYER' || encounter.type === 'TRADE_IN') &&
                        (() => {
                          const planDays = encounter.installmentPlanDays ?? 3;
                          const vadePct = Math.round((encounter.installmentVadeRate ?? 0.08) * 100);
                          const split = computeInstallmentSplit(
                            offerPrice,
                            planDays,
                            encounter.installmentDownRatio
                          );
                          return (
                            <div className="flex items-center justify-between gap-2 text-[9px] text-emerald-300">
                              <span className="font-bold truncate">
                                {planDays}g (+%{vadePct} {bi('Vade', 'Term')})
                              </span>
                              <span className="font-mono whitespace-nowrap shrink-0">
                                {formatTRY(split.downCash)} + {split.payoutDays}g × {formatTRY(split.dailyAmount)}
                              </span>
                            </div>
                          );
                        })()}

                      <input
                        type="range"
                        min={sliderBounds.min}
                        max={sliderBounds.max}
                        step={sliderBounds.step}
                        value={Math.min(
                          sliderBounds.max,
                          Math.max(sliderBounds.min, offerPrice)
                        )}
                        onChange={(e) => setOfferPrice(Number(e.target.value))}
                        className="pasaj-slider w-full touch-pan-x"
                      />

                      <div className="grid grid-cols-4 gap-1 font-mono text-responsive-sm">
                        {(lang === 'en'
                          ? [-1000, -200, 200, 1000]
                          : [-1000, -250, 250, 1000]
                        ).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => adjustOffer(d)}
                            className="h-[28px] rounded-md border border-white/10 bg-[#182230] font-extrabold text-slate-100 hover:border-amber-400/45 hover:bg-[#202D3F] active:scale-95 transition-all cursor-pointer touch-manipulation"
                          >
                            {lang === 'en'
                              ? d > 0
                                ? `+${formatTRY(d, 'en')}`
                                : formatTRY(d, 'en')
                              : d > 0
                              ? `+${d}`
                              : d}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Block 4: Live Deal Margin & Market Breakdown Box */}
                    {dealGuide && (
                      <div className="shrink-0 rounded-xl border border-white/8 bg-[#0E141D] px-2.5 py-1.5 space-y-1 tabular-nums text-[9.5px]">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`rounded px-1.5 py-0.2 font-extrabold text-[8.5px] shrink-0 ${
                                dealGuide.tone === 'loss'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : dealGuide.tone === 'low'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : dealGuide.tone === 'fair'
                                  ? 'bg-sky-500/20 text-sky-200'
                                  : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {dealGuide.label}
                            </span>
                            <span className="font-mono font-bold text-slate-300">
                              {dealGuide.marginPct >= 0 ? '+' : ''}%{dealGuide.marginPct}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`font-mono font-extrabold ${
                                dealGuide.estProfit >= 0
                                  ? 'text-emerald-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {dealGuide.estProfit >= 0 ? '+' : ''}
                              {formatTRY(dealGuide.estProfit)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playClick();
                                setShowPricingGuideModal(true);
                              }}
                              className="text-slate-400 hover:text-amber-300 cursor-pointer"
                              title={bi('Fiyat ve kârlılık mantığını gör', 'View pricing & margin guide')}
                              aria-label={bi('Fiyat mantığı', 'Pricing guide')}
                            >
                              <HelpCircle className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              dealGuide.tone === 'loss'
                                ? 'bg-rose-500'
                                : dealGuide.tone === 'low'
                                ? 'bg-amber-400'
                                : dealGuide.tone === 'fair'
                                ? 'bg-sky-400'
                                : 'bg-emerald-400'
                            }`}
                            style={{ width: `${dealGuide.fillPct}%` }}
                          />
                        </div>

                        {dealGuide.mode === 'SELLER' && (
                          <div className="space-y-0.5 text-[9px] text-slate-400">
                            <div className="flex items-center justify-between gap-2">
                              <span>{bi('Haliyle / Tamirli Piyasa', 'As-Is / Fixed Market')}</span>
                              <span className="font-mono text-slate-200">
                                {formatTRY(dealGuide.marketVal)} / {formatTRY(dealGuide.postRepairVal)}
                              </span>
                            </div>
                            {dealGuide.repairCost > 0 && (
                              <div className="flex items-center justify-between gap-2">
                                <span>{bi('Tahmini Tamir Masrafı', 'Est. Repair Cost')}</span>
                                <span className="font-mono text-amber-300">
                                  -{formatTRY(dealGuide.repairCost)}
                                </span>
                              </div>
                            )}
                            {upgrades.includes('ai_appraisal_scanner') && (
                              <div className="flex items-center justify-between gap-2 text-sky-300">
                                <span>{bi('AI Tarayıcı Hedefi', 'AI Scanner Target')}</span>
                                <span className="font-mono font-bold">
                                  ~{formatTRY(roundPrice(encounter.secretLimit * 1.03))}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {dealGuide.mode === 'BUYER' && (
                          <div className="flex items-center justify-between gap-2 text-[9px] text-slate-400">
                            <span>{bi('Piyasa / Maliyet', 'Market / Cost')}</span>
                            <span className="font-mono text-slate-200">
                              {formatTRY(dealGuide.marketVal)} / {formatTRY(dealGuide.costBasis)}
                            </span>
                          </div>
                        )}

                        {dealGuide.mode === 'TRADE_IN' && (
                          <div className="space-y-0.5 text-[9px] text-slate-400">
                            <div className="flex items-center justify-between gap-2">
                              <span>{bi('Senin Cihazın (Maliyet / Etiket)', 'Your Phone (Cost / Tag)')}</span>
                              <span className="font-mono text-slate-200">
                                {formatTRY(dealGuide.givenCost)} / {formatTRY(dealGuide.givenSticker)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span>{bi('Başabaş Fark / Etiket Farkı', 'Break-Even / Tag Diff')}</span>
                              <span className="font-mono text-amber-200">
                                +{formatTRY(dealGuide.breakEvenCashDiff)} / +{formatTRY(dealGuide.stickerCashDiff)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Block 5 (Pinned Bottom Footer): Seller Contract Refusal Decision OR Primary Offer CTA */}
                  {(() => {
                    const isStolenAlertExposed =
                      (encounter.type === 'SELLER' && Boolean(encounter.device.stolenExposed)) ||
                      (encounter.type === 'TRADE_IN' &&
                        Boolean(encounter.tradeInDevice?.stolenExposed));
                    const showRefusalDecision =
                      encounter.type === 'SELLER' &&
                      Boolean(encounter.sellerRefusedId) &&
                      !encounter.sellerRefusalResolved &&
                      Boolean(onResolveSellerRefusal);

                    if (showRefusalDecision && onResolveSellerRefusal) {
                      const imeiChecked = Boolean(encounter.device.inspected.imei);
                      const discPct = encounter.sellerRefusalDiscountPct ?? 15;
                      return (
                        <div className="shrink-0 rounded-xl border border-rose-500/50 bg-[#1B1318] p-2 space-y-1.5 tabular-nums">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-200 truncate">
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                              {bi('Satıcı Tutanağı İmzalamıyor!', 'Seller Refuses to Sign!')}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[8.5px] font-extrabold shrink-0 ${
                                !imeiChecked
                                  ? 'bg-amber-500/20 text-amber-200'
                                  : isStolenAlertExposed
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {!imeiChecked
                                ? bi('BTK Kontrol Edilmedi', 'IMEI Unchecked')
                                : isStolenAlertExposed
                                ? bi('BTK: ÇALINTI!', 'BTK: STOLEN!')
                                : bi('BTK: Temiz', 'BTK: Clean')}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() => onResolveSellerRefusal('INSIST')}
                              className="rounded-lg border border-sky-400/45 bg-sky-500/18 px-1.5 py-1.5 text-[9.5px] font-extrabold text-sky-100 hover:bg-sky-500/28 cursor-pointer truncate"
                              title={bi(
                                'Yasal zorunluluk olduğunu söyle: Dürüstse ikna olup imzalar, çalıntıysa panikleyip kaçar!',
                                'Insist it is required by law: honest sellers calm down & sign, thieves panic and flee!'
                              )}
                            >
                              {bi('Israr Et (Kimlik İste)', 'Insist on ID')}
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveSellerRefusal('REPORT_POLICE')}
                              className={`rounded-lg border px-1.5 py-1.5 text-[9.5px] font-extrabold cursor-pointer truncate ${
                                isStolenAlertExposed
                                  ? 'border-emerald-400 bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                                  : 'border-rose-400/50 bg-rose-500/18 text-rose-200 hover:bg-rose-500/28'
                              }`}
                              title={bi(
                                'Pasaj güvenliği ve polise bildir: Çalıntıysa +500₺ & +0.20★ itibar; temizse yanlış ihbar cezası!',
                                `Report to security/police: +${formatTRY(500, 'en')} & +0.20★ Rep if stolen; reputation penalty if false alarm!`
                              )}
                            >
                              🚨 {bi('Polise Bildir', 'Report Police')}
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveSellerRefusal('DECLINE_POLITE')}
                              className="rounded-lg border border-white/15 bg-[#1E2735] px-1.5 py-1.5 text-[9.5px] font-bold text-slate-200 hover:bg-[#273345] cursor-pointer truncate"
                              title={bi(
                                'Tutanaksız alım yapmadığını söyleyip nazikçe gönder (Güvenli seçim)',
                                'Politely decline without drama (safe choice)'
                              )}
                            >
                              {bi('Tutanaksız Reddet', 'Decline Politely')}
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveSellerRefusal('PROCEED_RISKY')}
                              className="rounded-lg border border-amber-400/45 bg-amber-500/15 px-1.5 py-1.5 text-[9.5px] font-extrabold text-amber-200 hover:bg-amber-500/25 cursor-pointer truncate"
                              title={bi(
                                `Tutanağı atla ve -%${discPct} indirimli fiyattan pazarlığa devam et (Çalıntıysa polis el koyabilir!)`,
                                `Skip paperwork and keep bargaining at -${discPct}% off (seizure risk if stolen!)`
                              )}
                            >
                              {bi(`Riski Al (-%${discPct})`, `Take Risk (-${discPct}%)`)}
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="shrink-0 space-y-1.5 tabular-nums">
                        {isStolenAlertExposed && (
                          <div className="rounded-lg border border-rose-500/60 bg-rose-500/15 px-2 py-1 text-[9.5px] font-bold text-rose-200 flex items-center justify-between gap-1.5">
                            <span className="truncate">
                              🚨 {bi('BTK ÇALINTI İHBARI! Alırsan polis el koyar.', 'STOLEN IMEI ALERT! Police will seize it.')}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={encounter.type === 'SELLER' && offerPrice > cash}
                          onClick={handleOfferClick}
                          className={`w-full h-[34px] [@media(min-height:560px)]:h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl text-responsive font-extrabold active:scale-[0.99] transition-transform disabled:opacity-35 cursor-pointer whitespace-nowrap px-2 touch-manipulation ${
                            dealGuide?.mode === 'TRADE_IN' && dealGuide.estProfit < 0
                              ? 'bg-rose-500 text-white hover:bg-rose-400'
                              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          }`}
                        >
                          <Handshake className="w-3.5 h-3.5 [@media(min-height:560px)]:w-4 [@media(min-height:560px)]:h-4 shrink-0" />
                          <span className="truncate">
                            {dealGuide?.mode === 'TRADE_IN'
                              ? dealGuide.estProfit < 0
                                ? bi(
                                    `⚠️ Zararına (+${formatTRY(offerPrice)})`,
                                    `⚠️ Loss (+${formatTRY(offerPrice)})`
                                  )
                                : bi(
                                    `Fark İste (+${formatTRY(offerPrice)})`,
                                    `Ask Diff (+${formatTRY(offerPrice)})`
                                  )
                              : `${bi('Teklif Ver', 'Send Offer')} (${formatTRY(offerPrice)})`}
                          </span>
                        </button>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={
                              encounter.type === 'SELLER' &&
                              encounter.customerPrice > cash
                            }
                            onClick={onAcceptCurrentPrice}
                            title={
                              dealGuide?.mode === 'TRADE_IN'
                                ? bi(
                                    `Müşterinin mevcut teklifini kabul edersen: Gelen (~${formatTRY(dealGuide.estTradeBookVal)}) + ${formatTRY(encounter.customerPrice)} nakit = ~${formatTRY(dealGuide.customerTotalReceived)} (Maliyetin: ${formatTRY(dealGuide.givenCost)})`,
                                    `Accepting gives: In (~${formatTRY(dealGuide.estTradeBookVal)}) + ${formatTRY(encounter.customerPrice)} cash = ~${formatTRY(dealGuide.customerTotalReceived)} (Your cost: ${formatTRY(dealGuide.givenCost)})`
                                  )
                                : undefined
                            }
                            className={`h-[30px] [@media(min-height:560px)]:h-[34px] rounded-lg border text-responsive font-bold active:scale-[0.98] transition-transform disabled:opacity-35 cursor-pointer whitespace-nowrap truncate px-1.5 touch-manipulation ${
                              dealGuide?.mode === 'TRADE_IN' &&
                              dealGuide.customerOfferProfit < 0
                                ? 'border-rose-400/55 bg-rose-500/18 text-rose-200 hover:bg-rose-500/28'
                                : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                            }`}
                          >
                            {dealGuide?.mode === 'TRADE_IN'
                              ? dealGuide.customerOfferProfit < 0
                                ? `⚠️ ${bi('Zararına', 'Loss')} (${formatTRY(dealGuide.customerOfferProfit)})`
                                : `✓ ${bi('Kabul', 'Accept')} (+${formatTRY(encounter.customerPrice)})`
                              : `✓ ${bi('Kabul', 'Accept')} (${formatTRY(encounter.customerPrice)})`}
                          </button>
                          <button
                            type="button"
                            onClick={onDismiss}
                            className={`h-[30px] [@media(min-height:560px)]:h-[34px] rounded-lg border text-responsive font-bold active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap truncate px-1.5 touch-manipulation ${
                              isStolenAlertExposed
                                ? 'border-emerald-400 bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-extrabold'
                                : 'border-white/12 bg-[#1D2634] text-slate-300 hover:text-white'
                            }`}
                          >
                            {isStolenAlertExposed
                              ? bi('🛡️ İhbar & Reddet', '🛡️ Report & Reject')
                              : bi('Kalsın', 'Pass')}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                /* SPECIAL ENCOUNTER ACTION DECKS (Zero-Scroll Compact Fit) */
                <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-center gap-1.5">
                  {encounter.type === 'ACCESSORY_BUYER' && (
                    <>
                      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-2.5 text-center">
                        <div className="text-responsive-sm text-emerald-200">
                          {bi('Sepet Toplamı', 'Basket Total')}
                        </div>
                        <div className="font-mono text-responsive-title font-extrabold text-emerald-300">
                          {formatTRY(encounter.customerPrice)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onCompleteAccessoryOrder}
                        className="w-full rounded-xl bg-emerald-500 py-2 text-responsive font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        ✓ {bi('Kasadan Geç & Sat', 'Ring Up & Sell')}
                      </button>
                    </>
                  )}

                  {encounter.type === 'EXPRESS_REPAIR' && (() => {
                    const partSpec = PART_QUALITY_SPECS[expressPartQuality];
                    const rawPartCost = encounter.expressPartCost ?? 0;
                    const partCost = Math.max(
                      100,
                      Math.round((rawPartCost * partSpec.costMultiplier) / 50) * 50
                    );
                    const adjustedPayout = roundPrice(
                      encounter.customerPrice * partSpec.payoutMultiplier
                    );
                    const expressFee = getQuickRepairExpressFee(partCost);
                    const quickTotal = partCost + expressFee;
                    const secDefect = encounter.secondaryHiddenDefectId
                      ? DEFECT_CATALOG[encounter.secondaryHiddenDefectId]
                      : null;
                    return (
                      <>
                        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-2 py-1.5 text-center tabular-nums">
                          <div className="text-responsive-sm text-amber-200">
                            {bi('Acil Servis Ücreti', 'Express Payout')}
                            {encounter.secondaryApprovalStatus === 'APPROVED' && (
                              <span className="ml-1 text-emerald-300 font-bold">
                                ({bi('2 Arıza Onaylı', '2 Faults Approved')})
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-responsive-title font-extrabold text-emerald-300 leading-tight">
                            +{formatTRY(adjustedPayout)}
                          </div>
                          <div className="text-responsive-sm text-slate-300">
                            {bi('Parça', 'Part')}: {formatTRY(partCost)} ·{' '}
                            <span className="text-sky-300 font-semibold">
                              {lang === 'en' ? partSpec.shortEn : partSpec.shortTr}
                            </span>
                          </div>
                        </div>

                        {/* 3-Way Part Quality Selector */}
                        <div className="grid grid-cols-3 gap-1">
                          {EXPRESS_PART_TIERS.map((tier) => {
                            const spec = PART_QUALITY_SPECS[tier];
                            const active = expressPartQuality === tier;
                            const isPref = encounter.customerPreferredPart === tier;
                            return (
                              <button
                                key={tier}
                                type="button"
                                title={lang === 'en' ? spec.descEn : spec.descTr}
                                onClick={() => setExpressPartQuality(tier)}
                                className={`rounded-lg border px-1 py-0.5 text-[8.5px] font-extrabold transition-colors cursor-pointer truncate ${
                                  active
                                    ? tier === 'GENUINE_SERVICE'
                                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                                      : tier === 'AFTERMARKET'
                                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                      : 'border-sky-400 bg-sky-500/20 text-sky-200'
                                    : 'border-white/10 bg-[#0E141D] text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {isPref ? '★ ' : ''}
                                {lang === 'en' ? spec.shortEn : spec.shortTr}
                              </button>
                            );
                          })}
                        </div>

                        {/* Secondary Hidden Fault Open-Test & Customer Call Approval */}
                        {secDefect && encounter.secondaryApprovalStatus === 'UNOPENED' && onExpressOpenTest && (
                          <button
                            type="button"
                            onClick={onExpressOpenTest}
                            className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/15 py-1 px-2 text-[10px] font-extrabold text-sky-200 hover:bg-sky-500/25 cursor-pointer whitespace-nowrap"
                          >
                            <Search className="w-3 h-3 shrink-0" />
                            {bi('Cihazı Aç & Ek Arıza Testi Yap', 'Open Device & Run Internal Check')}
                          </button>
                        )}
                        {secDefect && encounter.secondaryApprovalStatus === 'DISCOVERED' && onExpressSecondaryDecision && (() => {
                          const extraCost = encounter.secondaryDefectCost ?? 0;
                          const canAffordCombined = cash >= partCost + extraCost;
                          return (
                            <div className="rounded-lg border border-amber-400/45 bg-amber-500/12 p-1.5 space-y-1 text-[9.5px] tabular-nums">
                              <div className="font-bold text-amber-200 truncate">
                                ⚠️ {bi('Ek Arıza:', 'Extra Fault:')} {secDefect.name} (+{formatTRY(encounter.secondaryDefectExtraPayout ?? 0)} / {bi('Parça', 'Part')} +{formatTRY(extraCost)})
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <button
                                  type="button"
                                  disabled={!canAffordCombined}
                                  onClick={() => onExpressSecondaryDecision(true)}
                                  className="inline-flex items-center justify-center gap-1 rounded bg-emerald-500 py-1 px-1.5 text-[9.5px] font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-35 cursor-pointer whitespace-nowrap truncate"
                                >
                                  <PhoneCall className="w-2.5 h-2.5 shrink-0" />
                                  {canAffordCombined
                                    ? bi('Müşteriyi Ara & Onay İste', 'Call for Approval')
                                    : bi('Kasa Yetersiz', 'Low Cash')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onExpressSecondaryDecision(false)}
                                  className="rounded border border-white/15 bg-[#1B2432] py-1 px-1.5 text-[9.5px] font-bold text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                                >
                                  {bi('Sadece İlk Arıza', 'Original Only')}
                                </button>
                              </div>
                            </div>
                          );
                        })()}

                        <div className="space-y-1 tabular-nums">
                          {(() => {
                            const expDefects =
                              encounter.expressDefectIds && encounter.expressDefectIds.length > 0
                                ? encounter.expressDefectIds
                                : encounter.expressDefectId
                                ? [encounter.expressDefectId]
                                : [];
                            const expStock = getRepairCostWithStock(
                              expDefects,
                              spareParts,
                              upgrades,
                              dailyNews,
                              false,
                              shopLevel,
                              legacyPath
                            );
                            const miniRiskPct = Math.round(
                              getRepairAccidentRiskChance({
                                isQuickRepair: false,
                                missingPartsCount: expStock.missingStockCount,
                                partQuality: expressPartQuality,
                                upgrades,
                                legacyPath,
                              }) * 100
                            );
                            return (
                              <div
                                className={`rounded-md border px-2 py-0.5 text-[8.5px] font-bold flex items-center justify-between gap-1 ${
                                  expStock.missingStockCount > 0
                                    ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                                    : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                                }`}
                              >
                                <span className="truncate">
                                  {expStock.missingStockCount > 0
                                    ? bi(
                                        `⚠ ${expStock.missingStockCount} yedek parça eksik (Tazminat riski)`,
                                        `⚠ ${expStock.missingStockCount} spare part missing (Damage risk)`
                                      )
                                    : bi(
                                        '✓ Parça stokta · Tezgâhta el işçiliği %0 kaza riski',
                                        '✓ Part stocked · Hands-on bench repair 0% accident risk'
                                      )}
                                </span>
                                <span className="font-mono shrink-0">
                                  {bi(`Risk %${miniRiskPct}`, `Risk ${miniRiskPct}%`)}
                                </span>
                              </div>
                            );
                          })()}
                          <button
                            type="button"
                            disabled={cash < partCost}
                            onClick={() => onExpressRepairMini(expressPartQuality)}
                            className="w-full rounded-xl bg-amber-500 py-2 px-2 text-center text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer"
                          >
                            <div className="inline-flex items-center justify-center gap-1 text-responsive font-extrabold">
                              <Wrench className="w-3.5 h-3.5" />
                              {bi('Tezgâhta Onar (El İşçiliği)', 'Bench Hands-On Repair')} · {formatTRY(partCost)}
                            </div>
                          </button>
                          {hasMasterTech && (
                            <button
                              type="button"
                              disabled={cash < partCost}
                              onClick={onDelegateExpressRepair}
                              className="w-full inline-flex items-center justify-center gap-1 rounded-xl border border-sky-400/35 bg-sky-500/15 py-1 text-responsive-sm font-bold text-sky-200 cursor-pointer"
                            >
                              <UserCog className="w-3.5 h-3.5" />
                              {bi('Hasan Ustaya Devret', 'Delegate to Hasan')} ({formatTRY(partCost)})
                            </button>
                          )}
                          <div className="grid grid-cols-2 gap-1">
                            {onIssueRepairTicket && (
                              <button
                                type="button"
                                onClick={() => onIssueRepairTicket(expressPartQuality)}
                                className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/15 py-1.5 px-1.5 text-[9.5px] font-extrabold text-sky-200 hover:bg-sky-500/25 cursor-pointer whitespace-nowrap truncate"
                              >
                                <Ticket className="w-3 h-3 shrink-0" />
                                <span>{bi('Emanet Fişi (Yarın)', 'Ticket (Next Day)')}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={onDismiss}
                              className={`${
                                onIssueRepairTicket ? '' : 'col-span-2'
                              } rounded-lg border border-white/10 bg-[#1D2634] py-1.5 text-responsive-sm font-bold text-slate-300 cursor-pointer`}
                            >
                              {bi('Reddet', 'Decline')}
                            </button>
                          </div>
                        </div>
                      </>
                    );
                  })()}

                  {encounter.type === 'TICKET_PICKUP' && (() => {
                    const ticket = repairTickets.find(
                      (t) => t.id === encounter.repairTicketId
                    );
                    const isReady = ticket?.status === 'READY';
                    const payout = ticket?.agreedPayout ?? encounter.customerPrice;
                    const lateDiscountPayout = roundPrice(payout * 0.85);
                    const extendPayout = roundPrice(payout * 0.75);
                    const rushPartCost = ticket?.partCost ?? 800;
                    return (
                      <div className="space-y-2 tabular-nums">
                        <div
                          className={`rounded-xl border p-2 text-center ${
                            isReady
                              ? 'border-emerald-400/35 bg-emerald-500/12'
                              : 'border-amber-400/35 bg-amber-500/12'
                          }`}
                        >
                          <div className="text-responsive-sm font-bold text-slate-200">
                            {ticket?.ticketCode ?? '#EMN'} ·{' '}
                            {isReady
                              ? bi('Zamanında Hazır ✓', 'Ready On Time ✓')
                              : bi('Rafta Bekliyor!', 'Still Unrepaired!')}
                          </div>
                          <div className="font-mono text-responsive-title font-extrabold text-emerald-300">
                            +{formatTRY(isReady ? payout + 450 : payout)}
                          </div>
                          {isReady && (
                            <div className="text-[9.5px] text-emerald-200 font-semibold">
                              {bi('(+450₺ zamanında teslim güven bonusu dahil)', `(Includes +${formatTRY(450, 'en')} on-time trust bonus)`)}
                            </div>
                          )}
                        </div>

                        {isReady ? (
                          <button
                            type="button"
                            onClick={() => onResolveTicketPickup?.('DELIVER')}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 px-3 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>
                              {bi(
                                `Teslim Et & Tahsil Et (+${formatTRY(payout + 450)})`,
                                `Deliver & Collect (+${formatTRY(payout + 450)})`
                              )}
                            </span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={cash < rushPartCost}
                              onClick={() => onResolveTicketPickup?.('RUSH_REPAIR')}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2 px-2 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer"
                            >
                              <Zap className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {bi(
                                  `Şimdi Tezgâhta Onar (${formatTRY(lateDiscountPayout)} · -%15)`,
                                  `Rush Fix Now (${formatTRY(lateDiscountPayout)} · -15%)`
                                )}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveTicketPickup?.('EXTEND_DISCOUNT')}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 py-1.5 px-2 text-[10.5px] font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                            >
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {bi(
                                  `-%25 İndirimle Yarına Ertele (${formatTRY(extendPayout)})`,
                                  `Delay to Tomorrow -25% (${formatTRY(extendPayout)})`
                                )}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveTicketPickup?.('RETURN_UNFIXED')}
                              className="w-full rounded-xl border border-rose-500/35 bg-rose-500/15 py-1.5 text-[10.5px] font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                            >
                              {bi('Onarmadan İade Et (-0.20★)', 'Return Unfixed (-0.20★)')}
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })()}

                  {encounter.type === 'BULK_AUCTION' && (
                    <>
                      <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-center">
                        <div className="text-responsive-sm text-amber-200">
                          {bi('Koli Fiyatı', 'Lot Price')}
                        </div>
                        <div className="font-mono text-responsive-title font-extrabold text-amber-300">
                          {formatTRY(encounter.customerPrice)}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          disabled={cash < encounter.customerPrice}
                          onClick={onAcceptBulkAuction}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2 text-responsive font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer"
                        >
                          <Gavel className="w-3.5 h-3.5" />
                          {bi('Koliyi Satın Al', 'Buy Mystery Lot')}
                        </button>
                        <button
                          type="button"
                          onClick={onDismiss}
                          className="w-full rounded-lg border border-white/10 bg-[#1D2634] py-1.5 text-responsive font-bold text-slate-300 cursor-pointer"
                        >
                          {bi('Risk Alma · Geç', 'Skip Lot')}
                        </button>
                      </div>
                    </>
                  )}

                  {encounter.type === 'WARRANTY_CLAIM' && (() => {
                    const repairCost =
                      encounter.warrantyRepairCost ?? encounter.customerPrice;
                    const refundCost = encounter.warrantyRefundCost ?? 1500;
                    return (
                      <div className="space-y-2 tabular-nums">
                        <button
                          type="button"
                          disabled={cash < repairCost}
                          onClick={() => onResolveWarranty('REPAIR')}
                          className="w-full rounded-xl bg-emerald-500 py-2 text-responsive font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-35 cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5 inline mr-1" />
                          {bi('Tezgâhta Ücretsiz Onar', 'Bench Free Warranty Repair')} ({formatTRY(repairCost)})
                        </button>
                        <button
                          type="button"
                          disabled={cash < refundCost}
                          onClick={() => onResolveWarranty('REFUND')}
                          className="w-full rounded-xl border border-amber-400/35 bg-amber-500/15 py-2 text-responsive font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-35 cursor-pointer"
                        >
                          {bi('Kısmi Nakit İade', 'Partial Cash Refund')} ({formatTRY(refundCost)})
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveWarranty('REJECT')}
                          className="w-full rounded-xl border border-rose-500/35 bg-rose-500/15 py-1.5 text-responsive font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                        >
                          {bi('Reddet (-İtibar)', 'Reject (-Rep)')}
                        </button>
                      </div>
                    );
                  })()}

                  {encounter.type === 'DATA_RECOVERY' && encounter.dataRecoveryJob && (() => {
                    const swCost = encounter.dataRecoveryJob.softwareCost || 850;
                    const swPct = Math.round(
                      encounter.dataRecoveryJob.softwareSuccessRate * 100
                    );
                    return (
                      <div className="space-y-2 tabular-nums">
                        <button
                          type="button"
                          disabled={cash < swCost}
                          onClick={() => {
                            soundFX.playClick();
                            setRecoveryStationMode('SOFTWARE');
                          }}
                          className="w-full min-h-[34px] rounded-xl bg-sky-500 py-2 px-3 text-responsive font-extrabold text-slate-950 hover:bg-sky-400 active:scale-[0.98] disabled:opacity-35 transition-all cursor-pointer touch-manipulation"
                        >
                          {bi(
                            `USB Yazılım İstasyonu — Teşhis & Kurtar (${formatTRY(swCost)} · %${swPct})`,
                            `USB Software Station — Diagnose & Recover (${formatTRY(swCost)} · ${swPct}%)`
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={cash < encounter.dataRecoveryJob.cleanRoomCost}
                          onClick={() => {
                            soundFX.playClick();
                            setRecoveryStationMode('CLEAN_ROOM');
                          }}
                          className="w-full min-h-[34px] rounded-xl bg-emerald-500 py-2 px-3 text-responsive font-extrabold text-slate-950 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-35 transition-all cursor-pointer touch-manipulation"
                        >
                          {bi(
                            `Temiz Oda Lab — BGA Çip Okuma (${formatTRY(encounter.dataRecoveryJob.cleanRoomCost)} · %91–99)`,
                            `Clean Room Lab — BGA Chip-Off (${formatTRY(encounter.dataRecoveryJob.cleanRoomCost)} · 91–99%)`
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onDismiss}
                          className="w-full min-h-[32px] rounded-lg border border-white/10 bg-[#1D2634] py-1.5 text-responsive font-bold text-slate-300 hover:bg-[#253244] cursor-pointer touch-manipulation"
                        >
                          {bi('İade Et · Geç', 'Decline')}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHYSICAL HANDS-ON INSPECTION WORKBENCH MODAL */}
      {showLoupeModal &&
        (encounter.type === 'SELLER' ||
          (encounter.type === 'TRADE_IN' && Boolean(encounter.tradeInDevice))) && (
          <PhysicalInspectModal
            device={inspectedTarget}
            initialCategory={loupeInitialCategory}
            onInspectZone={(cat) => onInspect(cat, true)}
            onPhysicalCompleteBonus={onPhysicalInspectBonus}
            onClose={() => {
              setShowLoupeModal(false);
              setLoupeInitialCategory(undefined);
            }}
          />
        )}

      {/* INTERACTIVE SOFTWARE & CLEAN ROOM DATA RECOVERY MODAL */}
      {recoveryStationMode &&
        encounter.type === 'DATA_RECOVERY' &&
        encounter.dataRecoveryJob && (
          <SoftwareRecoveryModal
            device={encounter.device}
            job={encounter.dataRecoveryJob}
            softwareCost={encounter.dataRecoveryJob.softwareCost || 850}
            stationMode={recoveryStationMode}
            onCancel={() => setRecoveryStationMode(null)}
            onComplete={(succeeded, _note, meta) => {
              const resolvedMode = recoveryStationMode;
              setRecoveryStationMode(null);
              onResolveDataRecovery(resolvedMode, succeeded, meta);
            }}
          />
        )}
      {/* ESNAF ONARIM & ORİJİNALLİK RAPORU DIALOG (BUYER / TRADE-IN) */}
      {showEsnafReportModal &&
        encounter &&
        (encounter.type === 'BUYER' || encounter.type === 'TRADE_IN') && (
          <EsnafReportModal
            device={encounter.device}
            customerName={encounter.customerName}
            alreadyDisclosed={Boolean(encounter.buyerDisclosed)}
            canDisclose={
              encounter.outcome === 'ACTIVE' &&
              Boolean(onDiscloseBuyer) &&
              ((encounter.device.repairedDefects?.length ?? 0) > 0 ||
                encounter.device.defects.length > 0 ||
                encounter.device.imeiStatus === 'UNREGISTERED_OVERSEAS')
            }
            onDiscloseAndPresent={() => {
              if (onDiscloseBuyer) onDiscloseBuyer();
            }}
            onClose={() => setShowEsnafReportModal(false)}
          />
        )}

      {/* LIVE PRICING & TRADE-IN LOGIC EXPLANATION OVERLAY */}
      {showPricingGuideModal && dealGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3"
          onClick={() => setShowPricingGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121924] p-4 shadow-2xl space-y-3 text-slate-100 tabular-nums"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Scale className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm font-extrabold text-slate-50 truncate">
                  {dealGuide.mode === 'TRADE_IN'
                    ? bi('Takas Fiyat & Kârlılık Mantığı', 'Trade-In Pricing & Profit Guide')
                    : dealGuide.mode === 'SELLER'
                    ? bi('Telefon Alım & Kâr Mantığı', 'Buyback Pricing & Profit Guide')
                    : bi('Vitrin Satış & Kâr Mantığı', 'Showcase Sale & Profit Guide')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPricingGuideModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label={bi('Kapat', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {dealGuide.mode === 'SELLER' && (
              <div className="space-y-2 text-xs">
                <div className="space-y-1 rounded-xl border border-white/10 bg-[#0B1018] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('1. Haliyle Piyasa Değeri', '1. Current Market Value')}
                    </span>
                    <span className="font-mono font-bold text-slate-100">
                      {formatTRY(dealGuide.marketVal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('2. Tamir Sonrası Piyasa Değeri', '2. Post-Repair Market Value')}
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {formatTRY(dealGuide.postRepairVal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('3. Tahmini Tamir Masrafı', '3. Est. Repair Cost')}
                    </span>
                    <span className="font-mono font-bold text-rose-300">
                      -{formatTRY(dealGuide.repairCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('4. Senin Alış Teklifin', '4. Your Buy Offer')}
                    </span>
                    <span className="font-mono font-bold text-slate-100">
                      -{formatTRY(offerPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                    <span className="font-bold text-slate-200">
                      {bi('Tahmini Net Kâr', 'Est. Net Profit')}
                    </span>
                    <span
                      className={`font-mono font-extrabold ${
                        dealGuide.estProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {dealGuide.estProfit >= 0 ? '+' : ''}
                      {formatTRY(dealGuide.estProfit)} ({dealGuide.marginPct >= 0 ? '+' : ''}%{dealGuide.marginPct})
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {bi(
                    'Cihazı tamirli değerinden ve masrafından ne kadar ucuza alırsan o kadar çok kazanırsın. İncelemede gizli arıza yakalarsan "Koz Vur" ile fiyatı düşür.',
                    'The further below post-repair value (minus repair cost) you buy, the higher your profit. Find hidden defects and use Leverage to lower the asking price.'
                  )}
                </p>
              </div>
            )}

            {dealGuide.mode === 'BUYER' && (
              <div className="space-y-2 text-xs">
                <div className="space-y-1 rounded-xl border border-white/10 bg-[#0B1018] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('1. Cihazın Piyasa Değeri', '1. Device Market Value')}
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {formatTRY(dealGuide.marketVal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('2. Senin Maliyetin (Alış + Tamir)', '2. Your Cost (Buy + Repair)')}
                    </span>
                    <span className="font-mono font-bold text-slate-300">
                      -{formatTRY(dealGuide.costBasis)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('3. İstediğin Satış Fiyatı', '3. Your Selling Offer')}
                    </span>
                    <span className="font-mono font-bold text-slate-100">
                      +{formatTRY(offerPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('Piyasa Farkı', 'Diff vs Market')}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        dealGuide.marketGap >= 0 ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {dealGuide.marketGap >= 0 ? '+' : ''}
                      {formatTRY(dealGuide.marketGap)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                    <span className="font-bold text-slate-200">
                      {bi('Tahmini Net Kâr', 'Est. Net Profit')}
                    </span>
                    <span
                      className={`font-mono font-extrabold ${
                        dealGuide.estProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {dealGuide.estProfit >= 0 ? '+' : ''}
                      {formatTRY(dealGuide.estProfit)} ({dealGuide.marginPct >= 0 ? '+' : ''}%{dealGuide.marginPct})
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {bi(
                    'Maliyetin üzerinde sattığın her tutar kârdır. Piyasa değerinin çok üstüne çıkarsan müşteri direnci artar; Çay veya Övgü ile ikna edebilirsin.',
                    'Any sale above your total cost is profit. Asking far above market value raises customer resistance—use Tea or Pitch to close higher.'
                  )}
                </p>
              </div>
            )}

            {dealGuide.mode === 'TRADE_IN' && encounter.tradeInDevice && (
              <div className="space-y-2 text-xs">
                <div className="space-y-1 rounded-xl border border-white/10 bg-[#0B1018] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('1. Verdiğin Cihaz (Maliyet)', '1. Showcase Out (Your Cost)')}
                    </span>
                    <span className="font-mono font-bold text-rose-300">
                      -{formatTRY(dealGuide.givenCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('2. Gelen Eski Cihaz (Takas Değeri)', '2. Incoming Phone (Trade Value)')}
                    </span>
                    <span className="font-mono font-bold text-sky-300">
                      +~{formatTRY(dealGuide.estTradeBookVal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('3. Müşterinin Ödediği Nakit Fark', '3. Cash Diff Paid by Customer')}
                    </span>
                    <span className="font-mono font-bold text-emerald-300">
                      +{formatTRY(offerPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">
                      {bi('Piyasa Kıyas Farkı', 'Market Value Balance')}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        dealGuide.marketGap >= 0 ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {dealGuide.marketGap >= 0 ? '+' : ''}
                      {formatTRY(dealGuide.marketGap)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                    <span className="font-bold text-slate-200">
                      {bi('Tahmini Net Sonuç', 'Est. Net Result')}
                    </span>
                    <span
                      className={`font-mono font-extrabold ${
                        dealGuide.estProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {dealGuide.estProfit >= 0 ? '+' : ''}
                      {formatTRY(dealGuide.estProfit)} ({dealGuide.marginPct >= 0 ? '+' : ''}%{dealGuide.marginPct})
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {bi(
                    'Takasta parayı sen ödemezsin: vitrin cihazını verir, karşılığında müşterinin eski telefonunu + üstüne nakit farkı alırsın. Eski cihazda arıza yakalarsan "Koz Vur" ile daha yüksek nakit fark iste!',
                    'In a trade-in you do not pay cash: you give your showcase phone and receive their old phone plus cash on top. Inspect their device and use Leverage on defects to demand more cash!'
                  )}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowPricingGuideModal(false)}
              className="w-full rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer transition-colors"
            >
              {bi('Anladım', 'Got It')}
            </button>
          </div>
        </div>
      )}

      {/* Day-Based Installment & Vade Farkı Selector Modal */}
      {showInstallmentModal &&
        encounter &&
        (encounter.type === 'BUYER' || encounter.type === 'TRADE_IN') &&
        !encounter.posAccepted && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3"
            onClick={() => setShowInstallmentModal(false)}
          >
            <div
              className="w-full max-w-2xl rounded-2xl border border-emerald-400/35 bg-[#121923] p-3.5 shadow-2xl space-y-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-50 leading-tight truncate">
                      {bi('Taksit & Vade Farkı Planı Seç', 'Select Installment & Term Surcharge')}
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-tight truncate">
                      {bi(
                        `Mevcut teklif ${formatTRY(encounter.customerPrice)} · Gün sayısı arttıkça vade farkı artar · POS: %${hasSmartPos ? '0' : '5'}`,
                        `Current offer ${formatTRY(encounter.customerPrice)} · Longer term adds higher surcharge · POS: ${hasSmartPos ? '0' : '5'}%`
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallmentModal(false)}
                  className="rounded-lg border border-white/10 bg-[#1B2432] p-1 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
                {INSTALLMENT_PLAN_OPTIONS.map((plan) => {
                  const goodwillExtra = encounter.wantsInstallment ? 0.02 : 0;
                  const maxAllowed = Math.max(
                    encounter.device.askingPrice,
                    roundPrice(encounter.device.askingPrice * (1 + plan.vadeRate + 0.06))
                  );
                  const projectedTotal = Math.max(
                    encounter.customerPrice,
                    Math.min(
                      maxAllowed,
                      roundPrice(encounter.customerPrice * (1 + plan.vadeRate + goodwillExtra))
                    )
                  );
                  const vadeAdded = Math.max(0, projectedTotal - encounter.customerPrice);
                  const split = computeInstallmentSplit(
                    projectedTotal,
                    plan.days,
                    plan.downRatio
                  );
                  return (
                    <button
                      key={plan.days}
                      type="button"
                      onClick={() => {
                        setShowInstallmentModal(false);
                        onAcceptPosInstallment(plan.days);
                      }}
                      className="group flex flex-col justify-between rounded-xl border border-emerald-400/30 bg-[#0D131C] p-2.5 text-left hover:border-emerald-300 hover:bg-emerald-500/12 transition-all cursor-pointer touch-manipulation"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-slate-50">
                            {bi(plan.labelTr, plan.labelEn)}
                          </span>
                          <span className="rounded bg-emerald-400/20 border border-emerald-400/40 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-emerald-300">
                            +%{plan.vadePct}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          {bi(plan.descTr, plan.descEn)}
                        </p>
                        <div className="rounded-lg border border-white/8 bg-[#141D2A] p-1.5 space-y-1 text-[10px]">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-slate-400">{bi('Vadeli', 'New Offer')}</span>
                            <span className="font-mono font-extrabold text-emerald-300">
                              {formatTRY(projectedTotal)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-slate-400">{bi('Vade Farkı', 'Surcharge')}</span>
                            <span className="font-mono font-bold text-amber-300">
                              +{formatTRY(vadeAdded)}
                            </span>
                          </div>
                          <div className="border-t border-white/8 pt-1 flex items-center justify-between gap-1">
                            <span className="text-slate-400">
                              {bi(`Peşin (%${plan.downPct})`, `Down (${plan.downPct}%)`)}
                            </span>
                            <span className="font-mono font-bold text-slate-100">
                              {formatTRY(split.downCash)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-slate-400">
                              {split.payoutDays} {bi('gün', 'days')}
                            </span>
                            <span className="font-mono font-bold text-sky-300">
                              {formatTRY(split.dailyAmount)}/{bi('gün', 'd')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 w-full rounded-lg bg-emerald-500/20 border border-emerald-400/40 py-1 text-center text-[10.5px] font-extrabold text-emerald-200 group-hover:bg-emerald-400 group-hover:text-slate-950 transition-colors">
                        {bi(`${plan.days} Gün Seç`, `Pick ${plan.days}d`)}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-400 pt-0.5">
                <span>
                  {bi(
                    '💡 Peşinat anında kasaya girer; kalan taksitler her sabah otomatik tahsil edilir.',
                    '💡 Down payment enters cash immediately; remaining installments collect automatically each morning.'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setShowInstallmentModal(false)}
                  className="shrink-0 rounded-lg border border-white/12 bg-[#1A2433] px-3 py-1 text-[11px] font-bold text-slate-200 hover:bg-[#233146] cursor-pointer"
                >
                  {bi('Vazgeç', 'Cancel')}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};
