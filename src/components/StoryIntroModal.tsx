import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgePercent,
  Check,
  HeartHandshake,
  Package,
  Sparkles,
  Store,
  Wrench,
} from 'lucide-react';
import { LEGACY_PATH_LIST, STARTING_CASH } from '../game/catalog';
import { formatTRY } from '../game/engine';
import { useLanguage } from '../game/i18n';
import { soundFX } from '../game/sound';
import { LegacyPathId, ShopSignColor } from '../game/types';

interface StoryIntroModalProps {
  onComplete: (
    legacyPath: LegacyPathId,
    shopName: string,
    signColor: ShopSignColor
  ) => void;
}

const SHOP_PRESETS_TR = [
  'Kardeşler GSM',
  'Yıldız İletişim',
  'Pasaj Teknik',
  'Anadolu GSM',
  'Şahin İletişim',
  'Marmara Mobil',
];

const SHOP_PRESETS_EN = [
  'Starlight GSM',
  'Arcade Mobile',
  'Apex Telecom',
  'Metro Fix GSM',
  'Golden Signal',
  'Crown Mobile',
];

const SIGN_COLOR_OPTIONS: {
  id: ShopSignColor;
  labelTr: string;
  labelEn: string;
  swatch: string;
  borderCls: string;
  textCls: string;
  glowStyle: string;
}[] = [
  {
    id: 'amber',
    labelTr: 'Altın Neon',
    labelEn: 'Gold Neon',
    swatch: '#F59E0B',
    borderCls: 'border-amber-400/70 bg-[#1F170D]',
    textCls: 'text-amber-300',
    glowStyle: '0 0 24px rgba(245,158,11,0.38)',
  },
  {
    id: 'sky',
    labelTr: 'Buz Mavi',
    labelEn: 'Ice Blue',
    swatch: '#38BDF8',
    borderCls: 'border-sky-400/70 bg-[#0C1C2E]',
    textCls: 'text-sky-300',
    glowStyle: '0 0 24px rgba(56,189,248,0.38)',
  },
  {
    id: 'emerald',
    labelTr: 'Zümrüt',
    labelEn: 'Emerald',
    swatch: '#34D399',
    borderCls: 'border-emerald-400/70 bg-[#0B221B]',
    textCls: 'text-emerald-300',
    glowStyle: '0 0 24px rgba(52,211,153,0.36)',
  },
  {
    id: 'rose',
    labelTr: 'Klasik Kırmızı',
    labelEn: 'Classic Red',
    swatch: '#FB7185',
    borderCls: 'border-rose-400/70 bg-[#260F17]',
    textCls: 'text-rose-300',
    glowStyle: '0 0 24px rgba(251,113,133,0.38)',
  },
];

const LEGACY_EN: Record<
  LegacyPathId,
  {
    name: string;
    title: string;
    tagline: string;
    passiveTitle: string;
    passiveDetail: string;
    dialogueName: string;
    dialoguePreview: string;
  }
> = {
  EX_APPRENTICE: {
    name: 'Master Apprentice',
    title: 'Hardware & Micro-Repair Ace',
    tagline: 'You spent five years mastering boards, glass swaps, and fault diagnostics.',
    passiveTitle: '-20% Repair Part Cost',
    passiveDetail: 'Every repair at your bench costs 20% less and nets higher resale margins.',
    dialogueName: 'Technician Talk',
    dialoguePreview: 'Impress tech-savvy buyers and expose hidden repair flaws instantly.',
  },
  BORN_MERCHANT: {
    name: 'Street Merchant',
    title: 'Wholesale & Haggle Shark',
    tagline: 'You learned how to buy low, flip fast, and read every customer’s poker face.',
    passiveTitle: '+8% Starting Negotiation Edge',
    passiveDetail: 'Sellers drop prices faster and buyers accept higher showcase markups.',
    dialogueName: 'Market Pitch',
    dialoguePreview: 'Drop sharp street-value comparisons that melt customer resistance.',
  },
  SOCIAL_HUSTLER: {
    name: 'Arcade Charmer',
    title: 'Trust & Regulars Magnet',
    tagline: 'Everyone in the arcade knows your warm tea, honest smile, and VIP service.',
    passiveTitle: '+15% Patience & Fast Reputation',
    passiveDetail: 'Customers stay calmer in tough deals and return as loyal regulars faster.',
    dialogueName: 'Warm Hospitality',
    dialoguePreview: 'Turn grumpy skeptics into cheerful regulars with effortless rapport.',
  },
};

