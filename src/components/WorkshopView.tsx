import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderOpen,
  Handshake,
  Layers,
  Lock,
  PackagePlus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Ticket,
  TrendingDown,
  UserCog,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  ACCESSORY_CATALOG,
  COSMETIC_DETAIL_COST,
  DEFECT_CATALOG,
  PART_QUALITY_SPECS,
  SHOWCASE_UPGRADE_MAX_LEVEL,
} from '../game/catalog';
import {
  calculateMarketValue,
  calculateMasterDelegateCost,
  formatTRY,
  getConditionInfo,
  getDaysUntilNewYearImeiReset,
  getListingDemand,
  getMasterTechSpecs,
  getMultiRepairCost,
  getNeighborBorrowPartCost,
  getQuickRepairExpressFee,
  getRepairAccidentRiskChance,
  getRepairCostWithStock,
  getScrapSaleValue,
  getShowcaseCapacity,
  getSparePartForDefect,
  getStockAgingInfo,
  hasAccessoryLicense,
  isAccessoryUnlocked,
  roundPrice,
} from '../game/engine';
import {
  getLocalizedAccessory,
  getLocalizedDefect,
  useLanguage,
} from '../game/i18n';
import {
  AccessoryId,
  AccessoryStockItem,
  DailyMarketEvent,
  DefectId,
  LegacyPathId,
  MarketSupplyWave,
  PartQualityTier,
  PhoneDevice,
  PrestigePerkId,
  RepairTicket,
  ShopTier,
  SparePartId,
  SpecialCustomerOrder,
  CorporateFleetOrder,
  StaffId,
  StaffRepairJob,
  UpgradeId,
} from '../game/types';
import { PhoneInspectSVG, PhoneModelThumb } from './PhoneInspectSVG';
import { AccessoryProductArt } from './VisualShowcaseArt';

const PART_QUALITY_ORDER: PartQualityTier[] = [
  'AFTERMARKET',
  'OEM_PULLED',
  'GENUINE_SERVICE',
];

interface WorkshopViewProps {
  inventory: PhoneDevice[];
  repairTickets?: RepairTicket[];
  accessories: Record<AccessoryId, AccessoryStockItem>;
  cash: number;
  currentDay: number;
  shopTier: ShopTier;
  showcaseUpgradeLevel: number;
  shopLevel: number;
  legacyPath: LegacyPathId;
  upgrades: UpgradeId[];
  hiredStaff: StaffId[];
  staffLevels: Record<StaffId, number>;
  staffRepairQueue: StaffRepairJob[];
  dailyNews: DailyMarketEvent;
  marketSupplyWave?: MarketSupplyWave | null;
  fxRate?: number;
  specialOrders?: SpecialCustomerOrder[];
  onFulfillSpecialOrder?: (orderId: string, phoneUid: string) => void;
  corporateOrders?: CorporateFleetOrder[];
  onDeliverToCorporateOrder?: (orderId: string, phoneUid: string) => void;
  onUnlockInventoryPhone?: (phoneUid: string) => void;
  spareParts?: Record<SparePartId, number>;
  prestigePerks?: PrestigePerkId[];
  onBuySparePart?: (partId: SparePartId, qty: 1 | 5, expressDelivery?: boolean) => void;
  onBorrowNeighborPart?: (partId: SparePartId) => void;
  neighborPartsBorrowedToday?: number;
  onQuickRepairDefects: (
    phoneUid: string,
    defectIds: DefectId[],
    external: boolean,
    partQuality?: PartQualityTier
  ) => void;
  onStartMiniRepair: (
    phone: PhoneDevice,
    defectIds: DefectId[],
    cost: number,
    partQuality?: PartQualityTier
  ) => void;
  onDelegateRepairToMaster: (phoneUid: string, defectIds: DefectId[]) => void;
  onCosmeticDetailPhone?: (phoneUid: string) => void;
  onStartTicketMiniRepair?: (
    ticketId: string,
    partQuality: PartQualityTier
  ) => void;
  onQuickRepairTicket?: (
    ticketId: string,
    partQuality: PartQualityTier
  ) => void;
  onAddBoxKit: (phoneUid: string) => void;
  onAttachAccessoryBundle: (phoneUid: string, accessoryId: AccessoryId) => void;
  onDetachAccessoryBundle: (phoneUid: string, accessoryId: AccessoryId) => void;
  onUpdateListing: (
    phoneUid: string,
    listed: boolean,
    askingPrice: number
  ) => void;
  onScrapSellPhone: (phoneUid: string) => void;
  complaintCount?: number;
  onOpenComplaintArchive?: () => void;
  onBackToCounter: () => void;
  onGoToUpgrades: () => void;
}

export const BOX_KIT_COST = 600;

