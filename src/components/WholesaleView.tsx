import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  Handshake,
  Lock,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  ACCESSORY_CATALOG,
  BRAND_DISTRIBUTORS,
  PHONE_CATALOG,
  SHOP_UPGRADES,
  SPARE_PARTS_CATALOG,
} from '../game/catalog';
import {
  BASE_USD_TRY,
  calculateSaleTax,
  estimateBrandNewRetailValue,
  formatFxIndexValue,
  formatTRY,
  getAccessoryWholesaleCost,
  getDistributorWholesalePrice,
  getEffectiveSparePartPrice,
  getNeighborBorrowPartCost,
  getTotalAccessoryStock,
  getWholesaleCreditUsed,
  getWholesaleLeadDays,
  getWholesaleTrustDiscountPct,
  hasAccessoryLicense,
  hasBrandNewLicense,
  hasPatronVipPack,
  hasSparePartsLicense,
  isAccessoryUnlocked,
  isDistributorUnlocked,
  roundPrice,
} from '../game/engine';
import {
  getLocalizedAccessory,
  getLocalizedDistributor,
  useLanguage,
} from '../game/i18n';
import {
  AccessoryId,
  PhoneModelSpec,
  ShopState,
  SparePartId,
  UpgradeId,
} from '../game/types';
import { PhoneModelThumb } from './PhoneInspectSVG';
import { AccessoryProductArt, PhoneBoxArt } from './VisualShowcaseArt';

interface WholesaleViewProps {
  shop: ShopState;
  onBuyAccessoryStock: (
    accessoryId: AccessoryId,
    quantity: number,
    expressDelivery: boolean
  ) => void;
  onUpdateAccessoryPrice: (accessoryId: AccessoryId, newPrice: number) => void;
  onOrderBrandNewPhone: (
    spec: PhoneModelSpec,
    wholesaleCost: number,
    expressDelivery: boolean,
    isPreOrder?: boolean
  ) => void;
  onOrderBrandNewPhoneOnCredit?: (
    spec: PhoneModelSpec,
    wholesaleCost: number,
    expressDelivery: boolean
  ) => void;
  onPayWholesaleTab?: (tabId: string) => void;
  onBuySparePart?: (partId: SparePartId, qty: 1 | 5, expressDelivery?: boolean) => void;
  onBorrowNeighborPart?: (partId: SparePartId) => void;
  onAcceptNeighborConsignment?: () => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onBackToCounter: () => void;
}

type WholesaleSubTab = 'ACCESSORIES' | 'BRAND_NEW' | 'SENET' | 'SPARE_PARTS' | 'NEIGHBOR' | 'CARGO';

export const EXPRESS_ACCESSORY_FEE = 250;
export const EXPRESS_PHONE_FEE = 500;

