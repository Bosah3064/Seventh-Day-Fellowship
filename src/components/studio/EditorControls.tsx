import { useState } from 'react';
import type * as React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BRAND_COLORS, DIMENSION_PRESETS, POSTER_CATEGORIES } from '../../data/constants';
import type {
  BackgroundStyleOption,
  DimensionPresetId,
  FontFamilyOption,
  LogoColorMode,
  PosterDimensions,
  PosterEditorConfig,
  PosterTemplate,
} from '../../types';
import { downloadLogoPng } from '../../utils/logoRecolor';
import { ImageFrameStyleControls } from './ImageFrameStyleControls';
import { getThemePalette } from './PosterContentBlocks';
import { PhotoUploadField } from './PhotoUploadField';

interface EditorControlsProps {
  templateId: string;
  onTemplateChange: (tpl: PosterTemplate) => void;
  dimensions: PosterDimensions;
  onDimensionsChange: (dim: PosterDimensions) => void;
  config: PosterEditorConfig;
  onConfigChange: (next: PosterEditorConfig) => void;
  onResetToTemplate: () => void;
}

const SECTION_LABELS: Record<string, string> = {
  header: 'Main Title & Theme',
  speaker: 'Speaker / Honoree Spotlight',
  scripture: 'Bible Scripture Box',
  programme: 'Programme / Cards / Metrics',
  platform: 'Date, Time & TikTok Live Bar',
  footer: 'Footer & Additional Notes',
};

