import type * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FolderOpen,
  ImagePlus,
  LayoutTemplate,
  PlusCircle,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createId,
  DEFAULT_EDITOR_CONFIG,
  DIMENSION_PRESETS,
  POSTER_CATEGORIES,
} from '../../data/constants';
import { getInitialFormData } from '../../data/sampleData';
import { runAutoLayoutEngine } from '../../engine/layoutEngine';
import { downloadPosterJpg, downloadPosterPng } from '../../services/exportService';
import type {
  AnyPosterFormData,
  AutoLayoutResult,
  DimensionPresetId,
  PosterCategory,
  PosterDimensions,
  PosterLayoutVariant,
  PosterTemplate,
} from '../../types';
import { EmptyState } from '../common/UI';
import { PosterRenderer } from '../studio/PosterRenderer';

const TemplatePreviewFrame: React.FC<{
  tpl: PosterTemplate;
  dim: PosterDimensions;
  sampleData: AnyPosterFormData;
  auto: AutoLayoutResult;
  officialLogoUrl: string;
  churchName: string;
  maxW?: number;
  maxH?: number;
}> = ({
  tpl,
  dim,
  sampleData,
  auto,
  officialLogoUrl,
  churchName,
  maxW = 360,
  maxH = 450,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredH, setMeasuredH] = useState<number>(dim.height);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight > 0) setMeasuredH(el.offsetHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [tpl.id, dim.width]);

  const scale = Math.min(maxW / dim.width, maxH / measuredH);
  const previewW = Math.round(dim.width * scale);
  const previewH = Math.round(measuredH * scale);

  return (
    <div
      style={{ width: previewW, height: previewH }}
      className="relative rounded-xl overflow-hidden shadow-xl ring-1 ring-[#071B57]/15 bg-white shrink-0"
    >
      <div
        ref={innerRef}
        style={{
          width: dim.width,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <PosterRenderer
          category={tpl.category}
          layoutVariant={tpl.layoutVariant}
          dimensions={dim}
          formData={sampleData}
          editorConfig={tpl.defaultConfig}
          autoLayout={auto}
          officialLogoUrl={officialLogoUrl}
          churchName={churchName}
        />
      </div>
    </div>
  );
};

export const TemplateLibraryView: React.FC = () => {
  const {
    templates,
    permissions,
    churchSettings,
    startNewPoster,
    startNewPosterBatch,
    saveTemplate,
    uploadMedia,
    notify,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<PosterCategory | 'all'>('all');
  const [collectionFilter, setCollectionFilter] = useState<'all' | 'social'>('all');
  const [exportTarget, setExportTarget] = useState<{
    tpl: PosterTemplate;
    format: 'png' | 'jpg';
  } | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [selectedBatchTemplateIds, setSelectedBatchTemplateIds] = useState<string[]>([]);
  const [previewTpl, setPreviewTpl] = useState<PosterTemplate | null>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);

  // Import Online Poster / Template Into System Modal state
  const [importOpen, setImportOpen] = useState(false);
  const [importTab, setImportTab] = useState<'image' | 'json'>('image');
  const [impName, setImpName] = useState('');
  const [impCategory, setImpCategory] = useState<PosterCategory>('divine_service');
  const [impLayout, setImpLayout] = useState<PosterLayoutVariant>('glassmorphic-sanctuary');
  const [impDim, setImpDim] = useState<DimensionPresetId>('tiktok_live');
  const [impBgUrl, setImpBgUrl] = useState('');
  const [impTextColor, setImpTextColor] = useState('#FFFFFF');
  const [impAccentColor, setImpAccentColor] = useState('#F4C542');
  const [impJson, setImpJson] = useState('');
  const [impBusy, setImpBusy] = useState(false);
  const impFileRef = useRef<HTMLInputElement>(null);

  const visibleTemplates = useMemo(() => {
    return templates.filter((t) => permissions.canManageTemplates || t.isApproved);
  }, [permissions.canManageTemplates, templates]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of POSTER_CATEGORIES) counts[c.id] = 0;
    for (const t of visibleTemplates) {
      counts[t.category] = (counts[t.category] ?? 0) + 1;
    }
    return counts;
  }, [visibleTemplates]);

  const socialCount = useMemo(
    () =>
      visibleTemplates.filter((t) =>
        t.tags.some((tag) =>
          ['Social Media', 'TikTok Live', 'Instagram 4:5', 'Instagram 1:1', 'TikTok Story'].includes(tag)
        )
      ).length,
    [visibleTemplates]
  );

  const selectedBatchTemplates = useMemo(
    () =>
      selectedBatchTemplateIds
        .map((id) => visibleTemplates.find((template) => template.id === id))
        .filter((template): template is PosterTemplate => Boolean(template)),
    [selectedBatchTemplateIds, visibleTemplates]
  );

  const toggleBatchTemplate = (template: PosterTemplate) => {
    if (selectedBatchTemplateIds.includes(template.id)) {
      setSelectedBatchTemplateIds((ids) => ids.filter((id) => id !== template.id));
      return;
    }

    const currentCategory = selectedBatchTemplates[0]?.category;
    if (currentCategory && currentCategory !== template.category) {
      notify({
        type: 'warning',
        title: 'Choose one category at a time',
        description: 'One shared form can fill multiple templates from the same category.',
      });
      return;
    }
    setSelectedBatchTemplateIds((ids) => [...ids, template.id]);
  };

  const handleStartBatch = () => {
    if (selectedBatchTemplateIds.length < 2) {
      notify({
        type: 'warning',
        title: 'Select at least two templates',
        description: 'Choose two or more designs to edit together.',
      });
      return;
    }
    startNewPosterBatch(selectedBatchTemplateIds);
  };

  const filtered = useMemo(() => {
    return visibleTemplates.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (
        collectionFilter === 'social' &&
        !t.tags.some((tag) =>
          ['Social Media', 'TikTok Live', 'Instagram 4:5', 'Instagram 1:1', 'TikTok Story'].includes(tag)
        )
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const catLabel = POSTER_CATEGORIES.find((c) => c.id === t.category)?.label.toLowerCase() ?? '';
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          catLabel.includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [categoryFilter, collectionFilter, search, visibleTemplates]);

  const activeCategoryMeta = useMemo(
    () => POSTER_CATEGORIES.find((c) => c.id === categoryFilter) ?? null,
    [categoryFilter]
  );

  const groupedByCategory = useMemo(() => {
    return POSTER_CATEGORIES.map((cat) => ({
      cat,
      items: filtered.filter((t) => t.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const handleDownloadTemplateImage = async (
    tpl: PosterTemplate,
    format: 'png' | 'jpg'
  ) => {
    setExportTarget({ tpl, format });
    await new Promise((r) => setTimeout(r, 120));
    try {
      if (!exportNodeRef.current) return;
      const baseDim = DIMENSION_PRESETS[tpl.recommendedDimensions];
      const fittedHeight = exportNodeRef.current.offsetHeight || baseDim.height;
      const dim = { ...baseDim, height: fittedHeight };
      if (format === 'png') {
        await downloadPosterPng(exportNodeRef.current, dim, tpl.name);
      } else {
        await downloadPosterJpg(exportNodeRef.current, dim, tpl.name);
      }
      notify({
        type: 'success',
        title: `${tpl.name} downloaded`,
        description: `Exported as full-resolution ${format.toUpperCase()} image (${dim.width}×${dim.height}).`,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Template download failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setExportTarget(null);
    }
  };

  const handleDownloadAllTemplates = async () => {
    if (filtered.length === 0) return;
    setBatchBusy(true);
    try {
      for (const tpl of filtered) {
        setExportTarget({ tpl, format: 'png' });
        await new Promise((r) => setTimeout(r, 140));
        if (exportNodeRef.current) {
          const baseDim = DIMENSION_PRESETS[tpl.recommendedDimensions];
          const fittedHeight = exportNodeRef.current.offsetHeight || baseDim.height;
          await downloadPosterPng(
            exportNodeRef.current,
            { ...baseDim, height: fittedHeight },
            tpl.name
          );
        }
      }
      notify({
        type: 'success',
        title: `Downloaded ${filtered.length} template images`,
        description: 'All visible templates exported as full-resolution PNG images.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Batch template export interrupted',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setExportTarget(null);
      setBatchBusy(false);
    }
  };

  const exportDim = exportTarget
    ? DIMENSION_PRESETS[exportTarget.tpl.recommendedDimensions]
    : null;
  const exportData = exportTarget
    ? getInitialFormData(
        exportTarget.tpl.category,
        exportTarget.tpl.layoutVariant,
        exportTarget.tpl.tags.includes('Host Circle')
      )
    : null;
  const exportAuto =
    exportTarget && exportDim && exportData
      ? runAutoLayoutEngine(
          exportTarget.tpl.category,
          exportData,
          exportDim,
          exportTarget.tpl.id
        )
      : null;

  const renderTemplateCard = (tpl: PosterTemplate) => {
    const dim = DIMENSION_PRESETS[tpl.recommendedDimensions];
    const sampleData = getInitialFormData(
      tpl.category,
      tpl.layoutVariant,
      tpl.tags.includes('Host Circle')
    );
    const auto = runAutoLayoutEngine(tpl.category, sampleData, dim, tpl.id);
    const catMeta = POSTER_CATEGORIES.find((c) => c.id === tpl.category);
    const selectedForBatch = selectedBatchTemplateIds.includes(tpl.id);

    return (
      <div
        key={tpl.id}
        className="bg-white rounded-2xl border border-[#C5CEDB] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#0754C8] transition flex flex-col"
      >
        {/* Complete Unclipped Auto-Fitted Full-Poster Image Preview */}
        <div
          onClick={() => setPreviewTpl(tpl)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setPreviewTpl(tpl);
            }
          }}
          className="bg-gradient-to-br from-[#DCE8FB] to-[#EAF3FF] p-2.5 flex items-center justify-center border-b border-[#C5CEDB]/70 relative cursor-pointer group"
          title="Click to preview full template before editing"
        >
          {catMeta && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCategoryFilter(catMeta.id);
                setCollectionFilter('all');
              }}
              className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full bg-[#06133D]/85 hover:bg-[#0754C8] text-[#F4C542] text-[10px] font-bold shadow-xs transition"
              title={`Filter all ${catMeta.label} templates`}
            >
              {catMeta.shortLabel}
            </button>
          )}
          <span className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full bg-white/95 text-[#071B57] text-[10px] font-extrabold shadow-xs inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
            <Eye className="w-3 h-3 text-[#0754C8]" />
            Preview
          </span>
          {permissions.canCreatePoster && (
            <button
              type="button"
              aria-pressed={selectedForBatch}
              onClick={(event) => {
                event.stopPropagation();
                toggleBatchTemplate(tpl);
              }}
              className={`absolute bottom-3 right-3 z-10 rounded-full px-3 py-1.5 text-[11px] font-extrabold shadow-md inline-flex items-center gap-1.5 transition ${
                selectedForBatch
                  ? 'bg-[#F4C542] text-[#06133D]'
                  : 'bg-white/95 text-[#071B57] hover:bg-[#F4C542]'
              }`}
              title={
                selectedForBatch
                  ? 'Remove this template from the shared edit'
                  : 'Select this template for a shared edit'
              }
            >
              {selectedForBatch ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <PlusCircle className="w-3.5 h-3.5 text-[#0754C8]" />
              )}
              <span>{selectedForBatch ? 'Selected' : 'Select'}</span>
            </button>
          )}
          <TemplatePreviewFrame
            tpl={tpl}
            dim={dim}
            sampleData={sampleData}
            auto={auto}
            officialLogoUrl={churchSettings.officialLogoUrl}
            churchName={churchSettings.churchName}
          />
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-[#06133D]">{tpl.name}</h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  tpl.isApproved
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {tpl.isApproved ? 'Approved' : 'Hidden'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {tpl.description}
            </p>
            <div className="flex flex-wrap gap-1 mt-2.5">
              <span className="px-2 py-0.5 rounded-md bg-[#EAF3FF] text-[#0754C8] text-[10px] font-semibold">
                {dim.width}×{dim.height}
              </span>
              {tpl.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setPreviewTpl(tpl)}
              className="py-2 px-2.5 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] hover:bg-[#EAF3FF] text-[#071B57] text-xs font-bold inline-flex items-center justify-center gap-1 transition"
              title="Preview full template before editing"
            >
              <Eye className="w-3.5 h-3.5 text-[#0754C8]" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              disabled={!permissions.canCreatePoster}
              onClick={() => startNewPoster(tpl.category, tpl.id)}
              className="flex-1 py-2 px-3 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>Use &amp; Edit</span>
            </button>

            <button
              type="button"
              disabled={exportTarget !== null}
              onClick={() => handleDownloadTemplateImage(tpl, 'png')}
              className="px-2.5 py-2 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-bold inline-flex items-center gap-1 transition disabled:opacity-50"
              title="Download this template directly as a PNG image"
            >
              <Download className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>PNG</span>
            </button>

            <button
              type="button"
              disabled={exportTarget !== null}
              onClick={() => handleDownloadTemplateImage(tpl, 'jpg')}
              className="px-2.5 py-2 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-bold inline-flex items-center gap-1 transition disabled:opacity-50"
              title="Download this template directly as a JPG image"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JPG</span>
            </button>

            {permissions.canManageTemplates && (
              <button
                type="button"
                onClick={() => saveTemplate({ ...tpl, isApproved: !tpl.isApproved })}
                className="p-2 rounded-xl border border-[#C5CEDB] hover:bg-[#EAF3FF] text-[#071B57]"
                title={tpl.isApproved ? 'Unapprove template' : 'Approve template'}
              >
                {tpl.isApproved ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-slate-400" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const handleImportImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const instantUrl = URL.createObjectURL(file);
    setImpBgUrl(instantUrl);
    setImpBusy(true);
    try {
      const item = await uploadMedia(file, 'background_image', impName.trim() || undefined);
      setImpBgUrl(item.url);
      if (!impName.trim()) {
        setImpName(item.name);
      }
    } catch (err) {
      notify({
        type: 'error',
        title: 'Import image failed',
        description: err instanceof Error ? err.message : 'Unable to upload template background.',
      });
    } finally {
      URL.revokeObjectURL(instantUrl);
      setImpBusy(false);
      if (impFileRef.current) impFileRef.current.value = '';
    }
  };

  const handleSaveImportedTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setImpBusy(true);
    try {
      if (importTab === 'json') {
        const parsed = JSON.parse(impJson) as Partial<PosterTemplate> | Array<Partial<PosterTemplate>>;
        const items = Array.isArray(parsed) ? parsed : [parsed];
        let count = 0;
        for (const raw of items) {
          if (!raw.name || !raw.category) continue;
          const newTpl: PosterTemplate = {
            id: createId('tpl-imp'),
            name: raw.name,
            category: raw.category,
            templateCategory: raw.templateCategory ?? 'blue_silver_divine_service',
            layoutVariant: raw.layoutVariant ?? 'glassmorphic-sanctuary',
            description: raw.description ?? 'Imported template customized for Seventh Day Fellowship.',
            recommendedDimensions: raw.recommendedDimensions ?? 'instagram_portrait',
            accentSwatch: raw.accentSwatch ?? '#F4C542',
            surfaceSwatch: raw.surfaceSwatch ?? '#071B57',
            isApproved: true,
            tags: raw.tags ?? ['Imported', 'Custom'],
            defaultConfig: raw.defaultConfig
              ? { ...DEFAULT_EDITOR_CONFIG, ...raw.defaultConfig }
              : { ...DEFAULT_EDITOR_CONFIG },
          };
          await saveTemplate(newTpl);
          count++;
        }
        if (count === 0) throw new Error('JSON must include "name" and "category".');
        setImpJson('');
        setImportOpen(false);
        return;
      }

      if (!impBgUrl.trim()) {
        throw new Error('Please upload an online poster/background image or paste an image URL.');
      }

      const title = impName.trim() || 'Imported Online Design Template';
      const newTpl: PosterTemplate = {
        id: createId('tpl-online'),
        name: title,
        category: impCategory,
        templateCategory: 'blue_silver_divine_service',
        layoutVariant: impLayout,
        description: `Imported design template styled with Seventh Day Fellowship typography, logo & TikTok Live Host footer.`,
        recommendedDimensions: impDim,
        accentSwatch: impAccentColor,
        surfaceSwatch: '#071B57',
        isApproved: true,
        tags: ['Imported', 'Social Media', impDim.replace('_', ' ')],
        defaultConfig: {
          ...DEFAULT_EDITOR_CONFIG,
          backgroundStyle: 'custom-image',
          customBackgroundUrl: impBgUrl.trim(),
          primaryTextColor: impTextColor,
          accentColor: impAccentColor,
          logoColorMode: 'original',
          logoTransparentBg: false,
        },
      };

      await saveTemplate(newTpl);
      setCategoryFilter(impCategory);
      setImpName('');
      setImpBgUrl('');
      setImportOpen(false);
    } catch (err) {
      notify({
        type: 'error',
        title: 'Template import failed',
        description: err instanceof Error ? err.message : 'Please check your inputs.',
      });
    } finally {
      setImpBusy(false);
    }
  };

  const showGroupedSections =
    categoryFilter === 'all' && collectionFilter === 'all' && !search.trim();

  return (
    <div className="space-y-5">
      {/* Header & Clickable Category Navigation */}
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#06133D]">
              Seventh Day Fellowship Template Gallery
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {visibleTemplates.length} templates organized by ministry category — use Select on
              template cards to choose designs from one category, edit their shared details once,
              review every variation, and download the set together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[#C5CEDB] p-0.5 bg-[#EAF3FF]">
              <button
                type="button"
                onClick={() => setCollectionFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  collectionFilter === 'all'
                    ? 'bg-[#0754C8] text-white shadow-xs'
                    : 'text-[#071B57] hover:bg-white/60'
                }`}
              >
                All ({visibleTemplates.length})
              </button>
              <button
                type="button"
                onClick={() => setCollectionFilter('social')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  collectionFilter === 'social'
                    ? 'bg-[#0754C8] text-white shadow-xs'
                    : 'text-[#071B57] hover:bg-white/60'
                }`}
              >
                Social Media &amp; Reels ({socialCount})
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates or categories..."
                className="pl-9 pr-3 py-2 rounded-xl border border-[#C5CEDB] text-xs focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
              />
            </div>
            {(permissions.canCreatePoster || permissions.canManageTemplates) && (
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition"
                title="Import an existing online poster design or JSON template into your portal"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Import Online Template</span>
              </button>
            )}
            {filtered.length > 0 && (
              <button
                type="button"
                disabled={batchBusy || exportTarget !== null}
                onClick={handleDownloadAllTemplates}
                className="px-3.5 py-2 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>{batchBusy ? 'Downloading...' : `Download ${activeCategoryMeta ? activeCategoryMeta.shortLabel : 'All'} (${filtered.length} PNGs)`}</span>
              </button>
            )}
          </div>
        </div>

        {/* Clickable Category Filter Pills */}
        <div className="pt-3 border-t border-[#C5CEDB]/60">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#071B57] inline-flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-[#0754C8]" />
              <span>Filter by Ministry Category</span>
            </span>
            {(categoryFilter !== 'all' || collectionFilter !== 'all' || search.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setCollectionFilter('all');
                  setSearch('');
                }}
                className="text-[11px] font-semibold text-[#0754C8] hover:underline inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Show All Categories</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setCollectionFilter('all');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                categoryFilter === 'all' && collectionFilter === 'all'
                  ? 'bg-[#071B57] text-white border-[#071B57] shadow-xs'
                  : 'bg-[#F8FAFF] text-[#071B57] border-[#C5CEDB] hover:border-[#0754C8] hover:bg-[#EAF3FF]'
              }`}
            >
              <span>All Categories</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  categoryFilter === 'all' && collectionFilter === 'all'
                    ? 'bg-[#F4C542] text-[#06133D]'
                    : 'bg-white text-[#0754C8]'
                }`}
              >
                {visibleTemplates.length}
              </span>
            </button>

            {POSTER_CATEGORIES.map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              if (count === 0) return null;
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat.id);
                    setCollectionFilter('all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#0754C8] text-white border-[#0754C8] shadow-xs'
                      : 'bg-white text-[#071B57] border-[#C5CEDB] hover:border-[#0754C8] hover:bg-[#EAF3FF]'
                  }`}
                >
                  <span>{cat.shortLabel}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active ? 'bg-[#F4C542] text-[#06133D]' : 'bg-[#EAF3FF] text-[#0754C8]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedBatchTemplateIds.length > 0 && (
        <div className="rounded-2xl border border-[#0754C8]/30 bg-gradient-to-r from-[#EAF3FF] to-white p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#071B57]">
              {selectedBatchTemplateIds.length} templates selected
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Pick more templates from the same category, fill their shared form once, then preview and download them together.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedBatchTemplateIds([])}
              disabled={selectedBatchTemplateIds.length === 0}
              className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-[#071B57] text-xs font-bold disabled:opacity-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleStartBatch}
              disabled={selectedBatchTemplateIds.length < 2}
              className="px-3.5 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-extrabold disabled:opacity-50"
            >
              Edit selected together
            </button>
          </div>
        </div>
      )}

      {/* Active Category Banner */}
      {activeCategoryMeta && (
        <div className="bg-gradient-to-r from-[#071B57] via-[#0754C8] to-[#071B57] rounded-2xl p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#F4C542]/40">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/15 text-[#F4C542] text-[11px] font-bold uppercase tracking-wider mb-1">
              <span>{filtered.length} {filtered.length === 1 ? 'Template' : 'Templates'} Available</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold">{activeCategoryMeta.label}</h3>
            <p className="text-xs text-[#DCE8FB] mt-0.5">{activeCategoryMeta.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {permissions.canCreatePoster && (
              <button
                type="button"
                onClick={() => startNewPoster(activeCategoryMeta.id)}
                className="px-3.5 py-2 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-extrabold inline-flex items-center gap-1.5 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New {activeCategoryMeta.shortLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>All Categories</span>
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<LayoutTemplate className="w-6 h-6" />}
          title="No matching templates"
          description="Try clearing your search or selecting another poster category."
        />
      ) : showGroupedSections ? (
        <div className="space-y-8">
          {groupedByCategory.map(({ cat, items }) => (
            <section key={cat.id} className="space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#C5CEDB]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-[#06133D]">{cat.label}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#EAF3FF] text-[#0754C8] text-[11px] font-extrabold">
                      {items.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className="px-3 py-1.5 rounded-xl border border-[#C5CEDB] bg-white hover:border-[#0754C8] hover:bg-[#EAF3FF] text-[#071B57] text-xs font-bold transition"
                  >
                    Open {cat.shortLabel} ({items.length})
                  </button>
                  {permissions.canCreatePoster && (
                    <button
                      type="button"
                      onClick={() => startNewPoster(cat.id, items[0].id)}
                      className="px-3 py-1.5 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1 transition"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-[#F4C542]" />
                      <span>Use {cat.shortLabel}</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((tpl) => renderTemplateCard(tpl))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((tpl) => renderTemplateCard(tpl))}
        </div>
      )}

      {/* Off-screen Full-Resolution Template Image Exporter */}
      {exportTarget && exportDim && exportData && exportAuto && (
        <div
          aria-hidden="true"
          className="fixed -left-[99999px] top-0 pointer-events-none"
        >
          <div ref={exportNodeRef}>
            <PosterRenderer
              category={exportTarget.tpl.category}
              layoutVariant={exportTarget.tpl.layoutVariant}
              dimensions={exportDim}
              formData={exportData}
              editorConfig={exportTarget.tpl.defaultConfig}
              autoLayout={exportAuto}
              officialLogoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
            />
          </div>
        </div>
      )}

      {/* Import Online Poster / Template Into System Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 bg-[#06133D]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#C5CEDB] shadow-2xl max-w-xl w-full overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-[#071B57] to-[#0754C8] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold">
                  Import Online Poster or Template Into System
                </h3>
                <p className="text-[11px] text-[#DCE8FB]">
                  Bring any Canva / online church design background or template JSON into your portal and enhance it with SDF branding.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 border-b border-[#C5CEDB] bg-[#F8FAFF]">
              <button
                type="button"
                onClick={() => setImportTab('image')}
                className={`py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 border-b-2 ${
                  importTab === 'image'
                    ? 'border-[#0754C8] text-[#0754C8] bg-white'
                    : 'border-transparent text-slate-500'
                }`}
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>From Online Poster / Image</span>
              </button>
              <button
                type="button"
                onClick={() => setImportTab('json')}
                className={`py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 border-b-2 ${
                  importTab === 'json'
                    ? 'border-[#0754C8] text-[#0754C8] bg-white'
                    : 'border-transparent text-slate-500'
                }`}
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>From Template JSON</span>
              </button>
            </div>

            <form onSubmit={handleSaveImportedTemplate} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {importTab === 'image' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#071B57] mb-1">
                      Template Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={impName}
                      onChange={(e) => setImpName(e.target.value)}
                      placeholder="e.g. Canva Modern Harvest Sabbath Flyer"
                      className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#071B57] mb-1">
                        Ministry Category
                      </label>
                      <select
                        value={impCategory}
                        onChange={(e) => setImpCategory(e.target.value as PosterCategory)}
                        className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold"
                      >
                        {POSTER_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#071B57] mb-1">
                        Poster Format
                      </label>
                      <select
                        value={impDim}
                        onChange={(e) => setImpDim(e.target.value as DimensionPresetId)}
                        className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold"
                      >
                        {(Object.keys(DIMENSION_PRESETS) as DimensionPresetId[]).map((k) => (
                          <option key={k} value={k}>
                            {DIMENSION_PRESETS[k].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#071B57] mb-1">
                      Upload Online Poster Image or Paste Direct Image URL *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={impFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImportImageFile}
                      />
                      <button
                        type="button"
                        disabled={impBusy}
                        onClick={() => impFileRef.current?.click()}
                        className="px-3 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Image File</span>
                      </button>
                      <input
                        type="text"
                        value={impBgUrl}
                        onChange={(e) => setImpBgUrl(e.target.value)}
                        placeholder="https://... or uploaded image"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#071B57] mb-1">
                        Smart Overlay Style
                      </label>
                      <select
                        value={impLayout}
                        onChange={(e) => setImpLayout(e.target.value as PosterLayoutVariant)}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold"
                      >
                        <option value="glassmorphic-sanctuary">Frosted Glass Overlay</option>
                        <option value="modern-split-editorial">Modern Split Editorial</option>
                        <option value="bold-typographic-poster">Bold Display Card</option>
                        <option value="editorial-serif-magazine">Serif Magazine Frame</option>
                        <option value="divine-arch-silver">Sanctuary Arch Frame</option>
                        <option value="widescreen-broadcast-cover">Widescreen 16:9 Cover</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#071B57] mb-1">
                        Text Color
                      </label>
                      <input
                        type="color"
                        value={impTextColor}
                        onChange={(e) => setImpTextColor(e.target.value)}
                        className="w-full h-9 rounded-xl border border-[#C5CEDB] cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#071B57] mb-1">
                        Accent Color
                      </label>
                      <input
                        type="color"
                        value={impAccentColor}
                        onChange={(e) => setImpAccentColor(e.target.value)}
                        className="w-full h-9 rounded-xl border border-[#C5CEDB] cursor-pointer"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#071B57] mb-1">
                    Paste Template JSON Object or Array *
                  </label>
                  <textarea
                    rows={8}
                    required
                    value={impJson}
                    onChange={(e) => setImpJson(e.target.value)}
                    placeholder='{"name":"My Custom Sabbath Flyer","category":"divine_service","layoutVariant":"glassmorphic-sanctuary"}'
                    className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-mono"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={impBusy}
                  className="px-4 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>{impBusy ? 'Importing...' : 'Save Into Template Library'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Live Template Preview & Comparison Modal Before Editing */}
      {previewTpl && (() => {
        const previewIdx = filtered.findIndex((t) => t.id === previewTpl.id);
        const dim = DIMENSION_PRESETS[previewTpl.recommendedDimensions];
        const sampleData = getInitialFormData(
          previewTpl.category,
          previewTpl.layoutVariant,
          previewTpl.tags.includes('Host Circle')
        );
        const auto = runAutoLayoutEngine(previewTpl.category, sampleData, dim, previewTpl.id);
        const prevItem = previewIdx > 0 ? filtered[previewIdx - 1] : null;
        const nextItem =
          previewIdx >= 0 && previewIdx < filtered.length - 1 ? filtered[previewIdx + 1] : null;

        return (
          <div className="fixed inset-0 z-50 bg-[#06133D]/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#C5CEDB] shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-7 bg-gradient-to-br from-[#EDF2FA] to-[#DCE6F5] p-5 flex items-center justify-center relative">
                {prevItem && (
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(prevItem)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#C5CEDB] shadow-md flex items-center justify-center text-[#071B57] hover:bg-[#0754C8] hover:text-white transition"
                    title="Previous template"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <TemplatePreviewFrame
                  tpl={previewTpl}
                  dim={dim}
                  sampleData={sampleData}
                  auto={auto}
                  officialLogoUrl={churchSettings.officialLogoUrl}
                  churchName={churchSettings.churchName}
                  maxW={420}
                  maxH={660}
                />
                {nextItem && (
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(nextItem)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#C5CEDB] shadow-md flex items-center justify-center text-[#071B57] hover:bg-[#0754C8] hover:text-white transition"
                    title="Next template"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-5 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0754C8]">
                        {POSTER_CATEGORIES.find((c) => c.id === previewTpl.category)?.label}
                      </p>
                      <h3 className="text-lg font-extrabold text-[#06133D] mt-0.5">
                        {previewTpl.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewTpl(null)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {previewTpl.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EAF3FF] text-[#0754C8] text-[11px] font-bold">
                      {dim.width}×{dim.height}
                    </span>
                    {previewTpl.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={!permissions.canCreatePoster}
                    onClick={() => {
                      const chosen = previewTpl;
                      setPreviewTpl(null);
                      startNewPoster(chosen.category, chosen.id);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-[#F4C542]" />
                    <span>Choose &amp; Edit This Template</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplateImage(previewTpl, 'png')}
                      className="py-2 px-3 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#F4C542]" />
                      PNG Image
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplateImage(previewTpl, 'jpg')}
                      className="py-2 px-3 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      JPG Image
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