export const WholesaleView: React.FC<WholesaleViewProps> = ({
  shop,
  onBuyAccessoryStock,
  onUpdateAccessoryPrice,
  onOrderBrandNewPhone,
  onOrderBrandNewPhoneOnCredit,
  onPayWholesaleTab,
  onBuySparePart,
  onBorrowNeighborPart,
  onAcceptNeighborConsignment,
  onBuyUpgrade,
  onBackToCounter,
}) => {
  const { lang, bi } = useLanguage();
  const accLicensed = hasAccessoryLicense(shop.upgrades);
  const brandNewLicensed = hasBrandNewLicense(shop.upgrades);
  const sparePartsLicensed = hasSparePartsLicense(shop.upgrades);
  const accLicenseSpec = SHOP_UPGRADES.find((u) => u.id === 'accessory_license')!;
  const brandNewLicenseSpec = SHOP_UPGRADES.find((u) => u.id === 'brand_new_license')!;
  const sparePartsLicenseSpec = SHOP_UPGRADES.find((u) => u.id === 'spare_parts_license')!;
  const pendingAccLicense = (shop.pendingProjects ?? []).find(
    (p) => p.kind === 'UPGRADE' && p.targetId === 'accessory_license'
  );
  const pendingBrandNewLicense = (shop.pendingProjects ?? []).find(
    (p) => p.kind === 'UPGRADE' && p.targetId === 'brand_new_license'
  );
  const pendingSparePartsLicense = (shop.pendingProjects ?? []).find(
    (p) => p.kind === 'UPGRADE' && p.targetId === 'spare_parts_license'
  );

  const flashDeal = shop.flashWholesaleDeal;
  const flashActive = Boolean(
    brandNewLicensed && flashDeal && !flashDeal.expired && flashDeal.remainingStock > 0
  );
  const [subTab, setSubTab] = useState<WholesaleSubTab>(
    flashActive ? 'BRAND_NEW' : 'ACCESSORIES'
  );
  const [expressDelivery, setExpressDelivery] = useState(false);
  const [selectedDistId, setSelectedDistId] = useState<string>(
    BRAND_DISTRIBUTORS[0].id
  );
  const [modelPage, setModelPage] = useState(0);
  const [senetPage, setSenetPage] = useState(0);
  const [cargoPage, setCargoPage] = useState(0);

  const totalAccStock = getTotalAccessoryStock(shop.accessories);
  const totalSpareStock =
    (shop.spareParts?.screen ?? 0) +
    (shop.spareParts?.battery ?? 0) +
    (shop.spareParts?.board_kit ?? 0);
  const pendingOrders = shop.pendingWholesaleOrders ?? [];
  const creditTabs = shop.wholesaleCreditTabs ?? [];
  const creditLimit = shop.wholesaleCreditLimit ?? 15000;
  const creditUsed = getWholesaleCreditUsed(creditTabs);
  const creditAvailable = Math.max(0, creditLimit - creditUsed);
  const hasOverdueTab = creditTabs.some(
    (t) => shop.day > t.dueDay || (t.overdueDays ?? 0) > 0
  );
  const trustDiscountPct = getWholesaleTrustDiscountPct(shop.wholesaleTrustCount ?? 0);
  const fxRate = shop.fxRate ?? BASE_USD_TRY;
  const fxPrev = shop.fxPrevRate ?? BASE_USD_TRY;
  const fxDelta = fxRate - fxPrev;

  const activeDist =
    BRAND_DISTRIBUTORS.find((d) => d.id === selectedDistId) ??
    BRAND_DISTRIBUTORS[0];
  const activeDistLoc = getLocalizedDistributor(activeDist.id, lang);
  const distUnlocked = isDistributorUnlocked(
    activeDist.id,
    shop.shopTier,
    shop.reputation,
    shop.upgrades
  );
  const distModels = PHONE_CATALOG.filter((p) =>
    activeDist.brands.includes(p.brand)
  );
  const MODELS_PER_PAGE = 4;
  const totalModelPages = Math.max(
    1,
    Math.ceil(distModels.length / MODELS_PER_PAGE)
  );
  const safeModelPage = Math.min(modelPage, totalModelPages - 1);
  const visibleModels = distModels.slice(
    safeModelPage * MODELS_PER_PAGE,
    safeModelPage * MODELS_PER_PAGE + MODELS_PER_PAGE
  );

  const senetPerPage = 6;
  const totalSenetPages = Math.max(1, Math.ceil(creditTabs.length / senetPerPage));
  const safeSenetPage = Math.min(senetPage, totalSenetPages - 1);
  const visibleCreditTabs = creditTabs.slice(
    safeSenetPage * senetPerPage,
    safeSenetPage * senetPerPage + senetPerPage
  );

  const cargoPerPage = 6;
  const totalCargoPages = Math.max(1, Math.ceil(pendingOrders.length / cargoPerPage));
  const safeCargoPage = Math.min(cargoPage, totalCargoPages - 1);
  const visibleCargoOrders = pendingOrders.slice(
    safeCargoPage * cargoPerPage,
    safeCargoPage * cargoPerPage + cargoPerPage
  );

  return (
    <div className="flex-1 h-full min-h-0 flex flex-col overflow-hidden bg-[#0F141B] p-1.5 [@media(min-height:560px)]:p-2 gap-1.5 [@media(min-height:560px)]:gap-2">
      {/* COMPACT LANDSCAPE TOOLBAR — ZERO SCROLL */}
      <div className="shrink-0 flex flex-nowrap items-center justify-between gap-1 rounded-xl border border-white/10 bg-[#151D28] px-1.5 py-1 overflow-hidden">
        <div className="flex items-center gap-0.5 md:gap-1 min-w-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setSubTab('ACCESSORIES')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'ACCESSORIES'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <ShoppingBag className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Aksesuar', 'Accessories')}</span>
            <span className="font-mono text-[8.5px] opacity-80">
              ({totalAccStock})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('BRAND_NEW')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'BRAND_NEW'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <Sparkles className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Sıfır', 'Sealed')}</span>
            {flashActive && (
              <span className="rounded bg-rose-500 px-1 py-0.2 text-[8px] font-extrabold text-white">
                {bi('FLAŞ', 'FLASH')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('SPARE_PARTS')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'SPARE_PARTS'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <Wrench className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Parça', 'Parts')}</span>
            {sparePartsLicensed ? (
              <span className="font-mono text-[8.5px] opacity-80">
                ({totalSpareStock})
              </span>
            ) : (
              <Lock className="w-2.5 h-2.5 opacity-80 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('NEIGHBOR')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'NEIGHBOR'
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <Handshake className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Komşu', 'Neighbor')}</span>
            {shop.neighborConsignmentOffer && !shop.neighborConsignmentOffer.accepted && (
              <span className="rounded bg-amber-400 px-1 text-[8px] font-extrabold text-slate-950">
                1
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('SENET')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'SENET'
                ? 'bg-emerald-400 text-slate-950'
                : hasOverdueTab
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50 animate-pulse'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <Clock className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Senet', 'Credit')}</span>
            {creditTabs.length > 0 && (
              <span
                className={`font-mono rounded px-1 text-[8px] font-extrabold ${
                  hasOverdueTab
                    ? 'bg-rose-500 text-white'
                    : 'bg-amber-400/25 text-amber-300'
                }`}
              >
                {creditTabs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('CARGO')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 md:px-2 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[10px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'CARGO'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#0E141D] text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <Truck className="hidden md:block w-3 h-3 shrink-0" />
            <span>{bi('Kargo', 'Cargo')}</span>
            {pendingOrders.length > 0 && (
              <span className="font-mono rounded bg-sky-400/20 px-1 text-[8.5px] text-sky-300">
                {pendingOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* Live USD/TRY Pill + Cargo vs Express Switch + Back */}
        <div className="flex items-center justify-end gap-1 shrink-0">
          <div
            title={bi(
              'Canlı Dolar Kuru toptan ve vitrin fiyatlarını doğrudan etkiler!',
              'Live Import Index directly affects wholesale and retail prices!'
            )}
            className={`hidden lg:inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold tabular-nums ${
              fxDelta > 0.05
                ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300'
                : fxDelta < -0.05
                ? 'border-rose-400/35 bg-rose-500/12 text-rose-300'
                : 'border-white/10 bg-[#0E141D] text-slate-300'
            }`}
          >
            <span>{lang === 'en' ? `IDX ${formatFxIndexValue(fxRate)}` : `$${fxRate.toFixed(2)}`}</span>
            <span>{fxDelta > 0.05 ? '▲' : fxDelta < -0.05 ? '▼' : '·'}</span>
          </div>
          <div className="inline-flex rounded-lg border border-white/10 bg-[#0E141D] p-0.5">
            <button
              type="button"
              onClick={() => setExpressDelivery(false)}
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[8.5px] md:text-[9px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                !expressDelivery
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Clock className="hidden md:block w-2.5 h-2.5" />
              <span>{bi('Kargo', 'Std')}</span>
            </button>
            <button
              type="button"
              onClick={() => setExpressDelivery(true)}
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[8.5px] md:text-[9px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                expressDelivery
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Zap className="hidden md:block w-2.5 h-2.5" />
              {bi('Hızlı', 'Fast')}
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToCounter}
            className="inline-flex rounded-lg border border-white/10 bg-[#1B2432] px-1.5 py-0.5 [@media(min-height:560px)]:py-1 text-[9px] md:text-[9.5px] font-semibold text-slate-200 hover:bg-[#243042] whitespace-nowrap cursor-pointer"
          >
            ← {bi('Tezgah', 'Counter')}
          </button>
        </div>
      </div>

      {/* TAB 1: ALL 6 ACCESSORIES WITH HERO PRODUCT SHOWCASE (3x2 ZERO SCROLL) */}
      {subTab === 'ACCESSORIES' && (
        !accLicensed ? (
          <div className="flex-1 h-full min-h-0 rounded-2xl border border-amber-400/35 bg-[#151D28] flex flex-col items-center justify-center text-center p-2.5 [@media(min-height:560px)]:p-4 gap-1.5 [@media(min-height:560px)]:gap-2.5 overflow-hidden">
            <div className="w-8 h-8 [@media(min-height:560px)]:w-10 [@media(min-height:560px)]:h-10 rounded-xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 [@media(min-height:560px)]:w-5 [@media(min-height:560px)]:h-5 text-amber-400" />
            </div>
            <div className="space-y-0.5 max-w-md">
              <div className="text-[9.5px] font-mono font-bold text-amber-300 uppercase tracking-wider">
                {bi('YENİ İŞ KOLU · AKSESUAR REYONU', 'NEW BUSINESS LINE · ACCESSORY RACK')}
              </div>
              <h3 className="font-display text-xs [@media(min-height:560px)]:text-sm font-extrabold text-slate-50">
                {bi('Aksesuar Reyonu & Toptan Lisansı', 'Accessory Rack & Wholesale License')}
              </h3>
              <p className="text-[10px] [@media(min-height:560px)]:text-[11px] text-slate-300 leading-snug">
                {bi(
                  'Kırılmaz cam, kılıf, araç tutucu, hızlı şarj ve kulaklık toptan alımını aç! Müşterilere hem tezgahtan hem telefon yanında çapraz satış yaparak günlük kârını katla.',
                  'Unlock wholesale ordering for glass, cases, car mounts, chargers & earbuds! Boost daily profits with counter retail and phone cross-sell bundles.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-[10.5px] font-mono">
              <span className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 font-extrabold text-amber-300">
                {formatTRY(accLicenseSpec.cost)} · {bi('Anında Açılır', 'Instant Unlock')}
              </span>
            </div>
            {pendingAccLicense ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 py-1.5 text-[10.5px] font-bold text-sky-300">
                <Clock className="w-3.5 h-3.5" />
                {bi(`Kurulumda (${pendingAccLicense.daysRemaining} gün kaldı)`, `Installing (${pendingAccLicense.daysRemaining}d left)`)}
              </span>
            ) : (
              <button
                type="button"
                disabled={shop.cash < accLicenseSpec.cost}
                onClick={() => onBuyUpgrade('accessory_license')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-1.5 [@media(min-height:560px)]:py-2 text-[10.5px] [@media(min-height:560px)]:text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer tabular-nums"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {shop.cash < accLicenseSpec.cost
                  ? bi(`Yetersiz Kasa (${formatTRY(accLicenseSpec.cost)} Gerekli)`, `Need ${formatTRY(accLicenseSpec.cost)}`)
                  : bi(`Aksesuar Lisansını Aç (${formatTRY(accLicenseSpec.cost)})`, `Unlock Accessory License (${formatTRY(accLicenseSpec.cost)})`)}
              </button>
            )}
          </div>
        ) : (
        <div className="flex-1 h-full min-h-0 grid grid-cols-3 grid-rows-2 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden">
          {ACCESSORY_CATALOG.map((spec) => {
            const loc = getLocalizedAccessory(spec.id, lang);
            const stock = shop.accessories[spec.id];
            const unlocked = isAccessoryUnlocked(spec.id, shop.shopTier, shop.upgrades);
            const unitCost = getAccessoryWholesaleCost(spec.id, shop.legacyPath);
            const fee = expressDelivery ? EXPRESS_ACCESSORY_FEE : 0;
            const cost3 = unitCost * 3 + fee;
            const cost6 = unitCost * 6 + fee;
            const currentTag = stock?.retailPrice ?? spec.recommendedPrice;
            const unitMargin = currentTag - unitCost;

            return (
              <div
                key={spec.id}
                className={`relative rounded-xl border p-1.5 [@media(min-height:560px)]:p-2.5 flex flex-col gap-1 [@media(min-height:560px)]:gap-2 min-h-0 overflow-hidden ${
                  unlocked
                    ? 'border-white/10 bg-[#151D28]'
                    : 'border-white/5 bg-[#121821]/85'
                }`}
              >
                {/* Top Header: Title + Category + Stock/Level */}
                <div className="shrink-0 flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-[11px] [@media(min-height:560px)]:text-xs font-extrabold text-slate-100 truncate leading-tight">
                      {loc.name}
                    </div>
                    <div className="hidden [@media(min-height:520px)]:block text-[10px] text-slate-400 truncate">
                      {loc.category}
                    </div>
                  </div>
                  {unlocked ? (
                    <span className="font-mono text-[9.5px] font-extrabold rounded px-1.5 py-0.5 bg-emerald-500/15 text-emerald-300 shrink-0 tabular-nums">
                      {bi('Stok', 'Qty')}: {stock?.quantity ?? 0}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 font-mono text-[9.5px] font-extrabold rounded px-1.5 py-0.5 bg-amber-500/15 text-amber-300 shrink-0">
                      <Lock className="w-2.5 h-2.5" />
                      {bi(`Dük.${spec.minShopTier}`, `T${spec.minShopTier}`)}
                    </span>
                  )}
                </div>

                {/* Center Product Art Showcase Stage — scales proportionally inside grid row */}
                <div className="flex-1 min-h-0 rounded-lg border border-white/8 bg-[#0D131C] px-2 py-1 flex items-center justify-center gap-2 overflow-hidden">
                  <AccessoryProductArt
                    id={spec.id}
                    className={`h-full max-h-9 [@media(min-height:540px)]:max-h-16 lg:max-h-20 w-auto shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)] ${
                      !unlocked ? 'opacity-45' : ''
                    }`}
                  />

                  {unlocked ? (
                    <div className="min-w-0 space-y-0.5 text-[9.5px] [@media(min-height:560px)]:text-[10.5px] tabular-nums leading-tight">
                      <div className="text-slate-400 truncate">
                        {bi('Alış', 'Cost')}:{' '}
                        <strong className="font-mono text-slate-100">
                          {formatTRY(unitCost)}
                        </strong>
                      </div>
                      <div className="text-slate-400 truncate">
                        {bi('Kâr', 'Net')}:{' '}
                        <strong className="font-mono text-emerald-400">
                          +{formatTRY(unitMargin)}
                        </strong>
                      </div>
                      <div className="hidden [@media(min-height:540px)]:block text-[9.5px] text-slate-500 truncate">
                        {bi('Önerilen', 'MSRP')}: {formatTRY(spec.recommendedPrice)}
                      </div>
                    </div>
                  ) : (
                    <div className="min-w-0 text-left space-y-0.5">
                      <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-200 truncate">
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                        {bi(`${spec.minShopTier}. Dükkan`, `Shop Tier ${spec.minShopTier}`)}
                      </div>
                      <div className="hidden [@media(min-height:520px)]:block text-[9.5px] text-slate-400 truncate">
                        {bi(`Şu an ${shop.shopTier}. Dükkan`, `Currently Tier ${shop.shopTier}`)}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Controls */}
                {unlocked ? (
                  <div className="shrink-0 space-y-1 [@media(min-height:560px)]:space-y-1.5 tabular-nums">
                    <div className="flex items-center justify-between gap-1 rounded-lg bg-[#0E141D] border border-white/8 px-1.5 py-0.5 [@media(min-height:560px)]:px-2 [@media(min-height:560px)]:py-1">
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {bi('Reyon Etiketi', 'Shelf Tag')}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateAccessoryPrice(
                              spec.id,
                              Math.max(spec.minPrice, currentTag - 25)
                            )
                          }
                          className="w-5 h-5 rounded bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
                          aria-label={bi('Fiyatı düşür', 'Lower price')}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono text-[11px] font-extrabold text-amber-300 min-w-[54px] text-center">
                          {formatTRY(currentTag)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateAccessoryPrice(
                              spec.id,
                              Math.min(spec.maxPrice, currentTag + 25)
                            )
                          }
                          className="w-5 h-5 rounded bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
                          aria-label={bi('Fiyatı artır', 'Raise price')}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={shop.cash < cost3}
                        onClick={() =>
                          onBuyAccessoryStock(spec.id, 3, expressDelivery)
                        }
                        className="rounded-lg bg-amber-500/15 border border-amber-400/35 py-1 text-[10.5px] font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        +3 ({formatTRY(cost3)})
                      </button>
                      <button
                        type="button"
                        disabled={shop.cash < cost6}
                        onClick={() =>
                          onBuyAccessoryStock(spec.id, 6, expressDelivery)
                        }
                        className="rounded-lg bg-amber-500 py-1 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        +6 ({formatTRY(cost6)})
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="shrink-0 rounded-lg bg-white/5 border border-white/6 py-1.5 text-center text-[10px] font-semibold text-slate-400">
                    {bi(
                      `Kilitli Ürün · Alış ${formatTRY(unitCost)}`,
                      `Locked Item · Wholesale ${formatTRY(unitCost)}`
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )
      )}

      {/* TAB 2: FACTORY-SEALED BRAND DISTRIBUTORS WITH LARGE BOX + PHONE MODEL VISUALS */}
      {subTab === 'BRAND_NEW' && (
        !brandNewLicensed ? (
          <div className="flex-1 h-full min-h-0 rounded-2xl border border-amber-400/35 bg-[#151D28] flex flex-col items-center justify-center text-center p-2.5 [@media(min-height:560px)]:p-4 gap-1.5 [@media(min-height:560px)]:gap-2.5 overflow-hidden">
            <div className="w-8 h-8 [@media(min-height:560px)]:w-10 [@media(min-height:560px)]:h-10 rounded-xl border border-amber-400/40 bg-amber-500/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 [@media(min-height:560px)]:w-5 [@media(min-height:560px)]:h-5 text-amber-400" />
            </div>
            <div className="space-y-0.5 max-w-md">
              <div className="text-[9.5px] font-mono font-bold text-amber-300 uppercase tracking-wider">
                {bi('YENİ İŞ KOLU · RESMİ BAYİLİK', 'NEW BUSINESS LINE · OFFICIAL DEALERSHIP')}
              </div>
              <h3 className="font-display text-xs [@media(min-height:560px)]:text-sm font-extrabold text-slate-50">
                {bi('Sıfır Kutu Resmi Bayilik Lisansı', 'Sealed Brand-New Dealership License')}
              </h3>
              <p className="text-[10px] [@media(min-height:560px)]:text-[11px] text-slate-300 leading-snug">
                {bi(
                  '2. el ticaretin ötesine geç! Resmi marka distribütörlerinden 24 ay garantili sıfır kapalı kutu telefon getirme yetkisi ve flaş toptan indirimleri aç.',
                  'Go beyond 2nd-hand flipping! Unlock official 24-month warranty factory-sealed brand distributors and live flash wholesale deals.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-[10.5px] font-mono">
              <span className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 font-extrabold text-amber-300">
                {formatTRY(brandNewLicenseSpec.cost)} · {brandNewLicenseSpec.installDays} {bi('gün', 'd')}
              </span>
            </div>
            {pendingBrandNewLicense ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 py-1.5 text-[10.5px] font-bold text-sky-300">
                <Clock className="w-3.5 h-3.5" />
                {bi(`Bayilik Onayında (${pendingBrandNewLicense.daysRemaining} gün kaldı)`, `Approval Pending (${pendingBrandNewLicense.daysRemaining}d left)`)}
              </span>
            ) : (
              <button
                type="button"
                disabled={shop.cash < brandNewLicenseSpec.cost}
                onClick={() => onBuyUpgrade('brand_new_license')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-1.5 [@media(min-height:560px)]:py-2 text-[10.5px] [@media(min-height:560px)]:text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer tabular-nums"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {shop.cash < brandNewLicenseSpec.cost
                  ? bi(`Yetersiz Kasa (${formatTRY(brandNewLicenseSpec.cost)} Gerekli)`, `Need ${formatTRY(brandNewLicenseSpec.cost)}`)
                  : bi(`Bayilik Lisansı Al (${formatTRY(brandNewLicenseSpec.cost)})`, `Buy Dealership License (${formatTRY(brandNewLicenseSpec.cost)})`)}
              </button>
            )}
          </div>
        ) : (
        <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
          {/* Live FX / Chip Supply Wave Banner */}
          {shop.marketSupplyWave && (() => {
            const wave = shop.marketSupplyWave;
            const deltaPct = Math.round((wave.wholesaleMultiplier - 1) * 100);
            const isDip = wave.kind === 'FX_DIP';
            const isHike = wave.kind === 'FX_SURGE' || wave.kind === 'CHIP_SHORTAGE';
            return (
              <div
                className={`shrink-0 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[10px] tabular-nums ${
                  isDip
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                    : isHike
                    ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                    : 'border-white/10 bg-[#151D28] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-extrabold whitespace-nowrap">{wave.title}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="truncate opacity-90">{wave.description}</span>
                </div>
                <span className="font-mono font-extrabold whitespace-nowrap shrink-0">
                  {deltaPct === 0
                    ? bi('Normal', 'Normal')
                    : `${deltaPct > 0 ? '+' : ''}${deltaPct}%`} · {wave.daysRemaining}g
                </span>
              </div>
            );
          })()}

          {flashActive && flashDeal && (
            <div className="shrink-0 flex items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="font-bold text-rose-200 truncate">
                  {bi(
                    `FLAŞ İNDİRİM: ${flashDeal.brand} -%${flashDeal.discountPct}`,
                    `FLASH SALE: ${flashDeal.brand} -${flashDeal.discountPct}%`
                  )}
                </span>
                <span className="font-mono text-[10px] text-amber-300 shrink-0">
                  ({bi('Kalan', 'Left')}: {flashDeal.remainingStock})
                </span>
              </div>
              <span className="text-[10px] text-rose-200/80 whitespace-nowrap shrink-0">
                {bi('Rakipler kapmadan al!', 'Snatch before rivals!')}
              </span>
            </div>
          )}

          {/* Distributor Selector Tabs */}
          <div className="shrink-0 grid grid-cols-4 gap-1.5">
            {BRAND_DISTRIBUTORS.map((d) => {
              const loc = getLocalizedDistributor(d.id, lang);
              const unlocked = isDistributorUnlocked(
                d.id,
                shop.shopTier,
                shop.reputation,
                shop.upgrades
              );
              const selected = d.id === activeDist.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedDistId(d.id);
                    setModelPage(0);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-left transition-colors cursor-pointer min-w-0 ${
                    selected
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-[#151D28] text-slate-300 hover:bg-[#1B2533]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10.5px] font-bold truncate">
                      {d.brands.join(' & ')}
                    </span>
                    {!unlocked && (
                      <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[9.5px] text-slate-400 truncate mt-0.5">
                    {unlocked
                      ? bi('Bayilik Açık', 'Authorized')
                      : loc.tagline}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Distributor Models Grid */}
          {!distUnlocked ? (
            <div className="flex-1 h-full min-h-0 rounded-xl border border-dashed border-amber-400/25 bg-[#151D28] flex flex-col items-center justify-center text-center p-3 overflow-hidden">
              <Lock className="w-6 h-6 text-amber-400 mb-1.5" />
              <div className="text-xs font-bold text-slate-100">
                {activeDistLoc.name}
              </div>
              <p className="text-[10.5px] text-slate-400 mt-1 max-w-md">
                {activeDistLoc.description}
              </p>
              <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10.5px] font-bold text-amber-300">
                {bi(
                  `Gereken: ${activeDist.minShopTier}. Dükkan · ${activeDist.minReputation.toFixed(1)}★ İtibar`,
                  `Requires: Shop Tier ${activeDist.minShopTier} · ${activeDist.minReputation.toFixed(1)}★ Rep`
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-2 text-[9.5px] px-1">
                {(() => {
                  const swingPct = Math.round(((shop.dailyWholesalePriceMult ?? 1) - 1) * 100);
                  const fastTickets = shop.fastCargoTickets ?? 0;
                  const vipActive = hasPatronVipPack(shop.ownedIapPacks);
                  return (
                    <>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono font-bold ${
                            swingPct < 0
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : swingPct > 0
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-white/8 text-slate-300'
                          }`}
                        >
                          {bi('Günlük Piyasa', 'Daily Market')}: {swingPct > 0 ? `+${swingPct}%` : `${swingPct}%`}
                        </span>
                        {vipActive && (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 font-mono font-extrabold text-amber-200">
                            <Crown className="w-2.5 h-2.5 text-amber-300" />
                            {bi('VIP -%8', 'VIP -8%')}
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 truncate">
                        {fastTickets > 0
                          ? bi(
                              `🎫 ${fastTickets} Hızlı Kargo Bileti (Hızlı teslimat ücretsiz!)`,
                              `🎫 ${fastTickets} Fast Cargo Tickets (Free express!)`
                            )
                          : bi(
                              'Popüler & amiral modellerde günlük stok limiti + 1-2 gün kargo süresi geçerlidir.',
                              'Daily stock limits + 1-2d cargo lead time apply on popular models.'
                            )}
                      </span>
                    </>
                  );
                })()}
              </div>
              <div className="flex-1 h-full min-h-0 grid grid-cols-4 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden">
                {visibleModels.map((spec) => {
                  const baseWholesale = getDistributorWholesalePrice(
                    spec,
                    shop.shopTier,
                    shop.dailyWholesaleDiscountBrand,
                    shop.legacyPath,
                    shop.distributorLoyalty?.[activeDist.id] ?? 0,
                    flashDeal,
                    shop.marketSupplyWave,
                    shop.fxRate,
                    shop.wholesaleTrustCount ?? 0,
                    shop.dailyWholesalePriceMult ?? 1,
                    shop.ownedIapPacks
                  );
                  const isFlashBrand =
                    flashActive && flashDeal?.brand === spec.brand;
                  const finalWholesale = baseWholesale;
                  const preOrderCost = roundPrice(finalWholesale * 0.92);
                  const stockLeft = shop.dailyWholesaleStock?.[spec.id] ?? 1;
                  const isSoldOut = stockLeft <= 0;
                  const leadDays = getWholesaleLeadDays(spec.tier, false);
                  const hasFastTicket = (shop.fastCargoTickets ?? 0) > 0;
                  const deliveryFee =
                    expressDelivery && !hasFastTicket ? EXPRESS_PHONE_FEE : 0;
                  const totalPay = finalWholesale + deliveryFee;
                  const canBuyOnCredit =
                    !isSoldOut &&
                    Boolean(onOrderBrandNewPhoneOnCredit) &&
                    !hasOverdueTab &&
                    creditAvailable >= totalPay;
                  const estRetail = estimateBrandNewRetailValue(
                    spec,
                    shop.dailyNews,
                    shop.marketSupplyWave,
                    shop.fxRate
                  );
                  const estTax = calculateSaleTax(
                    estRetail,
                    shop.staff,
                    shop.staffLevels
                  );
                  const estProfit = estRetail - estTax.taxAmount - totalPay;

                  return (
                    <div
                      key={spec.id}
                      className={`rounded-xl border p-1.5 [@media(min-height:560px)]:p-2 flex flex-col gap-1 [@media(min-height:560px)]:gap-1.5 min-h-0 overflow-hidden ${
                        isSoldOut
                          ? 'border-white/8 bg-[#121822] opacity-65'
                          : isFlashBrand
                          ? 'border-rose-400/50 bg-[#1B1722]'
                          : 'border-white/10 bg-[#151D28]'
                      }`}
                    >
                      {/* Model Title Header */}
                      <div className="shrink-0 flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <div className="text-[10.5px] [@media(min-height:560px)]:text-[11px] font-extrabold text-slate-100 truncate">
                            {spec.brand} {spec.model}
                          </div>
                          <div className="text-[9px] text-slate-400">
                            {spec.storage} · {bi(`${leadDays}g Kargo`, `${leadDays}d Cargo`)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[8.5px] font-extrabold ${
                              isSoldOut
                                ? 'bg-rose-500/20 text-rose-300'
                                : stockLeft <= 1
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {isSoldOut
                              ? bi('Tükendi', 'Sold Out')
                              : bi(`Stok ${stockLeft}`, `Qty ${stockLeft}`)}
                          </span>
                          {isFlashBrand && (
                            <span className="rounded bg-rose-500/20 px-1 py-0.5 text-[8.5px] font-extrabold text-rose-300">
                              -%{flashDeal?.discountPct}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* HERO DUAL VISUAL STAGE: SEALED BOX + ACTUAL PHONE MODEL */}
                      <div className="flex-1 min-h-0 rounded-xl border border-white/8 bg-[#0D131C] p-1.5 flex items-center justify-center gap-2 overflow-hidden">
                        <PhoneBoxArt
                          spec={spec}
                          className="h-full max-h-14 [@media(min-height:540px)]:max-h-24 w-auto"
                        />
                        <PhoneModelThumb
                          spec={spec}
                          showBack
                          className="h-full max-h-14 [@media(min-height:540px)]:max-h-24 w-auto"
                        />
                      </div>

                      {/* Pricing Breakdown */}
                      <div className="shrink-0 space-y-0.5 rounded-lg bg-[#0E141D] border border-white/8 p-1.5 text-[10px] tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-400">
                            {bi('Bayi Alış', 'Wholesale')}
                          </span>
                          <span className="font-mono font-bold text-slate-100">
                            {formatTRY(totalPay)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">
                            {bi('Vitrin Satış', 'Est. Retail')}
                          </span>
                          <span className="font-mono text-amber-300">
                            {formatTRY(estRetail)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-white/8 pt-0.5">
                          <span className="text-slate-400">
                            {bi('Tahmini Net', 'Est. Net')}
                          </span>
                          <span
                            className={`font-mono font-extrabold ${
                              estProfit >= 0
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {estProfit >= 0 ? '+' : ''}
                            {formatTRY(estProfit)}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 grid grid-cols-2 gap-1 tabular-nums">
                        <button
                          type="button"
                          disabled={isSoldOut || shop.cash < totalPay}
                          onClick={() =>
                            onOrderBrandNewPhone(
                              spec,
                              finalWholesale,
                              expressDelivery,
                              false
                            )
                          }
                          className="rounded-lg bg-amber-500 py-1.5 px-1 text-[9.5px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap truncate"
                        >
                          {isSoldOut
                            ? bi('Stok Yok', 'Sold Out')
                            : expressDelivery
                            ? bi(
                                `${hasFastTicket ? '🎫 ' : ''}Hemen · ${formatTRY(totalPay)}`,
                                `${hasFastTicket ? '🎫 ' : ''}Now · ${formatTRY(totalPay)}`
                              )
                            : bi(`${leadDays}g · ${formatTRY(totalPay)}`, `${leadDays}d · ${formatTRY(totalPay)}`)}
                        </button>
                        {onOrderBrandNewPhoneOnCredit ? (
                          <button
                            type="button"
                            disabled={!canBuyOnCredit}
                            onClick={() =>
                              onOrderBrandNewPhoneOnCredit(
                                spec,
                                finalWholesale,
                                expressDelivery
                              )
                            }
                            title={bi(
                              `3 Gün Vadeli Senetle Çek (Kalan Limit: ${formatTRY(creditAvailable)}) — Vadesinde ödersen limitin & güven indirimin kalıcı artar!`,
                              `Order on 3-Day Credit (Available: ${formatTRY(creditAvailable)}) — Pay on time to grow limit & permanent trust discount!`
                            )}
                            className="rounded-lg border border-emerald-400/45 bg-emerald-500/15 py-1.5 px-1 text-[9.5px] font-extrabold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap truncate"
                          >
                            {bi('Vadeli (3G)', 'Credit (3D)')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isSoldOut || shop.cash < preOrderCost}
                            onClick={() =>
                              onOrderBrandNewPhone(
                                spec,
                                preOrderCost,
                                false,
                                true
                              )
                            }
                            className="rounded-lg border border-sky-400/40 bg-sky-500/15 py-1.5 px-1 text-[9.5px] font-extrabold text-sky-200 hover:bg-sky-500/25 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap truncate"
                          >
                            {bi(`Ön -8% · ${formatTRY(preOrderCost)}`, `Pre -8% · ${formatTRY(preOrderCost)}`)}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalModelPages > 1 && (
                <div className="shrink-0 flex items-center justify-center gap-2 text-[11px]">
                  <button
                    type="button"
                    disabled={safeModelPage === 0}
                    onClick={() => setModelPage((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    {bi('Önceki', 'Prev')}
                  </button>
                  <span className="font-mono text-slate-400">
                    {safeModelPage + 1} / {totalModelPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeModelPage >= totalModelPages - 1}
                    onClick={() =>
                      setModelPage((p) => Math.min(totalModelPages - 1, p + 1))
                    }
                    className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                  >
                    {bi('Sonraki', 'Next')}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        )
      )}

      {/* TAB 3: SPARE PARTS STOCK (PAID LICENSE GATE + SCREEN / BATTERY / BOARD KIT) */}
      {subTab === 'SPARE_PARTS' && (
        !sparePartsLicensed ? (
          <div className="flex-1 h-full min-h-0 rounded-2xl border border-emerald-400/35 bg-[#151D28] flex flex-col items-center justify-center text-center p-2.5 [@media(min-height:560px)]:p-4 gap-1.5 [@media(min-height:560px)]:gap-2.5 overflow-hidden">
            <div className="w-8 h-8 [@media(min-height:560px)]:w-10 [@media(min-height:560px)]:h-10 rounded-xl border border-emerald-400/40 bg-emerald-500/15 flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 [@media(min-height:560px)]:w-5 [@media(min-height:560px)]:h-5 text-emerald-400" />
            </div>
            <div className="space-y-0.5 max-w-md">
              <div className="text-[9.5px] font-mono font-bold text-emerald-300 uppercase tracking-wider">
                {bi('YENİ İŞ KOLU · YEDEK PARÇA STOĞU', 'NEW BUSINESS LINE · SPARE PARTS STOCK')}
              </div>
              <h3 className="font-display text-xs [@media(min-height:560px)]:text-sm font-extrabold text-slate-50">
                {bi('Yedek Parça Toptan Lisansı', 'Spare Parts Wholesale License')}
              </h3>
              <p className="text-[10px] [@media(min-height:560px)]:text-[11px] text-slate-300 leading-snug">
                {bi(
                  'Orijinal ekran, pil ve anakart kitlerini toptan alıp stokla! Stoktaki parçalar atölye tamirlerinde parça masrafını 0 ₺’ye indirir ve 5’li paketlerde %15 indirim sağlar.',
                  'Stock OEM screens, batteries & board kits at wholesale! Stocked parts drop workshop repair part costs to $0 with 15% off 5-packs.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-[10.5px] font-mono">
              <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-extrabold text-emerald-300">
                {formatTRY(sparePartsLicenseSpec.cost)} · {bi('Anında Açılır', 'Instant Unlock')}
              </span>
            </div>
            {pendingSparePartsLicense ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 py-1.5 text-[10.5px] font-bold text-sky-300">
                <Clock className="w-3.5 h-3.5" />
                {bi(`Kurulumda (${pendingSparePartsLicense.daysRemaining} gün kaldı)`, `Installing (${pendingSparePartsLicense.daysRemaining}d left)`)}
              </span>
            ) : (
              <button
                type="button"
                disabled={shop.cash < sparePartsLicenseSpec.cost}
                onClick={() => onBuyUpgrade('spare_parts_license')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-1.5 [@media(min-height:560px)]:py-2 text-[10.5px] [@media(min-height:560px)]:text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 cursor-pointer tabular-nums"
              >
                <Wrench className="w-3.5 h-3.5" />
                {shop.cash < sparePartsLicenseSpec.cost
                  ? bi(`Yetersiz Kasa (${formatTRY(sparePartsLicenseSpec.cost)} Gerekli)`, `Need ${formatTRY(sparePartsLicenseSpec.cost)}`)
                  : bi(`Yedek Parça Lisansını Aç (${formatTRY(sparePartsLicenseSpec.cost)})`, `Unlock Spare Parts (${formatTRY(sparePartsLicenseSpec.cost)})`)}
              </button>
            )}
          </div>
        ) : (
        <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
          {(() => {
            const spMult = shop.dailySparePartPriceMult ?? 1;
            const spSwingPct = Math.round((spMult - 1) * 100);
            const hasFastTicket = (shop.fastCargoTickets ?? 0) > 0;
            const courierAdd = expressDelivery ? (hasFastTicket ? 0 : 200) : 0;
            return (
              <>
                <div className="shrink-0 rounded-xl border border-emerald-400/25 bg-emerald-500/8 px-2.5 py-1 flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-emerald-200 font-semibold truncate">
                    {bi(
                      'Stokta parça tutarsan tamir riski %0 olur ve masraf 0 ₺’ye düşer! Standart sipariş 1g kargo, Hızlı Kurye anında gelir.',
                      'Keep parts in stock for 0% repair risk & $0 part cost! Standard order takes 1d cargo, Express is instant.'
                    )}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold ${
                        spSwingPct < 0
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : spSwingPct > 0
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {bi('Piyasa', 'Market')}: {spSwingPct > 0 ? `+${spSwingPct}%` : `${spSwingPct}%`}
                    </span>
                    <span className="font-mono text-emerald-300 font-extrabold">
                      {bi('Stok', 'Stock')}: {totalSpareStock}
                    </span>
                  </div>
                </div>

                <div className="flex-1 h-full min-h-0 grid grid-cols-3 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden">
                  {SPARE_PARTS_CATALOG.map((part) => {
                    const qty = shop.spareParts?.[part.id] ?? 0;
                    const effUnit = getEffectiveSparePartPrice(part.unitCost, spMult);
                    const effPack5 = getEffectiveSparePartPrice(part.pack5Cost, spMult);
                    const pay1 = effUnit + courierAdd;
                    const pay5 = effPack5 + courierAdd;
                    return (
                      <div
                        key={part.id}
                        className="rounded-xl border border-white/10 bg-[#151D28] p-2 [@media(min-height:560px)]:p-2.5 flex flex-col justify-between gap-1 [@media(min-height:560px)]:gap-1.5 min-h-0 overflow-hidden"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <div className="text-[11px] [@media(min-height:560px)]:text-xs font-extrabold text-slate-100 truncate">
                              {lang === 'en' ? part.nameEn : part.nameTr}
                            </div>
                            <div className="text-[9.5px] text-emerald-300 font-semibold mt-0.5 truncate">
                              {part.id === 'screen'
                                ? bi('Çatlak cam & yan sanayi ekran', 'Cracked glass & aftermarket screen')
                                : part.id === 'battery'
                                ? bi('Bitik pil & sahte BMS çipi', 'Degraded battery & fake BMS')
                                : bi('Şarj soketi, sıvı teması & kasa', 'Charging port, liquid & chassis')}
                            </div>
                          </div>
                          <span className="rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-emerald-300 shrink-0 tabular-nums">
                            ×{qty}
                          </span>
                        </div>

                        <div className="flex flex-1 min-h-0 rounded-xl border border-white/8 bg-[#0D131C] p-1.5 [@media(min-height:560px)]:p-2 flex-col items-center justify-center text-center gap-1 overflow-hidden">
                          <Wrench className="w-6 h-6 [@media(min-height:560px)]:w-7 [@media(min-height:560px)]:h-7 text-amber-400/90 shrink-0" />
                          <p className="text-[9.5px] [@media(min-height:560px)]:text-[10px] text-slate-300 leading-snug max-w-[200px] line-clamp-2">
                            {lang === 'en' ? part.descEn : part.descTr}
                          </p>
                        </div>

                        <div className="space-y-1 tabular-nums">
                          <div className="flex justify-between text-[9.5px] text-slate-400">
                            <span>
                              {expressDelivery
                                ? hasFastTicket
                                  ? bi('🎫 Hızlı Bilet (Anında)', '🎫 Fast Ticket (Instant)')
                                  : bi('⚡ Hızlı Kurye (+200₺)', `⚡ Express (+${formatTRY(200, 'en')})`)
                                : bi('📦 Standart Kargo (1g)', '📦 Standard Cargo (1d)')}
                            </span>
                            <span className="font-mono font-bold text-slate-100">
                              {formatTRY(effUnit)}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              disabled={!onBuySparePart || shop.cash < pay1}
                              onClick={() => onBuySparePart?.(part.id, 1, expressDelivery)}
                              className="rounded-lg border border-amber-400/40 bg-amber-500/15 py-1 text-[9.5px] [@media(min-height:560px)]:text-[10px] font-extrabold text-amber-200 hover:bg-amber-500/25 disabled:opacity-35 cursor-pointer whitespace-nowrap"
                            >
                              +1 ({formatTRY(pay1)})
                            </button>
                            <button
                              type="button"
                              disabled={!onBuySparePart || shop.cash < pay5}
                              onClick={() => onBuySparePart?.(part.id, 5, expressDelivery)}
                              className="rounded-lg bg-amber-500 py-1 text-[9.5px] [@media(min-height:560px)]:text-[10px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer whitespace-nowrap"
                            >
                              +5 ({formatTRY(pay5)})
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
        )
      )}

      {/* TAB 3B: KOMŞU ESNAF YARDIMLAŞMASI (PARÇA ÖDÜNÇ & KONSİNYE NADİR CİHAZ) */}
      {subTab === 'NEIGHBOR' && (() => {
        const offer = shop.neighborConsignmentOffer;
        const offerSpec = offer
          ? PHONE_CATALOG.find((p) => p.id === offer.specId) ?? null
          : null;
        const borrowedToday = shop.neighborPartsBorrowedToday ?? 0;
        const remainingBorrows = Math.max(0, 3 - borrowedToday);
        return (
          <div className="flex-1 h-full min-h-0 grid grid-cols-12 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden tabular-nums">
            {/* Left: Borrow Urgent Spare Parts from Komşu Ahmet Usta */}
            <div className="col-span-6 rounded-xl border border-emerald-400/25 bg-[#151D28] p-2 [@media(min-height:560px)]:p-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden">
              <div className="shrink-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 truncate">
                    <Handshake className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{bi('Komşudan Acil Parça Ödünç Al', 'Borrow Urgent Parts from Neighbor')}</span>
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-300 shrink-0">
                    {bi(`Hak: ${remainingBorrows}/3`, `Left: ${remainingBorrows}/3`)}
                  </span>
                </div>
                <p className="hidden [@media(min-height:480px)]:block text-[10px] text-slate-400 mt-1 leading-snug">
                  {bi(
                    'Elinde parça kalmadığında lisans beklemeksizin yan dükkândaki Komşu Ahmet Usta’dan küçük komisyonla anında parça çekebilirsin.',
                    'Out of parts? Borrow instantly from Neighbor Ahmet for a small commission—no license needed.'
                  )}
                </p>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5">
                {SPARE_PARTS_CATALOG.map((part) => {
                  const qty = shop.spareParts?.[part.id] ?? 0;
                  const borrowCost = getNeighborBorrowPartCost(part.id);
                  return (
                    <div
                      key={part.id}
                      className="rounded-lg border border-white/10 bg-[#0E141D] px-2.5 py-1.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-bold text-slate-100 truncate">
                          {lang === 'en' ? part.nameEn : part.nameTr}
                        </div>
                        <div className="text-[9.5px] text-slate-400">
                          {bi('Mevcut Stok', 'In Stock')}: <strong className="font-mono text-emerald-300">{qty}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!onBorrowNeighborPart || remainingBorrows <= 0 || shop.cash < borrowCost}
                        onClick={() => onBorrowNeighborPart?.(part.id)}
                        className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-35 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {bi(`Ödünç Al · ${formatTRY(borrowCost)}`, `Borrow · ${formatTRY(borrowCost)}`)}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Daily Rare Neighbor Consignment Device */}
            <div className="col-span-6 rounded-xl border border-amber-400/25 bg-[#151D28] p-2 [@media(min-height:560px)]:p-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {bi('Komşu Konsinye Nadir Cihaz', 'Neighbor Consignment Device')}
                </span>
                <span className="font-mono text-[9.5px] text-slate-400">
                  {bi('3 Gün Emanet', '3-Day Consignment')}
                </span>
              </div>

              {offer && offerSpec ? (
                <>
                  <div className="flex-1 min-h-0 rounded-xl border border-white/8 bg-[#0D131C] p-2.5 flex items-center gap-3 overflow-hidden">
                    <PhoneModelThumb spec={offerSpec} showBack className="h-full max-h-28 w-auto shrink-0" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs font-extrabold text-slate-50 truncate">
                        {offerSpec.brand} {offerSpec.model} ({offerSpec.storage})
                      </div>
                      <div className="text-[10px] text-amber-300 font-semibold">
                        {offer.ownerName} · {bi('Kusursuz & TR Kayıtlı', 'Mint & TR Registered')}
                      </div>
                      <div className="space-y-0.5 text-[10px] pt-1 border-t border-white/8">
                        <div className="flex justify-between">
                          <span className="text-slate-400">{bi('Şimdi Kapora', 'Deposit Now')}</span>
                          <span className="font-mono font-bold text-amber-300">{formatTRY(offer.depositCost)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">{bi('Satılınca Komşu Payı', 'Neighbor Share on Sale')}</span>
                          <span className="font-mono text-slate-200">{formatTRY(offer.ownerShare)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">{bi('Tahmini Vitrin Satışı', 'Est. Retail')}</span>
                          <span className="font-mono font-bold text-emerald-400">{formatTRY(offer.retailEstimate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {offer.accepted ? (
                    <div className="shrink-0 w-full rounded-lg border border-emerald-400/35 bg-emerald-500/12 py-1.5 text-center text-[10.5px] font-extrabold text-emerald-300">
                      ✓ {bi('Vitrine Eklendi · Satılınca Pay Otomatik Ödenir', 'Listed on Showcase · Share Auto-Paid on Sale')}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!onAcceptNeighborConsignment || shop.cash < offer.depositCost}
                      onClick={() => onAcceptNeighborConsignment?.()}
                      className="shrink-0 w-full rounded-lg bg-amber-500 py-1.5 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-35 cursor-pointer whitespace-nowrap"
                    >
                      {bi(
                        `Konsinye Çek & Vitrine Koy (Kapora: ${formatTRY(offer.depositCost)})`,
                        `Take on Consignment (Deposit: ${formatTRY(offer.depositCost)})`
                      )}
                    </button>
                  )}
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-[10.5px] text-slate-400 px-4">
                  <Handshake className="w-7 h-7 text-slate-600 mb-1.5" />
                  {bi(
                    '2. günden itibaren pasaj komşuların her gün vitrinine koyman için 1 nadir cihazı küçük kapora ile konsinye teklif eder.',
                    'Starting Day 2, neighboring merchants offer 1 rare device daily on consignment for a small deposit.'
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* TAB 2B: WHOLESALER 3-DAY CREDIT LEDGER (SENET / VERESİYE DEFTERİ) */}
      {subTab === 'SENET' && (
        <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden tabular-nums">
          <div className="shrink-0 grid grid-cols-4 gap-1.5">
            <div className="rounded-xl border border-white/10 bg-[#151D28] px-2.5 py-1.5">
              <div className="text-[9px] font-mono text-slate-400">
                {bi('TOPTANCI LİMİTİ', 'CREDIT LIMIT')}
              </div>
              <div className="font-mono text-xs font-extrabold text-slate-100">
                {formatTRY(creditLimit)}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-400/25 bg-[#151D28] px-2.5 py-1.5">
              <div className="text-[9px] font-mono text-slate-400">
                {bi('KULLANILABİLİR', 'AVAILABLE')}
              </div>
              <div className="font-mono text-xs font-extrabold text-emerald-300">
                {formatTRY(creditAvailable)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-400/25 bg-[#151D28] px-2.5 py-1.5">
              <div className="text-[9px] font-mono text-slate-400">
                {bi('ESNAF GÜVEN İNDİRİMİ', 'TRUST DISCOUNT')}
              </div>
              <div className="font-mono text-xs font-extrabold text-amber-300">
                -%{trustDiscountPct}{' '}
                <span className="text-[9px] text-slate-400 font-normal">
                  ({shop.wholesaleTrustCount ?? 0}/8)
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-sky-400/25 bg-[#151D28] px-2.5 py-1.5">
              <div className="text-[9px] font-mono text-slate-400">
                {bi('CANLI DOLAR KURU', 'IMPORT INDEX')}
              </div>
              <div
                className={`font-mono text-xs font-extrabold ${
                  fxDelta > 0.05
                    ? 'text-emerald-300'
                    : fxDelta < -0.05
                    ? 'text-rose-300'
                    : 'text-sky-200'
                }`}
              >
                {lang === 'en' ? `IDX ${formatFxIndexValue(fxRate)}` : `$${fxRate.toFixed(2)}`}{' '}
                {fxDelta > 0.05 ? '▲' : fxDelta < -0.05 ? '▼' : '·'}
              </div>
            </div>
          </div>

          {creditTabs.length === 0 ? (
            <div className="flex-1 h-full rounded-xl border border-dashed border-white/10 bg-[#151D28] flex flex-col items-center justify-center text-center p-4 gap-1.5">
              <Clock className="w-7 h-7 text-emerald-400/70" />
              <div className="text-xs font-extrabold text-slate-100">
                {bi('Açık Toptancı Senedin Yok', 'No Open Wholesaler Credit Tabs')}
              </div>
              <p className="text-[10.5px] text-slate-400 max-w-md leading-snug">
                {bi(
                  'Sıfır Telefon sekmesinden nakit ödemeden 3 gün vadeli ("Vadeli (3G)") mal çekebilirsin. Senetlerini vadesinde ödedikçe limitin yükselir ve tüm distribütörlerde kalıcı -%8’e kadar Esnaf Güven İndirimi açılır!',
                  'Order sealed phones on 3-day credit from the Sealed tab with zero cash upfront. Paying on time permanently grows your credit limit and unlocks up to -8% Wholesaler Trust Discount!'
                )}
              </p>
              {brandNewLicensed && (
                <button
                  type="button"
                  onClick={() => setSubTab('BRAND_NEW')}
                  className="mt-1 rounded-lg bg-amber-500 px-3 py-1 text-[10.5px] font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  {bi('Sıfır Telefonlara Git →', 'Go to Sealed Phones →')}
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">
            <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-2 gap-1.5 overflow-hidden">
              {visibleCreditTabs.map((tab) => {
                const daysLeft = tab.dueDay - shop.day;
                const isOverdue = daysLeft < 0 || (tab.overdueDays ?? 0) > 0;
                const isDueToday = daysLeft === 0 && !isOverdue;
                const canPay = shop.cash >= tab.amount;
                return (
                  <div
                    key={tab.id}
                    className={`rounded-xl border p-2 sm:p-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden ${
                      isOverdue
                        ? 'border-rose-400/60 bg-rose-950/25'
                        : isDueToday
                        ? 'border-amber-400/60 bg-amber-500/12'
                        : 'border-white/10 bg-[#151D28]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-extrabold text-slate-100 truncate">
                          {tab.itemLabel}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[8.5px] font-extrabold shrink-0 ${
                            isOverdue
                              ? 'bg-rose-500 text-white'
                              : isDueToday
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {isOverdue
                            ? bi(`GECİKTİ (${tab.overdueDays ?? Math.abs(daysLeft)}G)`, `OVERDUE`)
                            : isDueToday
                            ? bi('BUGÜN SON!', 'DUE TODAY!')
                            : bi(`${daysLeft} gün kaldı`, `${daysLeft}d left`)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="text-[9.5px] text-slate-400">
                          {bi(`Vade: Gün ${tab.dueDay}`, `Due: Day ${tab.dueDay}`)}
                        </span>
                        <span className="font-mono text-sm font-black text-amber-300">
                          {formatTRY(tab.amount)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canPay}
                      onClick={() => onPayWholesaleTab?.(tab.id)}
                      className={`w-full rounded-lg py-1.5 text-[10.5px] font-extrabold transition-colors cursor-pointer disabled:opacity-35 ${
                        isOverdue
                          ? 'bg-rose-500 text-white hover:bg-rose-400'
                          : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      }`}
                    >
                      {canPay
                        ? bi(`Senedi Öde · ${formatTRY(tab.amount)}`, `Pay Tab · ${formatTRY(tab.amount)}`)
                        : bi('Kasa Yetersiz', 'Insufficient Cash')}
                    </button>
                  </div>
                );
              })}
            </div>
            {totalSenetPages > 1 && (
              <div className="shrink-0 flex items-center justify-center gap-2 text-[11px]">
                <button
                  type="button"
                  disabled={safeSenetPage === 0}
                  onClick={() => setSenetPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2.5 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {bi('Önceki', 'Prev')}
                </button>
                <span className="font-mono text-slate-400">
                  {safeSenetPage + 1} / {totalSenetPages}
                </span>
                <button
                  type="button"
                  disabled={safeSenetPage >= totalSenetPages - 1}
                  onClick={() => setSenetPage((p) => Math.min(totalSenetPages - 1, p + 1))}
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2.5 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  {bi('Sonraki', 'Next')}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: IN-TRANSIT CARGO ORDERS */}
      {subTab === 'CARGO' && (
        <div className="flex-1 h-full min-h-0 flex flex-col gap-1.5 overflow-hidden">
          {pendingOrders.length === 0 ? (
            <div className="flex-1 h-full rounded-xl border border-dashed border-white/10 bg-[#151D28] flex flex-col items-center justify-center text-center p-4 overflow-hidden">
              <Package className="w-7 h-7 text-slate-500 mb-1.5" />
              <div className="text-[11px] font-bold text-slate-200">
                {bi('Yolda bekleyen toptancı kargon yok', 'No wholesale shipments in transit')}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                {bi(
                  'Standart kargo ile verilen siparişler ertesi sabah dükkanına teslim edilir.',
                  'Standard wholesale orders arrive at your shop the next morning.'
                )}
              </p>
            </div>
          ) : (
            <>
            <div className="flex-1 h-full min-h-0 grid grid-cols-3 grid-rows-2 gap-1.5 [@media(min-height:560px)]:gap-2 overflow-hidden">
              {visibleCargoOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-sky-400/25 bg-[#151D28] p-2 flex flex-col justify-between gap-1 min-h-0 overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-100 truncate">
                      {ord.label}
                    </span>
                    <span className="font-mono text-[10px] font-bold rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-300 whitespace-nowrap">
                      {ord.daysRemaining} {bi('gün', 'd')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-slate-400 tabular-nums">
                    <span>
                      {ord.kind === 'ACCESSORY'
                        ? bi('Aksesuar Kolisi', 'Accessory Box')
                        : bi('Sıfır Telefon', 'Sealed Phone')}
                    </span>
                    <span className="font-mono text-amber-300">
                      {formatTRY(ord.wholesaleCost)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {totalCargoPages > 1 && (
              <div className="shrink-0 flex items-center justify-center gap-2 text-[11px]">
                <button
                  type="button"
                  disabled={safeCargoPage === 0}
                  onClick={() => setCargoPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2.5 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {bi('Önceki', 'Prev')}
                </button>
                <span className="font-mono text-slate-400">
                  {safeCargoPage + 1} / {totalCargoPages}
                </span>
                <button
                  type="button"
                  disabled={safeCargoPage >= totalCargoPages - 1}
                  onClick={() => setCargoPage((p) => Math.min(totalCargoPages - 1, p + 1))}
                  className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#151D28] px-2.5 py-0.5 text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  {bi('Sonraki', 'Next')}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
