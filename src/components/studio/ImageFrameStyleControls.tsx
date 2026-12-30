import type * as React from 'react';
import { Maximize2, RotateCcw } from 'lucide-react';
import type { ImageFrameBorderStyle, ImageFrameShape, ImageFraming } from '../../types';

const BASE_SHAPE_OPTIONS: Array<{ id: ImageFrameShape; label: string }> = [
  { id: 'circle', label: 'Circle' },
  { id: 'portrait', label: 'Arch Portrait' },
  { id: 'rounded', label: 'Rounded Card' },
  { id: 'soft-square', label: 'Soft Square' },
  { id: 'hexagon', label: 'Hex Shield' },
  { id: 'banner-cutout', label: 'Wide Banner' },
];

const FREE_SHAPE_OPTION: { id: ImageFrameShape; label: string } = {
  id: 'free',
  label: 'Free / Any Shape',
};

const BORDER_OPTIONS: Array<{ id: ImageFrameBorderStyle; label: string }> = [
  { id: 'solid', label: 'Clean Ring' },
  { id: 'double', label: 'Double Halo' },
  { id: 'glow', label: 'Radiant Glow' },
  { id: 'gold-crown', label: 'Crown Gold' },
  { id: 'glass-pedestal', label: 'Glass Frame' },
  { id: 'seamless-cutout', label: 'Seamless Cutout' },
];