export const WorkshopView: React.FC<WorkshopViewProps> = ({
  inventory,
  repairTickets = [],
  accessories,
  cash,
  currentDay,
  shopTier,
  showcaseUpgradeLevel,
  shopLevel,
  legacyPath,
  upgrades,
  hiredStaff,
  staffLevels,
  staffRepairQueue,
  dailyNews,
  marketSupplyWave,
  fxRate,
  specialOrders = [],
  onFulfillSpecialOrder,
  corporateOrders = [],
  onDeliverToCorporateOrder,
  onUnlockInventoryPhone,
  spareParts,
  prestigePerks,
  onBuySparePart,
  onBorrowNeighborPart,
  neighborPartsBorrowedToday = 0,
  onQuickRepairDefects,
  onStartMiniRepair,
  onDelegateRepairToMaster,
  onCosmeticDetailPhone,
  onStartTicketMiniRepair,
  onQuickRepairTicket,
  onAddBoxKit,
  onAttachAccessoryBundle,
  onDetachAccessoryBundle,
  onUpdateListing,
  onScrapSellPhone,
  complaintCount = 0,
  onOpenComplaintArchive,
  onBackToCounter,
  onGoToUpgrades,
}) => {
  const { lang, bi } = useLanguage();
  const activeTickets = repairTickets.filter(
    (t) => t.status === 'PENDING_REPAIR' || t.status === 'READY'
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(
    inventory[0]?.uid ?? null
  );
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    activeTickets[0]?.id ?? null
  );
  const [listFilter, setListFilter] = useState<
    'ALL' | 'REPAIR' | 'LISTED' | 'TICKETS'
  >(() => (inventory.length === 0 && activeTickets.length > 0 ? 'TICKETS' : 'ALL'));
  const [invPage, setInvPage] = useState(0);
  const [priceDraft, setPriceDraft] = useState<number>(0);
  const [selectedPartQuality, setSelectedPartQuality] =
    useState<PartQualityTier>('OEM_PULLED');

  const selected =
    inventory.find((p) => p.uid === selectedUid) ?? inventory[0] ?? null;
  const selectedTicket =
    activeTickets.find((t) => t.id === selectedTicketId) ??
    activeTickets[0] ??
    null;

  useEffect(() => {
    if (!selected) return;
    if (selected.uid !== selectedUid) {
      setSelectedUid(selected.uid);
    }
    const fair = calculateMarketValue(
      selected,
      false,
      dailyNews,
      upgrades,
      currentDay,
      marketSupplyWave,
      fxRate
    );
    setPriceDraft(
      selected.askingPrice > 0
        ? selected.askingPrice
        : roundPrice(fair * 1.12)
    );
  }, [selected?.uid, selected?.askingPrice, selected?.defects.length, fxRate]);

  const listedCount = inventory.filter((p) => p.listedForSale).length;
  const repairNeededCount = inventory.filter(
    (p) => p.defects.some((d) => DEFECT_CATALOG[d].repairable)
  ).length;
  const maxShowcase = getShowcaseCapacity(shopTier, upgrades, showcaseUpgradeLevel);
  const filteredInventory = inventory.filter((p) => {
    if (listFilter === 'LISTED') return p.listedForSale;
    if (listFilter === 'REPAIR') {
      return p.defects.some((d) => DEFECT_CATALOG[d].repairable);
    }
    return true;
  });
  const INV_PER_PAGE = 4;
  const waitingTicketCount = activeTickets.filter((t) => t.status === 'PENDING_REPAIR').length;
  const isTicketMode = listFilter === 'TICKETS';
  const totalInvPages = isTicketMode
    ? Math.max(1, Math.ceil(activeTickets.length / INV_PER_PAGE))
    : Math.max(1, Math.ceil(filteredInventory.length / INV_PER_PAGE));
  const safeInvPage = Math.min(invPage, totalInvPages - 1);
  const visibleInventory = filteredInventory.slice(
    safeInvPage * INV_PER_PAGE,
    safeInvPage * INV_PER_PAGE + INV_PER_PAGE
  );
  const visibleTickets = activeTickets.slice(
    safeInvPage * INV_PER_PAGE,
    safeInvPage * INV_PER_PAGE + INV_PER_PAGE
  );
  const totalInventoryValue = inventory.reduce(
    (sum, p) =>
      sum +
      calculateMarketValue(
        p,
        false,
        dailyNews,
        upgrades,
        currentDay,
        marketSupplyWave,
        fxRate
      ),
    0
  );

  const hasRepairBench = upgrades.includes('repair_bench');
  const hasMasterTech = hiredStaff.includes('master_tech');
  const masterLevel = staffLevels?.master_tech ?? 1;
  const masterSpecs = getMasterTechSpecs(masterLevel, upgrades);

  if (!selected && activeTickets.length === 0) {
    return (
      <div className="flex-1 h-full min-h-0 flex flex-col items-center justify-center p-4 text-center bg-[#0F141B] overflow-hidden">
        <Wrench className="w-8 h-8 text-slate-600 mb-2" />
        <h2 className="font-display text-sm font-bold text-slate-100">
          {bi('Atölye & Vitrin Boş', 'Workshop & Showcase Empty')}
        </h2>
        <p className="text-[10.5px] text-slate-400 mt-1 max-w-sm">
          {bi(
            'Tezgahta müşterilerden 2. el telefon satın al; burada tamir edip aksesuar kombiniyle vitrine koy.',
            'Buy 2nd-hand phones from customers at the counter, repair them here, and list them on your showcase.'
          )}
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          {onOpenComplaintArchive && (
            <button
              type="button"
              onClick={onOpenComplaintArchive}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-[10.5px] font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              {bi('Şikayet & Garanti Dosyası', 'Complaints & Warranties')}
              {complaintCount > 0 ? ` (${complaintCount})` : ''}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCounter}
            className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            ← {bi('Tezgaha Dön', 'Back to Counter')}
          </button>
        </div>
      </div>
    );
  }

  const partSpec = PART_QUALITY_SPECS[selectedPartQuality];
  const fairValue = selected
    ? calculateMarketValue(
        selected,
        false,
        dailyNews,
        upgrades,
        currentDay,
        marketSupplyWave,
        fxRate
      )
    : 0;
  const condition = selected
    ? getConditionInfo(selected, false)
    : { label: '-', score: 0, tone: 'neutral' as const };
  const aging = selected
    ? getStockAgingInfo(selected, currentDay)
    : { ageDays: 0, label: null };
  const repairableDefects = selected
    ? selected.defects.filter((d) => DEFECT_CATALOG[d].repairable)
    : [];
  const stockCalc = getRepairCostWithStock(
    repairableDefects,
    spareParts,
    upgrades,
    dailyNews,
    false,
    shopLevel,
    legacyPath,
    prestigePerks
  );
  const inHouseCost =
    stockCalc.cashCost > 0
      ? Math.max(100, Math.round((stockCalc.cashCost * partSpec.costMultiplier) / 50) * 50)
      : 0;
  const rawOutsourceCost = getMultiRepairCost(
    repairableDefects,
    upgrades,
    dailyNews,
    true,
    shopLevel,
    legacyPath,
    prestigePerks
  );
  const outsourceCost = Math.max(
    150,
    Math.round((rawOutsourceCost * partSpec.costMultiplier) / 50) * 50
  );
  const masterCost = calculateMasterDelegateCost(
    stockCalc.cashCost > 0 ? stockCalc.cashCost : stockCalc.baseCost,
    masterLevel,
    upgrades
  );
  const staffJob = selected
    ? staffRepairQueue.find((j) => j.phoneUid === selected.uid)
    : undefined;

  const minAsk = roundPrice(Math.max(1000, fairValue * 0.8));
  const maxAsk = roundPrice(Math.max(minAsk + 1000, fairValue * 1.45));
  const draftDevice = selected
    ? { ...selected, askingPrice: priceDraft }
    : null;
  const demand = draftDevice
    ? getListingDemand(draftDevice, dailyNews, upgrades, marketSupplyWave)
    : { label: '-', tone: 'neutral' as const };
  const totalInvested = selected
    ? selected.purchasePrice +
      selected.repairSpend +
      (selected.isConsigned ? selected.consignmentOwnerCost ?? 0 : 0)
    : 0;
  const estProfit = priceDraft - totalInvested;
  const scrapValue = selected
    ? getScrapSaleValue(selected, dailyNews, upgrades, currentDay)
    : 0;
  const bundledList = selected?.bundledAccessories ?? [];

  const canListMore = selected
    ? selected.listedForSale || listedCount < maxShowcase
    : false;

  return (
    <div className="flex-1 h-full min-h-0 grid grid-cols-12 gap-1.5 [@media(min-height:560px)]:gap-2 p-1.5 [@media(min-height:560px)]:p-2 overflow-hidden bg-[#0F141B]">
      {/* LEFT INVENTORY PANEL — STRICT ZERO-SCROLL 4-SLOT PAGINATED LIST */}
      <aside className="col-span-4 lg:col-span-3 flex flex-col h-full min-h-0 rounded-xl border border-white/10 bg-[#151D28] p-1.5 [@media(min-height:560px)]:p-2 overflow-hidden">
        <div className="shrink-0 flex flex-col gap-1 pb-1 border-b border-white/8">
          <div className="flex items-center justify-between gap-1">
            <div className="text-responsive font-bold text-slate-100 truncate">
              {bi('Stok & Vitrin', 'Stock & Shelf')} ({inventory.length})
            </div>
            <button
              type="button"
              onClick={onBackToCounter}
              className="shrink-0 rounded-md border border-white/15 bg-[#1E2836] px-1.5 py-0.5 text-responsive-sm font-bold text-slate-100 hover:bg-[#28364A] whitespace-nowrap cursor-pointer"
            >
              ← {bi('Tezgah', 'Counter')}
            </button>
          </div>
          <div className="flex items-center justify-between gap-1">
            <div className="text-responsive-sm font-mono text-slate-400 truncate">
              {bi('Vitrin', 'Shelf')}:{' '}
              <strong className="text-amber-300">
                {listedCount}/{maxShowcase}
              </strong>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {onOpenComplaintArchive && (
                <button
                  type="button"
                  onClick={onOpenComplaintArchive}
                  title={bi('Müşteri Şikayet Dosyası & Garanti Arşivi', 'Customer Complaint File & Warranties')}
                  className="inline-flex items-center gap-0.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-bold text-rose-200 hover:bg-rose-500/25 whitespace-nowrap cursor-pointer"
                >
                  <FolderOpen className="w-2.5 h-2.5 shrink-0" />
                  <span>{bi('Dosya', 'File')}</span>
                  {complaintCount > 0 && (
                    <span className="font-mono text-amber-300">{complaintCount}</span>
                  )}
                </button>
              )}
              {showcaseUpgradeLevel < SHOWCASE_UPGRADE_MAX_LEVEL && (
                <button
                  type="button"
                  onClick={onGoToUpgrades}
                  className="rounded-md border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 hover:bg-amber-500/25 whitespace-nowrap cursor-pointer"
                >
                  {bi('Raf +', 'Rack +')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Active Special Customer Order (Özel Model Siparişi) Banner */}
        {specialOrders.length > 0 && (() => {
          const ord = specialOrders[0];
          const matchPhone = inventory.find(
            (p) =>
              p.specId === ord.specId &&
              p.defects.length === 0 &&
              p.batteryHealth >= ord.minBattery &&
              !p.assignedToStaff
          );
          const daysLeft = Math.max(0, ord.expiresDay - currentDay);
          return (
            <div
              className={`shrink-0 mt-1 rounded-lg border px-1.5 py-1 text-[9px] leading-tight ${
                matchPhone
                  ? 'border-emerald-400/60 bg-emerald-500/15'
                  : 'border-amber-400/35 bg-amber-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-extrabold text-amber-200 truncate">
                  📋 {bi('Özel Sipariş', 'Special Order')}: {ord.brand} {ord.model}
                </span>
                <span className="font-mono font-bold text-emerald-300 shrink-0">
                  +%{ord.bonusPct} · {daysLeft}g
                </span>
              </div>
              <div className="text-[8.5px] text-slate-300 truncate mt-0.5">
                {ord.customerName} · {bi(`Kusursuz, Pil ≥%${ord.minBattery}`, `Spotless, Bat ≥${ord.minBattery}%`)}
              </div>
              {matchPhone && onFulfillSpecialOrder && (
                <button
                  type="button"
                  onClick={() => onFulfillSpecialOrder(ord.id, matchPhone.uid)}
                  className="mt-1 w-full rounded bg-emerald-400 py-0.5 text-[9.5px] font-extrabold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                >
                  ✓ {bi('Müşteriye Teslim Et (+Prim)', 'Deliver to Buyer (+Bonus)')}
                </button>
              )}
            </div>
          );
        })()}

        {/* Active Corporate Bulk Fleet Order (Kurumsal Toplu Sipariş) Banner */}
        {corporateOrders.length > 0 && (() => {
          const corp = corporateOrders[0];
          const matchPhone = inventory.find(
            (p) =>
              p.tier === corp.tier &&
              p.defects.length === 0 &&
              !p.accountLocked &&
              !p.assignedToStaff &&
              !p.isConsigned
          );
          const daysLeft = Math.max(0, corp.expiresDay - currentDay);
          return (
            <div
              className={`shrink-0 mt-1 rounded-lg border px-1.5 py-1 text-[9px] leading-tight ${
                matchPhone
                  ? 'border-sky-400/60 bg-sky-500/15'
                  : 'border-indigo-400/35 bg-indigo-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-extrabold text-sky-200 truncate">
                  🏢 {corp.companyName} ({corp.deliveredCount}/{corp.requiredCount})
                </span>
                <span className="font-mono font-bold text-emerald-300 shrink-0">
                  +%{Math.round(corp.bonusRatio * 100)} · {daysLeft}g
                </span>
              </div>
              <div className="text-[8.5px] text-slate-300 truncate mt-0.5">
                {bi(
                  `${corp.requiredCount} adet kusursuz ${corp.tierLabelTr} telefon`,
                  `${corp.requiredCount} spotless ${corp.tierLabelEn} phones`
                )}
              </div>
              {matchPhone && onDeliverToCorporateOrder && (
                <button
                  type="button"
                  onClick={() => onDeliverToCorporateOrder(corp.id, matchPhone.uid)}
                  className="mt-1 w-full rounded bg-sky-400 py-0.5 text-[9.5px] font-extrabold text-slate-950 hover:bg-sky-300 cursor-pointer"
                >
                  ✓ {bi(`İhaleye Ekle (${matchPhone.model})`, `Add to Fleet (${matchPhone.model})`)}
                </button>
              )}
            </div>
          );
        })()}

        {/* Quick Stock Filter Pills (Pinned) */}
        {(() => {
          const showTicketsTab = currentDay >= 2 || activeTickets.length > 0;
          const filterTabs = (
            showTicketsTab
              ? [
                  { id: 'ALL' as const, label: `${bi('Tümü', 'All')} ${inventory.length}` },
                  { id: 'REPAIR' as const, label: `${bi('Tamir', 'Fix')} ${repairNeededCount}` },
                  { id: 'LISTED' as const, label: `${bi('Vitrin', 'Shelf')} ${listedCount}` },
                  {
                    id: 'TICKETS' as const,
                    label: `${bi('Emanet', 'Tkt')} ${activeTickets.length}`,
                  },
                ]
              : [
                  { id: 'ALL' as const, label: `${bi('Tümü', 'All')} (${inventory.length})` },
                  { id: 'REPAIR' as const, label: `${bi('Tamir', 'Fix')} (${repairNeededCount})` },
                  { id: 'LISTED' as const, label: `${bi('Vitrin', 'Shelf')} (${listedCount})` },
                ]
          );
          return (
            <div
              className={`shrink-0 grid gap-0.5 pt-1 ${
                showTicketsTab ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              {filterTabs.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setListFilter(f.id);
                    setInvPage(0);
                  }}
                  className={`rounded-md py-0.5 [@media(min-height:540px)]:py-1 text-[8px] sm:text-[9px] font-extrabold transition-colors cursor-pointer touch-manipulation truncate px-0.5 tabular-nums ${
                    listFilter === f.id
                      ? f.id === 'TICKETS'
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/45'
                      : f.id === 'TICKETS' && waitingTicketCount > 0
                      ? 'bg-sky-500/10 text-sky-300 border border-sky-400/30 hover:bg-sky-500/18'
                      : 'bg-[#0E141D] text-slate-400 border border-white/6 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          );
        })()}

        {/* Paginated 4-Row Zero-Scroll Phone / Emanet Ticket List */}
        <div className="flex-1 min-h-0 overflow-hidden grid grid-rows-4 gap-1 py-1">
          {isTicketMode ? (
            activeTickets.length === 0 ? (
              <div className="row-span-4 my-auto rounded-lg border border-white/6 bg-[#0E141D] px-2 py-3 text-center text-responsive-sm text-slate-400">
                {bi(
                  'Rafta bekleyen emanet tamir fişi yok. Acil servis müşterilerine "Emanet Fişi Kes" ile yarına randevu verebilirsin.',
                  'No overnight repair tickets on the shelf. Issue a ticket to Express Repair customers.'
                )}
              </div>
            ) : (
              visibleTickets.map((ticket) => {
                const isSel = selectedTicket?.id === ticket.id;
                const isReady = ticket.status === 'READY';
                const isDueNow = ticket.dueDay <= currentDay;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelectedTicketId(ticket.id)}
                    className={`min-h-0 h-full w-full rounded-lg border px-1.5 py-0.5 flex items-center gap-1.5 text-left transition-colors cursor-pointer touch-manipulation overflow-hidden ${
                      isSel
                        ? 'border-sky-400 bg-sky-500/15 shadow-[0_0_12px_rgba(56,189,248,0.14)]'
                        : 'border-white/8 bg-[#0E141D] hover:bg-[#182231]'
                    }`}
                  >
                    <PhoneModelThumb
                      device={ticket.device}
                      showBack
                      className="h-7 [@media(min-height:540px)]:h-9 w-auto shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-responsive font-bold text-slate-100 truncate">
                          {ticket.ticketCode} · {ticket.device.model}
                        </span>
                        <span
                          className={`rounded px-1 py-0.2 text-[8px] font-extrabold shrink-0 ${
                            isReady
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : isDueNow
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {isReady
                            ? bi('HAZIR ✓', 'READY ✓')
                            : isDueNow
                            ? bi('BUGÜN!', 'DUE!')
                            : bi(`GÜN ${ticket.dueDay}`, `DAY ${ticket.dueDay}`)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-responsive-sm text-slate-400 mt-0.5 tabular-nums">
                        <span className="truncate">{ticket.customerName}</span>
                        <span className="font-mono font-bold text-emerald-300 shrink-0">
                          +{formatTRY(ticket.agreedPayout)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )
          ) : filteredInventory.length === 0 ? (
            <div className="row-span-4 my-auto rounded-lg border border-white/6 bg-[#0E141D] px-2 py-3 text-center text-responsive-sm text-slate-400">
              {listFilter === 'LISTED'
                ? bi('Vitrinde sergilenen cihaz yok.', 'No devices currently listed.')
                : bi('Tamir bekleyen arızalı cihaz yok.', 'No devices needing repair.')}
            </div>
          ) : (
            visibleInventory.map((phone) => {
              const isSel = selected?.uid === phone.uid;
              const cond = getConditionInfo(phone, false);
              const val = calculateMarketValue(
                phone,
                false,
                dailyNews,
                upgrades,
                currentDay,
                marketSupplyWave,
                fxRate
              );
              return (
                <button
                  key={phone.uid}
                  type="button"
                  onClick={() => setSelectedUid(phone.uid)}
                  className={`min-h-0 h-full w-full rounded-lg border px-1.5 py-0.5 flex items-center gap-1.5 text-left transition-colors cursor-pointer touch-manipulation overflow-hidden ${
                    isSel
                      ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_12px_rgba(251,191,36,0.12)]'
                      : 'border-white/8 bg-[#0E141D] hover:bg-[#182231]'
                  }`}
                >
                  <PhoneModelThumb
                    device={phone}
                    showBack
                    className="h-7 [@media(min-height:540px)]:h-9 w-auto shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-responsive font-bold text-slate-100 truncate">
                        {phone.brand} {phone.model}
                      </span>
                      <span
                        className={`rounded px-1 py-0.2 text-[8.5px] font-bold shrink-0 ${
                          phone.assignedToStaff
                            ? 'bg-sky-500/20 text-sky-300'
                            : phone.listedForSale
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-700/70 text-slate-300'
                        }`}
                      >
                        {phone.assignedToStaff
                          ? bi('Ustada', 'Tech')
                          : phone.listedForSale
                          ? bi('Vitrinde', 'Listed')
                          : bi('Atölye', 'Bench')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-responsive-sm text-slate-400 mt-0.5 tabular-nums">
                      <span className="truncate">
                        {phone.cosmeticRefurbished
                          ? bi('✨ Sıfır Ayarı', '✨ Refurb')
                          : `${cond.label} · ${phone.defects.length} ${bi('kusur', 'flaw')}`}
                      </span>
                      <span className="font-mono font-bold text-amber-300 shrink-0">
                        {formatTRY(val)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Pinned Inventory Valuation + Pagination Footer */}
        <div className="shrink-0 flex items-center justify-between gap-1 pt-1 border-t border-white/8 text-responsive-sm tabular-nums">
          <div className="min-w-0 truncate">
            <span className="text-slate-400">{bi('Stok', 'Stock')}: </span>
            <span className="font-mono font-extrabold text-emerald-300">
              {formatTRY(totalInventoryValue)}
            </span>
          </div>
          {totalInvPages > 1 && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={safeInvPage === 0}
                onClick={() => setInvPage((p) => Math.max(0, p - 1))}
                className="rounded border border-white/12 bg-[#0E141D] p-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                aria-label={bi('Önceki sayfa', 'Previous page')}
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <span className="font-mono text-responsive-sm text-slate-300">
                {safeInvPage + 1}/{totalInvPages}
              </span>
              <button
                type="button"
                disabled={safeInvPage >= totalInvPages - 1}
                onClick={() => setInvPage((p) => Math.min(totalInvPages - 1, p + 1))}
                className="rounded border border-white/12 bg-[#0E141D] p-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                aria-label={bi('Sonraki sayfa', 'Next page')}
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT WORKBENCH — EITHER EMANET TICKET BENCH OR INVENTORY WORKBENCH */}
      {isTicketMode ? (
        <section className="col-span-8 lg:col-span-9 grid grid-cols-12 gap-1.5 [@media(min-height:560px)]:gap-2 h-full min-h-0 overflow-hidden">
          {!selectedTicket ? (
            <div className="col-span-12 rounded-xl border border-white/10 bg-[#151D28] flex flex-col items-center justify-center p-4 text-center gap-2">
              <Ticket className="w-8 h-8 text-sky-400/60" />
              <div className="text-sm font-extrabold text-slate-100">
                {bi('Emanet Tamir Rafı Boş', 'Overnight Repair Shelf Empty')}
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                {bi(
                  'Acil tamir müşterilerinden "Emanet Fişi Kes (Yarın Teslim)" seçeneğiyle cihaz teslim aldığında fişler burada görünür. Ertesi gün müşteri gelmeden tezgâhta onarıp +450₺ güven bonusu kazanabilirsin!',
                  `When you issue an overnight ticket to Express Repair customers, their devices wait here. Repair them before tomorrow for a +${formatTRY(450, 'en')} trust bonus!`
                )}
              </p>
            </div>
          ) : (() => {
            const ticketPartCost = Math.max(
              100,
              Math.round((selectedTicket.partCost * partSpec.costMultiplier) / 50) * 50
            );
            const ticketExpressFee = getQuickRepairExpressFee(ticketPartCost);
            const ticketQuickCost = ticketPartCost + ticketExpressFee;
            const isReady = selectedTicket.status === 'READY';
            const isOverdue = !isReady && selectedTicket.dueDay <= currentDay;
            return (
              <>
                <div className="col-span-6 flex flex-col h-full min-h-0 rounded-xl border border-sky-400/25 bg-[#151D28] p-2 gap-1.5 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-1.5 border-b border-white/8 pb-1">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-sky-300">
                          {selectedTicket.ticketCode}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {selectedTicket.customerName}
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-extrabold text-slate-50 truncate">
                        {selectedTicket.device.brand} {selectedTicket.device.model}
                      </h3>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${
                        isReady
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : isOverdue
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      }`}
                    >
                      {isReady
                        ? bi('TESLİME HAZIR ✓', 'READY FOR PICKUP ✓')
                        : isOverdue
                        ? bi('BUGÜN TESLİM!', 'DUE TODAY!')
                        : bi(`TESLİM: GÜN ${selectedTicket.dueDay}`, `DUE: DAY ${selectedTicket.dueDay}`)}
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 rounded-xl border border-white/8 bg-[#101722] p-2 grid grid-cols-12 gap-2 overflow-hidden">
                    <div className="col-span-5 h-full min-h-0 flex items-center justify-center overflow-hidden">
                      <PhoneInspectSVG device={selectedTicket.device} revealAll fluid />
                    </div>
                    <div className="col-span-7 flex flex-col justify-between gap-1.5 tabular-nums">
                      <div className="space-y-1 text-responsive-sm">
                        <div className="rounded-md bg-[#0E141D] border border-white/6 px-2 py-1 flex items-center justify-between">
                          <span className="text-slate-400">{bi('Anlaşılan Ücret', 'Agreed Payout')}</span>
                          <span className="font-mono font-extrabold text-emerald-300">
                            +{formatTRY(selectedTicket.agreedPayout)}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#0E141D] border border-white/6 px-2 py-1 flex items-center justify-between">
                          <span className="text-slate-400">{bi('Teslim Günü', 'Pickup Day')}</span>
                          <span className="font-mono font-bold text-amber-300">
                            {bi(`Gün ${selectedTicket.dueDay}`, `Day ${selectedTicket.dueDay}`)}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#0E141D] border border-white/6 px-2 py-1 flex items-center justify-between">
                          <span className="text-slate-400">{bi('Müşteri Tercihi', 'Preferred Part')}</span>
                          <span className="font-bold text-sky-300">
                            {selectedTicket.partQualityUsed
                              ? lang === 'en'
                                ? PART_QUALITY_SPECS[selectedTicket.partQualityUsed].shortEn
                                : PART_QUALITY_SPECS[selectedTicket.partQualityUsed].shortTr
                              : bi('Esnek', 'Flexible')}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedTicket.defectIds.map((d) => (
                          <span
                            key={d}
                            className="rounded-md border border-rose-400/35 bg-rose-500/12 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-200"
                          >
                            {getLocalizedDefect(d, lang).name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-span-6 flex flex-col justify-between h-full min-h-0 rounded-xl border border-white/10 bg-[#151D28] p-2 [@media(min-height:560px)]:p-2.5 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-100">
                      <Ticket className="w-4 h-4 text-sky-400" />
                      <span>{bi('Emanet Fişi Onarım Masası', 'Ticket Repair Bench')}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {isReady
                        ? bi(
                            'Bu cihaz başarıyla onarıldı ve rafta müşterisini bekliyor. Müşteri fişiyle geldiğinde +450₺ zamanında teslim güven bonusu kazanacaksın!',
                            `This device is repaired and ready on the shelf. When the customer returns with their ticket, you earn a +${formatTRY(450, 'en')} on-time trust bonus!`
                          )
                        : bi(
                            'Müşteri yarın fişiyle gelmeden önce cihazı tezgâhta onar. Zamanında yetiştirirsen +450₺ güven bonusu ve +0.12★ itibar kazanırsın!',
                            `Repair this device before tomorrow’s pickup. On-time completion earns a +${formatTRY(450, 'en')} trust bonus and +0.12★ reputation!`
                          )}
                    </p>

                    {!isReady && (
                      <div className="rounded-xl border border-white/10 bg-[#0E141D] p-2 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-slate-300">
                            {bi('Takılacak Parça Kalitesi', 'Replacement Part Quality')}
                          </span>
                          <span className="text-sky-300 font-semibold">
                            {lang === 'en' ? partSpec.descEn : partSpec.descTr}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {PART_QUALITY_ORDER.map((tier) => {
                            const spec = PART_QUALITY_SPECS[tier];
                            const active = selectedPartQuality === tier;
                            return (
                              <button
                                key={tier}
                                type="button"
                                onClick={() => setSelectedPartQuality(tier)}
                                className={`rounded-lg border px-1.5 py-1 text-[9.5px] font-extrabold transition-colors cursor-pointer ${
                                  active
                                    ? tier === 'GENUINE_SERVICE'
                                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                                      : tier === 'AFTERMARKET'
                                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                      : 'border-sky-400 bg-sky-500/20 text-sky-200'
                                    : 'border-white/10 bg-[#151D28] text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {lang === 'en' ? spec.shortEn : spec.shortTr}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {isReady ? (
                    <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 p-3 text-center space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-300">
                        <ShieldCheck className="w-4 h-4" />
                        {bi('ONARILDI & RAF HAZIR ✓', 'REPAIRED & READY ON SHELF ✓')}
                      </div>
                      <div className="text-[10.5px] text-slate-300">
                        {selectedTicket.qcTested
                          ? bi('Teslim Öncesi Son Kontrol Onaylı · ', 'Pre-Delivery QC Verified · ')
                          : ''}
                        {bi(
                          `Gün ${selectedTicket.dueDay} sabahı müşteri tezgâha gelecek.`,
                          `Customer will pick up on Day ${selectedTicket.dueDay}.`
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 tabular-nums">
                      {hasRepairBench && onStartTicketMiniRepair && (
                        <button
                          type="button"
                          disabled={cash < ticketPartCost}
                          onClick={() =>
                            onStartTicketMiniRepair(selectedTicket.id, selectedPartQuality)
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2 px-3 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer"
                        >
                          <Zap className="w-4 h-4" />
                          <span>
                            {bi(
                              `Mavi Mat Tezgâhta Onar (${formatTRY(ticketPartCost)})`,
                              `Repair on Silicone Bench (${formatTRY(ticketPartCost)})`
                            )}
                          </span>
                        </button>
                      )}
                      {onQuickRepairTicket && (
                        <button
                          type="button"
                          disabled={cash < ticketQuickCost}
                          onClick={() =>
                            onQuickRepairTicket(selectedTicket.id, selectedPartQuality)
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#1D2736] py-2 px-3 text-xs font-bold text-slate-100 hover:bg-[#273447] disabled:opacity-35 cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            {bi(
                              `Hızlı Onar & Rafa Kaldır (${formatTRY(ticketQuickCost)})`,
                              `Quick Fix & Shelf Ready (${formatTRY(ticketQuickCost)})`
                            )}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </section>
      ) : !selected ? (
        <section className="col-span-8 lg:col-span-9 flex rounded-xl border border-white/10 bg-[#151D28] flex-col items-center justify-center p-4 text-center">
          <Wrench className="w-7 h-7 text-slate-600 mb-2" />
          <div className="text-xs font-bold text-slate-300">
            {bi('Envanterinde cihaz yok — Emanet sekmesinden müşteri fişlerini onarabilirsin.', 'No stock phones — switch to Tickets tab to repair customer drop-offs.')}
          </div>
        </section>
      ) : (
      <section className="col-span-8 lg:col-span-9 grid grid-cols-12 gap-1.5 [@media(min-height:560px)]:gap-2 h-full min-h-0 overflow-hidden">
        {/* CENTER-LEFT: DEVICE HERO + SINGLE-SESSION REPAIR BENCH + UTILITY FOOTER (ZERO SCROLL) */}
        <div className="col-span-6 flex flex-col h-full min-h-0 rounded-xl border border-white/10 bg-[#151D28] p-1.5 [@media(min-height:560px)]:p-2 gap-1 [@media(min-height:560px)]:gap-1.5 overflow-hidden">
          {/* Pinned Device Header */}
          <div className="shrink-0 flex items-center justify-between gap-1.5 border-b border-white/8 pb-1">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-responsive-sm font-bold text-amber-300 uppercase">
                  {selected.brand}
                </span>
                <span className="font-mono text-responsive-sm text-slate-400">
                  {selected.storage}
                </span>
              </div>
              <h3 className="font-display text-responsive font-extrabold text-slate-50 leading-tight truncate">
                {selected.model}
              </h3>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1 shrink-0 text-responsive-sm">
              {selected.cosmeticRefurbished && (
                <span className="inline-flex items-center gap-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 px-1.5 py-0.2 text-[8.5px] font-extrabold text-cyan-200">
                  <Sparkles className="w-2.5 h-2.5" />
                  {bi('Sıfır Ayarında', 'Like-New')}
                </span>
              )}
              {selected.qcTested && (
                <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.2 text-[8.5px] font-extrabold text-emerald-200">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  {bi('Test ✓', 'QC ✓')}
                </span>
              )}
              <span
                className={`rounded px-1.5 py-0.2 font-bold ${
                  condition.tone === 'positive'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : condition.tone === 'warning'
                    ? 'bg-amber-500/15 text-amber-300'
                    : condition.tone === 'danger'
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-white/10 text-slate-200'
                }`}
              >
                {condition.label} ({condition.score})
              </span>
              {aging.label && (
                <span className="rounded bg-amber-500/15 px-1.5 py-0.2 font-bold text-amber-300">
                  {aging.label}
                </span>
              )}
            </div>
          </div>

          {/* Zero-Scroll Main Card Body: Adaptive Phone Showcase + Always-Visible Repair Bench */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-1 [@media(min-height:560px)]:gap-1.5">
            {/* HERO DEVICE SHOWCASE STAGE (Auto-shrinks smoothly so Repair Bench never clips or scrolls) */}
            <div className="flex-1 min-h-0 rounded-xl border border-white/8 bg-[#101722] p-1.5 grid grid-cols-12 gap-1.5 overflow-hidden">
              {/* Interactive Phone Model (Front / Back Flip) */}
              <div className="col-span-5 h-full min-h-0 overflow-hidden flex items-center justify-center">
                <PhoneInspectSVG device={selected} revealAll fluid />
              </div>

              {/* Live Device Tech Specs beside the phone */}
              <div className="col-span-7 h-full min-h-0 flex flex-col justify-between gap-1 tabular-nums overflow-hidden">
                <div className="space-y-0.5 text-responsive-sm">
                  <div className="rounded-md bg-[#0E141D] border border-white/6 px-1.5 py-0.5 flex items-center justify-between gap-1">
                    <span className="text-slate-400 truncate">{bi('Maliyet', 'Cost')}</span>
                    <span className="font-mono font-bold text-slate-100 whitespace-nowrap shrink-0">
                      {formatTRY(totalInvested)}
                    </span>
                  </div>
                  <div className="rounded-md bg-[#0E141D] border border-white/6 px-1.5 py-0.5 flex items-center justify-between gap-1">
                    <span className="text-slate-400 truncate">{bi('Piyasa', 'Market')}</span>
                    <span className="font-mono font-extrabold text-amber-300 whitespace-nowrap shrink-0">
                      {formatTRY(fairValue)}
                    </span>
                  </div>
                  <div className="rounded-md bg-[#0E141D] border border-white/6 px-1.5 py-0.5 flex items-center justify-between gap-1">
                    <span className="text-slate-400 truncate">{bi('Pil', 'Battery')}</span>
                    <span
                      className={`font-mono font-bold whitespace-nowrap shrink-0 ${
                        selected.batteryHealth < 80
                          ? 'text-rose-400'
                          : 'text-emerald-300'
                      }`}
                    >
                      %{selected.batteryHealth}
                    </span>
                  </div>
                </div>

                {/* Quick Defect / Overseas / Account Lock Status */}
                <div className="flex flex-wrap gap-1 overflow-hidden max-h-[52px]">
                  {selected.accountLocked && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-400/60 bg-rose-500/22 px-1.5 py-0.2 text-[9px] font-extrabold text-rose-100">
                      <Lock className="w-2.5 h-2.5 shrink-0" />
                      {bi('aCloud/FRP Kilitli', 'aCloud/FRP Locked')}
                    </span>
                  )}
                  {selected.imeiStatus === 'UNREGISTERED_OVERSEAS' && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-sky-400/40 bg-sky-500/15 px-1.5 py-0.2 text-[9px] font-bold text-sky-200">
                      📡{' '}
                      {bi(
                        `${selected.overseasDaysLeft ?? 6}g Şebeke (Yenileme: ${getDaysUntilNewYearImeiReset(currentDay)}g)`,
                        `${selected.overseasDaysLeft ?? 6}d Signal (Reset: ${getDaysUntilNewYearImeiReset(currentDay)}d)`
                      )}
                    </span>
                  )}
                  {selected.defects.length === 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-400/25 px-1.5 py-0.2 text-[9px] font-bold text-emerald-300">
                      <Check className="w-2.5 h-2.5" />
                      {bi('Kusursuz', 'Spotless')}
                    </span>
                  ) : (
                    selected.defects.map((d) => (
                      <span
                        key={d}
                        className="rounded-md border border-rose-400/30 bg-rose-500/12 px-1 py-0.2 text-[9px] font-bold text-rose-200 truncate"
                      >
                        {getLocalizedDefect(d, lang).shortLabel}
                      </span>
                    ))
                  )}
                </div>

                {/* Active Workshop Equipment Perks Strip */}
                {(upgrades.includes('parts_wholesale') ||
                  upgrades.includes('laser_backglass') ||
                  upgrades.includes('ultrasonic_cleaner') ||
                  upgrades.includes('micro_soldering') ||
                  upgrades.includes('clean_room_lab') ||
                  upgrades.includes('express_repair_desk')) && (
                  <div className="flex flex-wrap gap-1 text-[8px] font-mono font-bold text-emerald-300/90">
                    {upgrades.includes('parts_wholesale') && (
                      <span className="rounded bg-emerald-500/12 border border-emerald-400/25 px-1">
                        {bi('Toptan -%30', 'Wholesale -30%')}
                      </span>
                    )}
                    {upgrades.includes('laser_backglass') && (
                      <span className="rounded bg-rose-500/12 border border-rose-400/25 px-1 text-rose-200">
                        {bi('Lazer -%12', 'Laser -12%')}
                      </span>
                    )}
                    {upgrades.includes('ultrasonic_cleaner') && (
                      <span className="rounded bg-cyan-500/12 border border-cyan-400/25 px-1 text-cyan-200">
                        {bi('Ultrasonik', 'Ultrasonic')}
                      </span>
                    )}
                    {upgrades.includes('micro_soldering') && (
                      <span className="rounded bg-indigo-500/12 border border-indigo-400/25 px-1 text-indigo-200">
                        {bi('Mikroskop +%6', 'BGA +6%')}
                      </span>
                    )}
                    {upgrades.includes('clean_room_lab') && (
                      <span className="rounded bg-teal-500/12 border border-teal-400/25 px-1 text-teal-200">
                        ISO-5
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* aCloud / Google FRP Locked Resolution Banner */}
            {selected.accountLocked && (
              <div className="shrink-0 rounded-xl border border-rose-400/50 bg-rose-500/12 px-2 py-1.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold text-rose-200 leading-tight truncate">
                    🔒 {bi('aCloud / Google Hesap Kilidi Aktif', 'aCloud / Google Account Lock Active')}
                  </div>
                  <div className="text-[8.5px] text-rose-100/80 leading-tight truncate">
                    {selected.accountLockAttempted
                      ? bi(
                          'Satıcıya ulaşılamadı — cihazı "Hurda Sat" ile elden çıkarabilirsin.',
                          'Seller unreachable — you can sell this locked device for scrap.'
                        )
                      : selected.contractSigned
                      ? bi(
                          'Tutanak imzalı: Satıcıyı arayıp kilidi açtırma şansı %85!',
                          'Contract signed: 85% chance seller unlocks remotely!'
                        )
                      : bi(
                          'Tutanaksız alım: Satıcıya ulaşma şansı %35 — açılmazsa hurda kalır!',
                          'No contract: 35% unlock chance — otherwise scrap only!'
                        )}
                  </div>
                </div>
                {onUnlockInventoryPhone && !selected.accountLockAttempted && (
                  <button
                    type="button"
                    onClick={() => onUnlockInventoryPhone(selected.uid)}
                    className="shrink-0 rounded-lg bg-rose-400 px-2 py-1 text-[9.5px] font-extrabold text-slate-950 hover:bg-rose-300 cursor-pointer whitespace-nowrap"
                  >
                    {bi('Satıcıyı Ara & Açtır', 'Call Seller to Unlock')}
                  </button>
                )}
              </div>
            )}

            {/* SINGLE-SESSION REPAIR BENCH — ALWAYS 100% VISIBLE, ZERO SCROLL */}
            <div className="shrink-0 rounded-xl border border-white/8 bg-[#101722] p-1.5 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <div className="inline-flex items-center gap-1 text-responsive-sm font-bold text-slate-100">
                  <Wrench className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">{bi('Tek Seferde Tamir Masası', 'Single-Session Repair')}</span>
                </div>
                <span className="font-mono text-responsive-sm text-slate-400 shrink-0">
                  {stockCalc.usedStockCount > 0 ? (
                    <span className="text-emerald-300 font-bold">
                      {bi(`Stoktan ${stockCalc.usedStockCount} parça ✓`, `${stockCalc.usedStockCount} from stock ✓`)}
                    </span>
                  ) : (
                    `${repairableDefects.length} ${bi('onarılabilir', 'fixable')}`
                  )}
                </span>
              </div>

              {staffJob ? (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1.5 text-responsive text-sky-200 font-semibold">
                  <Clock className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>
                    {bi(
                      `Hasan Usta Onarıyor · ${staffJob.turnsRemaining} tur kaldı`,
                      `Master Hasan Repairing · ${staffJob.turnsRemaining} turns left`
                    )}
                  </span>
                </div>
              ) : repairableDefects.length === 0 ? (
                <div className="flex items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/8 px-2.5 py-1.5 text-responsive text-emerald-300 font-semibold text-center">
                  <Check className="w-3.5 h-3.5 mr-1 shrink-0" />
                  {selected.defects.includes('imei_unregistered')
                    ? bi(
                        'Donanım temiz (IMEI kayıtsız — tamir edilemez)',
                        'Hardware clean (Unregistered IMEI — permanent)'
                      )
                    : bi(
                        'Cihaz kusursuz! Vitrine koymaya hazır.',
                        'Device spotless! Ready for showcase.'
                      )}
                </div>
              ) : (
                <div className="space-y-1 tabular-nums">
                  {/* 3-Way Part Quality Selector */}
                  <div className="grid grid-cols-3 gap-1">
                    {PART_QUALITY_ORDER.map((tier) => {
                      const spec = PART_QUALITY_SPECS[tier];
                      const active = selectedPartQuality === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          title={lang === 'en' ? spec.descEn : spec.descTr}
                          onClick={() => setSelectedPartQuality(tier)}
                          className={`rounded-md border px-1 py-0.5 text-[8.5px] font-extrabold transition-colors cursor-pointer truncate ${
                            active
                              ? tier === 'GENUINE_SERVICE'
                                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                                : tier === 'AFTERMARKET'
                                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                : 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : 'border-white/8 bg-[#0E141D] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {lang === 'en' ? spec.shortEn : spec.shortTr}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                  {hasRepairBench ? (
                    (() => {
                      const expressFee = getQuickRepairExpressFee(
                        inHouseCost > 0 ? inHouseCost : stockCalc.baseCost
                      );
                      const quickTotalCost = inHouseCost + expressFee;
                      const miniRiskPct = Math.round(
                        getRepairAccidentRiskChance({
                          isQuickRepair: false,
                          missingPartsCount: stockCalc.missingStockCount,
                          partQuality: selectedPartQuality,
                          upgrades,
                          legacyPath,
                        }) * 100
                      );
                      const quickRiskPct = Math.round(
                        getRepairAccidentRiskChance({
                          isQuickRepair: true,
                          missingPartsCount: stockCalc.missingStockCount,
                          partQuality: selectedPartQuality,
                          upgrades,
                          legacyPath,
                        }) * 100
                      );
                      return (
                        <>
                          {(stockCalc.missingStockCount > 0 || quickRiskPct > 0) && (
                            <div
                              className={`col-span-2 rounded-md border px-1.5 py-0.5 text-[8.5px] font-bold flex items-center justify-between gap-1 ${
                                stockCalc.missingStockCount > 0
                                  ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                                  : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                              }`}
                            >
                              <span className="truncate">
                                {stockCalc.missingStockCount > 0
                                  ? bi(
                                      `⚠ ${stockCalc.missingStockCount} parça stokta yok (Hasar riski!)`,
                                      `⚠ ${stockCalc.missingStockCount} part missing (Damage risk!)`
                                    )
                                  : bi(
                                      '✓ Parçalar stokta · Mini Tamir %0 risk',
                                      '✓ Parts stocked · Mini Fix 0% risk'
                                    )}
                              </span>
                              <span className="font-mono shrink-0">
                                {bi(
                                  `Mini %${miniRiskPct} · Hızlı %${quickRiskPct}`,
                                  `Mini ${miniRiskPct}% · Quick ${quickRiskPct}%`
                                )}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={cash < inHouseCost}
                            onClick={() =>
                              onStartMiniRepair(
                                selected,
                                repairableDefects,
                                inHouseCost,
                                selectedPartQuality
                              )
                            }
                            className="inline-flex flex-col items-center justify-center rounded-lg bg-amber-500 py-1 px-1 text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer leading-tight min-w-0"
                          >
                            <span className="inline-flex items-center gap-0.5 text-[9.5px] sm:text-[10px] font-extrabold whitespace-nowrap">
                              <Zap className="w-2.5 h-2.5 shrink-0" />
                              {bi('Mini Tamir', 'Mini Fix')}
                            </span>
                            <span className="font-mono text-[9.5px] font-extrabold opacity-90 whitespace-nowrap">
                              {inHouseCost === 0 ? bi('Stoktan', 'Stock') : formatTRY(inHouseCost)}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={cash < quickTotalCost}
                            onClick={() =>
                              onQuickRepairDefects(
                                selected.uid,
                                repairableDefects,
                                false,
                                selectedPartQuality
                              )
                            }
                            className="inline-flex flex-col items-center justify-center rounded-lg border border-white/15 bg-[#1D2736] py-1 px-1 text-slate-100 hover:bg-[#273447] disabled:opacity-35 cursor-pointer leading-tight min-w-0"
                          >
                            <span className="text-[9.5px] sm:text-[10px] font-bold whitespace-nowrap">
                              {bi('Hızlı Onar', 'Quick Fix')}
                            </span>
                            <span className="font-mono text-[9.5px] font-extrabold text-amber-300 whitespace-nowrap">
                              {formatTRY(quickTotalCost)}
                            </span>
                          </button>
                        </>
                      );
                    })()
                  ) : (
                    <button
                      type="button"
                      disabled={cash < outsourceCost}
                      onClick={() =>
                        onQuickRepairDefects(
                          selected.uid,
                          repairableDefects,
                          true,
                          selectedPartQuality
                        )
                      }
                      className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 py-1.5 px-1.5 text-responsive font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer min-w-0"
                    >
                      <Wrench className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {bi(
                          `Dış Servis (${formatTRY(outsourceCost)})`,
                          `Outsource (${formatTRY(outsourceCost)})`
                        )}
                      </span>
                    </button>
                  )}

                  {hasMasterTech && (
                    <button
                      type="button"
                      disabled={cash < masterCost}
                      onClick={() =>
                        onDelegateRepairToMaster(
                          selected.uid,
                          repairableDefects
                        )
                      }
                      className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 py-1 px-1.5 text-responsive-sm font-bold text-sky-200 hover:bg-sky-500/25 disabled:opacity-35 cursor-pointer min-w-0"
                    >
                      <UserCog className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {bi(
                          `Hasan Usta (${masterSpecs.turnsPerJob}t · ${formatTRY(masterCost)})`,
                          `Master Hasan (${masterSpecs.turnsPerJob}t · ${formatTRY(masterCost)})`
                        )}
                      </span>
                    </button>
                  )}

                  {/* Neighbor Merchant Help: Borrow missing spare part for small commission when stock is 0 */}
                  {onBorrowNeighborPart && (() => {
                    const neededParts = Array.from(
                      new Set(
                        repairableDefects
                          .map((d) => getSparePartForDefect(d))
                          .filter((p): p is SparePartId => Boolean(p))
                      )
                    );
                    const missingPart = neededParts.find((p) => (spareParts?.[p] ?? 0) <= 0);
                    if (!missingPart) return null;
                    const borrowCost = getNeighborBorrowPartCost(missingPart);
                    const partName =
                      missingPart === 'screen'
                        ? bi('Ekran', 'Screen')
                        : missingPart === 'battery'
                        ? bi('Pil', 'Battery')
                        : bi('Anakart', 'Board');
                    const leftToday = Math.max(0, 3 - neighborPartsBorrowedToday);
                    return (
                      <button
                        type="button"
                        disabled={leftToday <= 0 || cash < borrowCost}
                        onClick={() => onBorrowNeighborPart(missingPart)}
                        className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/12 py-1 px-1.5 text-[9.5px] font-bold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-35 cursor-pointer min-w-0 tabular-nums"
                      >
                        <Handshake className="w-3 h-3 text-emerald-300 shrink-0" />
                        <span className="truncate">
                          {bi(
                            `Komşudan ${partName} (${formatTRY(borrowCost)} · ${leftToday}/3)`,
                            `Borrow ${partName} (${formatTRY(borrowCost)} · ${leftToday}/3)`
                          )}
                        </span>
                      </button>
                    );
                  })()}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pinned Bottom Utility Row: Box Kit + Cosmetic Detail ("Sıfır Ayarında") + Scrap */}
          <div className="shrink-0 grid grid-cols-3 gap-1 pt-1 border-t border-white/8 tabular-nums">
            <button
              type="button"
              disabled={
                selected.hasBoxAndCharger ||
                selected.isBrandNew ||
                cash < BOX_KIT_COST ||
                Boolean(staffJob)
              }
              onClick={() => onAddBoxKit(selected.uid)}
              className="inline-flex flex-col items-center justify-center rounded-lg border border-white/10 bg-[#0E141D] py-1 px-0.5 text-slate-200 hover:bg-[#192332] disabled:opacity-35 cursor-pointer leading-tight min-w-0"
            >
              <span className="inline-flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold max-w-full">
                <PackagePlus className="w-2.5 h-2.5 text-emerald-400 shrink-0 hidden sm:block" />
                <span className="truncate">{selected.hasBoxAndCharger ? bi('Kutu ✓', 'Box ✓') : bi('Kutu', 'Box')}</span>
              </span>
              {!selected.hasBoxAndCharger && (
                <span className="font-mono text-[8.5px] sm:text-[9px] font-extrabold text-emerald-300 truncate max-w-full">
                  {formatTRY(BOX_KIT_COST)}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={
                Boolean(selected.cosmeticRefurbished) ||
                Boolean(selected.isBrandNew) ||
                cash < COSMETIC_DETAIL_COST ||
                Boolean(staffJob) ||
                !onCosmeticDetailPhone
              }
              onClick={() => onCosmeticDetailPhone?.(selected.uid)}
              title={bi(
                'Hoparlör ızgarası temizliği + kırılmaz cam + kılıf bakımı: "Sıfır Ayarında" etiketiyle +%10 vitrin değeri!',
                'Speaker mesh cleaning + glass + chassis refresh: "Like-New" tag with +10% showcase value!'
              )}
              className="inline-flex flex-col items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 py-1 px-0.5 text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-35 cursor-pointer leading-tight min-w-0"
            >
              <span className="inline-flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold max-w-full">
                <Sparkles className="w-2.5 h-2.5 text-cyan-300 shrink-0 hidden sm:block" />
                <span className="truncate">
                  {selected.cosmeticRefurbished
                    ? bi('Kozmetik ✓', 'Detail ✓')
                    : bi('Kozmetik', 'Detail')}
                </span>
              </span>
              {!selected.cosmeticRefurbished && !selected.isBrandNew && (
                <span className="font-mono text-[8.5px] sm:text-[9px] font-extrabold text-cyan-300 truncate max-w-full">
                  {formatTRY(COSMETIC_DETAIL_COST)}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={Boolean(staffJob) || Boolean(selected.isConsigned)}
              onClick={() => onScrapSellPhone(selected.uid)}
              className="inline-flex flex-col items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 py-1 px-0.5 text-rose-200 hover:bg-rose-500/20 disabled:opacity-35 cursor-pointer leading-tight min-w-0"
            >
              <span className="inline-flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold max-w-full">
                <Banknote className="w-2.5 h-2.5 shrink-0 hidden sm:block" />
                <span className="truncate">
                  {selected.isConsigned
                    ? bi('Emanet', 'Held')
                    : bi('Hurda', 'Scrap')}
                </span>
              </span>
              <span className="font-mono text-[8.5px] sm:text-[9px] font-extrabold text-rose-300 truncate max-w-full">
                {selected.isConsigned
                  ? bi('Korumalı', 'Locked')
                  : `+${formatTRY(scrapValue)}`}
              </span>
            </button>
          </div>
        </div>

        {/* CENTER-RIGHT: STRICT ZERO-SCROLL 3x2 ACCESSORY TILES + PINNED SHOWCASE PRICING FOOTER */}
        <div className="col-span-6 flex flex-col gap-1.5 [@media(min-height:560px)]:gap-2 h-full min-h-0 overflow-hidden">
          <div className="flex-1 min-h-0 rounded-xl border border-white/10 bg-[#151D28] p-1.5 [@media(min-height:560px)]:p-2 flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-1 mb-1">
              <div className="inline-flex items-center gap-1 text-responsive-sm font-bold text-slate-100 truncate">
                <ShoppingBag className="w-3 h-3 text-sky-400 shrink-0" />
                <span className="truncate">
                  {bi('Vitrin Aksesuar Kombini', 'Showcase Accessory Bundle')}
                </span>
              </div>
              <span className="font-mono text-responsive-sm text-amber-300 shrink-0">
                {bundledList.length}/6
              </span>
            </div>

            {!hasAccessoryLicense(upgrades) ? (
              <div className="flex-1 min-h-0 overflow-hidden rounded-xl border border-dashed border-amber-400/30 bg-[#0E141D] flex flex-col items-center justify-center text-center p-2 gap-1">
                <Lock className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="text-responsive font-extrabold text-slate-100 leading-tight">
                  {bi('Aksesuar Reyonu Lisansı Gerekli', 'Accessory Rack License Required')}
                </div>
                <p className="text-[9.5px] text-slate-400 max-w-xs leading-tight line-clamp-2">
                  {bi(
                    'Telefon yanına kılıf, kırılmaz cam ve şarj kombini takmak için Büyüt veya Toptan sekmesinden Aksesuar Lisansını (45.000 ₺) aç.',
                    `Unlock the Accessory License (${formatTRY(45000, 'en')}) in Upgrades or Supply to bundle cases, glass & chargers.`
                  )}
                </p>
                <button
                  type="button"
                  onClick={onGoToUpgrades}
                  className="mt-0.5 rounded-lg bg-amber-500 px-2.5 py-1 text-responsive-sm font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  {bi('Büyüt Sekmesine Git', 'Go to Upgrades')}
                </button>
              </div>
            ) : (
            <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-3 grid-rows-2 gap-1">
              {ACCESSORY_CATALOG.map((acc) => {
                const loc = getLocalizedAccessory(acc.id, lang);
                const stock = accessories[acc.id]?.quantity ?? 0;
                const unlocked = isAccessoryUnlocked(acc.id, shopTier, upgrades);
                const attached = bundledList.includes(acc.id);
                const bonusVal = Math.round(acc.recommendedPrice * 1.1);
                const canAttach =
                  unlocked && !attached && stock > 0 && !staffJob;
                const canDetach = attached && !staffJob;

                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={!canAttach && !canDetach}
                    onClick={() =>
                      attached
                        ? onDetachAccessoryBundle(selected.uid, acc.id)
                        : onAttachAccessoryBundle(selected.uid, acc.id)
                    }
                    className={`relative rounded-lg border p-1 flex flex-col justify-between text-center transition-colors min-h-0 h-full overflow-hidden ${
                      attached
                        ? 'border-emerald-400/55 bg-emerald-500/15 hover:border-rose-400/70 hover:bg-rose-500/15 cursor-pointer group'
                        : !unlocked
                        ? 'border-white/6 bg-[#0D121A]/85 opacity-70 cursor-not-allowed'
                        : stock > 0
                        ? 'border-white/10 bg-[#0E141D] hover:border-amber-400/55 cursor-pointer'
                        : 'border-white/6 bg-[#0E141D]/65 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    {/* Top-right Stock / Lock / Attached (Click to Detach!) Status */}
                    <div className="shrink-0 flex items-center justify-end">
                      {attached ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/25 group-hover:bg-rose-500/30 px-1 py-0.2 text-[8.5px] font-extrabold text-emerald-300 group-hover:text-rose-200 transition-colors">
                          <Check className="w-2.5 h-2.5 group-hover:hidden" />
                          <X className="w-2.5 h-2.5 hidden group-hover:block" />
                          <span className="group-hover:hidden">{bi('Takılı', 'On')}</span>
                          <span className="hidden group-hover:inline">{bi('Çıkar', 'Remove')}</span>
                        </span>
                      ) : !unlocked ? (
                        <span className="inline-flex items-center gap-0.5 font-mono text-[9px] font-bold text-amber-300">
                          <Lock className="w-2.5 h-2.5" />
                          {bi(`Dük.${acc.minShopTier}`, `T${acc.minShopTier}`)}
                        </span>
                      ) : (
                        <span
                          className={`font-mono text-[9px] font-bold ${
                            stock > 0 ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          ×{stock}
                        </span>
                      )}
                    </div>

                    {/* Centered Product Illustration */}
                    <div className="flex-1 min-h-0 flex items-center justify-center py-0.5 overflow-hidden">
                      <AccessoryProductArt
                        id={acc.id}
                        className={`h-full max-h-9 [@media(min-height:520px)]:max-h-14 lg:max-h-16 w-auto drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                          !unlocked ? 'opacity-50' : ''
                        }`}
                      />
                    </div>

                    {/* Product Name & Value Boost */}
                    <div className="shrink-0 w-full">
                      <div className="text-responsive-sm font-bold text-slate-100 truncate leading-tight">
                        {loc.name}
                      </div>
                      <div className="font-mono text-[8.5px] [@media(min-height:560px)]:text-[9px] font-bold text-emerald-400 leading-tight">
                        +{formatTRY(bonusVal)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            )}
          </div>

          {/* Pinned Footer: Showcase Listing & Price Slider */}
          <div className="shrink-0 rounded-xl border border-white/10 bg-[#151D28] p-1.5 [@media(min-height:560px)]:p-2 space-y-1 [@media(min-height:560px)]:space-y-1.5 overflow-hidden tabular-nums">
            <div className="flex items-center justify-between gap-1">
              <div className="inline-flex items-center gap-1 text-responsive font-bold text-slate-100 truncate">
                <Store className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{bi('Vitrin Etiketi', 'Showcase Tag')}</span>
                {selected.isConsigned && (
                  <span className="text-[9px] font-bold text-sky-300 truncate">
                    · {bi('Konsinye', 'Consigned')} ({formatTRY(selected.consignmentOwnerCost ?? 0)} {bi('pay', 'due')})
                  </span>
                )}
              </div>
              <span
                className={`rounded px-1.5 py-0.5 text-responsive-sm font-bold ${
                  demand.tone === 'positive'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : demand.tone === 'warning'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {demand.label}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <input
                type="range"
                min={minAsk}
                max={maxAsk}
                step={lang === 'en' ? 200 : 250}
                value={Math.min(maxAsk, Math.max(minAsk, priceDraft))}
                onChange={(e) => setPriceDraft(Number(e.target.value))}
                className="pasaj-slider flex-1"
              />
              <span className="font-mono text-responsive font-extrabold text-amber-300 shrink-0">
                {formatTRY(priceDraft)}
              </span>
            </div>

            {/* Market Price Comparison & Quick -10% Suggestion for Overpriced / Unsold Showcase Stock */}
            {(() => {
              const marketDiffPct =
                fairValue > 0 ? Math.round(((priceDraft - fairValue) / fairValue) * 100) : 0;
              const isOverpriced = marketDiffPct >= 16;
              const isStalledUnsold =
                selected.listedForSale && aging.ageDays >= 2 && marketDiffPct >= 5;
              const showDropSuggestion = isOverpriced || isStalledUnsold;
              const discountedPrice = Math.max(
                minAsk,
                roundPrice(priceDraft * 0.9)
              );
              return (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1 text-[9px] text-slate-400">
                    <span className="truncate">
                      {bi('Piyasa Kıyas:', 'Market Ref:')}{' '}
                      <strong className="font-mono text-slate-200">{formatTRY(fairValue)}</strong>
                    </span>
                    <span
                      className={`font-mono font-bold whitespace-nowrap ${
                        marketDiffPct > 15
                          ? 'text-rose-400'
                          : marketDiffPct > 5
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      {marketDiffPct > 0
                        ? bi(`Piyasanın +%${marketDiffPct} üstünde`, `+${marketDiffPct}% above market`)
                        : marketDiffPct < 0
                        ? bi(`Piyasanın %${Math.abs(marketDiffPct)} altında`, `${Math.abs(marketDiffPct)}% below market`)
                        : bi('Tam Piyasa Fiyatı', 'Exact Market Value')}
                    </span>
                  </div>
                  {showDropSuggestion && discountedPrice < priceDraft && (
                    <div className="flex items-center justify-between gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-1.5 py-1 text-[9px]">
                      <div className="flex items-center gap-1 min-w-0 text-amber-200">
                        <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate font-semibold">
                          {isStalledUnsold
                            ? bi(
                                `${aging.ageDays} gündür satılmadı — fiyatı %10 indir!`,
                                `Unsold for ${aging.ageDays}d — drop price 10%!`
                              )
                            : bi(
                                `Piyasanın %${marketDiffPct} üstünde, fiyatı %10 indir`,
                                `${marketDiffPct}% over market, drop price 10%`
                              )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPriceDraft(discountedPrice);
                          if (selected.listedForSale && !staffJob) {
                            onUpdateListing(selected.uid, true, discountedPrice);
                          }
                        }}
                        className="inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <TrendingDown className="w-2.5 h-2.5" />
                        {bi('-%10 İndir', '-10% Drop')}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="grid grid-cols-3 gap-1 text-responsive-sm">
              <button
                type="button"
                onClick={() => setPriceDraft(roundPrice(fairValue * 1.02))}
                className="rounded bg-[#0E141D] border border-white/8 py-0.5 font-semibold text-emerald-300 hover:bg-[#192332] cursor-pointer"
              >
                {bi('Hızlı', 'Fast')}
              </button>
              <button
                type="button"
                onClick={() => setPriceDraft(roundPrice(fairValue * 1.14))}
                className="rounded bg-[#0E141D] border border-white/8 py-0.5 font-semibold text-amber-300 hover:bg-[#192332] cursor-pointer"
              >
                {bi('İdeal', 'Sweet')}
              </button>
              <button
                type="button"
                onClick={() => setPriceDraft(roundPrice(fairValue * 1.28))}
                className="rounded bg-[#0E141D] border border-white/8 py-0.5 font-semibold text-rose-300 hover:bg-[#192332] cursor-pointer"
              >
                {bi('Yüksek', 'High')}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="text-responsive-sm text-slate-400">
                {bi('Tahmini Kâr', 'Est. Profit')}:{' '}
                <strong
                  className={`font-mono ${
                    estProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {estProfit >= 0 ? '+' : ''}
                  {formatTRY(estProfit)}
                </strong>
              </div>

              <div className="flex items-center gap-1.5">
                {selected.listedForSale && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateListing(selected.uid, false, priceDraft)
                    }
                    className="rounded-lg border border-white/15 bg-[#1B2432] px-2 py-0.5 text-responsive-sm font-bold text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {bi('Çek', 'Unlist')}
                  </button>
                )}
                <button
                  type="button"
                  disabled={Boolean(staffJob) || !canListMore || Boolean(selected.accountLocked)}
                  onClick={() =>
                    onUpdateListing(selected.uid, true, priceDraft)
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-responsive font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-35 cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3 h-3" />
                  {selected.accountLocked
                    ? bi('Kilitli (Satılamaz)', 'Locked')
                    : selected.listedForSale
                    ? bi('Etiketi Güncelle', 'Update Tag')
                    : canListMore
                    ? bi('Vitrine Koy', 'List on Shelf')
                    : bi('Vitrin Dolu', 'Shelf Full')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