export const COLOR_THEMES: Array<{
  id: BackgroundStyleOption;
  label: string;
  swatch: string;
  accent: string;
  text: string;
  light: boolean;
}> = [
  { id: 'royal-radiance', label: 'Royal Blue + Gold', swatch: '#0754C8', accent: '#F4C542', text: '#FFFFFF', light: false },
  { id: 'deep-sanctuary', label: 'Midnight + Gold', swatch: '#071B57', accent: '#F4C542', text: '#FFFFFF', light: false },
  { id: 'navy-gold', label: 'Navy + Crown Gold', swatch: '#06133D', accent: '#F4C542', text: '#FFFDF6', light: false },
  { id: 'sky-prayer', label: 'Sky Blue + Navy', swatch: '#74B3F4', accent: '#0754C8', text: '#06133D', light: true },
  { id: 'emerald-chalkboard', label: 'Emerald + Gold', swatch: '#0D4A3E', accent: '#F4C542', text: '#FFFFFF', light: false },
  { id: 'imperial-burgundy', label: 'Burgundy + Gold', swatch: '#5B1131', accent: '#F4C542', text: '#FFF9ED', light: false },
  { id: 'teal-revival', label: 'Teal + Gold Glow', swatch: '#0B5C7A', accent: '#F4C542', text: '#FFFFFF', light: false },
  { id: 'ivory-silver', label: 'Periwinkle Mist + Navy', swatch: '#B8CCF0', accent: '#0754C8', text: '#06133D', light: true },
  { id: 'light-sky', label: 'Cerulean Sky + Gold', swatch: '#7ABCF9', accent: '#0754C8', text: '#06133D', light: true },
  { id: 'warm-parchment', label: 'Champagne Gold + Navy', swatch: '#DDBB80', accent: '#071B57', text: '#06133D', light: true },
  { id: 'sunlit-thanksgiving', label: 'Thanksgiving Sunburst', swatch: '#F59E0B', accent: '#15803D', text: '#0D3B2E', light: true },
  { id: 'violet-dawn', label: 'Aurora Violet + Aqua', swatch: '#4C1D95', accent: '#67E8F9', text: '#FFFFFF', light: false },
  { id: 'rose-blush', label: 'Rose Blush + Berry', swatch: '#F7E5EB', accent: '#BE185D', text: '#4C1D31', light: true },
  { id: 'copper-sunset', label: 'Copper Sunset + Cream', swatch: '#9A3412', accent: '#FDE68A', text: '#FFF8F0', light: false },
  { id: 'ocean-jade', label: 'Ocean Jade + Coral', swatch: '#0F766E', accent: '#FDBA74', text: '#FFFFFF', light: false },
  { id: 'lavender-cloud', label: 'Lavender Cloud + Plum', swatch: '#E9E1FF', accent: '#7C3AED', text: '#32215E', light: true },
  { id: 'crossover-fire', label: 'Crossover Fire Amber', swatch: '#C2410C', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-emerald', label: 'Crossover Emerald Rays', swatch: '#055E1E', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-royal-cobalt', label: 'Crossover Royal Blue', swatch: '#1D4ED8', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-crimson-flame', label: 'Crossover Crimson Red', swatch: '#991B1B', accent: '#FBBF24', text: '#FFFFFF', light: false },
  { id: 'crossover-purple-reign', label: 'Crossover Purple Gold', swatch: '#581C87', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-teal-eclipse', label: 'Crossover Teal Glow', swatch: '#0F766E', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-midnight-obsidian', label: 'Crossover Obsidian Gold', swatch: '#141219', accent: '#FACC15', text: '#FFFFFF', light: false },
  { id: 'crossover-burgundy-wine', label: 'Crossover Burgundy', swatch: '#6D0F36', accent: '#FACC15', text: '#FFFFFF', light: false },
];

export const EditorControls: React.FC<EditorControlsProps> = ({
  templateId,
  onTemplateChange,
  dimensions,
  onDimensionsChange,
  config,
  onConfigChange,
  onResetToTemplate,
}) => {
  const { templates, permissions, churchSettings, notify } = usePortal();
  const visibleTemplates = templates.filter(
    (t) => t.isApproved || permissions.canManageTemplates
  );
  const activeLogoSrc = config.customLogoOverrideUrl || churchSettings.officialLogoUrl;
  const activePalette = getThemePalette(config);

  const handleDownloadRecoloredLogo = async () => {
    try {
      const mode = config.logoColorMode ?? 'original';
      const transparent = Boolean(config.logoTransparentBg);
      const tint =
        mode === 'custom'
          ? config.logoTintColor || '#0754C8'
          : !transparent || activePalette.light
          ? activePalette.primaryBright
          : '#FFFFFF';
      await downloadLogoPng(
        activeLogoSrc,
        {
          tintColor: tint,
          accentColor: config.accentColor || activePalette.accent,
          transparentBg: Boolean(config.logoTransparentBg),
          recolor: mode !== 'original',
        },
        `${churchSettings.churchName}-logo-${mode}`
      );
      notify({
        type: 'success',
        title: 'Logo PNG downloaded',
        description: 'Your customized logo image has been exported cleanly as a PNG file.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Logo export failed',
        description: err instanceof Error ? err.message : 'Unable to export logo.',
      });
    }
  };

  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);

  const update = (patch: Partial<PosterEditorConfig>) =>
    onConfigChange({ ...config, ...patch });

  const reorderSection = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= config.sectionOrder.length) {
      return;
    }
    const next = [...config.sectionOrder];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    update({ sectionOrder: next });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.sectionOrder.length) return;
    const next = [...config.sectionOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    update({ sectionOrder: next });
  };

  return (
    <div className="space-y-5">
      {/* Template & Reset */}
      <div className="p-3.5 rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#071B57]">Design Template</label>
          <button
            type="button"
            onClick={onResetToTemplate}
            className="text-[11px] font-semibold text-[#0754C8] hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset to Template</span>
          </button>
        </div>
        <select
          value={templateId}
          onChange={(e) => {
            const tpl = visibleTemplates.find((t) => t.id === e.target.value);
            if (tpl) onTemplateChange(tpl);
          }}
          className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-xs font-semibold text-[#06133D] focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
        >
          {POSTER_CATEGORIES.map((cat) => {
            const catTemplates = visibleTemplates.filter((t) => t.category === cat.id);
            if (catTemplates.length === 0) return null;
            return (
              <optgroup key={cat.id} label={`${cat.label} (${catTemplates.length})`}>
                {catTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.recommendedDimensions.replace('_', ' ')})
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
      </div>

      {/* Auto-Resize Page & Template Size Toggle */}
      <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#C5CEDB] bg-[#EAF3FF]/60 cursor-pointer">
        <div>
          <p className="text-xs font-bold text-[#071B57]">Auto-Resize Pages &amp; Template Size</p>
          <p className="text-[11px] text-slate-600">
            Automatically adapt canvas dimensions to templates and expand page height when you add items.
          </p>
        </div>
        <input
          type="checkbox"
          checked={config.autoResizePage !== false}
          onChange={(e) => update({ autoResizePage: e.target.checked })}
          className="w-4 h-4 accent-[#0754C8] shrink-0"
        />
      </label>

      {/* Poster Dimensions (TikTok & WhatsApp Ready) */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-[#071B57]">
          Poster Format (TikTok, WhatsApp &amp; Print)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(DIMENSION_PRESETS) as DimensionPresetId[]).map((presetId) => {
            const p = DIMENSION_PRESETS[presetId];
            const active = dimensions.presetId === presetId;
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => onDimensionsChange(structuredClone(p))}
                className={`p-2 rounded-xl border text-left transition ${
                  active
                    ? 'bg-[#EAF3FF] border-[#0754C8] text-[#0754C8]'
                    : 'bg-white border-[#C5CEDB] text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="text-[11px] font-bold">{p.label}</p>
                <p className="text-[10px] opacity-75">
                  {presetId === 'custom' ? 'Custom W × H' : `${p.width} × ${p.height}px`}
                </p>
              </button>
            );
          })}
        </div>

        {dimensions.presetId === 'custom' && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-[11px] font-semibold text-slate-600">Width (px)</label>
              <input
                type="number"
                min={600}
                max={2400}
                value={dimensions.width}
                onChange={(e) =>
                  onDimensionsChange({
                    ...dimensions,
                    width: Math.max(600, Math.min(2400, Number(e.target.value) || 1080)),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">Height (px)</label>
              <input
                type="number"
                min={600}
                max={2400}
                value={dimensions.height}
                onChange={(e) =>
                  onDimensionsChange({
                    ...dimensions,
                    height: Math.max(600, Math.min(2400, Number(e.target.value) || 1920)),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* Color Theme Switcher */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-[#071B57]">
          Poster Color Theme &amp; Mood
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {COLOR_THEMES.map((theme) => {
            const active = config.backgroundStyle === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() =>
                  update({
                    backgroundStyle: theme.id,
                    primaryTextColor: theme.text,
                    accentColor: theme.accent,
                  })
                }
                className={`p-2 rounded-xl border text-left flex items-center gap-1.5 transition ${
                  active
                    ? 'border-[#0754C8] bg-[#EAF3FF] ring-1 ring-[#0754C8]'
                    : 'border-[#C5CEDB] bg-white hover:bg-slate-50'
                }`}
              >
                <span className="flex -space-x-1 shrink-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: theme.swatch }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: theme.accent }}
                  />
                </span>
                <span className="text-[10px] font-bold text-[#06133D] truncate">
                  {theme.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography & Alignment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[#071B57] mb-1">Heading Font</label>
          <select
            value={config.fontFamily}
            onChange={(e) => update({ fontFamily: e.target.value as FontFamilyOption })}
            className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-xs font-semibold"
          >
            <option value="cinzel">Cinzel (Ceremonial Serif)</option>
            <option value="playfair">Playfair Display (Editorial)</option>
            <option value="montserrat">Montserrat (Bold Flyer Display)</option>
            <option value="outfit">Outfit (Contemporary Clean)</option>
            <option value="jakarta">Plus Jakarta Sans (Modern)</option>
            <option value="cormorant">Cormorant Garamond (Classic)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#071B57] mb-1">Text Alignment</label>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'left', icon: AlignLeft },
                { id: 'center', icon: AlignCenter },
                { id: 'right', icon: AlignRight },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => update({ textAlign: id })}
                className={`py-2 rounded-xl border flex items-center justify-center transition ${
                  config.textAlign === id
                    ? 'bg-[#0754C8] text-white border-[#0754C8]'
                    : 'bg-white text-slate-600 border-[#C5CEDB]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-[#071B57]">Manual Font Size Multiplier</label>
          <span className="text-xs font-bold text-[#0754C8]">
            {Math.round(config.fontSizeScale * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0.78}
          max={1.25}
          step={0.02}
          value={config.fontSizeScale}
          onChange={(e) => update({ fontSizeScale: Number(e.target.value) })}
          className="w-full accent-[#0754C8]"
        />
      </div>

      {/* Headline Style & Text Color Moods */}
      <div className="p-3.5 rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-2.5">
        <label className="block text-xs font-bold text-[#071B57]">
          Headline Text Style &amp; Color Palette
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'classic', label: 'Classic Editorial' },
              { id: 'uppercase-impact', label: 'Bold Caps' },
              { id: 'gold-foil', label: 'Gold Glow' },
            ] as const
          ).map((hs) => (
            <button
              key={hs.id}
              type="button"
              onClick={() => update({ headlineStyle: hs.id })}
              className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold transition ${
                (config.headlineStyle ?? 'classic') === hs.id
                  ? 'bg-[#071B57] text-[#F4C542] border-[#071B57]'
                  : 'bg-white text-slate-600 border-[#C5CEDB]'
              }`}
            >
              {hs.label}
            </button>
          ))}
        </div>

        {/* Canva-style Letter Tracking & Curated Brand Pairings */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Headline Letter Spacing
            </span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'tight', label: 'Tight' },
                  { id: 'normal', label: 'Balanced' },
                  { id: 'wide', label: 'Wide' },
                ] as const
              ).map((ls) => (
                <button
                  key={ls.id}
                  type="button"
                  onClick={() => update({ letterSpacingMode: ls.id })}
                  className={`px-2 py-0.5 rounded border text-[10px] font-bold transition ${
                    (config.letterSpacingMode ?? 'normal') === ls.id
                      ? 'bg-[#0754C8] text-white border-[#0754C8]'
                      : 'bg-white text-slate-600 border-[#C5CEDB]'
                  }`}
                >
                  {ls.label}
                </button>
              ))}
            </div>
          </div>

          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 pt-1">
            One-Click Font + Theme Studio Combos
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                {
                  label: 'Cathedral Luxury',
                  fontFamily: 'cinzel',
                  backgroundStyle: 'navy-gold',
                  primaryTextColor: '#FFFDF6',
                  accentColor: '#F4C542',
                },
                {
                  label: 'Broadcast Punch',
                  fontFamily: 'montserrat',
                  backgroundStyle: 'royal-radiance',
                  primaryTextColor: '#FFFFFF',
                  accentColor: '#F4C542',
                },
                {
                  label: 'Youth Editorial',
                  fontFamily: 'outfit',
                  backgroundStyle: 'light-sky',
                  primaryTextColor: '#06133D',
                  accentColor: '#0754C8',
                },
                {
                  label: 'Sunlit Outreach',
                  fontFamily: 'playfair',
                  backgroundStyle: 'sunlit-thanksgiving',
                  primaryTextColor: '#0D3B2E',
                  accentColor: '#D97706',
                },
              ] as const
            ).map((combo) => (
              <button
                key={combo.label}
                type="button"
                onClick={() =>
                  update({
                    fontFamily: combo.fontFamily,
                    backgroundStyle: combo.backgroundStyle,
                    primaryTextColor: combo.primaryTextColor,
                    accentColor: combo.accentColor,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] bg-white hover:border-[#0754C8] hover:bg-[#EAF3FF] text-left transition flex items-center gap-2"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                  style={{ backgroundColor: combo.accentColor }}
                />
                <span className="text-[10px] font-extrabold text-[#06133D] truncate">
                  {combo.label}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          {(
            [
              { label: 'White + Gold Foil', text: '#FFFFFF', accent: '#F4C542' },
              { label: 'Navy + Royal Blue', text: '#06133D', accent: '#0754C8' },
              { label: 'Cream + Gold Crown', text: '#FFF8E7', accent: '#F4C542' },
              { label: 'Silver + Cyan Glow', text: '#F8FAFF', accent: '#25F4EE' },
            ] as const
          ).map((pair) => (
            <button
              key={pair.label}
              type="button"
              onClick={() =>
                update({ primaryTextColor: pair.text, accentColor: pair.accent })
              }
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-left transition"
            >
              <span className="flex -space-x-1 shrink-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300"
                  style={{ backgroundColor: pair.text }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300"
                  style={{ backgroundColor: pair.accent }}
                />
              </span>
              <span className="text-[10px] font-bold text-[#06133D] truncate">
                {pair.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Colors & Custom Background */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#071B57] mb-1">Primary Text</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.primaryTextColor}
                onChange={(e) => update({ primaryTextColor: e.target.value })}
                className="w-9 h-9 rounded-lg border border-[#C5CEDB] cursor-pointer"
              />
              <div className="flex gap-1">
                {[BRAND_COLORS.white, BRAND_COLORS.midnightBlue, BRAND_COLORS.lightBlue].map(
                  (hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => update({ primaryTextColor: hex })}
                      className="w-5 h-5 rounded-full border border-[#C5CEDB]"
                      style={{ backgroundColor: hex }}
                    />
                  )
                )}
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#071B57] mb-1">Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.accentColor}
                onChange={(e) => update({ accentColor: e.target.value })}
                className="w-9 h-9 rounded-lg border border-[#C5CEDB] cursor-pointer"
              />
              <div className="flex gap-1">
                {[BRAND_COLORS.goldAccent, BRAND_COLORS.royalBlue, BRAND_COLORS.silver].map(
                  (hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => update({ accentColor: hex })}
                      className="w-5 h-5 rounded-full border border-[#C5CEDB]"
                      style={{ backgroundColor: hex }}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#071B57] mb-1">
            Custom Background Image (Optional)
          </label>
          <select
            value={config.backgroundStyle}
            onChange={(e) => {
              const nextBg = e.target.value as BackgroundStyleOption;
              const matched = COLOR_THEMES.find((t) => t.id === nextBg);
              update(
                matched
                  ? {
                      backgroundStyle: nextBg,
                      primaryTextColor: matched.text,
                      accentColor: matched.accent,
                    }
                  : { backgroundStyle: nextBg }
              );
            }}
            className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-xs font-semibold"
          >
            {COLOR_THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
            <option value="custom-image">Custom Uploaded Background</option>
          </select>
        </div>

        {config.backgroundStyle === 'custom-image' && (
          <div className="space-y-2.5">
            <PhotoUploadField
              label="Upload Background Image"
              value={config.customBackgroundUrl}
              mediaCategory="background_image"
              onChange={(url) => update({ customBackgroundUrl: url })}
            />
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#071B57] mb-1">
                <span>Background Overlay Darkness (Text Readability)</span>
                <span>{Math.round((config.bgOverlayOpacity ?? 0.36) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.05}
                value={config.bgOverlayOpacity ?? 0.36}
                onChange={(e) => update({ bgOverlayOpacity: Number(e.target.value) })}
                className="w-full accent-[#0754C8]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Logo Placement, Shape, Scale & Fine Position */}
      <div className="p-3.5 rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#071B57]">Church Logo Positioning &amp; Style</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                update({ logoOffsetX: 0, logoOffsetY: 0, logoScale: 1 })
              }
              className="text-[11px] font-semibold text-[#0754C8] hover:underline"
            >
              Reset
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0754C8] cursor-pointer">
              <input
                type="checkbox"
                checked={config.showLogo}
                onChange={(e) => update({ showLogo: e.target.checked })}
                className="accent-[#0754C8]"
              />
              <span>Show</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'top-left', label: 'Top Left' },
              { id: 'top-center', label: 'Top Center' },
              { id: 'top-right', label: 'Top Right' },
              { id: 'bottom-center', label: 'Bottom' },
            ] as const
          ).map((pos) => (
            <button
              key={pos.id}
              type="button"
              onClick={() => update({ logoPlacement: pos.id, logoOffsetX: 0, logoOffsetY: 0 })}
              className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold transition ${
                config.logoPlacement === pos.id
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-white text-slate-600 border-[#C5CEDB]'
              }`}
            >
              {pos.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'badge', label: 'Rounded Badge' },
              { id: 'circle', label: 'Circle' },
              { id: 'square', label: 'Clean Card' },
            ] as const
          ).map((sh) => (
            <button
              key={sh.id}
              type="button"
              onClick={() => update({ logoShape: sh.id })}
              className={`py-1.5 rounded-lg border text-[10px] font-semibold ${
                (config.logoShape ?? 'badge') === sh.id
                  ? 'bg-[#071B57] text-[#F4C542] border-[#071B57]'
                  : 'bg-white text-slate-600 border-[#C5CEDB]'
              }`}
            >
              {sh.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] font-semibold text-slate-600">
              Scale ({Math.round(config.logoScale * 100)}%)
            </label>
            <input
              type="range"
              min={0.65}
              max={1.45}
              step={0.05}
              value={config.logoScale}
              onChange={(e) => update({ logoScale: Number(e.target.value) })}
              className="w-full accent-[#0754C8]"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-600">
              Move X ({config.logoOffsetX ?? 0}px)
            </label>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={config.logoOffsetX ?? 0}
              onChange={(e) => update({ logoOffsetX: Number(e.target.value) })}
              className="w-full accent-[#0754C8]"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-600">
              Move Y ({config.logoOffsetY ?? 0}px)
            </label>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={config.logoOffsetY ?? 0}
              onChange={(e) => update({ logoOffsetY: Number(e.target.value) })}
              className="w-full accent-[#0754C8]"
            />
          </div>
        </div>

        <PhotoUploadField
          label="Poster-Specific Logo Override (Optional)"
          value={config.customLogoOverrideUrl}
          mediaCategory="church_logo"
          onChange={(url) => update({ customLogoOverrideUrl: url })}
          helperText="Leave empty to use the official Seventh Day Fellowship logo. Tip: drag logo directly on preview!"
        />

        {/* Logo Source Selection: Official / Uploaded Image vs System Vector Crest */}
        <div className="p-2.5 rounded-xl border border-[#C5CEDB] bg-white space-y-2">
          <span className="block text-[11px] font-bold text-[#071B57]">
            Choose Logo Source
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => update({ logoUseVector: false })}
              className={`py-1.5 px-2 rounded-lg border text-[11px] font-bold transition ${
                !config.logoUseVector
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-[#F8FAFF] text-slate-600 border-[#C5CEDB] hover:bg-[#EAF3FF]'
              }`}
            >
              Church / Uploaded Logo Image
            </button>
            <button
              type="button"
              onClick={() => update({ logoUseVector: true, logoTransparentBg: true })}
              className={`py-1.5 px-2 rounded-lg border text-[11px] font-bold transition ${
                config.logoUseVector
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-[#F8FAFF] text-slate-600 border-[#C5CEDB] hover:bg-[#EAF3FF]'
              }`}
            >
              System Vector Crest
            </button>
          </div>
        </div>

        {/* Dynamic Logo Color Changer & Standalone Export */}
        <div className="p-2.5 rounded-xl border border-[#C5CEDB] bg-white space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#071B57]">
              Logo Color Changer &amp; Export
            </span>
            <button
              type="button"
              onClick={handleDownloadRecoloredLogo}
              className="px-2.5 py-1 rounded-lg bg-[#071B57] hover:bg-[#06133D] text-[#F4C542] text-[10px] font-bold inline-flex items-center gap-1 transition"
              title="Download this recolored logo as a PNG"
            >
              <Download className="w-3 h-3" />
              <span>Download Logo PNG</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'original', label: 'Original' },
                { id: 'auto-theme', label: 'Match Theme' },
                { id: 'custom', label: 'Custom Color' },
              ] as Array<{ id: LogoColorMode; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (m.id === 'original') {
                    update({
                      logoColorMode: 'original',
                      logoTransparentBg: false,
                    });
                  } else {
                    update({
                      logoColorMode: m.id,
                      logoTransparentBg: true,
                    });
                  }
                }}
                className={`py-1.5 px-1.5 rounded-lg border text-[10px] font-bold transition ${
                  (config.logoColorMode ?? 'original') === m.id
                    ? 'bg-[#0754C8] text-white border-[#0754C8]'
                    : 'bg-[#F8FAFF] text-slate-600 border-[#C5CEDB]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[
                { label: 'Royal Blue', hex: '#0754C8' },
                { label: 'Crown Gold', hex: '#F4C542' },
                { label: 'Emerald', hex: '#0D4A3E' },
                { label: 'Burgundy', hex: '#5B1131' },
                { label: 'Teal', hex: '#0B5C7A' },
                { label: 'White', hex: '#FFFFFF' },
              ].map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() =>
                    update({
                      logoColorMode: 'custom',
                      logoTintColor: sw.hex,
                      logoTransparentBg: true,
                    })
                  }
                  className={`w-5 h-5 rounded-full border transition ${
                    (config.logoColorMode ?? 'original') === 'custom' &&
                    (config.logoTintColor || '').toUpperCase() === sw.hex
                      ? 'ring-2 ring-[#0754C8] scale-110'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
              <input
                type="color"
                value={config.logoTintColor || '#0754C8'}
                onChange={(e) =>
                  update({
                    logoColorMode: 'custom',
                    logoTintColor: e.target.value,
                    logoTransparentBg: true,
                  })
                }
                title="Pick any logo color"
                className="w-6 h-6 rounded border border-[#C5CEDB] cursor-pointer"
              />
            </div>

            <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#071B57] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(config.logoTransparentBg)}
                onChange={(e) => update({ logoTransparentBg: e.target.checked })}
                className="accent-[#0754C8]"
              />
              <span>Transparent BG</span>
            </label>
          </div>
        </div>

        <label className="flex items-center justify-between pt-1 border-t border-[#C5CEDB]/60 cursor-pointer">
          <span className="text-[11px] font-bold text-[#071B57]">
            Show &ldquo;SEVENTH DAY FELLOWSHIP&rdquo; title after Logo
          </span>
          <input
            type="checkbox"
            checked={config.showBrandTitleAfterLogo !== false}
            onChange={(e) => update({ showBrandTitleAfterLogo: e.target.checked })}
            className="w-4 h-4 accent-[#0754C8]"
          />
        </label>
      </div>

      {/* Speaker Photo Enlargement, Framing & Section Styles */}
      <ImageFrameStyleControls
        framing={config.speakerFraming}
        onChange={(nextFraming) => update({ speakerFraming: nextFraming })}
      />

      {/* Section Visibility & Repositioning */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[#071B57]">
            Section Visibility &amp; Order
          </label>
          <span className="text-[10px] text-slate-500">Drag rows or use arrows</span>
        </div>
        <div className="space-y-1.5">
          {config.sectionOrder.map((secKey, idx) => {
            const visible = config.visibleSections[secKey] !== false;
            return (
              <div
                key={secKey}
                draggable
                onDragStart={() => setDragSectionIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragSectionIdx !== null) {
                    reorderSection(dragSectionIdx, idx);
                    setDragSectionIdx(null);
                  }
                }}
                onDragEnd={() => setDragSectionIdx(null)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border bg-white cursor-grab active:cursor-grabbing transition ${
                  dragSectionIdx === idx
                    ? 'border-[#0754C8] ring-2 ring-[#0754C8]/20'
                    : 'border-[#C5CEDB]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-xs font-semibold text-[#06133D] truncate">
                    {SECTION_LABELS[secKey] ?? secKey}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    className="p-1 rounded hover:bg-[#EAF3FF] text-slate-500"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    className="p-1 rounded hover:bg-[#EAF3FF] text-slate-500"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        visibleSections: {
                          ...config.visibleSections,
                          [secKey]: !visible,
                        },
                      })
                    }
                    className={`p-1 rounded ${
                      visible
                        ? 'text-[#0754C8] hover:bg-[#EAF3FF]'
                        : 'text-slate-400 hover:bg-slate-100'
                    }`}
                  >
                    {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