function renderLegacyIcon(id: LegacyPathId) {
  switch (id) {
    case 'EX_APPRENTICE':
      return <Wrench className="w-4 h-4 text-amber-400" />;
    case 'BORN_MERCHANT':
      return <BadgePercent className="w-4 h-4 text-emerald-400" />;
    case 'SOCIAL_HUSTLER':
      return <HeartHandshake className="w-4 h-4 text-sky-400" />;
  }
}

export const StoryIntroModal: React.FC<StoryIntroModalProps> = ({ onComplete }) => {
  const { lang, bi } = useLanguage();
  const [beatIndex, setBeatIndex] = useState(0);
  const [shopNameDraft, setShopNameDraft] = useState(
    lang === 'en' ? 'Arcade Mobile' : 'Pasaj GSM'
  );
  const [signColor, setSignColor] = useState<ShopSignColor>('amber');
  const [selectedLegacy, setSelectedLegacy] = useState<LegacyPathId>('EX_APPRENTICE');

  const presets = lang === 'en' ? SHOP_PRESETS_EN : SHOP_PRESETS_TR;
  const activeColorMeta =
    SIGN_COLOR_OPTIONS.find((c) => c.id === signColor) ?? SIGN_COLOR_OPTIONS[0];
  const finalShopName =
    shopNameDraft.trim().slice(0, 22) ||
    (lang === 'en' ? 'Arcade Mobile' : 'Pasaj GSM');

  const storyBeats = [
    {
      step: '01',
      kicker: bi('23 YAŞ · KENDİ KEPENGİNİ AÇ', 'AGE 23 · RAISE YOUR SHUTTER'),
      title: bi(
        `5 Yıllık Çıraklıktan Kendi 12 m² Dükkânına`,
        `From 5 Years Apprentice to Your Own 12 m² Shop`
      ),
      body: bi(
        `Liseden sonra pasajda Cemal Usta’nın yanında 5 yıl piştin. Şimdi cebinde ${formatTRY(
          STARTING_CASH
        )} birikimin ve vitrindeki ilk 2. el telefonunla kendi dükkânını açıyorsun. Önce al-sat ve tamirle başla; kazandıkça toptancı, aksesuar ve bayiliklerin kapısı tek tek açılacak.`,
        `After five years apprenticing under Master Cemal, you are opening your own stall with ${formatTRY(
          STARTING_CASH
        )} in savings and your first pre-owned phone. Start clean with buying, repairing, and flipping—wholesale, accessories, and dealerships unlock as you grow.`
      ),
      quote: bi(
        'Cemal Usta: "Artık çırağım değilsin evlat. Kendi tabelanı as, çayını demle, pasajda adını duyur!"',
        'Master Cemal: "You’re no apprentice anymore, kid. Hang your own sign, brew the tea, and make your name!"'
      ),
      icon: <Wrench className="w-5 h-5 text-amber-400" />,
    },
    {
      step: '02',
      kicker: bi('TABELANI AS · MARKANI KUR', 'HANG YOUR SIGN · NAME YOUR SHOP'),
      title: bi(
        'Dükkânına İsim Koy ve Tabela Rengini Seç',
        'Name Your Shop & Pick Your Sign Style'
      ),
      body: bi(
        'Seçtiğin isim tezgâh arkası ışıklı tabelanda, garanti belgelerinde ve esnaf kayıtlarında görünecek.',
        'Your custom shop name appears on your illuminated back-wall signboard, warranty certificates, and career save.'
      ),
      quote: '',
      icon: <Sparkles className="w-5 h-5 text-amber-300" />,
    },
    {
      step: '03',
      kicker: bi('MİRASINI SEÇ · KARİYER YOLUN', 'CHOOSE YOUR LEGACY · CAREER PATH'),
      title: bi(
        `${finalShopName} Hangi Ustalıkla Ün Kazansın?`,
        `What Specialty Defines ${finalShopName}?`
      ),
      body: bi(
        'Seçtiğin Miras kalıcı yeteneklerini ve tezgahtaki özel pazarlık diyaloğunu belirler.',
        'Your Legacy grants a permanent passive perk and unlocks a signature negotiation pitch.'
      ),
      quote: '',
      icon: <Store className="w-5 h-5 text-sky-400" />,
    },
  ];

  const beat = storyBeats[beatIndex];
  const isLast = beatIndex === storyBeats.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D13]/95 p-2">
      <motion.div
        key={beat.step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#141C27] shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
      >
        {/* Pinned Compact Header */}
        <div className="shrink-0 px-3 py-1.5 border-b border-white/8 flex items-center justify-between gap-2 bg-[#101721]">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-400">
            <span>{bi('DÜKKÂN AÇILIŞI', 'SHOP OPENING')}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="text-slate-400">{beat.step} / 03</span>
          </div>
          {beatIndex === 0 && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setBeatIndex(1);
              }}
              className="text-[10px] font-semibold text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
            >
              {bi('İsim Koymaya Geç →', 'Skip to Naming →')}
            </button>
          )}
        </div>

        {/* Scrollable Middle Content on Compact Mobile */}
        <div className="flex-1 min-h-0 overflow-y-auto pasaj-scroll overscroll-contain touch-pan-y px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col sm:justify-center">
          <div className="flex items-center gap-2 mb-1.5 shrink-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-[#1B2635] shrink-0">
              {beat.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[9.5px] font-semibold text-amber-400 tracking-wide">
                {beat.kicker}
              </div>
              <h1 className="font-display text-xs sm:text-sm font-extrabold text-slate-50 leading-tight truncate">
                {beat.title}
              </h1>
            </div>
          </div>

          <p className="text-[10.5px] sm:text-[11px] text-slate-200 leading-snug mb-2">
            {beat.body}
          </p>

          {beatIndex === 0 && (
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/8 px-2.5 py-2 text-[10.5px] text-amber-100 italic leading-snug">
              {beat.quote}
            </div>
          )}

          {beatIndex === 1 && (
            <div className="space-y-2">
              {/* Live Neon Shop Signboard Preview */}
              <div className="rounded-xl border border-white/10 bg-[#0A1018] p-2.5 flex flex-col items-center justify-center">
                <div
                  className={`rounded-lg border-2 px-4 py-1.5 text-center transition-all ${activeColorMeta.borderCls}`}
                  style={{ boxShadow: activeColorMeta.glowStyle }}
                >
                  <div
                    className={`font-display text-sm sm:text-base font-black tracking-[0.16em] uppercase ${activeColorMeta.textCls}`}
                  >
                    {finalShopName}
                  </div>
                  <div className="font-mono text-[8px] tracking-[0.22em] text-slate-300/85 uppercase mt-0.5">
                    {bi('TEKNİK SERVİS · ALIM SATIM', 'TECH REPAIR · BUY & SELL')}
                  </div>
                </div>
              </div>

              {/* Input + Sign Color Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-7">
                  <label
                    htmlFor="shop-name-input"
                    className="block text-[9.5px] font-bold text-slate-400 mb-0.5"
                  >
                    {bi('Dükkân Adı (maks. 22 karakter)', 'Shop Name (max 22 chars)')}
                  </label>
                  <input
                    id="shop-name-input"
                    type="text"
                    maxLength={22}
                    value={shopNameDraft}
                    onChange={(e) => setShopNameDraft(e.target.value)}
                    placeholder={bi('Örn: Yıldız GSM', 'e.g. Starlight GSM')}
                    className="w-full rounded-lg border border-white/18 bg-[#0D131D] px-2.5 py-1.5 text-xs font-bold text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <div className="text-[9.5px] font-bold text-slate-400 mb-0.5">
                    {bi('Tabela Neon Rengi', 'Sign Neon Color')}
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {SIGN_COLOR_OPTIONS.map((opt) => {
                      const active = signColor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={lang === 'en' ? opt.labelEn : opt.labelTr}
                          onClick={() => {
                            soundFX.playClick();
                            setSignColor(opt.id);
                          }}
                          className={`h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                            active
                              ? 'border-white scale-[1.03] bg-white/10'
                              : 'border-white/12 bg-[#0D131D] hover:border-white/30'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: opt.swatch,
                              boxShadow: active ? `0 0 10px ${opt.swatch}` : undefined,
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick One-Tap Esnaf Presets */}
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[9.5px] font-semibold text-slate-400 mr-1">
                  {bi('Hazır İsimler:', 'Quick Ideas:')}
                </span>
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setShopNameDraft(preset);
                    }}
                    className={`rounded-md border px-2 py-0.5 text-[9.5px] font-bold transition-colors cursor-pointer ${
                      shopNameDraft.trim().toLowerCase() === preset.toLowerCase()
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-white/12 bg-[#0E1520] text-slate-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {beatIndex === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {LEGACY_PATH_LIST.map((path) => {
                const active = selectedLegacy === path.id;
                const copy = lang === 'en' ? LEGACY_EN[path.id] : path;
                const borderCls = active
                  ? path.accentColor === 'amber'
                    ? 'border-amber-400 bg-amber-500/12 shadow-[0_0_16px_rgba(245,158,11,0.18)]'
                    : path.accentColor === 'emerald'
                    ? 'border-emerald-400 bg-emerald-500/12 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
                    : 'border-sky-400 bg-sky-500/12 shadow-[0_0_16px_rgba(56,189,248,0.18)]'
                  : 'border-white/10 bg-[#101720] hover:border-white/25';

                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setSelectedLegacy(path.id);
                    }}
                    className={`text-left rounded-xl border-2 p-2 transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${borderCls}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/12 bg-[#1A2433] shrink-0">
                          {renderLegacyIcon(path.id)}
                        </div>
                        {active && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                            <Check className="w-2.5 h-2.5" />
                            <span>{bi('SEÇİLDİ', 'SELECTED')}</span>
                          </span>
                        )}
                      </div>

                      <div className="font-display text-xs font-extrabold text-slate-50 leading-tight truncate">
                        {copy.name}
                      </div>
                      <div className="text-[10px] font-semibold text-amber-300/90 truncate">
                        {copy.title}
                      </div>
                      <p className="text-[10px] text-slate-300 leading-tight line-clamp-2 mt-0.5">
                        {copy.tagline}
                      </p>
                    </div>

                    <div className="space-y-1 border-t border-white/8 pt-1.5 text-[10px]">
                      <div className="font-bold text-emerald-300 leading-tight truncate">
                        {copy.passiveTitle}
                      </div>
                      <div className="rounded bg-white/[0.04] border border-white/8 px-1.5 py-1">
                        <div className="font-bold text-amber-300 leading-tight truncate">
                          {copy.dialogueName}
                        </div>
                        <div className="text-slate-400 leading-tight line-clamp-1">
                          {copy.dialoguePreview}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pinned Footer */}
        <div className="shrink-0 px-3 py-2 border-t border-white/10 bg-[#101721] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {storyBeats.map((b, i) => (
              <button
                key={b.step}
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setBeatIndex(i);
                }}
                aria-label={bi(`Adım ${i + 1}`, `Step ${i + 1}`)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === beatIndex
                    ? 'w-6 bg-amber-400'
                    : i < beatIndex
                    ? 'w-2 bg-emerald-400/70'
                    : 'w-2 bg-white/15'
                }`}
              />
            ))}
          </div>

          {isLast ? (
            <button
              type="button"
              onClick={() => onComplete(selectedLegacy, finalShopName, signColor)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Package className="w-3.5 h-3.5" />
              <span>
                {bi(
                  `Kepengi Kaldır (${finalShopName})`,
                  `Open ${finalShopName}`
                )}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setBeatIndex((i) => i + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{bi('Devam Et', 'Continue')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
