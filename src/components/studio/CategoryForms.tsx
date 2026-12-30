import type * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FilePlus2,
  GripVertical,
  Layers,
  Maximize2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createId, POSTER_CATEGORIES } from '../../data/constants';
import { computePerformanceMetrics } from '../../engine/layoutEngine';
import type {
  AnyPosterFormData,
  AppreciationData,
  CustomFieldItem,
  CustomFieldPlacement,
  CustomPosterData,
  CustomSectionItem,
  CustomSectionPlacement,
  DivineServiceData,
  GuestSpeakerItem,
  ImageFraming,
  LessonDiscussionData,
  MentorshipMeetingData,
  MissionReadingData,
  MorningMannaData,
  PerformanceReportData,
  PanelistItem,
  PosterImageCrop,
  PosterLayoutVariant,
  PosterCategory,
  PosterCustomExtras,
  SabbathAnnouncementsData,
  SabbathProgrammeData,
  WeekOfPrayerData,
} from '../../types';
import { DateCalendarField } from './DateCalendarField';
import { ImageFrameStyleControls } from './ImageFrameStyleControls';
import {
  getPanelistPhotoPanLimits,
  MAX_PANELIST_PHOTO_ZOOM,
  MIN_PANELIST_PHOTO_ZOOM,
  PanelistPhotoImage,
} from './PanelistPhotoImage';
import { PhotoUploadField } from './PhotoUploadField';

export interface SpeakerFlyerPayload {
  speakerName: string;
  speakerPhoto?: string;
  roleOrChurch?: string;
  topic?: string;
  bibleVerse?: string;
  date?: string;
  time?: string;
  platform?: string;
  targetCategory?: PosterCategory;
  useSoloLayout?: boolean;
}