export const ImageFrameStyleControls: React.FC<{
  framing: ImageFraming;
  onChange: (next: ImageFraming) => void;
  title?: string;
  showFreeResizeControls?: boolean;
}> = ({
  framing,
  onChange,
  title = 'Speaker Image Enlargement, Drag-to-Fit & Section Styles',
  showFreeResizeControls = false,
}) => {
  const frameScale = framing.frameScale ?? 1;
  const borderStyle = framing.borderStyle ?? 'double';
  const shapeOptions = showFreeResizeControls
    ? [FREE_SHAPE_OPTION, ...BASE_SHAPE_OPTIONS]
    : BASE_SHAPE_OPTIONS;

  return (
    <div className="p-3.5 rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="block text-xs font-bold text-[#071B57]">{title}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...framing,
                zoom: 0.8,
                offsetX: 0,
                offsetY: 0,
              })
            }
            className="text-[11px] font-semibold text-[#071B57] hover:text-[#0754C8] inline-flex items-center gap-1"
            title="Show whole uncropped photo inside frame"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Fit Whole</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...framing,
                zoom: 1,
                offsetX: 0,
                offsetY: 0,
                frameScale: 1,
                widthScale: 1,
                heightScale: 1,
                frameX: 0,
                frameY: 0,
                adaptiveSize: true,
              })
            }
            className="text-[11px] font-semibold text-[#0754C8] hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Enlarge Presets + Slider */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-[11px] font-bold text-[#071B57]">
            Enlarge / Image Section Size ({Math.round(frameScale * 100)}%)
          </label>
          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0754C8] cursor-pointer">
            <input
              type="checkbox"
              checked={framing.adaptiveSize !== false}
              onChange={(e) =>
                onChange({
                  ...framing,
                  adaptiveSize: e.target.checked,
                })
              }
              className="accent-[#0754C8]"
            />
            <span>Auto-Adapt Space</span>
          </label>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: 'Compact', scale: 0.85 },
            { label: 'Standard', scale: 1.0 },
            { label: 'Large Hero', scale: 1.3 },
            { label: 'XL Feature', scale: 1.65 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange({ ...framing, frameScale: preset.scale })}
              className={`py-1 rounded-lg border text-[10px] font-bold transition ${
                Math.abs(frameScale - preset.scale) < 0.06
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-white text-[#071B57] border-[#C5CEDB] hover:bg-[#EAF3FF]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={0.65}
          max={1.85}
          step={0.05}
          value={frameScale}
          onChange={(e) =>
            onChange({
              ...framing,
              frameScale: Number(e.target.value),
            })
          }
          className="w-full accent-[#0754C8]"
        />
      </div>

      {/* 6 Image Section Frame Shapes */}
      <div className="space-y-1">
        <label className="block text-[11px] font-bold text-[#071B57]">
          Image Section Shape
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {shapeOptions.map((shape) => (
            <button
              key={shape.id}
              type="button"
              onClick={() => onChange({ ...framing, shape: shape.id })}
              className={`py-1.5 px-1 rounded-lg border text-[10px] font-semibold transition ${
                framing.shape === shape.id
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-white text-slate-600 border-[#C5CEDB] hover:bg-[#EAF3FF]'
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Image Border & Cutout Styles */}
      <div className="space-y-1">
        <label className="block text-[11px] font-bold text-[#071B57]">
          Frame &amp; Cutout Style
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {BORDER_OPTIONS.map((bs) => (
            <button
              key={bs.id}
              type="button"
              onClick={() => onChange({ ...framing, borderStyle: bs.id })}
              className={`py-1.5 px-1 rounded-lg border text-[10px] font-semibold transition ${
                borderStyle === bs.id
                  ? 'bg-[#071B57] text-[#F4C542] border-[#071B57]'
                  : 'bg-white text-slate-600 border-[#C5CEDB] hover:bg-[#EAF3FF]'
              }`}
            >
              {bs.label}
            </button>
          ))}
        </div>
      </div>

      {showFreeResizeControls && (
        <>
          {/* Free Expand, Unclip & Stretch Options */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <label className="flex items-center gap-2 rounded-xl border border-[#C5CEDB] bg-white px-2.5 py-2 text-[11px] font-bold text-[#071B57] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(framing.unclipped || (framing.shape === 'free' && borderStyle === 'seamless-cutout'))}
                onChange={(e) => onChange({ ...framing, unclipped: e.target.checked })}
                className="accent-[#0754C8]"
              />
              <span>Never Cut Photo (Unclipped)</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-[#C5CEDB] bg-white px-2.5 py-2 text-[11px] font-bold text-[#071B57] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(framing.stretchImage)}
                onChange={(e) => onChange({ ...framing, stretchImage: e.target.checked })}
                className="accent-[#0754C8]"
              />
              <span>Stretch to Frame Shape</span>
            </label>
          </div>

          {/* Independent Width, Height & Frame Position */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <div>
              <label className="text-[10px] font-semibold text-slate-600">
                Frame Width ({Math.round((framing.widthScale ?? 1) * 100)}%)
              </label>
              <input
                type="range"
                min={0.4}
                max={2.6}
                step={0.05}
                value={framing.widthScale ?? 1}
                onChange={(e) => onChange({ ...framing, widthScale: Number(e.target.value), unclipped: true })}
                className="w-full accent-[#0754C8]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-600">
                Frame Height ({Math.round((framing.heightScale ?? 1) * 100)}%)
              </label>
              <input
                type="range"
                min={0.4}
                max={2.6}
                step={0.05}
                value={framing.heightScale ?? 1}
                onChange={(e) => onChange({ ...framing, heightScale: Number(e.target.value), unclipped: true })}
                className="w-full accent-[#0754C8]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-600">
                Frame Pos X ({framing.frameX ?? 0}px)
              </label>
              <input
                type="range"
                min={-500}
                max={500}
                step={5}
                value={framing.frameX ?? 0}
                onChange={(e) => onChange({ ...framing, frameX: Number(e.target.value) })}
                className="w-full accent-[#0754C8]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-600">
                Frame Pos Y ({framing.frameY ?? 0}px)
              </label>
              <input
                type="range"
                min={-500}
                max={500}
                step={5}
                value={framing.frameY ?? 0}
                onChange={(e) => onChange({ ...framing, frameY: Number(e.target.value) })}
                className="w-full accent-[#0754C8]"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-500">
            Tip: Hover the photo on the poster to drag any of the <strong>8 yellow corner/edge points</strong> to expand, widen, heighten, or stretch the frame freely!
          </p>
        </>
      )}

      {/* Photo Zoom & Position Pan */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <div>
          <label className="text-[10px] font-semibold text-slate-600">
            Zoom ({framing.zoom.toFixed(2)}×)
          </label>
          <input
            type="range"
            min={0.45}
            max={2.6}
            step={0.05}
            value={framing.zoom}
            onChange={(e) => onChange({ ...framing, zoom: Number(e.target.value) })}
            className="w-full accent-[#0754C8]"
          />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-600">
            Move L/R ({framing.offsetX}%)
          </label>
          <input
            type="range"
            min={-120}
            max={120}
            step={2}
            value={framing.offsetX}
            onChange={(e) => onChange({ ...framing, offsetX: Number(e.target.value) })}
            className="w-full accent-[#0754C8]"
          />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-600">
            Move Up/Dn ({framing.offsetY}%)
          </label>
          <input
            type="range"
            min={-120}
            max={120}
            step={2}
            value={framing.offsetY}
            onChange={(e) => onChange({ ...framing, offsetY: Number(e.target.value) })}
            className="w-full accent-[#0754C8]"
          />
        </div>
      </div>
    </div>
  );
};