interface CategoryFormsProps {
  category: PosterCategory;
  layoutVariant?: PosterLayoutVariant;
  data: AnyPosterFormData;
  onChange: (next: AnyPosterFormData) => void;
  framing?: ImageFraming;
  onFramingChange?: (next: ImageFraming) => void;
  onCreateSpeakerFlyer?: (payload: SpeakerFlyerPayload) => void;
}

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-xs sm:text-sm text-[#06133D] focus:outline-none focus:ring-2 focus:ring-[#0754C8]';
const labelCls = 'block text-xs font-semibold text-[#071B57] mb-1';

const normalizePanelistCrop = (
  crop?: PosterImageCrop,
  imageAspectRatio = 1
): PosterImageCrop => {
  const zoom = Math.max(
    MIN_PANELIST_PHOTO_ZOOM,
    Math.min(MAX_PANELIST_PHOTO_ZOOM, crop?.zoom ?? 1.5)
  );
  const panLimits = getPanelistPhotoPanLimits(zoom, imageAspectRatio);
  return {
    zoom,
    offsetX: Math.max(-panLimits.x, Math.min(panLimits.x, crop?.offsetX ?? 0)),
    offsetY: Math.max(-panLimits.y, Math.min(panLimits.y, crop?.offsetY ?? 0)),
    frameScale: Math.max(0.65, Math.min(1.8, crop?.frameScale ?? 1)),
  };
};

const getPanelistFrameShape = (layoutVariant?: PosterLayoutVariant) => {
  if (layoutVariant === 'youth-panel-spotlight' || layoutVariant === 'youth-panel-neon') {
    return 'rounded-full';
  }
  if (layoutVariant === 'youth-panel-ivory' || layoutVariant === 'youth-panel-emerald') {
    return 'rounded-2xl';
  }
  return 'rounded-xl';
};

const PanelistPhotoCropEditor: React.FC<{
  photo: string;
  crop?: PosterImageCrop;
  frameShape: string;
  onChange: (crop: PosterImageCrop) => void;
}> = ({ photo, crop, frameShape, onChange }) => {
  const dragRef = useRef<{ pointerId: number; x: number; y: number; crop: PosterImageCrop } | null>(null);
  const frameScaleDirtyRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [imageAspectRatio, setImageAspectRatio] = useState(1);
  const [previewCrop, setPreviewCrop] = useState(() => normalizePanelistCrop(crop));
  const previewCropRef = useRef(previewCrop);
  const currentCrop = previewCrop;
  useEffect(() => {
    const nextCrop = normalizePanelistCrop(crop, imageAspectRatio);
    previewCropRef.current = nextCrop;
    setPreviewCrop(nextCrop);
  }, [crop, imageAspectRatio]);
  const updatePreview = (nextCrop: PosterImageCrop) => {
    const normalized = normalizePanelistCrop(nextCrop, imageAspectRatio);
    previewCropRef.current = normalized;
    setPreviewCrop(normalized);
  };
  const setZoom = (nextZoom: number) => {
    const boundedZoom = Math.max(
      MIN_PANELIST_PHOTO_ZOOM,
      Math.min(MAX_PANELIST_PHOTO_ZOOM, nextZoom)
    );
    const panLimits = getPanelistPhotoPanLimits(boundedZoom, imageAspectRatio);
    const nextCrop = {
      ...currentCrop,
      zoom: boundedZoom,
      offsetX: Math.max(-panLimits.x, Math.min(panLimits.x, currentCrop.offsetX)),
      offsetY: Math.max(-panLimits.y, Math.min(panLimits.y, currentCrop.offsetY)),
    };
    updatePreview(nextCrop);
    onChange(nextCrop);
  };
  const setFrameScale = (frameScale: number) => {
    frameScaleDirtyRef.current = true;
    updatePreview({
      ...currentCrop,
      frameScale: Math.max(0.65, Math.min(1.8, frameScale)),
    });
  };
  const persistPreview = () => {
    if (!frameScaleDirtyRef.current) return;
    frameScaleDirtyRef.current = false;
    onChange(previewCropRef.current);
  };
  const fitPhoto = () => {
    const fitZoom = Math.max(
      MIN_PANELIST_PHOTO_ZOOM,
      Math.min(1, imageAspectRatio, 1 / imageAspectRatio)
    );
    const nextCrop = { ...currentCrop, zoom: fitZoom, offsetX: 0, offsetY: 0 };
    updatePreview(nextCrop);
    onChange(nextCrop);
  };
  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    onChange(previewCropRef.current);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="rounded-xl border border-[#C5CEDB] bg-white p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[#071B57]">Position this portrait</span>
        <button
          type="button"
          onClick={fitPhoto}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[#0754C8] hover:bg-blue-50"
          title="Fit the entire photo inside the frame"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Fit whole photo</span>
        </button>
      </div>
      <div
        className={`relative mx-auto aspect-square w-full touch-none select-none overflow-hidden ${frameShape} border-2 border-[#D9A441] bg-slate-100 ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ maxWidth: `${220 * (currentCrop.frameScale ?? 1)}px` }}
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            crop: currentCrop,
          };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          event.preventDefault();
          event.stopPropagation();
          const bounds = event.currentTarget.getBoundingClientRect();
          const requestedOffsetX = drag.crop.offsetX + ((event.clientX - drag.x) / bounds.width) * 100;
          const requestedOffsetY = drag.crop.offsetY + ((event.clientY - drag.y) / bounds.height) * 100;
          const aspectRatio =
            Number.isFinite(imageAspectRatio) && imageAspectRatio > 0 ? imageAspectRatio : 1;
          const requiredZoomX =
            (1 + (2 * Math.abs(requestedOffsetX)) / 100) / Math.max(1, aspectRatio);
          const requiredZoomY =
            (1 + (2 * Math.abs(requestedOffsetY)) / 100) / Math.max(1, 1 / aspectRatio);
          const zoom = Math.min(
            MAX_PANELIST_PHOTO_ZOOM,
            Math.max(drag.crop.zoom, requiredZoomX, requiredZoomY)
          );
          const panLimits = getPanelistPhotoPanLimits(zoom, aspectRatio);
          const offsetX = Math.max(-panLimits.x, Math.min(panLimits.x, requestedOffsetX));
          const offsetY = Math.max(-panLimits.y, Math.min(panLimits.y, requestedOffsetY));
          updatePreview({ ...drag.crop, zoom, offsetX, offsetY });
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onWheel={(event) => {
          event.preventDefault();
          setZoom(currentCrop.zoom - Math.sign(event.deltaY) * 0.1);
        }}
      >
        <PanelistPhotoImage
          key={photo}
          src={photo}
          alt="Portrait crop preview"
          crop={currentCrop}
          className="pointer-events-none"
          onImageAspectChange={setImageAspectRatio}
        />
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#06133D]/85 px-2.5 py-1 text-[10px] font-semibold text-white">
          Drag to reposition · zoom expands at the edge
        </span>
      </div>
      <label className="mt-3 block text-[11px] font-semibold text-[#071B57]">
        Zoom · {Math.round(currentCrop.zoom * 100)}%
        <input
          type="range"
          min={MIN_PANELIST_PHOTO_ZOOM}
          max={MAX_PANELIST_PHOTO_ZOOM}
          step={0.05}
          value={currentCrop.zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
          className="mt-1.5 w-full accent-[#0754C8]"
          aria-label="Portrait zoom"
        />
      </label>
      <label className="mt-3 block text-[11px] font-semibold text-[#071B57]">
        Image &amp; frame size · {Math.round((currentCrop.frameScale ?? 1) * 100)}%
        <input
          type="range"
          min={0.65}
          max={1.8}
          step={0.05}
          value={currentCrop.frameScale ?? 1}
          onChange={(event) => setFrameScale(Number(event.target.value))}
          onPointerUp={persistPreview}
          onKeyUp={persistPreview}
          onBlur={persistPreview}
          className="mt-1.5 w-full accent-[#0754C8]"
          aria-label="Panelist image and frame size"
        />
      </label>
    </div>
  );
};

function reorderItems<T>(list: T[], fromIdx: number, toIdx: number): T[] {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

const CustomSectionsSection: React.FC<{
  sections: CustomSectionItem[];
  onChange: (next: CustomSectionItem[]) => void;
}> = ({ sections, onChange }) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [fieldDrag, setFieldDrag] = useState<{ secId: string; idx: number } | null>(null);
  const latestRef = useRef(sections);
  latestRef.current = sections;

  const moveSec = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= latestRef.current.length) return;
    onChange(reorderItems(latestRef.current, idx, target));
  };

  return (
    <div className="pt-4 mt-4 border-t border-[#C5CEDB] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#0754C8]" />
            <span>Custom Sections with Fields ({sections.length})</span>
          </h4>
          <p className="text-[11px] text-slate-500">
            Add structured sections (with multiple fields inside), drag to reorder, move above/down, or drag directly on poster.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...latestRef.current,
              {
                id: createId('csec'),
                title: 'Added Topic / Section',
                subtitle: '',
                placement: 'body',
                fields: [
                  { id: createId('csf'), label: 'Topic', value: '' },
                  { id: createId('csf'), label: 'Facilitator / Note', value: '' },
                ],
              },
            ])
          }
          className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Section</span>
        </button>
      </div>

      {sections.map((sec, idx) => (
        <div
          key={sec.id}
          draggable
          onDragStart={() => setDragIdx(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIdx !== null && dragIdx !== idx) {
              onChange(reorderItems(latestRef.current, dragIdx, idx));
            }
            setDragIdx(null);
          }}
          onDragEnd={() => setDragIdx(null)}
          className={`p-3 rounded-xl border bg-[#F8FAFF] space-y-2.5 transition ${
            dragIdx === idx ? 'border-[#0754C8] opacity-75 ring-2 ring-[#0754C8]/30' : 'border-[#C5CEDB]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className="cursor-grab text-slate-400 hover:text-[#0754C8] p-0.5"
                title="Drag section up or down"
              >
                <GripVertical className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold text-[#0754C8]">
                Section #{idx + 1}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {(sec.offsetX || sec.offsetY) ? (
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      latestRef.current.map((s) =>
                        s.id === sec.id ? { ...s, offsetX: 0, offsetY: 0 } : s
                      )
                    )
                  }
                  className="px-1.5 py-0.5 rounded bg-white border border-[#C5CEDB] text-[10px] font-bold text-[#0754C8] inline-flex items-center gap-1"
                  title="Reset drag position on poster"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => moveSec(idx, -1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move section up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveSec(idx, 1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move section down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange(latestRef.current.filter((s) => s.id !== sec.id))}
                className="p-1 rounded hover:bg-rose-50 text-rose-600"
                title="Remove section"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              className={inputCls}
              placeholder="Section Heading (e.g., Afternoon Topic)"
              value={sec.title}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((s) =>
                    s.id === sec.id ? { ...s, title: e.target.value } : s
                  )
                )
              }
            />
            <input
              className={inputCls}
              placeholder="Subtitle / Time (Optional)"
              value={sec.subtitle ?? ''}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((s) =>
                    s.id === sec.id ? { ...s, subtitle: e.target.value } : s
                  )
                )
              }
            />
            <select
              className={inputCls}
              value={sec.placement ?? 'body'}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((s) =>
                    s.id === sec.id
                      ? { ...s, placement: e.target.value as CustomSectionPlacement }
                      : s
                  )
                )
              }
              title="Move section above all, in body, or down above footer"
            >
              <option value="above-all">Move Above All (Top)</option>
              <option value="body">Body Position (Default)</option>
              <option value="above-footer">Move Down (Above Footer)</option>
            </select>
          </div>

          {/* Fields Inside This Added Section */}
          <div className="space-y-1.5 pl-2 border-l-2 border-[#0754C8]/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#071B57]">
                Fields in this Section ({sec.fields.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange(
                    latestRef.current.map((s) =>
                      s.id === sec.id
                        ? {
                            ...s,
                            fields: [
                              ...s.fields,
                              { id: createId('csf'), label: '', value: '' },
                            ],
                          }
                        : s
                    )
                  )
                }
                className="px-2 py-1 rounded-md bg-white border border-[#0754C8] text-[#0754C8] hover:bg-[#EAF3FF] text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add Field</span>
              </button>
            </div>

            {sec.fields.map((fld, fIdx) => (
              <div
                key={fld.id}
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  setFieldDrag({ secId: sec.id, idx: fIdx });
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (fieldDrag && fieldDrag.secId === sec.id && fieldDrag.idx !== fIdx) {
                    onChange(
                      latestRef.current.map((s) =>
                        s.id === sec.id
                          ? { ...s, fields: reorderItems(s.fields, fieldDrag.idx, fIdx) }
                          : s
                      )
                    );
                  }
                  setFieldDrag(null);
                }}
                onDragEnd={() => setFieldDrag(null)}
                className="grid grid-cols-12 gap-1.5 items-center bg-white p-1.5 rounded-lg border border-[#C5CEDB]"
              >
                <span className="col-span-1 flex justify-center cursor-grab text-slate-400 hover:text-[#0754C8]">
                  <GripVertical className="w-3.5 h-3.5" />
                </span>
                <input
                  className="col-span-4 px-2 py-1 rounded-lg border border-[#C5CEDB] text-xs"
                  placeholder="Field Label"
                  value={fld.label}
                  onChange={(e) =>
                    onChange(
                      latestRef.current.map((s) =>
                        s.id === sec.id
                          ? {
                              ...s,
                              fields: s.fields.map((x) =>
                                x.id === fld.id ? { ...x, label: e.target.value } : x
                              ),
                            }
                          : s
                      )
                    )
                  }
                />
                <input
                  className="col-span-6 px-2 py-1 rounded-lg border border-[#C5CEDB] text-xs"
                  placeholder="Field Value / Details"
                  value={fld.value}
                  onChange={(e) =>
                    onChange(
                      latestRef.current.map((s) =>
                        s.id === sec.id
                          ? {
                              ...s,
                              fields: s.fields.map((x) =>
                                x.id === fld.id ? { ...x, value: e.target.value } : x
                              ),
                            }
                          : s
                      )
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      latestRef.current.map((s) =>
                        s.id === sec.id
                          ? { ...s, fields: s.fields.filter((x) => x.id !== fld.id) }
                          : s
                      )
                    )
                  }
                  className="col-span-1 p-1 text-rose-600 hover:bg-rose-50 rounded flex justify-center"
                  title="Remove field"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const CustomFieldsSection: React.FC<{
  fields: CustomFieldItem[];
  onChange: (next: CustomFieldItem[]) => void;
}> = ({ fields, onChange }) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const latestRef = useRef(fields);
  latestRef.current = fields;

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= latestRef.current.length) return;
    onChange(reorderItems(latestRef.current, idx, target));
  };

  return (
    <div className="pt-4 mt-4 border-t border-[#C5CEDB] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0754C8]" />
            <span>Additional Custom Topics / Fields ({fields.length})</span>
          </h4>
          <p className="text-[11px] text-slate-500">
            Add extra topics or badges, drag to reorder, choose Top/Body/Bottom, or drag directly on the poster preview.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...latestRef.current,
              {
                id: createId('cf'),
                label: 'Topic',
                value: '',
                placement: 'body-card',
              },
            ])
          }
          className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Field</span>
        </button>
      </div>

      {fields.map((cf, idx) => (
        <div
          key={cf.id}
          draggable
          onDragStart={() => setDragIdx(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIdx !== null && dragIdx !== idx) {
              onChange(reorderItems(latestRef.current, dragIdx, idx));
            }
            setDragIdx(null);
          }}
          onDragEnd={() => setDragIdx(null)}
          className={`p-3 rounded-xl border bg-[#EAF3FF]/50 space-y-2 transition ${
            dragIdx === idx ? 'border-[#0754C8] opacity-75 ring-2 ring-[#0754C8]/30' : 'border-[#C5CEDB]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="cursor-grab text-slate-400 hover:text-[#0754C8]" title="Drag to reorder">
                <GripVertical className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold text-[#0754C8]">
                Custom Field #{idx + 1}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {(cf.offsetX || cf.offsetY) ? (
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      latestRef.current.map((f) =>
                        f.id === cf.id ? { ...f, offsetX: 0, offsetY: 0 } : f
                      )
                    )
                  }
                  className="px-1.5 py-0.5 rounded bg-white border border-[#C5CEDB] text-[10px] font-bold text-[#0754C8] inline-flex items-center gap-1"
                  title="Reset drag position"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => move(idx, -1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange(latestRef.current.filter((f) => f.id !== cf.id))}
                className="p-1 rounded hover:bg-rose-50 text-rose-600"
                title="Remove field"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              className={inputCls}
              placeholder="Field Label (e.g., Topic / Host)"
              value={cf.label}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((f) =>
                    f.id === cf.id ? { ...f, label: e.target.value } : f
                  )
                )
              }
            />
            <input
              className={inputCls}
              placeholder="Field Value"
              value={cf.value}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((f) =>
                    f.id === cf.id ? { ...f, value: e.target.value } : f
                  )
                )
              }
            />
            <select
              className={inputCls}
              value={cf.placement}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((f) =>
                    f.id === cf.id
                      ? { ...f, placement: e.target.value as CustomFieldPlacement }
                      : f
                  )
                )
              }
            >
              <option value="top">Move Above All (Top)</option>
              <option value="header-badge">Top Header Badge</option>
              <option value="body-card">Body Info Card</option>
              <option value="footer-pill">Bottom Footer Pill</option>
              <option value="bottom">Move Down (Bottom)</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};

const AdditionalGuestsSection: React.FC<{
  guests: GuestSpeakerItem[];
  guestsLayout: 'horizontal' | 'vertical';
  guestsPlacement: 'default' | 'above-all' | 'above-footer';
  guestsOffsetX?: number;
  guestsOffsetY?: number;
  onChange: (next: GuestSpeakerItem[]) => void;
  onLayoutChange: (layout: 'horizontal' | 'vertical') => void;
  onPlacementChange: (placement: 'default' | 'above-all' | 'above-footer') => void;
  onResetOffset: () => void;
  onCreateSpeakerFlyer?: (guest: GuestSpeakerItem, targetCategory: PosterCategory) => void;
}> = ({
  guests,
  guestsLayout,
  guestsPlacement,
  guestsOffsetX = 0,
  guestsOffsetY = 0,
  onChange,
  onLayoutChange,
  onPlacementChange,
  onResetOffset,
  onCreateSpeakerFlyer,
}) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [guestTargetCats, setGuestTargetCats] = useState<Record<string, PosterCategory>>({});
  const latestRef = useRef(guests);
  latestRef.current = guests;

  const moveGuest = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= latestRef.current.length) return;
    onChange(reorderItems(latestRef.current, idx, target));
  };

  return (
    <div className="pt-4 mt-4 border-t border-[#C5CEDB] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
            <span>Additional Guests / Speakers ({guests.length})</span>
          </h4>
          <p className="text-[11px] text-slate-500">
            Add multiple guest speakers cleanly without overlapping — drag to reorder or drag directly on poster.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={guestsPlacement}
            onChange={(e) =>
              onPlacementChange(e.target.value as 'default' | 'above-all' | 'above-footer')
            }
            className="px-2 py-1 rounded-lg border border-[#C5CEDB] bg-[#F8FAFF] text-[11px] font-semibold text-[#071B57]"
            title="Guest position on poster"
          >
            <option value="default">Body Position</option>
            <option value="above-all">Move Above All</option>
            <option value="above-footer">Move Down (Footer)</option>
          </select>
          <div className="inline-flex rounded-lg border border-[#C5CEDB] bg-[#F8FAFF] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => onLayoutChange('horizontal')}
              className={`px-2 py-1 rounded-md transition ${
                guestsLayout === 'horizontal'
                  ? 'bg-[#0754C8] text-white'
                  : 'text-slate-600 hover:text-[#06133D]'
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => onLayoutChange('vertical')}
              className={`px-2 py-1 rounded-md transition ${
                guestsLayout === 'vertical'
                  ? 'bg-[#0754C8] text-white'
                  : 'text-slate-600 hover:text-[#06133D]'
              }`}
            >
              Vertical
            </button>
          </div>
          {(guestsOffsetX !== 0 || guestsOffsetY !== 0) && (
            <button
              type="button"
              onClick={onResetOffset}
              className="px-2 py-1 rounded-lg border border-[#C5CEDB] bg-white text-[#0754C8] text-[11px] font-bold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Pos
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onChange([
                ...latestRef.current,
                { id: createId('gst'), name: '', roleOrChurch: 'Guest Speaker', photo: '' },
              ])
            }
            className="px-2.5 py-1.5 rounded-lg bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition"
          >
            <Plus className="w-3.5 h-3.5 text-[#F4C542]" />
            <span>Add Guest</span>
          </button>
        </div>
      </div>

      {guests.map((g, idx) => (
        <div
          key={g.id}
          draggable
          onDragStart={() => setDragIdx(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIdx !== null && dragIdx !== idx) {
              onChange(reorderItems(latestRef.current, dragIdx, idx));
            }
            setDragIdx(null);
          }}
          onDragEnd={() => setDragIdx(null)}
          className={`p-3 rounded-xl border bg-[#F8FAFF] space-y-2 transition ${
            dragIdx === idx ? 'border-[#0754C8] opacity-75 ring-2 ring-[#0754C8]/30' : 'border-[#C5CEDB]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="cursor-grab text-slate-400 hover:text-[#0754C8]" title="Drag to reorder">
                <GripVertical className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold text-[#0754C8]">Guest #{idx + 1}</span>
            </div>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {onCreateSpeakerFlyer && g.name.trim() && (
                <div className="inline-flex items-center gap-1 mr-1">
                  <select
                    aria-label="Target flier category"
                    value={guestTargetCats[g.id] ?? 'divine_service'}
                    onChange={(e) =>
                      setGuestTargetCats((prev) => ({
                        ...prev,
                        [g.id]: e.target.value as PosterCategory,
                      }))
                    }
                    className="px-1.5 py-1 rounded-md border border-[#C5CEDB] bg-white text-[10px] font-bold text-[#071B57]"
                  >
                    {POSTER_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortLabel}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onCreateSpeakerFlyer(g, guestTargetCats[g.id] ?? 'divine_service')
                    }
                    className="px-2 py-1 rounded-md bg-[#0754C8] hover:bg-[#071B57] text-white text-[10px] font-bold inline-flex items-center gap-1"
                    title="Create an individual poster just for this speaker"
                  >
                    <FilePlus2 className="w-3 h-3 text-[#F4C542]" />
                    <span>Own Flier</span>
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => moveGuest(idx, -1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move guest up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveGuest(idx, 1)}
                className="p-1 rounded hover:bg-white text-slate-500"
                title="Move guest down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange(latestRef.current.filter((x) => x.id !== g.id))}
                className="p-1 rounded hover:bg-rose-50 text-rose-600"
                title="Remove guest"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              className={inputCls}
              placeholder="Guest Full Name (e.g., Pr. Simon Munyao)"
              value={g.name}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((x) =>
                    x.id === g.id ? { ...x, name: e.target.value } : x
                  )
                )
              }
            />
            <input
              className={inputCls}
              placeholder="Role / Church (e.g., Guest Soloist / Kigali)"
              value={g.roleOrChurch ?? ''}
              onChange={(e) =>
                onChange(
                  latestRef.current.map((x) =>
                    x.id === g.id ? { ...x, roleOrChurch: e.target.value } : x
                  )
                )
              }
            />
          </div>
          <PhotoUploadField
            label="Guest Photograph (Optional)"
            value={g.photo}
            onChange={(url) =>
              onChange(
                latestRef.current.map((x) => (x.id === g.id ? { ...x, photo: url } : x))
              )
            }
          />
        </div>
      ))}
    </div>
  );
};

export const CategoryForms: React.FC<CategoryFormsProps> = ({
  category,
  layoutVariant,
  data,
  onChange,
  framing,
  onFramingChange,
  onCreateSpeakerFlyer,
}) => {
  const latestDataRef = useRef(data);
  latestDataRef.current = data;

  const [secDragIdx, setSecDragIdx] = useState<number | null>(null);
  const [flyerTargetCat, setFlyerTargetCat] = useState<PosterCategory>('divine_service');
  const [useSoloFlierLayout, setUseSoloFlierLayout] = useState(true);

  const patchData = (patch: Partial<PosterCustomExtras>) =>
    onChange({ ...latestDataRef.current, ...patch } as AnyPosterFormData);

  const extras = data as PosterCustomExtras;
  const customFields = extras.customFields ?? [];
  const customSections = extras.customSections ?? [];
  const additionalGuests = extras.additionalGuests ?? [];
  const guestsLayout = extras.guestsLayout ?? 'horizontal';
  const guestsPlacement = extras.guestsPlacement ?? 'default';

  const updateCustomFields = (nextFields: CustomFieldItem[]) =>
    patchData({ customFields: nextFields });
  const updateCustomSections = (nextSections: CustomSectionItem[]) =>
    patchData({ customSections: nextSections });
  const updateAdditionalGuests = (nextGuests: GuestSpeakerItem[]) =>
    patchData({ additionalGuests: nextGuests });
  const updateGuestsLayout = (nextLayout: 'horizontal' | 'vertical') =>
    patchData({ guestsLayout: nextLayout });
  const updateGuestsPlacement = (nextPlacement: 'default' | 'above-all' | 'above-footer') =>
    patchData({ guestsPlacement: nextPlacement });

  const renderCategoryBody = () => {
    if (category === 'sabbath_programme') {
      const d = data as SabbathProgrammeData;
      const set = (patch: Partial<SabbathProgrammeData>) => onChange({ ...d, ...patch });

      const moveSection = (idx: number, dir: -1 | 1) => {
        const target = idx + dir;
        if (target < 0 || target >= d.sections.length) return;
        const next = [...d.sections];
        [next[idx], next[target]] = [next[target], next[idx]];
        set({ sections: next });
      };

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Programme Title *</label>
              <input
                className={inputCls}
                value={d.programmeTitle}
                onChange={(e) => set({ programmeTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Church Name</label>
              <input
                className={inputCls}
                value={d.churchName}
                onChange={(e) => set({ churchName: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date *"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div>
              <label className={labelCls}>Starting Time</label>
              <input
                className={inputCls}
                value={d.startingTime}
                onChange={(e) => set({ startingTime: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Ending Time</label>
              <input
                className={inputCls}
                value={d.endingTime}
                onChange={(e) => set({ endingTime: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Theme</label>
              <input
                className={inputCls}
                value={d.theme}
                onChange={(e) => set({ theme: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Bible Verse</label>
              <textarea
                rows={2}
                className={inputCls}
                value={d.bibleVerse}
                onChange={(e) => set({ bibleVerse: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Main Speaker</label>
              <input
                className={inputCls}
                value={d.mainSpeaker}
                onChange={(e) => set({ mainSpeaker: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Worship Platform (TikTok Live / Venue)</label>
              <input
                className={inputCls}
                value={d.worshipPlatform}
                onChange={(e) => set({ worshipPlatform: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <PhotoUploadField
                label="Speaker Photograph (Optional)"
                value={d.speakerPhoto}
                onChange={(url) => set({ speakerPhoto: url })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Programme Introduction</label>
              <textarea
                rows={2}
                className={inputCls}
                value={d.programmeIntroduction}
                onChange={(e) => set({ programmeIntroduction: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Additional Notes (e.g., Tithes &amp; Offering)</label>
              <input
                className={inputCls}
                value={d.additionalNotes}
                onChange={(e) => set({ additionalNotes: e.target.value })}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EAF3FF] border border-[#C5CEDB] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#071B57]">Session Timing Display</p>
              <p className="text-[11px] text-slate-600">
                Show individual start/end times per section, or overall programme time only.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={d.showSectionTimes}
                onChange={(e) => set({ showSectionTimes: e.target.checked })}
                className="w-4 h-4 accent-[#0754C8] rounded"
              />
              <span className="text-xs font-bold text-[#0754C8]">
                {d.showSectionTimes ? 'Individual Times' : 'Overall Time Only'}
              </span>
            </label>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Programme Sections ({d.sections.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    sections: [
                      ...d.sections,
                      {
                        id: createId('sec'),
                        sectionTitle: 'Special Segment',
                        programmeItem: '',
                        personResponsible: '',
                        description: '',
                        startTime: '',
                        endTime: '',
                      },
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-semibold inline-flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>

            {d.sections.map((sec, idx) => (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setSecDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (secDragIdx !== null && secDragIdx !== idx) {
                    set({ sections: reorderItems(d.sections, secDragIdx, idx) });
                  }
                  setSecDragIdx(null);
                }}
                onDragEnd={() => setSecDragIdx(null)}
                className={`p-3 rounded-xl border bg-[#F8FAFF] space-y-2 transition ${
                  secDragIdx === idx ? 'border-[#0754C8] opacity-75 ring-2 ring-[#0754C8]/30' : 'border-[#C5CEDB]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="cursor-grab text-slate-400 hover:text-[#0754C8]" title="Drag section up or down">
                      <GripVertical className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-[#0754C8]">Section #{idx + 1}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {onCreateSpeakerFlyer && sec.personResponsible.trim() && (
                      <button
                        type="button"
                        onClick={() =>
                          onCreateSpeakerFlyer({
                            speakerName: sec.personResponsible,
                            speakerPhoto: d.speakerPhoto,
                            roleOrChurch: sec.sectionTitle,
                            topic: sec.programmeItem || sec.sectionTitle,
                            date: d.date,
                            time:
                              sec.startTime && sec.endTime
                                ? `${sec.startTime} – ${sec.endTime}`
                                : sec.startTime ||
                                  [d.startingTime, d.endingTime].filter(Boolean).join(' – '),
                            platform: d.worshipPlatform,
                            targetCategory: flyerTargetCat,
                            useSoloLayout: useSoloFlierLayout,
                          })
                        }
                        className="px-2 py-1 rounded-md bg-[#EAF3FF] hover:bg-[#0754C8] hover:text-white text-[#0754C8] text-[10px] font-bold inline-flex items-center gap-1 mr-1 transition"
                        title="Create standalone flier for this programme speaker"
                      >
                        <FilePlus2 className="w-3 h-3" />
                        <span>Speaker Flier</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      className="p-1 rounded hover:bg-white text-slate-500"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      className="p-1 rounded hover:bg-white text-slate-500"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        set({ sections: d.sections.filter((s) => s.id !== sec.id) })
                      }
                      className="p-1 rounded hover:bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    className={inputCls}
                    placeholder="Section Title"
                    value={sec.sectionTitle}
                    onChange={(e) =>
                      set({
                        sections: d.sections.map((s) =>
                          s.id === sec.id ? { ...s, sectionTitle: e.target.value } : s
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Programme Item"
                    value={sec.programmeItem}
                    onChange={(e) =>
                      set({
                        sections: d.sections.map((s) =>
                          s.id === sec.id ? { ...s, programmeItem: e.target.value } : s
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Person Responsible"
                    value={sec.personResponsible}
                    onChange={(e) =>
                      set({
                        sections: d.sections.map((s) =>
                          s.id === sec.id ? { ...s, personResponsible: e.target.value } : s
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Description (optional)"
                    value={sec.description ?? ''}
                    onChange={(e) =>
                      set({
                        sections: d.sections.map((s) =>
                          s.id === sec.id ? { ...s, description: e.target.value } : s
                        ),
                      })
                    }
                  />
                  {d.showSectionTimes && (
                    <>
                      <input
                        className={inputCls}
                        placeholder="Start Time"
                        value={sec.startTime ?? ''}
                        onChange={(e) =>
                          set({
                            sections: d.sections.map((s) =>
                              s.id === sec.id ? { ...s, startTime: e.target.value } : s
                            ),
                          })
                        }
                      />
                      <input
                        className={inputCls}
                        placeholder="End Time"
                        value={sec.endTime ?? ''}
                        onChange={(e) =>
                          set({
                            sections: d.sections.map((s) =>
                              s.id === sec.id ? { ...s, endTime: e.target.value } : s
                            ),
                          })
                        }
                      />
                    </>
                  )}
                  <select
                    className={inputCls}
                    value={sec.column ?? 'left'}
                    onChange={(e) =>
                      set({
                        sections: d.sections.map((s) =>
                          s.id === sec.id
                            ? { ...s, column: e.target.value as 'left' | 'right' }
                            : s
                        ),
                      })
                    }
                  >
                    <option value="left">Left Column Card</option>
                    <option value="right">Right Column Card</option>
                  </select>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Numbered Sub-Items (one per line, e.g. Morning Manna / Lesson Panelists / Divine Service steps)
                    </label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="1st item&#10;2nd item&#10;3rd item"
                      value={(sec.subItems ?? []).join('\n')}
                      onChange={(e) =>
                        set({
                          sections: d.sections.map((s) =>
                            s.id === sec.id
                              ? {
                                  ...s,
                                  subItems: e.target.value
                                    .split('\n')
                                    .map((line) => line.trim())
                                    .filter(Boolean),
                                }
                              : s
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2 pt-1 border-t border-[#C5CEDB]/60 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#071B57]">
                        Section Custom Fields ({(sec.customFields ?? []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          set({
                            sections: d.sections.map((s) =>
                              s.id === sec.id
                                ? {
                                    ...s,
                                    customFields: [
                                      ...(s.customFields ?? []),
                                      { id: createId('scf'), label: '', value: '' },
                                    ],
                                  }
                                : s
                            ),
                          })
                        }
                        className="px-2 py-0.5 rounded-md bg-white border border-[#0754C8] text-[#0754C8] hover:bg-[#EAF3FF] text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Field</span>
                      </button>
                    </div>
                    {(sec.customFields ?? []).map((cf) => (
                      <div key={cf.id} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          className="col-span-5 px-2 py-1 rounded-lg border border-[#C5CEDB] bg-white text-xs"
                          placeholder="Field Label"
                          value={cf.label}
                          onChange={(e) =>
                            set({
                              sections: d.sections.map((s) =>
                                s.id === sec.id
                                  ? {
                                      ...s,
                                      customFields: (s.customFields ?? []).map((x) =>
                                        x.id === cf.id ? { ...x, label: e.target.value } : x
                                      ),
                                    }
                                  : s
                              ),
                            })
                          }
                        />
                        <input
                          className="col-span-6 px-2 py-1 rounded-lg border border-[#C5CEDB] bg-white text-xs"
                          placeholder="Field Value"
                          value={cf.value}
                          onChange={(e) =>
                            set({
                              sections: d.sections.map((s) =>
                                s.id === sec.id
                                  ? {
                                      ...s,
                                      customFields: (s.customFields ?? []).map((x) =>
                                        x.id === cf.id ? { ...x, value: e.target.value } : x
                                      ),
                                    }
                                  : s
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            set({
                              sections: d.sections.map((s) =>
                                s.id === sec.id
                                  ? {
                                      ...s,
                                      customFields: (s.customFields ?? []).filter((x) => x.id !== cf.id),
                                    }
                                  : s
                              ),
                            })
                          }
                          className="col-span-1 p-1 text-rose-600 hover:bg-rose-50 rounded flex justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (category === 'divine_service') {
      const d = data as DivineServiceData;
      const set = (patch: Partial<DivineServiceData>) => onChange({ ...d, ...patch });
      const isSongItem = (item: DivineServiceData['items'][number]) =>
        /hymn|song|praise|special|music/i.test(`${item.label} ${item.songTitle ?? ''}`);
      const featuredSongItem =
        d.items.find((item) => item.id === d.featuredSongItemId) ?? d.items.find(isSongItem);
      const setFeaturedSongTitle = (songTitle: string) => {
        if (featuredSongItem) {
          set({
            featuredSongItemId: featuredSongItem.id,
            items: d.items.map((item) =>
              item.id === featuredSongItem.id ? { ...item, songTitle } : item
            ),
          });
          return;
        }

        if (songTitle.trim()) {
          const songItem = {
            id: createId('ds'),
            label: 'Song',
            songTitle,
            participant: '',
          };
          set({
            featuredSongItemId: songItem.id,
            items: [...d.items, songItem],
          });
        }
      };

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Poster / Service Title *</label>
              <input
                className={inputCls}
                placeholder="e.g., Divine Service"
                value={d.title}
                onChange={(e) => set({ title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Church Name</label>
              <input
                className={inputCls}
                placeholder="e.g., Seventh Day Fellowship"
                value={d.churchName}
                onChange={(e) => set({ churchName: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date *"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div>
              <label className={labelCls}>Service Time</label>
              <input
                className={inputCls}
                placeholder="e.g., 11:00 AM EAT"
                value={d.time}
                onChange={(e) => set({ time: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Who is preaching or leading? *</label>
              <input
                className={inputCls}
                placeholder="Enter the speaker's name"
                value={d.mainSpeaker}
                onChange={(e) => set({ mainSpeaker: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Pastor / Speaker Title</label>
              <input
                className={inputCls}
                placeholder="Pastor, Evangelist, Elder..."
                value={d.speakerTitle ?? ''}
                onChange={(e) => set({ speakerTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Key Bible Text</label>
              <input
                className={inputCls}
                placeholder="e.g., John 3:16"
                value={d.keyBibleText}
                onChange={(e) => set({ keyBibleText: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Pastor Bio / Ministry Note</label>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="Add a short, editable introduction for the pastor or guest speaker."
                value={d.speakerBio ?? ''}
                onChange={(e) => set({ speakerBio: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <PhotoUploadField
                label="Speaker Photograph"
                value={d.speakerPhoto}
                onChange={(url) => set({ speakerPhoto: url })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Sermon / Service Theme</label>
              <input
                className={inputCls}
                placeholder="What is the main message or theme?"
                value={d.theme}
                onChange={(e) => set({ theme: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Main Bible Quotation</label>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="Enter the Bible passage or quotation to display."
                value={d.mainBibleQuotation}
                onChange={(e) => set({ mainBibleQuotation: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Hymnal Name &amp; Number (Optional)</label>
              <input
                className={inputCls}
                placeholder="e.g., SDA Hymnal #523"
                value={d.hymnalNumber}
                onChange={(e) => set({ hymnalNumber: e.target.value })}
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Add the hymn book and number shown on the poster.
              </p>
            </div>
            <div>
              <label className={labelCls}>Worship Platform</label>
              <input
                className={inputCls}
                placeholder="e.g., Sanctuary or TikTok Live"
                value={d.worshipPlatform}
                onChange={(e) => set({ worshipPlatform: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                  Order of Divine Service ({d.items.length})
                </h4>
                <p className="mt-1 text-[11px] text-slate-500">
                  Enter each service part and its leader. Song / hymn titles are editable separately on every row.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  set({
                    items: [
                      ...d.items,
                      { id: createId('ds'), label: 'Special Item', songTitle: '', participant: '' },
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-semibold inline-flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <label className="block rounded-xl border border-amber-300 bg-amber-50 p-3">
              <span className="block text-xs font-bold text-[#071B57]">
                Featured Song / Hymn Title (shown in the poster&apos;s SONG box)
              </span>
              <input
                className={`${inputCls} mt-1.5`}
                placeholder="Enter the song title shown on the poster"
                aria-label="Featured song or hymn title shown in the poster SONG box"
                value={featuredSongItem?.songTitle ?? ''}
                onChange={(e) => setFeaturedSongTitle(e.target.value)}
              />
              <span className="mt-1 block text-[10px] text-slate-600">
                This edits the highlighted SONG section and stays synced with its service item below.
              </span>
            </label>

            <div className="space-y-2">
              <div className="hidden sm:grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 px-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                <span>Service Part</span>
                <span>Song / Hymn Title (Optional)</span>
                <span>Leader / Participant</span>
                <span />
              </div>
              {d.items.map((item, index) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
                >
                  <input
                    className={inputCls}
                    placeholder="e.g., Opening Hymn or Scripture Reading"
                    aria-label={`Service part ${index + 1}`}
                    value={item.label}
                    onChange={(e) =>
                      set({
                        items: d.items.map((it) =>
                          it.id === item.id ? { ...it, label: e.target.value } : it
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Enter the song or hymn title"
                    aria-label={`Song or hymn title for service item ${index + 1}`}
                    value={item.songTitle ?? ''}
                    onChange={(e) =>
                      set({
                        items: d.items.map((it) =>
                          it.id === item.id ? { ...it, songTitle: e.target.value } : it
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Name or group leading"
                    aria-label={`Leader or participant for service item ${index + 1}`}
                    value={item.participant}
                    onChange={(e) =>
                      set({
                        items: d.items.map((it) =>
                          it.id === item.id ? { ...it, participant: e.target.value } : it
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => set({ items: d.items.filter((it) => it.id !== item.id) })}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                    aria-label={`Remove service item ${index + 1}`}
                    title="Remove service item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (category === 'sabbath_announcements') {
      const d = data as SabbathAnnouncementsData;
      const set = (patch: Partial<SabbathAnnouncementsData>) => onChange({ ...d, ...patch });

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Poster Heading *</label>
              <input
                className={inputCls}
                value={d.headerTitle}
                onChange={(e) => set({ headerTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Subtitle / Scripture Quote</label>
              <input
                className={inputCls}
                value={d.subtitle}
                onChange={(e) => set({ subtitle: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date / Week"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div>
              <label className={labelCls}>Church Name</label>
              <input
                className={inputCls}
                value={d.churchName}
                onChange={(e) => set({ churchName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>TikTok Live / Platform</label>
              <input
                className={inputCls}
                value={d.worshipPlatform}
                onChange={(e) => set({ worshipPlatform: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Announcement Cards ({d.cards.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    cards: [
                      ...d.cards,
                      {
                        id: createId('ann'),
                        title: 'New Announcement',
                        description: 'Enter notice details here.',
                        iconName: 'Bell',
                      },
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Card</span>
              </button>
            </div>

            {d.cards.map((card, idx) => (
              <div
                key={card.id}
                className="p-3 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#0754C8]">Card #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => set({ cards: d.cards.filter((c) => c.id !== card.id) })}
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  className={inputCls}
                  placeholder="Announcement Title"
                  value={card.title}
                  onChange={(e) =>
                    set({
                      cards: d.cards.map((c) =>
                        c.id === card.id ? { ...c, title: e.target.value } : c
                      ),
                    })
                  }
                />
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Announcement Description"
                  value={card.description}
                  onChange={(e) =>
                    set({
                      cards: d.cards.map((c) =>
                        c.id === card.id ? { ...c, description: e.target.value } : c
                      ),
                    })
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <DateCalendarField
                    compact
                    placeholder="Optional Date"
                    value={card.date ?? ''}
                    onChange={(val) =>
                      set({
                        cards: d.cards.map((c) =>
                          c.id === card.id ? { ...c, date: val } : c
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Optional Time"
                    value={card.time ?? ''}
                    onChange={(e) =>
                      set({
                        cards: d.cards.map((c) =>
                          c.id === card.id ? { ...c, time: e.target.value } : c
                        ),
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Optional Statistics"
                    value={card.statistics ?? ''}
                    onChange={(e) =>
                      set({
                        cards: d.cards.map((c) =>
                          c.id === card.id ? { ...c, statistics: e.target.value } : c
                        ),
                      })
                    }
                  />
                </div>
                <PhotoUploadField
                  label="Optional Card Photograph"
                  value={card.photoOrIcon}
                  mediaCategory="event_image"
                  onChange={(url) =>
                    set({
                      cards: d.cards.map((c) =>
                        c.id === card.id ? { ...c, photoOrIcon: url } : c
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (category === 'morning_manna') {
      const d = data as MorningMannaData;
      const set = (patch: Partial<MorningMannaData>) => onChange({ ...d, ...patch });

      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Theme *</label>
            <input
              className={inputCls}
              value={d.theme}
              onChange={(e) => set({ theme: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Daily Topic *</label>
            <input
              className={inputCls}
              value={d.dailyTopic}
              onChange={(e) => set({ dailyTopic: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Bible Reference</label>
            <input
              className={inputCls}
              value={d.bibleReference}
              onChange={(e) => set({ bibleReference: e.target.value })}
            />
          </div>
          <DateCalendarField
            label="Date"
            value={d.date}
            onChange={(val) => set({ date: val })}
          />
          <div className="sm:col-span-2">
            <label className={labelCls}>Bible Quotation</label>
            <textarea
              rows={3}
              className={inputCls}
              value={d.bibleQuotation}
              onChange={(e) => set({ bibleQuotation: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Guest Speaker *</label>
            <input
              className={inputCls}
              value={d.guestSpeaker}
              onChange={(e) => set({ guestSpeaker: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Church or Organisation</label>
            <input
              className={inputCls}
              value={d.churchOrOrganisation}
              onChange={(e) => set({ churchOrOrganisation: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Time</label>
            <input
              className={inputCls}
              value={d.time}
              onChange={(e) => set({ time: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Platform</label>
            <input
              className={inputCls}
              value={d.platform}
              onChange={(e) => set({ platform: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <PhotoUploadField
              label="Speaker Photograph"
              value={d.speakerPhoto}
              onChange={(url) => set({ speakerPhoto: url })}
            />
          </div>
        </div>
      );
    }

    if (category === 'lesson_discussion') {
      const d = data as LessonDiscussionData;
      const set = (patch: Partial<LessonDiscussionData>) => onChange({ ...d, ...patch });

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Lesson Number</label>
              <input
                className={inputCls}
                value={d.lessonNumber}
                onChange={(e) => set({ lessonNumber: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div className="sm:col-span-2">
              <label className={labelCls}>Lesson Title *</label>
              <input
                className={inputCls}
                value={d.lessonTitle}
                onChange={(e) => set({ lessonTitle: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Main Topic</label>
              <input
                className={inputCls}
                value={d.mainTopic}
                onChange={(e) => set({ mainTopic: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Time</label>
              <input
                className={inputCls}
                value={d.time}
                onChange={(e) => set({ time: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Platform</label>
              <input
                className={inputCls}
                value={d.platform}
                onChange={(e) => set({ platform: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Introduction &amp; Moderator</label>
              <input
                className={inputCls}
                value={d.introductionAndModerator}
                onChange={(e) => set({ introductionAndModerator: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Quiz &amp; Answers</label>
              <input
                className={inputCls}
                value={d.quizAndAnswersLeader}
                onChange={(e) => set({ quizAndAnswersLeader: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Closing Prayer</label>
              <input
                className={inputCls}
                value={d.closingPrayer}
                onChange={(e) => set({ closingPrayer: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Panelists ({d.panelists.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    panelists: [
                      ...d.panelists,
                      { id: createId('pan'), name: '', roleOrChurch: '' },
                    ],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-[#0754C8] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Panelist</span>
              </button>
            </div>
            {d.panelists.map((pan) => (
              <div key={pan.id} className="flex items-center gap-2">
                <input
                  className={inputCls}
                  placeholder="Panelist Name"
                  value={pan.name}
                  onChange={(e) =>
                    set({
                      panelists: d.panelists.map((p) =>
                        p.id === pan.id ? { ...p, name: e.target.value } : p
                      ),
                    })
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Role or Church"
                  value={pan.roleOrChurch ?? ''}
                  onChange={(e) =>
                    set({
                      panelists: d.panelists.map((p) =>
                        p.id === pan.id ? { ...p, roleOrChurch: e.target.value } : p
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    set({ panelists: d.panelists.filter((p) => p.id !== pan.id) })
                  }
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Daily Discussion Leaders ({d.dailyDiscussionLeaders.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    dailyDiscussionLeaders: [
                      ...d.dailyDiscussionLeaders,
                      { id: createId('day'), day: 'Day', leader: '' },
                    ],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-[#EAF3FF] text-[#0754C8] border border-[#C5CEDB] text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Leader</span>
              </button>
            </div>
            {d.dailyDiscussionLeaders.map((dl) => (
              <div key={dl.id} className="flex items-center gap-2">
                <input
                  className={inputCls}
                  placeholder="Day"
                  value={dl.day}
                  onChange={(e) =>
                    set({
                      dailyDiscussionLeaders: d.dailyDiscussionLeaders.map((x) =>
                        x.id === dl.id ? { ...x, day: e.target.value } : x
                      ),
                    })
                  }
                />
                <input
                  className={inputCls}
                  placeholder="Leader Name"
                  value={dl.leader}
                  onChange={(e) =>
                    set({
                      dailyDiscussionLeaders: d.dailyDiscussionLeaders.map((x) =>
                        x.id === dl.id ? { ...x, leader: e.target.value } : x
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    set({
                      dailyDiscussionLeaders: d.dailyDiscussionLeaders.filter(
                        (x) => x.id !== dl.id
                      ),
                    })
                  }
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (category === 'mission_reading') {
      const d = data as MissionReadingData;
      const set = (patch: Partial<MissionReadingData>) => onChange({ ...d, ...patch });

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Series Label</label>
              <input
                className={inputCls}
                value={d.seriesLabel}
                onChange={(e) => set({ seriesLabel: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Story Title *</label>
              <input
                className={inputCls}
                value={d.storyTitle}
                onChange={(e) => set({ storyTitle: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div>
              <label className={labelCls}>Age Group / Division</label>
              <input
                className={inputCls}
                value={d.divisionOrAgeGroup}
                onChange={(e) => set({ divisionOrAgeGroup: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Country</label>
              <input
                className={inputCls}
                value={d.country}
                onChange={(e) => set({ country: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Presenter</label>
              <input
                className={inputCls}
                value={d.presenter}
                onChange={(e) => set({ presenter: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Greeting Line</label>
              <input
                className={inputCls}
                value={d.greetingLine}
                onChange={(e) => set({ greetingLine: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Key Bible Verse</label>
              <input
                className={inputCls}
                value={d.bibleVerse}
                onChange={(e) => set({ bibleVerse: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Offering &amp; Prayer Note</label>
              <textarea
                rows={2}
                className={inputCls}
                value={d.offeringNote}
                onChange={(e) => set({ offeringNote: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Mission Story Sections ({d.blocks.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    blocks: [
                      ...d.blocks,
                      { id: createId('mb'), heading: 'Story Part', body: '' },
                    ],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-[#0754C8] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Story Part</span>
              </button>
            </div>
            {d.blocks.map((blk) => (
              <div key={blk.id} className="p-3 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    className={inputCls}
                    placeholder="Section Heading"
                    value={blk.heading}
                    onChange={(e) =>
                      set({
                        blocks: d.blocks.map((b) =>
                          b.id === blk.id ? { ...b, heading: e.target.value } : b
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => set({ blocks: d.blocks.filter((b) => b.id !== blk.id) })}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="Story paragraph..."
                  value={blk.body}
                  onChange={(e) =>
                    set({
                      blocks: d.blocks.map((b) =>
                        b.id === blk.id ? { ...b, body: e.target.value } : b
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (category === 'mentorship_meeting') {
      const d = data as MentorshipMeetingData;
      const set = (patch: Partial<MentorshipMeetingData>) => onChange({ ...d, ...patch });

      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Program Title *</label>
            <input
              className={inputCls}
              value={d.programTitle}
              onChange={(e) => set({ programTitle: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Meeting Subtitle</label>
            <input
              className={inputCls}
              value={d.meetingSubtitle}
              onChange={(e) => set({ meetingSubtitle: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Theme *</label>
            <input
              className={inputCls}
              value={d.theme}
              onChange={(e) => set({ theme: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Sub-Theme</label>
            <input
              className={inputCls}
              value={d.subTheme}
              onChange={(e) => set({ subTheme: e.target.value })}
            />
          </div>
          <DateCalendarField
            label="Date"
            value={d.date}
            onChange={(val) => set({ date: val })}
          />
          <div>
            <label className={labelCls}>Time</label>
            <input
              className={inputCls}
              value={d.time}
              onChange={(e) => set({ time: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Facilitator</label>
            <input
              className={inputCls}
              value={d.facilitator}
              onChange={(e) => set({ facilitator: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Platform</label>
            <input
              className={inputCls}
              value={d.platform}
              onChange={(e) => set({ platform: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <PhotoUploadField
              label="Facilitator Photograph"
              value={d.facilitatorPhoto}
              onChange={(url) => set({ facilitatorPhoto: url })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Invitation Message</label>
            <textarea
              rows={3}
              className={inputCls}
              value={d.messageBody}
              onChange={(e) => set({ messageBody: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Reach-Out Pill Note</label>
            <input
              className={inputCls}
              value={d.reachOutNote}
              onChange={(e) => set({ reachOutNote: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Closing Callout</label>
            <input
              className={inputCls}
              value={d.closingCallout}
              onChange={(e) => set({ closingCallout: e.target.value })}
            />
          </div>
        </div>
      );
    }

    if (category === 'appreciation') {
      const d = data as AppreciationData;
      const set = (patch: Partial<AppreciationData>) => onChange({ ...d, ...patch });

      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Appreciation / Vote of Thanks Title *</label>
              <input
                className={inputCls}
                value={d.appreciationTitle}
                onChange={(e) => set({ appreciationTitle: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Person or Group Being Appreciated *</label>
              <input
                className={inputCls}
                value={d.recipientName}
                onChange={(e) => set({ recipientName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Event / Role Ribbon</label>
              <input
                className={inputCls}
                value={d.eventName}
                onChange={(e) => set({ eventName: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Date"
              value={d.date}
              onChange={(val) => set({ date: val })}
            />
            <div className="sm:col-span-2">
              <PhotoUploadField
                label="Honoree / Group Photograph"
                value={d.recipientPhoto}
                onChange={(url) => set({ recipientPhoto: url })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Appreciation Message</label>
              <textarea
                rows={3}
                className={inputCls}
                value={d.appreciationMessage}
                onChange={(e) => set({ appreciationMessage: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Bible Verse / Sign-off</label>
              <input
                className={inputCls}
                value={d.bibleVerse}
                onChange={(e) => set({ bibleVerse: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Key Achievements / Highlights
              </h4>
              <button
                type="button"
                onClick={() => set({ achievements: [...d.achievements, ''] })}
                className="px-2.5 py-1 rounded-lg bg-[#0754C8] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Highlight</span>
              </button>
            </div>
            {d.achievements.map((ach, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  className={inputCls}
                  value={ach}
                  placeholder="Achievement or milestone"
                  onChange={(e) =>
                    set({
                      achievements: d.achievements.map((a, i) =>
                        i === idx ? e.target.value : a
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    set({ achievements: d.achievements.filter((_, i) => i !== idx) })
                  }
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (category === 'week_of_prayer') {
      const d = data as WeekOfPrayerData;
      const set = (patch: Partial<WeekOfPrayerData>) => onChange({ ...d, ...patch });
      const parseNum = (v: string): number | '' => (v === '' ? '' : Math.max(0, Number(v)));

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Event Title *</label>
              <input
                className={inputCls}
                value={d.eventTitle}
                onChange={(e) => set({ eventTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Day Badge (e.g., DAY 4, DAY 7)</label>
              <input
                className={inputCls}
                value={d.dayLabel ?? ''}
                onChange={(e) => set({ dayLabel: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Theme</label>
              <input
                className={inputCls}
                value={d.theme}
                onChange={(e) => set({ theme: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Key Text</label>
              <input
                className={inputCls}
                value={d.keyText ?? ''}
                onChange={(e) => set({ keyText: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Theme Song</label>
              <input
                className={inputCls}
                value={d.themeSong ?? ''}
                onChange={(e) => set({ themeSong: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Start Date"
              value={d.startDate}
              onChange={(val) => set({ startDate: val })}
            />
            <DateCalendarField
              label="Time / End Date"
              value={d.endDate}
              onChange={(val) => set({ endDate: val })}
            />
            <div>
              <label className={labelCls}>Leaders on Duty</label>
              <input
                className={inputCls}
                value={d.leadersOnDuty ?? ''}
                onChange={(e) => set({ leadersOnDuty: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Guest Solo Artists</label>
              <input
                className={inputCls}
                value={d.soloArtists ?? ''}
                onChange={(e) => set({ soloArtists: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Guest Speakers (comma-separated)</label>
              <input
                className={inputCls}
                value={d.guestSpeakers.join(', ')}
                onChange={(e) =>
                  set({
                    guestSpeakers: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <PhotoUploadField
                label="Guest Speaker Photograph"
                value={d.speakerPhoto}
                onChange={(url) => set({ speakerPhoto: url })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Broadcast Platform (TikTok Live)</label>
              <input
                className={inputCls}
                value={d.platform}
                onChange={(e) => set({ platform: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                Daily Programme ({d.dailyProgramme.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  set({
                    dailyProgramme: [
                      ...d.dailyProgramme,
                      { id: createId('wop'), dayLabel: 'Day', topic: '', speaker: '', time: '5:00 AM' },
                    ],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-[#0754C8] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Day</span>
              </button>
            </div>
            {d.dailyProgramme.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF]"
              >
                <input
                  className={`${inputCls} sm:col-span-3`}
                  placeholder="Day"
                  value={item.dayLabel}
                  onChange={(e) =>
                    set({
                      dailyProgramme: d.dailyProgramme.map((x) =>
                        x.id === item.id ? { ...x, dayLabel: e.target.value } : x
                      ),
                    })
                  }
                />
                <input
                  className={`${inputCls} sm:col-span-4`}
                  placeholder="Topic"
                  value={item.topic}
                  onChange={(e) =>
                    set({
                      dailyProgramme: d.dailyProgramme.map((x) =>
                        x.id === item.id ? { ...x, topic: e.target.value } : x
                      ),
                    })
                  }
                />
                <input
                  className={`${inputCls} sm:col-span-3`}
                  placeholder="Speaker"
                  value={item.speaker}
                  onChange={(e) =>
                    set({
                      dailyProgramme: d.dailyProgramme.map((x) =>
                        x.id === item.id ? { ...x, speaker: e.target.value } : x
                      ),
                    })
                  }
                />
                <div className="sm:col-span-2 flex items-center gap-1">
                  <input
                    className={inputCls}
                    placeholder="Time"
                    value={item.time ?? ''}
                    onChange={(e) =>
                      set({
                        dailyProgramme: d.dailyProgramme.map((x) =>
                          x.id === item.id ? { ...x, time: e.target.value } : x
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      set({
                        dailyProgramme: d.dailyProgramme.filter((x) => x.id !== item.id),
                      })
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57] mb-2">
              Verified Outreach &amp; Engagement (Optional)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { key: 'attendance', label: 'Attendance' },
                { key: 'views', label: 'Views' },
                { key: 'newFollowers', label: 'New Followers' },
                { key: 'comments', label: 'Comments' },
                { key: 'likes', label: 'Likes' },
                { key: 'diamonds', label: 'Diamonds' },
              ].map((field) => (
                <div key={field.key}>
                  <label className={labelCls}>{field.label}</label>
                  <input
                    type="number"
                    min={0}
                    className={inputCls}
                    value={d[field.key as keyof WeekOfPrayerData] as number | ''}
                    onChange={(e) => set({ [field.key]: parseNum(e.target.value) })}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Appreciation / Closing Message</label>
            <textarea
              rows={2}
              className={inputCls}
              value={d.appreciationMessage}
              onChange={(e) => set({ appreciationMessage: e.target.value })}
            />
          </div>
        </div>
      );
    }

    if (category === 'performance_report') {
      const d = data as PerformanceReportData;
      const set = (patch: Partial<PerformanceReportData>) => onChange({ ...d, ...patch });
      const parseNum = (v: string): number | '' => (v === '' ? '' : Math.max(0, Number(v)));
      const computed = computePerformanceMetrics(d);

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Report Title *</label>
              <input
                className={inputCls}
                value={d.reportTitle}
                onChange={(e) => set({ reportTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Period / Campaign</label>
              <input
                className={inputCls}
                value={d.periodLabel}
                onChange={(e) => set({ periodLabel: e.target.value })}
              />
            </div>
            <DateCalendarField
              label="Event Dates"
              value={d.eventDates}
              onChange={(val) => set({ eventDates: val })}
            />
            <div className="sm:col-span-2">
              <label className={labelCls}>Guest Speakers (comma-separated)</label>
              <input
                className={inputCls}
                value={d.guestSpeakers.join(', ')}
                onChange={(e) =>
                  set({
                    guestSpeakers: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div>
              <label className={labelCls}>Total Views</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.totalViews}
                onChange={(e) => set({ totalViews: parseNum(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>New Followers</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.newFollowers}
                onChange={(e) => set({ newFollowers: parseNum(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Comments</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.comments}
                onChange={(e) => set({ comments: parseNum(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Likes</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.likes}
                onChange={(e) => set({ likes: parseNum(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Diamonds</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.diamonds}
                onChange={(e) => set({ diamonds: parseNum(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Number of Sessions</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={d.numberOfSessions}
                onChange={(e) => set({ numberOfSessions: parseNum(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Report Summary Notes</label>
              <textarea
                rows={2}
                className={inputCls}
                value={d.highlightsNote}
                onChange={(e) => set({ highlightsNote: e.target.value })}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EAF3FF] border border-[#C5CEDB] space-y-2">
            <p className="text-xs font-bold text-[#071B57]">
              Automatically Calculated Totals &amp; Averages
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-white p-2 rounded-lg border border-[#C5CEDB]/70">
                <p className="text-[10px] text-slate-500">Total Interactions</p>
                <p className="text-sm font-extrabold text-[#0754C8]">
                  {computed.totalEngagement.toLocaleString()}
                </p>
              </div>
              <div className="bg-white p-2 rounded-lg border border-[#C5CEDB]/70">
                <p className="text-[10px] text-slate-500">Avg Views / Session</p>
                <p className="text-sm font-extrabold text-[#0754C8]">
                  {computed.avgViewsPerSession !== null
                    ? computed.avgViewsPerSession.toLocaleString()
                    : '—'}
                </p>
              </div>
              <div className="bg-white p-2 rounded-lg border border-[#C5CEDB]/70">
                <p className="text-[10px] text-slate-500">Avg Likes / Session</p>
                <p className="text-sm font-extrabold text-[#0754C8]">
                  {computed.avgLikesPerSession !== null
                    ? computed.avgLikesPerSession.toLocaleString()
                    : '—'}
                </p>
              </div>
              <div className="bg-white p-2 rounded-lg border border-[#C5CEDB]/70">
                <p className="text-[10px] text-slate-500">Engagement Rate</p>
                <p className="text-sm font-extrabold text-[#0754C8]">
                  {computed.engagementRatePercent !== null
                    ? `${computed.engagementRatePercent}%`
                    : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const d = data as CustomPosterData;
    const set = (patch: Partial<CustomPosterData>) => onChange({ ...d, ...patch });
    const isThanksgiving = category === 'thanksgiving_support';
    const isYouthSocial = category === 'youth_social';
    const isCrossoverNight =
      layoutVariant === 'crossover-night-service' || layoutVariant === 'crossover-night-host';
    const isCrossoverGod =
      layoutVariant === 'crossover-with-god' || layoutVariant === 'crossover-god-host';
    const isCrossoverProgram = layoutVariant === 'crossover-program-schedule';
    const isCrossoverHostVariant =
      layoutVariant === 'crossover-night-host' || layoutVariant === 'crossover-god-host';
    const isCrossover =
      category === 'crossover' || isCrossoverNight || isCrossoverGod || isCrossoverProgram;
    const scheduleItems = d.programScheduleRows ?? [];
    const youthPanelists = d.panelists ?? [];
    const galleryImages = d.galleryImages ?? [];
    const timezoneRows =
      d.timezoneRows ?? [
        { id: 'tz_l1', label: 'Pacific Standard Time', value: '10am to 11am', side: 'left' as const },
        { id: 'tz_l2', label: 'Central Standard Time', value: '12pm to 1pm', side: 'left' as const },
        { id: 'tz_r1', label: 'CST:', value: '11am to 4pm', side: 'right' as const },
        { id: 'tz_r2', label: 'PST:', value: '9am to 2pm', side: 'right' as const },
      ];
    const supportItems = d.supportItems ?? d.highlights.map((name, index) => ({
      id: `support_legacy_${index}`,
      name,
      description: '',
      photo: '',
    }));

    return (
      <div className="space-y-3">
        {isCrossover && (
          <div className="rounded-2xl border border-[#F4C542]/70 bg-gradient-to-br from-[#FFFDF4] to-[#FEF7DC] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#071B57]">
                  {isCrossoverGod
                    ? 'Crossing Over With God — Poster Controls'
                    : 'Cross Over Night Service — Poster Controls'}
                </h4>
                <p className="text-[11px] text-slate-600">
                  Edit every text line, speaker portrait, clock dial, timezones, and extra images. Change background colors in the <b>Design</b> tab!
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.showClockGraphic !== false}
                  onChange={(e) => set({ showClockGraphic: e.target.checked })}
                  className="accent-[#0754C8]"
                />
                <span>Show Clock Dial</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Church Display Name</label>
                <input
                  className={inputCls}
                  placeholder="Seventhday Fellowship Church"
                  value={d.churchDisplayName ?? ''}
                  onChange={(e) => set({ churchDisplayName: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isCrossoverGod ? 'Speaker Label (Script)' : 'Eyebrow Text'}
                </label>
                <input
                  className={inputCls}
                  placeholder={isCrossoverGod ? 'Guest Speaker' : 'PRESENTS'}
                  value={d.eyebrowText ?? ''}
                  onChange={(e) => set({ eyebrowText: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isCrossoverGod ? 'Title Word 1 (Gold)' : 'Headline Line 1 (Gold)'}
                </label>
                <input
                  className={inputCls}
                  placeholder={isCrossoverGod ? 'Crossing' : 'CROSS'}
                  value={d.headlineLine1 ?? ''}
                  onChange={(e) => set({ headlineLine1: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isCrossoverGod ? 'Title Word 2 (Gold)' : 'Headline Line 2 (Gold)'}
                </label>
                <input
                  className={inputCls}
                  placeholder={isCrossoverGod ? 'over' : 'OVER'}
                  value={d.headlineLine2 ?? ''}
                  onChange={(e) => set({ headlineLine2: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isCrossoverGod ? 'Title Word 3 (Big White)' : 'Headline Line 3 (White)'}
                </label>
                <input
                  className={inputCls}
                  placeholder={isCrossoverGod ? 'God' : 'NIGHT'}
                  value={d.headlineLine3 ?? ''}
                  onChange={(e) => set({ headlineLine3: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isCrossoverGod ? 'Connector Script Word' : 'Script Word (with Underline)'}
                </label>
                <input
                  className={inputCls}
                  placeholder={isCrossoverGod ? 'with' : 'Service'}
                  value={d.headlineScript ?? ''}
                  onChange={(e) => set({ headlineScript: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Speaker Conference / Subtitle Pill</label>
                <input
                  className={inputCls}
                  placeholder="Kansas-Nebraska Conference- USA"
                  value={d.speakerSubtitle ?? ''}
                  onChange={(e) => set({ speakerSubtitle: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Venue Icon Style</label>
                <select
                  className={inputCls}
                  value={d.showVenueIcon ?? 'tiktok'}
                  onChange={(e) =>
                    set({
                      showVenueIcon: e.target.value as 'tiktok' | 'video' | 'pin' | 'none',
                    })
                  }
                >
                  <option value="tiktok">TikTok Brand Icon</option>
                  <option value="video">Video Camera Icon</option>
                  <option value="pin">Location Pin Icon</option>
                  <option value="none">No Icon</option>
                </select>
              </div>
              {isCrossoverGod && (
                <div>
                  <label className={labelCls}>Time Zone Badge (under Time)</label>
                  <input
                    className={inputCls}
                    placeholder="(EAT)"
                    value={d.timeZoneBadge ?? ''}
                    onChange={(e) => set({ timeZoneBadge: e.target.value })}
                  />
                </div>
              )}
            </div>

            {isCrossoverGod && (
              <div className="pt-2 border-t border-[#F4C542]/50 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#071B57] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={d.showTimezones !== false}
                      onChange={(e) => set({ showTimezones: e.target.checked })}
                      className="accent-[#0754C8]"
                    />
                    <span>Show International Timezone Box</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      set({
                        timezoneRows: [
                          ...timezoneRows,
                          {
                            id: createId('tz'),
                            label: 'New Zone',
                            value: '12pm to 1pm',
                            side: 'left',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Zone</span>
                  </button>
                </div>

                {d.showTimezones !== false && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        className={inputCls}
                        placeholder="Left Header (e.g., USA Sermon Time)"
                        value={d.timezoneBoxTitle ?? ''}
                        onChange={(e) => set({ timezoneBoxTitle: e.target.value })}
                      />
                      <input
                        className={inputCls}
                        placeholder="Right Header (e.g., USA)"
                        value={d.timezoneRightTitle ?? ''}
                        onChange={(e) => set({ timezoneRightTitle: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      {timezoneRows.map((row) => (
                        <div key={row.id} className="grid grid-cols-12 gap-1.5 items-center">
                          <input
                            className={`${inputCls} col-span-4`}
                            placeholder="Label (e.g. Pacific Standard Time)"
                            value={row.label}
                            onChange={(e) =>
                              set({
                                timezoneRows: timezoneRows.map((r) =>
                                  r.id === row.id ? { ...r, label: e.target.value } : r
                                ),
                              })
                            }
                          />
                          <input
                            className={`${inputCls} col-span-4`}
                            placeholder="Time (e.g. 10am to 11am)"
                            value={row.value}
                            onChange={(e) =>
                              set({
                                timezoneRows: timezoneRows.map((r) =>
                                  r.id === row.id ? { ...r, value: e.target.value } : r
                                ),
                              })
                            }
                          />
                          <select
                            className={`${inputCls} col-span-3`}
                            value={row.side ?? 'left'}
                            onChange={(e) =>
                              set({
                                timezoneRows: timezoneRows.map((r) =>
                                  r.id === row.id
                                    ? { ...r, side: e.target.value as 'left' | 'right' }
                                    : r
                                ),
                              })
                            }
                          >
                            <option value="left">Left</option>
                            <option value="right">Right</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              set({
                                timezoneRows: timezoneRows.filter((r) => r.id !== row.id),
                              })
                            }
                            className="col-span-1 flex items-center justify-center rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Remove timezone"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {isCrossoverProgram && (
              <div className="pt-3 border-t border-[#F4C542]/60 space-y-3">
                {/* Headline extras, Theme/Scripture labels, Welcome Banner & Graphic toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Year Range Text</label>
                    <input
                      className={inputCls}
                      placeholder="2026 – 2027"
                      value={d.programYears ?? ''}
                      onChange={(e) => set({ programYears: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Time Zone Badge</label>
                    <input
                      className={inputCls}
                      placeholder="(EAT)"
                      value={d.timeZoneBadge ?? ''}
                      onChange={(e) => set({ timeZoneBadge: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Theme Badge Label</label>
                    <input
                      className={inputCls}
                      placeholder="Theme:"
                      value={d.themeLabel ?? ''}
                      onChange={(e) => set({ themeLabel: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Scripture Badge Label</label>
                    <input
                      className={inputCls}
                      placeholder="Key Scripture:"
                      value={d.scriptureLabel ?? ''}
                      onChange={(e) => set({ scriptureLabel: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Scripture Reference</label>
                    <input
                      className={inputCls}
                      placeholder="1 Samuel 7:12 (KJV)"
                      value={d.scriptureRef ?? ''}
                      onChange={(e) => set({ scriptureRef: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bottom Welcome Banner</label>
                    <input
                      className={inputCls}
                      placeholder="ALL ARE WELCOME!"
                      value={d.welcomeBannerText ?? ''}
                      onChange={(e) => set({ welcomeBannerText: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Top-Right Spiritual Artwork (when no photo uploaded)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {(
                        [
                          { id: 'cross-dove', label: 'Cross & Doves' },
                          { id: 'sunrise-rays', label: 'Sunrise Rays' },
                          { id: 'flame-cross', label: 'Radiant Cross' },
                          { id: 'none', label: 'None' },
                        ] as const
                      ).map((art) => (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() => set({ programHeroArt: art.id })}
                          className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                            (d.programHeroArt ?? 'cross-dove') === art.id
                              ? 'border-[#0754C8] bg-[#0754C8] text-white'
                              : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
                          }`}
                        >
                          {art.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Flip Calendar Cards (2026 -> 2027) */}
                <div className="rounded-xl border border-[#C5CEDB] bg-white p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#071B57]">
                      2026 → 2027 Flip Calendar Cards
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={d.showCalendarCards !== false}
                          onChange={(e) => set({ showCalendarCards: e.target.checked })}
                          className="accent-[#0754C8]"
                        />
                        <span>Calendars</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={d.showOpenBibleGraphic !== false}
                          onChange={(e) => set({ showOpenBibleGraphic: e.target.checked })}
                          className="accent-[#0754C8]"
                        />
                        <span>Open Bible</span>
                      </label>
                    </div>
                  </div>
                  {d.showCalendarCards !== false && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1.5 rounded-lg border border-[#C5CEDB]/70 bg-[#F8FAFF] p-2">
                        <input
                          className={inputCls}
                          placeholder="Left Year (2026)"
                          value={d.calendarLeftYear ?? ''}
                          onChange={(e) => set({ calendarLeftYear: e.target.value })}
                        />
                        <textarea
                          rows={2}
                          className={inputCls}
                          placeholder="Gratitude for His Faithfulness"
                          value={d.calendarLeftText ?? ''}
                          onChange={(e) => set({ calendarLeftText: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5 rounded-lg border border-[#F4C542]/70 bg-[#FFFDF4] p-2">
                        <input
                          className={inputCls}
                          placeholder="Right Year (2027)"
                          value={d.calendarRightYear ?? ''}
                          onChange={(e) => set({ calendarRightYear: e.target.value })}
                        />
                        <textarea
                          rows={2}
                          className={inputCls}
                          placeholder="A Year of Renewed Faith, Divine Favour and Spiritual Growth."
                          value={d.calendarRightText ?? ''}
                          onChange={(e) => set({ calendarRightText: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Editable PROGRAM SCHEDULE Rows */}
                <div className="rounded-xl border border-[#C5CEDB] bg-white p-2.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                      <input
                        className={`${inputCls} font-extrabold`}
                        placeholder="PROGRAM SCHEDULE"
                        value={d.programScheduleTitle ?? 'PROGRAM SCHEDULE'}
                        onChange={(e) => set({ programScheduleTitle: e.target.value })}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        set({
                          programScheduleRows: [
                            ...scheduleItems,
                            {
                              id: createId('ps'),
                              time: '12:00 AM – 12:15 AM',
                              title: 'New Programme Item',
                              icon: 'music',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1.5 text-[11px] font-bold text-white shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Slot</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {scheduleItems.map((row, idx) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-12 gap-1.5 items-center rounded-lg border border-[#C5CEDB]/60 bg-[#F8FAFF] p-1.5"
                      >
                        <input
                          className={`${inputCls} col-span-4 text-[11px]`}
                          placeholder="6:00 PM – 9:00 PM"
                          value={row.time}
                          onChange={(e) =>
                            set({
                              programScheduleRows: scheduleItems.map((r) =>
                                r.id === row.id ? { ...r, time: e.target.value } : r
                              ),
                            })
                          }
                        />
                        <select
                          className={`${inputCls} col-span-2 text-[11px] px-1.5`}
                          value={row.icon ?? 'music'}
                          onChange={(e) =>
                            set({
                              programScheduleRows: scheduleItems.map((r) =>
                                r.id === row.id
                                  ? {
                                      ...r,
                                      icon: e.target.value as
                                        | 'music'
                                        | 'book'
                                        | 'prayer'
                                        | 'mic'
                                        | 'party'
                                        | 'star',
                                    }
                                  : r
                              ),
                            })
                          }
                        >
                          <option value="music">Music</option>
                          <option value="book">Message</option>
                          <option value="prayer">Prayer</option>
                          <option value="mic">Testimony</option>
                          <option value="party">Countdown</option>
                          <option value="star">Special</option>
                        </select>
                        <input
                          className={`${inputCls} col-span-4 text-[11px]`}
                          placeholder="Activity title"
                          value={row.title}
                          onChange={(e) =>
                            set({
                              programScheduleRows: scheduleItems.map((r) =>
                                r.id === row.id ? { ...r, title: e.target.value } : r
                              ),
                            })
                          }
                        />
                        <div className="col-span-2 flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              set({
                                programScheduleRows: reorderItems(
                                  scheduleItems,
                                  idx,
                                  Math.max(0, idx - 1)
                                ),
                              })
                            }
                            className="rounded p-1 text-slate-500 hover:bg-white"
                            title="Move up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              set({
                                programScheduleRows: reorderItems(
                                  scheduleItems,
                                  idx,
                                  Math.min(scheduleItems.length - 1, idx + 1)
                                ),
                              })
                            }
                            className="rounded p-1 text-slate-500 hover:bg-white"
                            title="Move down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              set({
                                programScheduleRows: scheduleItems.filter(
                                  (r) => r.id !== row.id
                                ),
                              })
                            }
                            className="rounded p-1 text-rose-600 hover:bg-rose-50"
                            title="Remove slot"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>
              {isThanksgiving
                ? 'Thanksgiving Title *'
                : isYouthSocial
                ? 'Youth Event Headline *'
                : isCrossover
                ? 'Poster Design Summary Title *'
                : 'Main Headline *'}
            </label>
            <input
              className={inputCls}
              value={d.headline}
              onChange={(e) => set({ headline: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>
              {isThanksgiving
                ? 'Blessing / Ministry Ribbon'
                : isYouthSocial
                ? 'Subtitle Banner (e.g., WITH OUR YOUTH)'
                : 'Subheadline'}
            </label>
            <input
              className={inputCls}
              value={d.subheadline}
              onChange={(e) => set({ subheadline: e.target.value })}
            />
          </div>
          <DateCalendarField
            label="Date"
            value={d.date}
            onChange={(val) => set({ date: val })}
          />
          <div>
            <label className={labelCls}>Time</label>
            <input
              className={inputCls}
              value={d.time}
              onChange={(e) => set({ time: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Venue or TikTok Live Platform</label>
            <input
              className={inputCls}
              value={d.venueOrPlatform}
              onChange={(e) => set({ venueOrPlatform: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>
              {isThanksgiving
                ? 'Drive Coordinator / Photo Caption'
                : isYouthSocial
                ? 'Host / Youth Speaker (Optional)'
                : 'Featured Speaker (Optional)'}
            </label>
            <input
              className={inputCls}
              value={d.featuredSpeaker}
              onChange={(e) => set({ featuredSpeaker: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Bible Verse</label>
            <input
              className={inputCls}
              value={d.bibleVerse}
              onChange={(e) => set({ bibleVerse: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <PhotoUploadField
              label={
                isThanksgiving
                  ? 'Real Support / Community Photo (Upload Here)'
                  : isYouthSocial
                  ? 'Real Youth / Fellowship Photo (Upload Here)'
                  : isCrossover
                  ? 'Main Portrait Photo — Speaker / Usher / Host (Upload & Remove Background)'
                  : 'Featured Photograph (Optional)'
              }
              value={d.speakerPhoto}
              onChange={(url) => set({ speakerPhoto: url })}
            />
          </div>
          {isCrossover && (
            <div className="sm:col-span-2 rounded-2xl border border-[#F4C542]/80 bg-[#FFFDF4] p-3 space-y-2.5">
              {/* "I Will Be Attending" Personal Poster Toggle */}
              <div className="rounded-xl border border-[#0754C8]/25 bg-white p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0754C8]">
                      &ldquo;I Will Be Attending&rdquo; Banner Badge
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      Turn this poster into a shareable attending card! Type your own badge message and edit anytime.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(d.showAttendingBadge)}
                      onChange={(e) =>
                        set({
                          showAttendingBadge: e.target.checked,
                          attendingBadgeText:
                            d.attendingBadgeText || 'I WILL BE ATTENDING',
                          showPhotoNameplate: true,
                        })
                      }
                      className="accent-[#0754C8]"
                    />
                    <span>Show Badge</span>
                  </label>
                </div>
                {d.showAttendingBadge && (
                  <div className="space-y-1.5">
                    <input
                      className={inputCls}
                      placeholder="I WILL BE ATTENDING"
                      value={d.attendingBadgeText ?? 'I WILL BE ATTENDING'}
                      onChange={(e) => set({ attendingBadgeText: e.target.value })}
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'I WILL BE ATTENDING',
                        "I'M ATTENDING",
                        'JOIN ME LIVE',
                        'COUNT ME IN',
                        'INVITED TO SERVE',
                      ].map((msg) => (
                        <button
                          key={msg}
                          type="button"
                          onClick={() => set({ attendingBadgeText: msg })}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                            d.attendingBadgeText === msg
                              ? 'border-[#0754C8] bg-[#0754C8] text-white'
                              : 'border-[#C5CEDB] bg-[#F8FAFF] text-[#071B57] hover:bg-[#EAF3FF]'
                          }`}
                        >
                          {msg}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#071B57]">
                    Name &amp; Role Label on Main Image
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Label the person in the photo (e.g., Usher, Guest Speaker, Host, Elder) and drag the nameplate anywhere on the poster.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={d.showPhotoNameplate !== false}
                    onChange={(e) => set({ showPhotoNameplate: e.target.checked })}
                    className="accent-[#0754C8]"
                  />
                  <span>Show on Image</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Usher', 'Attending', 'Guest Speaker', 'Host', 'Elder', 'Moderator', 'Choir Leader', 'MC'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => set({ imageRoleLabel: preset, showPhotoNameplate: true })}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                        d.imageRoleLabel === preset
                          ? 'border-[#0754C8] bg-[#0754C8] text-white'
                          : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
                      }`}
                    >
                      {preset}
                    </button>
                  )
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Role / Title Badge</label>
                  <input
                    className={inputCls}
                    placeholder="e.g. Usher, Attending, Guest Speaker, Host"
                    value={d.imageRoleLabel ?? ''}
                    onChange={(e) => set({ imageRoleLabel: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Full Name on Image</label>
                  <input
                    className={inputCls}
                    placeholder={d.featuredSpeaker || 'e.g. Bro. John / Pst. Ezra Okioma'}
                    value={d.imageName ?? ''}
                    onChange={(e) => set({ imageName: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}
          {isCrossoverHostVariant && (
            <div className="sm:col-span-2 rounded-2xl border border-[#0754C8]/40 bg-gradient-to-br from-[#F0F6FF] to-[#FFFDF4] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0754C8]">
                    Host Circle Badge (2nd Image — Where to Join)
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Show a small circular host portrait with name &amp; TikTok handle so people sharing know whose live to join! Drag anywhere on poster.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071B57] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(d.showHostCircle)}
                    onChange={(e) =>
                      set({
                        showHostCircle: e.target.checked,
                        hostLabel: d.hostLabel ?? 'TIKTOK HOST',
                        hostCircleSize: d.hostCircleSize ?? 190,
                        hostCirclePosition:
                          d.hostCirclePosition ??
                          (isCrossoverGod ? 'top-left' : 'top-right'),
                      })
                    }
                    className="accent-[#0754C8]"
                  />
                  <span>Show Host Circle</span>
                </label>
              </div>

              {(d.showHostCircle || d.hostPhoto) && (
                <div className="space-y-2.5 pt-1">
                  <PhotoUploadField
                    label="Host Circle Photo (2nd Person)"
                    value={d.hostPhoto}
                    mediaCategory="speaker_photo"
                    helperText="Upload the host's photo so viewers immediately recognize where to join."
                    onChange={(url) =>
                      set({
                        hostPhoto: url,
                        showHostCircle: Boolean(url) ? true : d.showHostCircle,
                      })
                    }
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {['HOST', 'TIKTOK HOST', 'JOIN LIVE WITH', 'ON LIVE', 'MODERATOR'].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => set({ hostLabel: preset, showHostCircle: true })}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                            d.hostLabel === preset
                              ? 'border-[#0754C8] bg-[#0754C8] text-white'
                              : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
                          }`}
                        >
                          {preset}
                        </button>
                      )
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Host Badge Label</label>
                      <input
                        className={inputCls}
                        placeholder="TIKTOK HOST"
                        value={d.hostLabel ?? ''}
                        onChange={(e) => set({ hostLabel: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Host Name</label>
                      <input
                        className={inputCls}
                        placeholder="Seventh Day Fellowship"
                        value={d.hostName ?? ''}
                        onChange={(e) => set({ hostName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Handle / Where to Join</label>
                      <input
                        className={inputCls}
                        placeholder="@seventhdayfellowship"
                        value={d.hostHandle ?? ''}
                        onChange={(e) => set({ hostHandle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Starting Position</label>
                      <select
                        className={inputCls}
                        value={d.hostCirclePosition ?? (isCrossoverGod ? 'top-left' : 'top-right')}
                        onChange={(e) =>
                          set({
                            hostCirclePosition: e.target.value as
                              | 'top-right'
                              | 'top-left'
                              | 'bottom-right'
                              | 'bottom-left',
                          })
                        }
                      >
                        <option value="top-right">Top Right</option>
                        <option value="top-left">Top Left</option>
                        <option value="bottom-right">Bottom Right</option>
                        <option value="bottom-left">Bottom Left</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2 rounded-xl border border-[#C5CEDB] bg-white p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#071B57]">
                        Host Frame &amp; Photo Drag/Expand
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 text-[10px] font-bold text-[#071B57] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(d.hostPhotoUnclipped)}
                            onChange={(e) => set({ hostPhotoUnclipped: e.target.checked })}
                            className="accent-[#0754C8]"
                          />
                          <span>Never Cut (Unclipped)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            set({
                              hostCircleWidth: 190,
                              hostCircleHeight: 190,
                              hostCircleSize: 190,
                              hostCircleX: 0,
                              hostCircleY: 0,
                              hostPhotoZoom: 1,
                              hostPhotoOffsetX: 0,
                              hostPhotoOffsetY: 0,
                              hostPhotoUnclipped: false,
                            })
                          }
                          className="text-[10px] font-bold text-[#0754C8] hover:underline"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-600">
                          Width ({d.hostCircleWidth ?? d.hostCircleSize ?? 190}px)
                        </label>
                        <input
                          type="range"
                          min={100}
                          max={540}
                          step={5}
                          value={d.hostCircleWidth ?? d.hostCircleSize ?? 190}
                          onChange={(e) => {
                            const w = Number(e.target.value);
                            set({ hostCircleWidth: w, hostCircleSize: w });
                          }}
                          className="w-full accent-[#0754C8]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-600">
                          Height ({d.hostCircleHeight ?? d.hostCircleSize ?? 190}px)
                        </label>
                        <input
                          type="range"
                          min={100}
                          max={540}
                          step={5}
                          value={d.hostCircleHeight ?? d.hostCircleSize ?? 190}
                          onChange={(e) => set({ hostCircleHeight: Number(e.target.value) })}
                          className="w-full accent-[#0754C8]"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold text-slate-600">
                          Zoom ({(d.hostPhotoZoom ?? 1).toFixed(2)}×)
                        </label>
                        <input
                          type="range"
                          min={0.4}
                          max={3.5}
                          step={0.05}
                          value={d.hostPhotoZoom ?? 1}
                          onChange={(e) => set({ hostPhotoZoom: Number(e.target.value) })}
                          className="w-full accent-[#0754C8]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-600">
                          Pan L/R ({d.hostPhotoOffsetX ?? 0}%)
                        </label>
                        <input
                          type="range"
                          min={-160}
                          max={160}
                          step={2}
                          value={d.hostPhotoOffsetX ?? 0}
                          onChange={(e) => set({ hostPhotoOffsetX: Number(e.target.value) })}
                          className="w-full accent-[#0754C8]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-slate-600">
                          Pan Up/Dn ({d.hostPhotoOffsetY ?? 0}%)
                        </label>
                        <input
                          type="range"
                          min={-160}
                          max={160}
                          step={2}
                          value={d.hostPhotoOffsetY ?? 0}
                          onChange={(e) => set({ hostPhotoOffsetY: Number(e.target.value) })}
                          className="w-full accent-[#0754C8]"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Tip: Hover the Host Circle on the poster to drag the photo, scroll to zoom, or drag the <strong>8 yellow edge points</strong> to expand/reshape it freely!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="sm:col-span-2">
            <div className="rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                    Extra Images &amp; Names ({galleryImages.length})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Add all your people — ushers, speakers, hosts, choir, elders — with each person&apos;s photo, role badge, and full name.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    set({
                      galleryImages: [
                        ...galleryImages,
                        { id: createId('gimg'), url: '', caption: '', role: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Person / Image</span>
                </button>
              </div>
              {galleryImages.map((img, idx) => (
                <div key={img.id} className="rounded-xl border border-[#C5CEDB] bg-white p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#0754C8]">
                      Person / Image #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        set({
                          galleryImages: galleryImages.filter((g) => g.id !== img.id),
                        })
                      }
                      className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                      title="Remove image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      className={inputCls}
                      placeholder="Role (e.g. Usher, Speaker, Host)"
                      value={img.role ?? ''}
                      onChange={(e) =>
                        set({
                          galleryImages: galleryImages.map((g) =>
                            g.id === img.id ? { ...g, role: e.target.value } : g
                          ),
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Full Name (e.g. Bro. James Mwangi)"
                      value={img.caption ?? ''}
                      onChange={(e) =>
                        set({
                          galleryImages: galleryImages.map((g) =>
                            g.id === img.id ? { ...g, caption: e.target.value } : g
                          ),
                        })
                      }
                    />
                  </div>
                  <PhotoUploadField
                    label={`Upload Image #${idx + 1}`}
                    value={img.url}
                    mediaCategory="event_image"
                    onChange={(url) =>
                      set({
                        galleryImages: galleryImages.map((g) =>
                          g.id === img.id ? { ...g, url } : g
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>
              {isThanksgiving
                ? 'Impact Target (e.g., Supporting 5 vulnerable families)'
                : isYouthSocial
                ? 'Notice Line (e.g., Presenters & invited guests to be announced)'
                : 'Details / Invitation Body'}
            </label>
            <textarea
              rows={3}
              className={inputCls}
              value={d.bodyText}
              onChange={(e) => set({ bodyText: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>
              {isThanksgiving
                ? 'Encouragement Callout'
                : isYouthSocial
                ? 'Guest Q&A / Footer Invitation'
                : 'Footer Note'}
            </label>
            <input
              className={inputCls}
              value={d.footerNote}
              onChange={(e) => set({ footerNote: e.target.value })}
            />
          </div>
        </div>

        {isYouthSocial && (
          <div className="space-y-3 rounded-2xl border border-[#C5CEDB] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                  Panelists &amp; Speaker Photos ({youthPanelists.length})
                </h4>
                <p className="mt-1 text-[11px] text-slate-500">
                  Add each speaker and upload their portrait for the event banner.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  set({
                    panelists: [
                      ...youthPanelists,
                      { id: createId('panelist'), name: '', roleOrChurch: '', photo: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Panelist</span>
              </button>
            </div>

            {youthPanelists.length === 0 && (
              <p className="rounded-xl border border-dashed border-[#C5CEDB] p-4 text-center text-xs text-slate-500">
                Add your host, moderator, and panel speakers. Each can have a separate photo.
              </p>
            )}

            <div className="grid grid-cols-1 gap-3">
              {youthPanelists.map((panelist: PanelistItem, index: number) => (
                <div key={panelist.id} className="space-y-2 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#0754C8]">
                      Speaker {index + 1}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${panelist.name || `speaker ${index + 1}`}`}
                      onClick={() => set({ panelists: youthPanelists.filter((entry) => entry.id !== panelist.id) })}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <input
                      className={inputCls}
                      placeholder="Speaker name"
                      aria-label={`Name for speaker ${index + 1}`}
                      value={panelist.name}
                      onChange={(e) =>
                        set({
                          panelists: youthPanelists.map((entry) =>
                            entry.id === panelist.id ? { ...entry, name: e.target.value } : entry
                          ),
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Role (e.g. Moderator)"
                      aria-label={`Role for speaker ${index + 1}`}
                      value={panelist.roleOrChurch ?? ''}
                      onChange={(e) =>
                        set({
                          panelists: youthPanelists.map((entry) =>
                            entry.id === panelist.id ? { ...entry, roleOrChurch: e.target.value } : entry
                          ),
                        })
                      }
                    />
                  </div>
                  <PhotoUploadField
                    label={`Portrait for ${panelist.name || `speaker ${index + 1}`}`}
                    value={panelist.photo}
                    mediaCategory="speaker_photo"
                    helperText="Upload or choose this panelist's portrait."
                    onChange={(url) =>
                      set({
                        panelists: youthPanelists.map((entry) =>
                          entry.id === panelist.id ? { ...entry, photo: url, photoCrop: undefined } : entry
                        ),
                      })
                    }
                  />
                  {panelist.photo && (
                    <PanelistPhotoCropEditor
                      key={panelist.photo}
                      photo={panelist.photo}
                      crop={panelist.photoCrop}
                      frameShape={getPanelistFrameShape(layoutVariant)}
                      onChange={(photoCrop) =>
                        set({
                          panelists: youthPanelists.map((entry) =>
                            entry.id === panelist.id ? { ...entry, photoCrop } : entry
                          ),
                        })
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {isThanksgiving ? (
          <div className="space-y-3 rounded-2xl border border-[#C5CEDB] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                  Food & Essential Items Gallery
                </h4>
                <p className="mt-1 text-[11px] text-slate-500">
                  Add real photos, names, and notes for each item shown on the poster.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  set({
                    supportItems: [
                      ...supportItems,
                      { id: createId('support'), name: '', description: '', photo: '' },
                    ],
                    highlights: [],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Food / Item</span>
              </button>
            </div>

            {supportItems.length === 0 && (
              <p className="rounded-xl border border-dashed border-[#C5CEDB] p-4 text-center text-xs text-slate-500">
                Add food, pantry supplies, or other requested items to feature them here.
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {supportItems.map((item, index) => (
                <div key={item.id} className="space-y-3 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#0754C8]">
                      Support item {index + 1}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name || `support item ${index + 1}`}`}
                      onClick={() =>
                        set({
                          supportItems: supportItems.filter((entry) => entry.id !== item.id),
                          highlights: [],
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      className={inputCls}
                      placeholder="Food / item name"
                      aria-label={`Name for support item ${index + 1}`}
                      value={item.name}
                      onChange={(e) =>
                        set({
                          supportItems: supportItems.map((entry) =>
                            entry.id === item.id ? { ...entry, name: e.target.value } : entry
                          ),
                          highlights: [],
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Quantity or short note"
                      aria-label={`Description for support item ${index + 1}`}
                      value={item.description}
                      onChange={(e) =>
                        set({
                          supportItems: supportItems.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, description: e.target.value }
                              : entry
                          ),
                          highlights: [],
                        })
                      }
                    />
                  </div>
                  <PhotoUploadField
                    label={`Real photo for ${item.name || `item ${index + 1}`}`}
                    value={item.photo}
                    mediaCategory="event_image"
                    helperText="Upload a clear photo of this food or supply."
                    onChange={(url) =>
                      set({
                        supportItems: supportItems.map((entry) =>
                          entry.id === item.id ? { ...entry, photo: url } : entry
                        ),
                        highlights: [],
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#071B57]">
                {isYouthSocial ? 'Colorful Topic Pills' : 'Event Highlights'}
              </h4>
              <button
                type="button"
                onClick={() => set({ highlights: [...d.highlights, ''] })}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0754C8] px-2.5 py-1 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
            {d.highlights.map((hl, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  className={inputCls}
                  value={hl}
                  onChange={(e) =>
                    set({
                      highlights: d.highlights.map((x, i) => (i === idx ? e.target.value : x)),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    set({ highlights: d.highlights.filter((_, i) => i !== idx) })
                  }
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const primarySpeakerInfo = ((): SpeakerFlyerPayload | null => {
    const raw = data as unknown as Record<string, unknown>;
    const speakerName = String(
      raw.preacher ||
        raw.mainSpeaker ||
        raw.speakerName ||
        raw.guestSpeaker ||
        raw.facilitator ||
        raw.recipientName ||
        raw.presenter ||
        raw.featuredSpeaker ||
        raw.introductionAndModerator ||
        (Array.isArray(raw.guestSpeakers) ? raw.guestSpeakers[0] : '') ||
        ''
    ).trim();
    const speakerPhoto = String(
      raw.preacherPhoto || raw.speakerPhoto || raw.facilitatorPhoto || raw.recipientPhoto || ''
    );
    const topic = String(
      raw.sermonTitle ||
        raw.dailyTopic ||
        raw.theme ||
        raw.lessonTitle ||
        raw.storyTitle ||
        raw.eventName ||
        raw.eventTitle ||
        raw.headline ||
        ''
    );
    const date = String(raw.date || raw.startDate || raw.eventDates || '');
    const time = String(raw.time || raw.overallTime || raw.endDate || '');
    const platform = String(raw.platform || raw.worshipPlatform || raw.venueOrPlatform || '');
    const bibleVerse = String(raw.bibleReference || raw.scriptureReading || raw.bibleVerse || raw.keyText || '');
    if (!speakerName && additionalGuests.length === 0) return null;
    return {
      speakerName: speakerName || additionalGuests[0]?.name || 'Guest Speaker',
      speakerPhoto: speakerPhoto || additionalGuests[0]?.photo || '',
      roleOrChurch: String(raw.subTitle || raw.churchOrOrganisation || ''),
      topic,
      bibleVerse,
      date,
      time,
      platform,
    };
  })();

  return (
    <div>
      {renderCategoryBody()}
      {framing && onFramingChange && (
        <div className="mt-4">
          <ImageFrameStyleControls
            framing={framing}
            onChange={onFramingChange}
            title="Image Size, Enlarge & Section Styles"
            showFreeResizeControls={
              category === 'crossover' ||
              layoutVariant === 'crossover-night-service' ||
              layoutVariant === 'crossover-with-god' ||
              layoutVariant === 'crossover-night-host' ||
              layoutVariant === 'crossover-god-host' ||
              layoutVariant === 'manna-crossover-luxe' ||
              layoutVariant === 'solo-crossover-luxe' ||
              layoutVariant === 'crossover-program-schedule'
            }
          />
        </div>
      )}
      {onCreateSpeakerFlyer && (
        <div className="pt-4 mt-4 border-t border-[#C5CEDB]">
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#EAF3FF] to-[#FFFDF4] border border-[#C5CEDB] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#071B57]">
                  Individual Speaker&apos;s Own Flier (All Categories)
                </h4>
                <p className="text-[11px] text-slate-600">
                  Turn any speaker in this programme into a dedicated standalone flier in any category.
                </p>
              </div>
              <FilePlus2 className="w-4 h-4 text-[#0754C8] shrink-0" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={flyerTargetCat}
                onChange={(e) => setFlyerTargetCat(e.target.value as PosterCategory)}
                className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] bg-white text-xs font-bold text-[#071B57]"
                aria-label="Choose category for individual speaker flier"
              >
                {POSTER_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#071B57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSoloFlierLayout}
                  onChange={(e) => setUseSoloFlierLayout(e.target.checked)}
                  className="accent-[#0754C8]"
                />
                <span>Cutout Alone Flier Style</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  onCreateSpeakerFlyer({
                    ...(primarySpeakerInfo ?? { speakerName: 'Featured Speaker' }),
                    targetCategory: flyerTargetCat,
                    useSoloLayout: useSoloFlierLayout,
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>Create Speaker Flier</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <AdditionalGuestsSection
        guests={additionalGuests}
        guestsLayout={guestsLayout}
        guestsPlacement={guestsPlacement}
        guestsOffsetX={extras.guestsOffsetX}
        guestsOffsetY={extras.guestsOffsetY}
        onChange={updateAdditionalGuests}
        onLayoutChange={updateGuestsLayout}
        onPlacementChange={updateGuestsPlacement}
        onResetOffset={() => patchData({ guestsOffsetX: 0, guestsOffsetY: 0 })}
        onCreateSpeakerFlyer={
          onCreateSpeakerFlyer
            ? (guest, targetCat) => {
                const raw = latestDataRef.current as unknown as Record<string, unknown>;
                onCreateSpeakerFlyer({
                  speakerName: guest.name,
                  speakerPhoto: guest.photo,
                  roleOrChurch: guest.roleOrChurch,
                  topic: String(raw.theme || raw.sermonTitle || raw.headline || raw.dailyTopic || ''),
                  date: String(raw.date || raw.startDate || ''),
                  time: String(raw.time || raw.overallTime || raw.startingTime || ''),
                  platform: String(raw.platform || raw.worshipPlatform || ''),
                  targetCategory: targetCat,
                  useSoloLayout: useSoloFlierLayout,
                });
              }
            : undefined
        }
      />
      <CustomSectionsSection sections={customSections} onChange={updateCustomSections} />
      <CustomFieldsSection fields={customFields} onChange={updateCustomFields} />
    </div>
  );
};
