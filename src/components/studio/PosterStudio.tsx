import type * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Link as LinkIcon,
  Printer,
  Redo2,
  Save,
  Share2,
  Sliders,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createId,
  DIMENSION_PRESETS,
  getPosterEditorConfigForFormat,
  normalizePosterDimensionsForCategory,
  POSTER_CATEGORIES,
} from '../../data/constants';
import { getInitialFormData } from '../../data/sampleData';
import { runAutoLayoutEngine } from '../../engine/layoutEngine';
import {
  downloadPosterJpg,
  downloadPosterPdf,
  downloadPosterPngZip,
  downloadPosterPng,
  renderElementToPngBlob,
  sharePosterNative,
  type PosterZipImage,
} from '../../services/exportService';
import { getHighResolutionDimensions } from '../../services/exportDimensions';
import type {
  AnyPosterFormData,
  AutoLayoutResult,
  PosterCategory,
  PosterCustomExtras,
  PosterDesign,
  PosterDimensions,
  PosterEditorConfig,
  SabbathProgrammeData,
  PosterTemplate,
} from '../../types';
import { removeImageBackgroundClean } from '../../utils/backgroundRemoval';
import { preloadImageUrl } from '../../utils/fastImagePreview';
import { CategoryForms, type SpeakerFlyerPayload } from './CategoryForms';
import { COLOR_THEMES, EditorControls } from './EditorControls';
import { PosterRenderer } from './PosterRenderer';

interface StudioSnapshot {
  category: PosterCategory;
  templateId: string;
  title: string;
  dimensions: PosterDesign['dimensions'];
  formData: AnyPosterFormData;
  editorConfig: PosterDesign['editorConfig'];
}

interface BatchExportSnapshot {
  formData: AnyPosterFormData;
  templateId: string;
  editorConfig: PosterEditorConfig;
  paletteId: string;
}

const BatchPosterPreview: React.FC<{
  template: PosterTemplate;
  dimensions: PosterDimensions;
  formData: AnyPosterFormData;
  editorConfig: PosterEditorConfig;
  autoLayout: AutoLayoutResult;
  officialLogoUrl: string;
  churchName: string;
}> = ({
  template,
  dimensions,
  formData,
  editorConfig,
  autoLayout,
  officialLogoUrl,
  churchName,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState(dimensions.height);

  useEffect(() => {
    const element = innerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (element.offsetHeight > 0) setMeasuredHeight(element.offsetHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [dimensions.height, dimensions.width, template.id]);

  const scale = Math.min(280 / dimensions.width, 360 / measuredHeight);
  const previewWidth = Math.round(dimensions.width * scale);
  const previewHeight = Math.round(measuredHeight * scale);

  return (
    <div
      className="rounded-xl overflow-hidden shadow-md ring-1 ring-[#071B57]/15 bg-white"
      style={{ width: previewWidth, height: previewHeight }}
    >
      <div
        ref={innerRef}
        style={{
          width: dimensions.width,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <PosterRenderer
          category={template.category}
          layoutVariant={template.layoutVariant}
          dimensions={dimensions}
          formData={formData}
          editorConfig={editorConfig}
          autoLayout={autoLayout}
          officialLogoUrl={officialLogoUrl}
          churchName={churchName}
        />
      </div>
    </div>
  );
};

export const PosterStudio: React.FC = () => {
  const {
    activeStudioDesign,
    activeStudioTemplateIds,
    templates,
    churchSettings,
    permissions,
    startNewPoster,
    saveDesign,
    duplicateDesign,
    uploadMedia,
    notify,
  } = usePortal();

  const [tab, setTab] = useState<'content' | 'design'>('content');
  const [studioLayout, setStudioLayout] = useState<'split' | 'form' | 'preview'>('split');
  const [exporting, setExporting] = useState<'png' | 'jpg' | 'pdf' | 'zip' | null>(null);
  const [batchPaletteId, setBatchPaletteId] = useState<string>('template');
  const [batchExportTemplateId, setBatchExportTemplateId] = useState<string | null>(null);
  const [batchExportProgress, setBatchExportProgress] = useState('');
  const [batchExportSnapshot, setBatchExportSnapshot] =
    useState<BatchExportSnapshot | null>(null);
  const [showBatchPreview, setShowBatchPreview] = useState(false);
  const [removingSpeakerBg, setRemovingSpeakerBg] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>('');

  // Ensure a design is loaded in studio
  useEffect(() => {
    if (!activeStudioDesign) {
      startNewPoster('divine_service');
    }
  }, [activeStudioDesign, startNewPoster]);

  const [draft, setDraft] = useState<PosterDesign | null>(activeStudioDesign);
  const [returnProgrammeDraft, setReturnProgrammeDraft] = useState<PosterDesign | null>(null);
  const [undoStack, setUndoStack] = useState<StudioSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<StudioSnapshot[]>([]);
  const [downloadSizeMode, setDownloadSizeMode] = useState<
    | 'canvas'
    | 'high_quality'
    | 'tiktok_live'
    | 'instagram_portrait'
    | 'square_post'
    | 'landscape_hd'
    | 'ultra_4k'
    | 'custom'
  >('high_quality');
  const [customExportWidth, setCustomExportWidth] = useState(1080);
  const [customExportHeight, setCustomExportHeight] = useState(1920);
  const [previewZoomMode, setPreviewZoomMode] = useState<'fit' | 0.5 | 0.75 | 1>('fit');
  const [showSafeZones, setShowSafeZones] = useState(false);

  useEffect(() => {
    if (activeStudioDesign) {
      setDraft(structuredClone(activeStudioDesign));
      setUndoStack([]);
      setRedoStack([]);
      setAutosaveStatus('');
    }
  }, [activeStudioDesign]);

  // Responsive preview scaling + Auto-resize page height measurement
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const livePosterInnerRef = useRef<HTMLDivElement>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);
  const batchExportNodeRef = useRef<HTMLDivElement>(null);
  const batchExportReadyRef = useRef<(() => void) | null>(null);
  const [previewWidth, setPreviewWidth] = useState(520);
  const [measuredPosterHeight, setMeasuredPosterHeight] = useState<number | null>(null);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setPreviewWidth(Math.max(260, entry.contentRect.width - 24));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = livePosterInnerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = el.offsetHeight || Math.ceil(entry.contentRect.height);
        if (h > 0) setMeasuredPosterHeight(h);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [draft?.id, draft?.templateId, draft?.dimensions.width, draft?.dimensions.height]);

  const currentTemplate = useMemo(
    () => templates.find((t) => t.id === draft?.templateId) ?? templates[0],
    [draft?.templateId, templates]
  );

  const batchTemplates = useMemo(
    () =>
      activeStudioTemplateIds
        .map((id) => templates.find((template) => template.id === id))
        .filter((template): template is PosterTemplate => Boolean(template)),
    [activeStudioTemplateIds, templates]
  );
  const isBatchMode = batchTemplates.length > 1;
  const selectedBatchPalette = COLOR_THEMES.find((theme) => theme.id === batchPaletteId);
  const batchExportTemplate = batchTemplates.find(
    (template) => template.id === batchExportTemplateId
  );
  const batchExportDimensions = batchExportTemplate
    ? DIMENSION_PRESETS[batchExportTemplate.recommendedDimensions]
    : null;
  const batchExportFormData = batchExportSnapshot?.formData ?? draft?.formData;
  const batchExportAuto = useMemo(
    () =>
      draft && batchExportTemplate && batchExportDimensions && batchExportFormData
        ? runAutoLayoutEngine(
            batchExportTemplate.category,
            batchExportFormData,
            batchExportDimensions,
            batchExportTemplate.id
          )
        : null,
    [batchExportDimensions, batchExportFormData, batchExportTemplate, draft]
  );

  useEffect(() => {
    setBatchPaletteId('template');
    setBatchExportTemplateId(null);
  }, [activeStudioTemplateIds]);

  useEffect(() => {
    if (!batchExportTemplateId || !batchExportNodeRef.current) return;
    batchExportReadyRef.current?.();
    batchExportReadyRef.current = null;
  }, [batchExportTemplateId, draft?.formData]);

  const normalizedDraftDimensions = draft
    ? normalizePosterDimensionsForCategory(draft.category, draft.dimensions)
    : null;

  const autoLayout = useMemo(() => {
    if (!draft) {
      return {
        computedFontScale: 1,
        computedSpacingScale: 1,
        compactMode: false,
        headerScale: 1,
        densityScore: 0,
        warnings: [],
        suggestedTemplateIds: [],
      };
    }
    return runAutoLayoutEngine(
      draft.category,
      draft.formData,
      normalizePosterDimensionsForCategory(draft.category, draft.dimensions),
      draft.templateId
    );
  }, [draft]);

  // Subtle autosave to localStorage for in-progress safety
  useEffect(() => {
    if (!draft) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('sdf_studio_autosave_draft', JSON.stringify(draft));
        setAutosaveStatus(`Autosaved ${new Date().toLocaleTimeString()}`);
      } catch {
        // ignore quota
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [draft]);

  if (!draft) return null;
  const canvasDimensions =
    normalizedDraftDimensions ??
    normalizePosterDimensionsForCategory(draft.category, draft.dimensions);

  const currentEditorConfig: PosterEditorConfig = getPosterEditorConfigForFormat(
    draft.category,
    canvasDimensions,
    isBatchMode && selectedBatchPalette
      ? {
          ...draft.editorConfig,
          backgroundStyle: selectedBatchPalette.id,
          primaryTextColor: selectedBatchPalette.text,
          accentColor: selectedBatchPalette.accent,
          customBackgroundUrl: undefined,
        }
      : draft.editorConfig
  );

  const getBatchEditorConfig = (
    template: PosterTemplate,
    snapshot?: BatchExportSnapshot
  ): PosterEditorConfig => {
    const paletteId = snapshot?.paletteId ?? batchPaletteId;
    const theme = COLOR_THEMES.find((item) => item.id === paletteId);
    const config = getPosterEditorConfigForFormat(
      template.category,
      DIMENSION_PRESETS[template.recommendedDimensions],
      template.id === (snapshot?.templateId ?? draft.templateId)
        ? (snapshot?.editorConfig ?? draft.editorConfig)
        : template.defaultConfig
    );
    return theme
      ? {
          ...config,
          backgroundStyle: theme.id,
          primaryTextColor: theme.text,
          accentColor: theme.accent,
          customBackgroundUrl: undefined,
        }
      : config;
  };

  const pushSnapshotAndUpdate = (updater: (prev: PosterDesign) => PosterDesign) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const snap: StudioSnapshot = {
        category: prev.category,
        templateId: prev.templateId,
        title: prev.title,
        dimensions: structuredClone(prev.dimensions),
        formData: structuredClone(prev.formData),
        editorConfig: structuredClone(prev.editorConfig),
      };
      setUndoStack((u) => [...u.slice(-24), snap]);
      setRedoStack([]);
      return updater(prev);
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !draft) return;
    const last = undoStack[undoStack.length - 1];
    const currentSnap: StudioSnapshot = {
      category: draft.category,
      templateId: draft.templateId,
      title: draft.title,
      dimensions: structuredClone(draft.dimensions),
      formData: structuredClone(draft.formData),
      editorConfig: structuredClone(draft.editorConfig),
    };
    setRedoStack((r) => [...r, currentSnap]);
    setUndoStack((u) => u.slice(0, -1));
    setDraft({ ...draft, ...last });
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !draft) return;
    const next = redoStack[redoStack.length - 1];
    const currentSnap: StudioSnapshot = {
      category: draft.category,
      templateId: draft.templateId,
      title: draft.title,
      dimensions: structuredClone(draft.dimensions),
      formData: structuredClone(draft.formData),
      editorConfig: structuredClone(draft.editorConfig),
    };
    setUndoStack((u) => [...u, currentSnap]);
    setRedoStack((r) => r.slice(0, -1));
    setDraft({ ...draft, ...next });
  };

  const handleCategorySwitch = (nextCat: PosterCategory) => {
    const matchingTpl =
      templates.find((t) => t.category === nextCat && t.isApproved) ?? templates[0];
    pushSnapshotAndUpdate((prev) => {
      const dimensions = structuredClone(
        DIMENSION_PRESETS[matchingTpl.recommendedDimensions]
      );
      return {
        ...prev,
        category: nextCat,
        templateId: matchingTpl.id,
        dimensions,
        formData: getInitialFormData(nextCat),
        editorConfig: structuredClone(
          getPosterEditorConfigForFormat(nextCat, dimensions, matchingTpl.defaultConfig)
        ),
        title: `${POSTER_CATEGORIES.find((c) => c.id === nextCat)?.label ?? 'Poster'} – ${new Date().toLocaleDateString()}`,
      };
    });
  };

  const handleTemplateSwitch = (tpl: PosterTemplate) => {
    pushSnapshotAndUpdate((prev) => {
      const dimensions =
        prev.editorConfig.autoResizePage !== false
          ? structuredClone(DIMENSION_PRESETS[tpl.recommendedDimensions])
          : prev.dimensions;
      let nextFormData = prev.formData;
      if (
        (prev.category === 'crossover' || prev.category === 'custom') &&
        (tpl.layoutVariant === 'crossover-night-service' ||
          tpl.layoutVariant === 'crossover-with-god' ||
          tpl.layoutVariant === 'crossover-night-host' ||
          tpl.layoutVariant === 'crossover-god-host' ||
          tpl.layoutVariant === 'crossover-program-schedule')
      ) {
        const cur = prev.formData as unknown as Partial<Record<string, unknown>>;
        const isProgramTarget = tpl.layoutVariant === 'crossover-program-schedule';
        const isNightTarget =
          tpl.layoutVariant === 'crossover-night-service' ||
          tpl.layoutVariant === 'crossover-night-host';
        const isGodTarget =
          tpl.layoutVariant === 'crossover-with-god' ||
          tpl.layoutVariant === 'crossover-god-host';
        const isHostTarget =
          tpl.layoutVariant === 'crossover-night-host' ||
          tpl.layoutVariant === 'crossover-god-host';
        const isProgramDefaults =
          Array.isArray(cur.programScheduleRows) && cur.programScheduleRows.length > 0;
        const isNightDefaults =
          cur.headlineLine1 === 'CROSS' && cur.headlineLine2 === 'OVER' && cur.headlineLine3 === 'NIGHT';
        const isGodDefaults =
          cur.headlineLine1 === 'Crossing' && cur.headlineLine2 === 'over' && cur.headlineLine3 === 'God';
        if (
          (!cur.headlineLine1 && !cur.headlineLine2) ||
          (isProgramTarget && !isProgramDefaults) ||
          (!isProgramTarget && isProgramDefaults) ||
          (isGodTarget && isNightDefaults) ||
          (isNightTarget && isGodDefaults)
        ) {
          const fresh = getInitialFormData(prev.category, tpl.layoutVariant);
          nextFormData = {
            ...fresh,
            speakerPhoto: cur.speakerPhoto ? String(cur.speakerPhoto) : '',
            imageName: cur.imageName ? String(cur.imageName) : '',
            imageRoleLabel: cur.imageRoleLabel ? String(cur.imageRoleLabel) : '',
            showPhotoNameplate:
              typeof cur.showPhotoNameplate === 'boolean' ? cur.showPhotoNameplate : true,
            showAttendingBadge: Boolean(cur.showAttendingBadge),
            attendingBadgeText: cur.attendingBadgeText
              ? String(cur.attendingBadgeText)
              : 'I WILL BE ATTENDING',
            showHostCircle:
              isHostTarget
                ? typeof cur.showHostCircle === 'boolean'
                  ? cur.showHostCircle
                  : true
                : false,
            hostPhoto: cur.hostPhoto ? String(cur.hostPhoto) : '',
            hostName: cur.hostName ? String(cur.hostName) : 'Seventh Day Fellowship',
            hostLabel: cur.hostLabel ? String(cur.hostLabel) : 'TIKTOK HOST',
            hostHandle: cur.hostHandle ? String(cur.hostHandle) : '@seventhdayfellowship',
            hostCircleSize:
              typeof cur.hostCircleSize === 'number' ? cur.hostCircleSize : 190,
            hostCirclePosition:
              cur.hostCirclePosition === 'top-right' ||
              cur.hostCirclePosition === 'top-left' ||
              cur.hostCirclePosition === 'bottom-right' ||
              cur.hostCirclePosition === 'bottom-left'
                ? cur.hostCirclePosition
                : isGodTarget
                ? 'top-left'
                : 'top-right',
            galleryImages: Array.isArray(cur.galleryImages) ? cur.galleryImages : [],
          };
        }
      }
      return {
        ...prev,
        templateId: tpl.id,
        dimensions,
        formData: nextFormData,
        editorConfig: structuredClone(
          getPosterEditorConfigForFormat(prev.category, dimensions, tpl.defaultConfig)
        ),
      };
    });
  };

  const handleBatchPaletteChange = (paletteId: string) => {
    setBatchPaletteId(paletteId);
    const theme = COLOR_THEMES.find((item) => item.id === paletteId);
    if (theme) {
      pushSnapshotAndUpdate((prev) => ({
        ...prev,
        editorConfig: {
          ...prev.editorConfig,
          backgroundStyle: theme.id,
          primaryTextColor: theme.text,
          accentColor: theme.accent,
          customBackgroundUrl: undefined,
        },
      }));
      return;
    }

    pushSnapshotAndUpdate((prev) => {
      const templateConfig =
        templates.find((template) => template.id === prev.templateId)?.defaultConfig;
      if (!templateConfig) return prev;
      return {
        ...prev,
        editorConfig: {
          ...prev.editorConfig,
          backgroundStyle: templateConfig.backgroundStyle,
          primaryTextColor: templateConfig.primaryTextColor,
          accentColor: templateConfig.accentColor,
          customBackgroundUrl: templateConfig.customBackgroundUrl,
          bgOverlayOpacity: templateConfig.bgOverlayOpacity,
        },
      };
    });
  };

  const handleEditorConfigChange = (nextConfig: PosterEditorConfig) => {
    if (isBatchMode) {
      const matchingTheme = COLOR_THEMES.find(
        (theme) =>
          theme.id === nextConfig.backgroundStyle &&
          theme.text === nextConfig.primaryTextColor &&
          theme.accent === nextConfig.accentColor
      );
      if (matchingTheme) {
        setBatchPaletteId(matchingTheme.id);
      } else if (
        nextConfig.backgroundStyle !== currentEditorConfig.backgroundStyle ||
        nextConfig.primaryTextColor !== currentEditorConfig.primaryTextColor ||
        nextConfig.accentColor !== currentEditorConfig.accentColor ||
        nextConfig.customBackgroundUrl !== currentEditorConfig.customBackgroundUrl
      ) {
        setBatchPaletteId('template');
      }
    }
    pushSnapshotAndUpdate((prev) => ({ ...prev, editorConfig: nextConfig }));
  };

  const handleExportBatch = async () => {
    if (!isBatchMode || exporting) return;
    const images: PosterZipImage[] = [];
    const snapshot: BatchExportSnapshot = {
      formData: structuredClone(draft.formData),
      templateId: draft.templateId,
      editorConfig: structuredClone(draft.editorConfig),
      paletteId: batchPaletteId,
    };
    setBatchExportSnapshot(snapshot);
    setExporting('zip');
    try {
      for (let index = 0; index < batchTemplates.length; index++) {
        const template = batchTemplates[index];
        setBatchExportProgress(`Rendering ${index + 1} of ${batchTemplates.length}`);
        const ready = new Promise<void>((resolve) => {
          batchExportReadyRef.current = resolve;
          setBatchExportTemplateId(template.id);
        });
        await ready;

        const element = batchExportNodeRef.current;
        if (!element) throw new Error(`Could not prepare ${template.name} for export.`);
        const baseDimensions = DIMENSION_PRESETS[template.recommendedDimensions];
        const editorConfig = getBatchEditorConfig(template, snapshot);
        const dimensions = {
          ...baseDimensions,
          height:
            editorConfig.autoResizePage !== false
              ? element.offsetHeight || baseDimensions.height
              : baseDimensions.height,
        };
        const blob = await renderElementToPngBlob(element, dimensions);
        images.push({
          filename: `${String(index + 1).padStart(2, '0')}-${template.name}-${
            dimensions.width
          }x${dimensions.height}.png`,
          blob,
        });
      }

      setBatchExportProgress('Packaging ZIP');
      await downloadPosterPngZip(images, draft.title);
      notify({
        type: 'success',
        title: `${images.length} poster options downloaded`,
        description: 'The ZIP contains a full-resolution PNG for each selected template.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Batch download failed',
        description:
          err instanceof Error ? err.message : 'Unable to package the selected posters.',
      });
    } finally {
      batchExportReadyRef.current = null;
      setBatchExportTemplateId(null);
      setBatchExportSnapshot(null);
      setBatchExportProgress('');
      setExporting(null);
    }
  };

  const handleCreateSpeakerFlyer = async (payload: SpeakerFlyerPayload) => {
    const targetCat: PosterCategory = payload.targetCategory ?? 'divine_service';
    const soloTpl = templates.find((t) => t.id === 'tpl-speaker-solo-flier');
    const matchingTpl =
      (payload.useSoloLayout !== false && soloTpl ? soloTpl : null) ??
      templates.find((t) => t.category === targetCat && t.isApproved) ??
      templates.find((t) => t.category === targetCat) ??
      templates[0];
    const nextForm = structuredClone(getInitialFormData(targetCat)) as unknown as Record<
      string,
      unknown
    >;

    const speakerName = payload.speakerName.trim() || 'Guest Speaker';
    if ('preacher' in nextForm) nextForm.preacher = speakerName;
    if ('preacherPhoto' in nextForm && payload.speakerPhoto) nextForm.preacherPhoto = payload.speakerPhoto;
    if ('guestSpeaker' in nextForm) nextForm.guestSpeaker = speakerName;
    if ('mainSpeaker' in nextForm) nextForm.mainSpeaker = speakerName;
    if ('speakerName' in nextForm) nextForm.speakerName = speakerName;
    if ('speakerPhoto' in nextForm && payload.speakerPhoto) nextForm.speakerPhoto = payload.speakerPhoto;
    if ('facilitator' in nextForm) nextForm.facilitator = speakerName;
    if ('facilitatorPhoto' in nextForm && payload.speakerPhoto) nextForm.facilitatorPhoto = payload.speakerPhoto;
    if ('recipientName' in nextForm) nextForm.recipientName = speakerName;
    if ('recipientPhoto' in nextForm && payload.speakerPhoto) nextForm.recipientPhoto = payload.speakerPhoto;
    if ('presenter' in nextForm) nextForm.presenter = speakerName;
    if ('featuredSpeaker' in nextForm) nextForm.featuredSpeaker = speakerName;
    if ('introductionAndModerator' in nextForm) nextForm.introductionAndModerator = speakerName;
    if ('guestSpeakers' in nextForm) nextForm.guestSpeakers = [speakerName];

    if (payload.topic) {
      if ('sermonTitle' in nextForm) nextForm.sermonTitle = payload.topic;
      if ('dailyTopic' in nextForm) nextForm.dailyTopic = payload.topic;
      if ('theme' in nextForm) nextForm.theme = payload.topic;
      if ('headline' in nextForm) nextForm.headline = payload.topic;
      if ('lessonTitle' in nextForm) nextForm.lessonTitle = payload.topic;
      if ('storyTitle' in nextForm) nextForm.storyTitle = payload.topic;
      if ('eventName' in nextForm) nextForm.eventName = payload.topic;
    }
    if (payload.roleOrChurch) {
      if ('subTitle' in nextForm) nextForm.subTitle = payload.roleOrChurch;
      if ('subTheme' in nextForm) nextForm.subTheme = payload.roleOrChurch;
      if ('churchOrOrganisation' in nextForm) nextForm.churchOrOrganisation = payload.roleOrChurch;
      if ('subheadline' in nextForm) nextForm.subheadline = payload.roleOrChurch;
    }
    if (payload.date) {
      if ('date' in nextForm) nextForm.date = payload.date;
      if ('startDate' in nextForm) nextForm.startDate = payload.date;
    }
    if (payload.time) {
      if ('time' in nextForm) nextForm.time = payload.time;
      if ('startingTime' in nextForm) nextForm.startingTime = payload.time;
      if ('endDate' in nextForm) nextForm.endDate = payload.time;
    }
    if (payload.platform) {
      if ('platform' in nextForm) nextForm.platform = payload.platform;
      if ('worshipPlatform' in nextForm) nextForm.worshipPlatform = payload.platform;
      if ('venueOrPlatform' in nextForm) nextForm.venueOrPlatform = payload.platform;
    }
    if (payload.bibleVerse) {
      if ('scriptureReading' in nextForm) nextForm.scriptureReading = payload.bibleVerse;
      if ('keyBibleText' in nextForm) nextForm.keyBibleText = payload.bibleVerse;
      if ('bibleReference' in nextForm) nextForm.bibleReference = payload.bibleVerse;
      if ('bibleVerse' in nextForm) nextForm.bibleVerse = payload.bibleVerse;
      if ('keyText' in nextForm) nextForm.keyText = payload.bibleVerse;
    }

    const parentSnap = structuredClone(draft);
    setReturnProgrammeDraft(parentSnap);
    try {
      await saveDesign(parentSnap);
    } catch {
      // keep editing even offline
    }

    const now = new Date().toISOString();
    setDraft({
      id: createId('design'),
      title: `${speakerName} – Individual Speaker Flier`,
      category: targetCat,
      templateId: matchingTpl.id,
      dimensions: structuredClone(DIMENSION_PRESETS[matchingTpl.recommendedDimensions]),
      formData: nextForm as unknown as AnyPosterFormData,
      editorConfig: structuredClone(matchingTpl.defaultConfig),
      status: 'draft',
      createdBy: draft.createdBy,
      createdByName: draft.createdByName,
      createdAt: now,
      updatedAt: now,
      publicShareEnabled: false,
    });
    setUndoStack([]);
    setRedoStack([]);
    notify({
      type: 'success',
      title: `Created individual flier for ${speakerName}`,
      description: 'You can customize and download it, or click Back to Programme anytime.',
    });
  };

  const handleDropPhotoFile = async (file: File) => {
    setUploadingPhoto(true);
    const applyPhotoUrl = (nextUrl: string, recordUndo: boolean) => {
      const updater = (prev: PosterDesign): PosterDesign => {
        const nextForm = structuredClone(prev.formData) as unknown as Record<string, unknown>;
        if ('speakerPhoto' in nextForm) {
          nextForm.speakerPhoto = nextUrl;
        } else if ('facilitatorPhoto' in nextForm) {
          nextForm.facilitatorPhoto = nextUrl;
        } else if ('recipientPhoto' in nextForm) {
          nextForm.recipientPhoto = nextUrl;
        } else {
          return {
            ...prev,
            editorConfig: {
              ...prev.editorConfig,
              backgroundStyle: 'custom-image',
              customBackgroundUrl: nextUrl,
            },
          };
        }
        return {
          ...prev,
          formData: nextForm as unknown as AnyPosterFormData,
        };
      };
      if (recordUndo) {
        pushSnapshotAndUpdate(updater);
      } else {
        setDraft((prev) => (prev ? updater(prev) : prev));
      }
    };

    try {
      const item = await uploadMedia(file, 'speaker_photo');
      await preloadImageUrl(item.url);
      applyPhotoUrl(item.url, true);
      notify({
        type: 'success',
        title: 'Photo dropped into poster',
        description: 'Drag directly on the photo inside the preview to position until it fits.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Image drop failed',
        description: err instanceof Error ? err.message : 'Unable to read image.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAutoRemoveSpeakerBg = async () => {
    if (!draft || removingSpeakerBg) return;
    const rawForm = draft.formData as unknown as Record<string, unknown>;
    const photoKey =
      typeof rawForm.speakerPhoto === 'string' && rawForm.speakerPhoto
        ? 'speakerPhoto'
        : typeof rawForm.facilitatorPhoto === 'string' && rawForm.facilitatorPhoto
        ? 'facilitatorPhoto'
        : typeof rawForm.recipientPhoto === 'string' && rawForm.recipientPhoto
        ? 'recipientPhoto'
        : null;
    if (!photoKey) return;
    const src = rawForm[photoKey] as string;
    setRemovingSpeakerBg(true);
    try {
      const cleaned = await removeImageBackgroundClean(src, 'balanced');
      pushSnapshotAndUpdate((prev) => {
        const nextForm = structuredClone(prev.formData) as unknown as Record<string, unknown>;
        nextForm[photoKey] = cleaned;
        return { ...prev, formData: nextForm as unknown as AnyPosterFormData };
      });
      notify({
        type: 'success',
        title: 'Background automatically removed',
        description: 'Clean cutout applied. Drag photo freely to fit inside the frame without cropping.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Background removal failed',
        description: err instanceof Error ? err.message : 'Unable to process portrait.',
      });
    } finally {
      setRemovingSpeakerBg(false);
    }
  };

  const handleSave = async (status: 'draft' | 'final' | 'approved') => {
    if (!permissions.canCreatePoster) {
      notify({
        type: 'warning',
        title: 'Permission restricted',
        description: 'Viewers cannot save edits. Ask an Admin for Media Team access.',
      });
      return;
    }
    setSaving(true);
    try {
      const slug =
        draft.publicShareSlug ||
        `${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}-${draft.id.slice(-5)}`;
      const saved = await saveDesign({
        ...draft,
        status,
        publicShareSlug: slug,
      });
      setDraft(saved);
      notify({
        type: 'success',
        title:
          status === 'draft'
            ? 'Draft saved'
            : status === 'approved'
              ? 'Poster approved'
              : 'Final poster saved',
        description:
          status === 'draft'
            ? `${saved.title} — reopen it from Saved Designs > Drafts to continue editing, finalize, or download.`
            : saved.title,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save design.',
      });
    } finally {
      setSaving(false);
    }
  };

  const effectiveHeight =
    currentEditorConfig.autoResizePage !== false && measuredPosterHeight
      ? measuredPosterHeight
      : canvasDimensions.height;

  const effectiveDimensions = {
    ...canvasDimensions,
    height: effectiveHeight,
  };

  const resolvedDownloadDimensions = (() => {
    switch (downloadSizeMode) {
      case 'tiktok_live':
        return DIMENSION_PRESETS.tiktok_live;
      case 'high_quality':
        return getHighResolutionDimensions(effectiveDimensions);
      case 'instagram_portrait':
        return DIMENSION_PRESETS.instagram_portrait;
      case 'square_post':
        return DIMENSION_PRESETS.square_post;
      case 'landscape_hd':
        return DIMENSION_PRESETS.landscape_hd;
      case 'ultra_4k':
        return {
          presetId: 'custom' as const,
          label: 'Ultra HD 4K (2160×3840)',
          width: 2160,
          height: 3840,
        };
      case 'custom':
        return {
          presetId: 'custom' as const,
          label: `Custom (${customExportWidth}×${customExportHeight})`,
          width: Math.max(300, customExportWidth),
          height: Math.max(300, customExportHeight),
        };
      default:
        return effectiveDimensions;
    }
  })();

  const describeExportError = (err: unknown): string => {
    if (err instanceof Error && err.message) return err.message;
    if (err && typeof err === 'object' && 'type' in err) {
      return `Export blocked by media asset (${String((err as { type?: unknown }).type)}).`;
    }
    return 'Please try again.';
  };

  const handleExportPng = async () => {
    if (!exportNodeRef.current) return;
    setExporting('png');
    try {
      await downloadPosterPng(exportNodeRef.current, resolvedDownloadDimensions, draft.title);
      notify({
        type: 'success',
        title: `PNG exported (${resolvedDownloadDimensions.width}×${resolvedDownloadDimensions.height})`,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'PNG export failed',
        description: describeExportError(err),
      });
    } finally {
      setExporting(null);
    }
  };

  const handleExportJpg = async () => {
    if (!exportNodeRef.current) return;
    setExporting('jpg');
    try {
      await downloadPosterJpg(exportNodeRef.current, resolvedDownloadDimensions, draft.title);
      notify({
        type: 'success',
        title: `JPG exported (${resolvedDownloadDimensions.width}×${resolvedDownloadDimensions.height})`,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'JPG export failed',
        description: describeExportError(err),
      });
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    if (!exportNodeRef.current) return;
    setExporting('pdf');
    try {
      await downloadPosterPdf(exportNodeRef.current, resolvedDownloadDimensions, draft.title);
      notify({
        type: 'success',
        title: `PDF exported (${resolvedDownloadDimensions.width}×${resolvedDownloadDimensions.height})`,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'PDF export failed',
        description: describeExportError(err),
      });
    } finally {
      setExporting(null);
    }
  };

  const handleShare = async () => {
    if (!exportNodeRef.current) return;
    const result = await sharePosterNative(
      exportNodeRef.current,
      effectiveDimensions,
      draft.title
    );
    if (result === 'unsupported') {
      handleCopyPublicLink();
    }
  };

  const handleCopyPublicLink = async () => {
    if (!churchSettings.allowPublicShareLinks) {
      notify({
        type: 'warning',
        title: 'Public links disabled',
        description: 'An Administrator can enable public share links in Settings & Branding.',
      });
      return;
    }
    const saved = await saveDesign({
      ...draft,
      publicShareEnabled: true,
      publicShareSlug:
        draft.publicShareSlug ||
        `${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}-${draft.id.slice(-5)}`,
    });
    setDraft(saved);
    const shareUrl = `${window.location.origin}${window.location.pathname}?share=${saved.publicShareSlug}`;
    await navigator.clipboard.writeText(shareUrl);
    notify({
      type: 'success',
      title: 'Public share link copied',
      description: shareUrl,
    });
  };

  const fitScale = Math.min(1, previewWidth / effectiveDimensions.width);
  const scale = previewZoomMode === 'fit' ? fitScale : previewZoomMode;
  const scaledHeight = Math.round(effectiveDimensions.height * scale);

  return (
    <div className="space-y-4">
      {/* Top Studio Action Bar */}
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-3.5 sm:p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] text-sm font-bold text-[#06133D] flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
            aria-label="Design title"
          />
          <select
            value={draft.category}
            onChange={(e) => handleCategorySwitch(e.target.value as PosterCategory)}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white text-xs font-bold text-[#0754C8]"
            aria-label="Poster category"
          >
            {POSTER_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          {autosaveStatus && (
            <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              {autosaveStatus}
            </span>
          )}
        </div>

        {/* Undo / Redo / Save / Export Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          {returnProgrammeDraft && (
            <button
              type="button"
              onClick={() => {
                setDraft(structuredClone(returnProgrammeDraft));
                setReturnProgrammeDraft(null);
              }}
              className="px-3 py-2 rounded-xl border border-[#0754C8] bg-[#EAF3FF] hover:bg-[#DCEAFF] text-[#0754C8] text-xs font-bold inline-flex items-center gap-1"
              title="Return to main programme poster"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Programme</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57] disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57] disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          {permissions.canCreatePoster && (
            <>
              <button
                type="button"
                onClick={() => duplicateDesign(draft)}
                className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-xs font-semibold text-[#071B57] inline-flex items-center gap-1.5"
                title="Duplicate poster"
              >
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Duplicate</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('draft')}
                className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-[#EAF3FF] hover:bg-[#DCEAFF] text-xs font-bold text-[#0754C8] inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(permissions.canApproveDesign ? 'approved' : 'final')}
                className="px-3.5 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>{permissions.canApproveDesign ? 'Save & Approve' : 'Save Final'}</span>
              </button>
            </>
          )}

          <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF]">
            <label className="text-[11px] font-bold text-[#071B57]">Download Size:</label>
            <select
              value={downloadSizeMode}
              onChange={(e) =>
                setDownloadSizeMode(e.target.value as typeof downloadSizeMode)
              }
              aria-label="Download export size"
              className="text-xs font-bold text-[#0754C8] bg-white border border-[#C5CEDB] rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
            >
              <option value="high_quality">High Quality 2× (recommended)</option>
              <option value="canvas">Current Poster Canvas (1×)</option>
              <option value="tiktok_live">1080×1920 (9:16 Status/Live)</option>
              <option value="instagram_portrait">1080×1350 (4:5 Feed)</option>
              <option value="square_post">1080×1080 (1:1 Square)</option>
              <option value="landscape_hd">1920×1080 (16:9 Screen)</option>
              <option value="ultra_4k">2160×3840 (9:16 Ultra HD)</option>
              <option value="custom">Custom Dimensions...</option>
            </select>
            {downloadSizeMode === 'custom' && (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={300}
                  max={4000}
                  value={customExportWidth}
                  onChange={(e) => setCustomExportWidth(Number(e.target.value) || 1080)}
                  aria-label="Custom download width"
                  className="w-16 px-1.5 py-0.5 text-xs font-bold border border-[#C5CEDB] rounded-md bg-white text-[#06133D]"
                />
                <span className="text-xs font-bold text-slate-400">×</span>
                <input
                  type="number"
                  min={300}
                  max={5000}
                  value={customExportHeight}
                  onChange={(e) => setCustomExportHeight(Number(e.target.value) || 1920)}
                  aria-label="Custom download height"
                  className="w-16 px-1.5 py-0.5 text-xs font-bold border border-[#C5CEDB] rounded-md bg-white text-[#06133D]"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPng}
            className="px-3.5 py-2 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#F4C542]" />
            <span>{exporting === 'png' ? 'Rendering...' : 'PNG Image'}</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportJpg}
            className="px-3.5 py-2 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting === 'jpg' ? 'Rendering...' : 'JPG Image'}</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPdf}
            className="px-2.5 py-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57] text-xs font-semibold inline-flex items-center gap-1"
            title="Optional PDF export"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{exporting === 'pdf' ? '...' : 'PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="p-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57]"
            title="Print poster"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="p-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57]"
            title="Share poster"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCopyPublicLink}
            className="p-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57]"
            title="Copy public view link"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isBatchMode && (
        <div className="rounded-2xl border border-[#0754C8]/30 bg-gradient-to-r from-[#EAF3FF] via-white to-[#FFF8E3] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#071B57]">
              Shared edit · {batchTemplates.length}{' '}
              {POSTER_CATEGORIES.find((category) => category.id === draft.category)?.shortLabel ??
                'poster'}{' '}
              designs
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Edit the form once; the same details will be used in every selected template.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[11px] font-bold text-[#071B57]">
              Preview
              <select
                value={draft.templateId}
                onChange={(event) => {
                  const template = batchTemplates.find((item) => item.id === event.target.value);
                  if (template) handleTemplateSwitch(template);
                }}
                className="ml-2 rounded-lg border border-[#C5CEDB] bg-white px-2 py-1.5 text-xs"
              >
                {batchTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-bold text-[#071B57]">
              Colors
              <select
                value={batchPaletteId}
                onChange={(event) => handleBatchPaletteChange(event.target.value)}
                className="ml-2 max-w-56 rounded-lg border border-[#C5CEDB] bg-white px-2 py-1.5 text-xs"
              >
                <option value="template">Keep each template’s colors</option>
                {COLOR_THEMES.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setShowBatchPreview(true)}
              className="px-3 py-2 rounded-xl border border-[#C5CEDB] bg-white hover:bg-[#F8FAFF] text-[#071B57] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#0754C8]" />
              View all
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={handleExportBatch}
              className="px-3.5 py-2 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>
                {exporting === 'zip'
                  ? batchExportProgress || 'Preparing...'
                  : 'Download all as ZIP'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Workspace View Switcher + Split-Screen Studio: Left Form/Editor | Right Live Preview */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-semibold text-slate-500">
          Sidebar auto-hidden while editing for a clearer, wider workspace. Use <strong>Menu</strong> at the top left to navigate.
        </span>
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#C5CEDB] bg-white p-1 shadow-2xs">
          {(
            [
              { id: 'form', label: 'Wide Form' },
              { id: 'split', label: 'Split View' },
              { id: 'preview', label: 'Large Preview' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setStudioLayout(mode.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                studioLayout === mode.id
                  ? 'bg-[#0754C8] text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-[#EAF3FF] hover:text-[#071B57]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDE: Dynamic Form + Advanced Editor Controls */}
        <div
          className={`${
            studioLayout === 'preview'
              ? 'hidden'
              : studioLayout === 'form'
              ? 'lg:col-span-12'
              : 'lg:col-span-6'
          } bg-white rounded-2xl border border-[#C5CEDB] shadow-xs overflow-hidden`}
        >
          <div className="grid grid-cols-2 border-b border-[#C5CEDB] bg-[#F8FAFF]">
            <button
              type="button"
              onClick={() => setTab('content')}
              className={`py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition ${
                tab === 'content'
                  ? 'border-[#0754C8] text-[#0754C8] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#06133D]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Poster Content Form</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('design')}
              className={`py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition ${
                tab === 'design'
                  ? 'border-[#0754C8] text-[#0754C8] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#06133D]'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Design &amp; Layout Editor</span>
            </button>
          </div>

          <div
            className={`p-4 sm:p-6 overflow-y-auto ${
              studioLayout === 'form' ? 'max-h-none' : 'max-h-[calc(100vh-195px)]'
            }`}
          >
            {tab === 'content' ? (
              <CategoryForms
                category={draft.category}
                layoutVariant={currentTemplate.layoutVariant}
                data={draft.formData}
                onChange={(nextData) =>
                  pushSnapshotAndUpdate((prev) => ({ ...prev, formData: nextData }))
                }
                framing={draft.editorConfig.speakerFraming}
                onFramingChange={(nextFraming) =>
                  pushSnapshotAndUpdate((prev) => ({
                    ...prev,
                    editorConfig: {
                      ...prev.editorConfig,
                      speakerFraming: nextFraming,
                    },
                  }))
                }
                onCreateSpeakerFlyer={handleCreateSpeakerFlyer}
              />
            ) : (
              <EditorControls
                templateId={draft.templateId}
                onTemplateChange={handleTemplateSwitch}
                dimensions={canvasDimensions}
                onDimensionsChange={(dim) =>
                  pushSnapshotAndUpdate((prev) => ({
                    ...prev,
                    dimensions: dim,
                    editorConfig: getPosterEditorConfigForFormat(
                      prev.category,
                      dim,
                      prev.editorConfig
                    ),
                  }))
                }
                config={currentEditorConfig}
                onConfigChange={handleEditorConfigChange}
                onResetToTemplate={() =>
                  pushSnapshotAndUpdate((prev) => ({
                    ...prev,
                    editorConfig: structuredClone(
                      getPosterEditorConfigForFormat(
                        draft.category,
                        DIMENSION_PRESETS[currentTemplate.recommendedDimensions],
                        currentTemplate.defaultConfig
                      )
                    ),
                    dimensions: structuredClone(
                      DIMENSION_PRESETS[currentTemplate.recommendedDimensions]
                    ),
                  }))
                }
              />
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Live Preview + Auto Layout Engine Diagnostics */}
        <div
          className={`${
            studioLayout === 'form'
              ? 'hidden'
              : studioLayout === 'preview'
              ? 'lg:col-span-12'
              : 'lg:col-span-6'
          } space-y-4 lg:sticky lg:top-20`}
        >
          {/* Auto-Layout Engine Diagnostics Bar */}
          <div className="bg-white rounded-2xl border border-[#C5CEDB] p-4 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3FF] text-[#0754C8] text-[11px] font-bold">
                  Auto-Layout Engine Active
                </span>
                <span className="text-xs text-slate-600">
                  Density: <strong>{autoLayout.densityScore}%</strong> • Font Scale:{' '}
                  <strong>{Math.round(autoLayout.computedFontScale * 100)}%</strong>
                </span>
              </div>
              <span className="text-xs font-semibold text-[#071B57]">
                {effectiveDimensions.label} ({effectiveDimensions.width}×{effectiveDimensions.height}px)
              </span>
            </div>

            {autoLayout.warnings.length > 0 && (
              <div className="space-y-1.5">
                {autoLayout.warnings.map((w, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                      w.severity === 'warning'
                        ? 'bg-amber-50 border-[#F4C542] text-amber-950'
                        : 'bg-[#EAF3FF]/70 border-[#C5CEDB] text-[#071B57]'
                    }`}
                  >
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        w.severity === 'warning' ? 'text-amber-600' : 'text-[#0754C8]'
                      }`}
                    />
                    <div>
                      <p className="font-bold">{w.message}</p>
                      <p className="opacity-85 mt-0.5">{w.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Canvas Zoom + TikTok / Social Safe-Zone Guide Bar */}
          <div className="bg-white rounded-2xl border border-[#C5CEDB] px-3.5 py-2 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#071B57]">Preview Zoom:</span>
              {(
                [
                  { id: 'fit', label: 'Fit' },
                  { id: 0.5, label: '50%' },
                  { id: 0.75, label: '75%' },
                  { id: 1, label: '100%' },
                ] as const
              ).map((z) => (
                <button
                  key={String(z.id)}
                  type="button"
                  onClick={() => setPreviewZoomMode(z.id)}
                  className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold transition ${
                    previewZoomMode === z.id
                      ? 'bg-[#0754C8] text-white border-[#0754C8]'
                      : 'bg-[#F8FAFF] text-slate-600 border-[#C5CEDB] hover:bg-[#EAF3FF]'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSafeZones((v) => !v)}
              className={`px-3 py-1 rounded-full border text-[11px] font-bold transition ${
                showSafeZones
                  ? 'bg-[#FE2C55] text-white border-[#FE2C55]'
                  : 'bg-[#F8FAFF] text-[#071B57] border-[#C5CEDB] hover:border-[#0754C8]'
              }`}
              title="Preview TikTok / Instagram Reels safe zones (never included in exported images)"
            >
              {showSafeZones ? 'Hide Social Safe Zones' : 'Show TikTok / IG Safe Zones'}
            </button>
          </div>

          {/* Scaled Live Canvas (Supports Drop-Image & Drag-to-Fit Photo) */}
          <div
            ref={previewWrapRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const file = e.dataTransfer.files?.[0];
              if (file && file.type.startsWith('image/')) {
                e.preventDefault();
                handleDropPhotoFile(file);
              }
            }}
            className="bg-[#DCE6F7] rounded-2xl border border-[#C5CEDB] p-3 sm:p-5 flex justify-center items-start overflow-auto shadow-inner"
          >
            <div
              style={{
                width: Math.round(effectiveDimensions.width * scale),
                height: scaledHeight,
              }}
              className="relative shadow-2xl rounded-lg overflow-hidden bg-white shrink-0"
            >
              {showSafeZones && (
                <div className="absolute inset-0 z-40 pointer-events-none">
                  <div className="absolute inset-3 border-2 border-dashed border-[#25F4EE]/80 rounded-xl" />
                  <div className="absolute right-2 bottom-20 w-10 h-44 rounded-xl border-2 border-dashed border-[#FE2C55]/85 bg-[#FE2C55]/10 flex items-center justify-center">
                    <span className="text-[8px] font-black text-white bg-[#FE2C55]/90 px-1 py-0.5 rounded -rotate-90 whitespace-nowrap">
                      TIKTOK ICONS
                    </span>
                  </div>
                  <div className="absolute inset-x-3 bottom-2 h-14 rounded-xl border-2 border-dashed border-[#FACC15]/85 bg-[#FACC15]/10 flex items-center justify-center">
                    <span className="text-[9px] font-black text-[#06133D] bg-[#FACC15]/95 px-2 py-0.5 rounded">
                      BOTTOM CAPTION SAFE ZONE
                    </span>
                  </div>
                </div>
              )}
              <div
                ref={livePosterInnerRef}
                style={{
                  width: canvasDimensions.width,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                <PosterRenderer
                  category={draft.category}
                  layoutVariant={currentTemplate.layoutVariant}
                  dimensions={canvasDimensions}
                  formData={draft.formData}
                  editorConfig={currentEditorConfig}
                  autoLayout={autoLayout}
                  officialLogoUrl={churchSettings.officialLogoUrl}
                  churchName={churchSettings.churchName}
                  previewMotion
                  onFramingChange={(nextFraming) =>
                    setDraft((prev) =>
                      prev
                        ? {
                            ...prev,
                            editorConfig: {
                              ...prev.editorConfig,
                              speakerFraming: nextFraming,
                            },
                          }
                        : prev
                    )
                  }
                  onImageDrop={handleDropPhotoFile}
                  onAutoRemoveBg={handleAutoRemoveSpeakerBg}
                  removingBg={removingSpeakerBg}
                  onLogoOffsetChange={(logoOffsetX, logoOffsetY) =>
                    setDraft((prev) =>
                      prev
                        ? {
                            ...prev,
                            editorConfig: {
                              ...prev.editorConfig,
                              logoOffsetX,
                              logoOffsetY,
                            },
                          }
                        : prev
                    )
                  }
                  onCustomFieldOffsetChange={(fieldId, offsetX, offsetY) =>
                    setDraft((prev) => {
                      if (!prev) return prev;
                      const extras = prev.formData as unknown as {
                        customFields?: Array<{ id: string; offsetX?: number; offsetY?: number }>;
                      };
                      const nextFields = (extras.customFields ?? []).map((cf) =>
                        cf.id === fieldId ? { ...cf, offsetX, offsetY } : cf
                      );
                      return {
                        ...prev,
                        formData: {
                          ...prev.formData,
                          customFields: nextFields,
                        } as AnyPosterFormData,
                      };
                    })
                  }
                  onCustomSectionOffsetChange={(secId, offsetX, offsetY) =>
                    setDraft((prev) => {
                      if (!prev) return prev;
                      const extras = prev.formData as unknown as {
                        customSections?: Array<{ id: string; offsetX?: number; offsetY?: number }>;
                      };
                      const nextSections = (extras.customSections ?? []).map((sec) =>
                        sec.id === secId ? { ...sec, offsetX, offsetY } : sec
                      );
                      return {
                        ...prev,
                        formData: {
                          ...prev.formData,
                          customSections: nextSections,
                        } as AnyPosterFormData,
                      };
                    })
                  }
                  onScheduleSectionOffsetChange={(sectionId, offsetX, offsetY) =>
                    setDraft((prev) => {
                      if (!prev || prev.category !== 'sabbath_programme') return prev;
                      const data = prev.formData as SabbathProgrammeData;
                      return {
                        ...prev,
                        formData: {
                          ...data,
                          sections: data.sections.map((section) =>
                            section.id === sectionId
                              ? { ...section, offsetX, offsetY }
                              : section
                          ),
                        },
                      };
                    })
                  }
                  onPosterBlockOffsetChange={(blockId, offsetX, offsetY) =>
                    setDraft((prev) => {
                      if (!prev) return prev;
                      const extras = prev.formData as PosterCustomExtras;
                      return {
                        ...prev,
                        formData: {
                          ...prev.formData,
                          posterBlockOffsets: {
                            ...(extras.posterBlockOffsets ?? {}),
                            [blockId]: { offsetX, offsetY },
                          },
                        } as AnyPosterFormData,
                      };
                    })
                  }
                  onGuestsOffsetChange={(guestsOffsetX, guestsOffsetY) =>
                    setDraft((prev) =>
                      prev
                        ? {
                            ...prev,
                            formData: {
                              ...prev.formData,
                              guestsOffsetX,
                              guestsOffsetY,
                            } as AnyPosterFormData,
                          }
                        : prev
                    )
                  }
                  onHostCirclePatch={(patch) =>
                    setDraft((prev) =>
                      prev
                        ? {
                            ...prev,
                            formData: {
                              ...prev.formData,
                              ...patch,
                            } as AnyPosterFormData,
                          }
                        : prev
                    )
                  }
                />
              </div>
              {uploadingPhoto && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute inset-0 z-50 flex items-center justify-center bg-[#06133D]/35 backdrop-blur-[2px]"
                >
                  <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#071B57] shadow-lg">
                    Preparing image for poster...
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showBatchPreview && isBatchMode && (
        <div
          className="fixed inset-0 z-[70] bg-[#06133D]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-preview-title"
        >
          <div className="w-full max-w-7xl max-h-[94vh] rounded-3xl bg-[#F4F7FC] shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-gradient-to-r from-[#071B57] via-[#0754C8] to-[#071B57] text-white flex items-center justify-between gap-3">
              <div>
                <h2 id="batch-preview-title" className="text-base sm:text-lg font-extrabold">
                  Review all {batchTemplates.length} poster options
                </h2>
                <p className="text-xs text-[#DCE8FB] mt-0.5">
                  Check each design with the shared form and selected color treatment
                  before downloading.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBatchPreview(false)}
                className="p-2 rounded-xl hover:bg-white/15"
                aria-label="Close all poster previews"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {batchTemplates.map((template) => {
                  const dimensions = DIMENSION_PRESETS[template.recommendedDimensions];
                  return (
                    <article
                      key={template.id}
                      className="rounded-2xl border border-[#C5CEDB] bg-white p-3 shadow-sm flex flex-col items-center"
                    >
                      <BatchPosterPreview
                        template={template}
                        dimensions={dimensions}
                        formData={draft.formData}
                        editorConfig={getBatchEditorConfig(template)}
                        autoLayout={runAutoLayoutEngine(
                          template.category,
                          draft.formData,
                          dimensions,
                          template.id
                        )}
                        officialLogoUrl={churchSettings.officialLogoUrl}
                        churchName={churchSettings.churchName}
                      />
                      <h3 className="mt-3 text-sm text-center font-extrabold text-[#071B57]">
                        {template.name}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {dimensions.width} × {dimensions.height}px
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          handleTemplateSwitch(template);
                          setShowBatchPreview(false);
                        }}
                        className="mt-3 w-full rounded-xl bg-[#EAF3FF] hover:bg-[#DCEAFF] px-3 py-2 text-xs font-bold text-[#0754C8]"
                      >
                        Edit this preview
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {exporting === 'zip' && (
        <div
          className="fixed inset-0 z-[90] bg-[#06133D]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-2xl">
            <p className="text-sm font-extrabold text-[#071B57]">Preparing your poster set</p>
            <p className="mt-1 text-xs text-slate-600">
              {batchExportProgress || 'Please wait while the selected designs are rendered.'}
            </p>
          </div>
        </div>
      )}

      {/* Off-screen / Print-ready Full Resolution DOM Node for Exact PNG/PDF Export */}
      <div
        id="sdf-poster-print-root"
        aria-hidden="true"
        className="fixed -left-[99999px] top-0 pointer-events-none"
      >
        <div ref={exportNodeRef}>
          <PosterRenderer
            category={draft.category}
            layoutVariant={currentTemplate.layoutVariant}
            dimensions={effectiveDimensions}
            formData={draft.formData}
            editorConfig={currentEditorConfig}
            autoLayout={autoLayout}
            officialLogoUrl={churchSettings.officialLogoUrl}
            churchName={churchSettings.churchName}
          />
        </div>
      </div>

      {batchExportTemplate && batchExportDimensions && batchExportAuto && (
        <div
          aria-hidden="true"
          className="fixed -left-[99999px] top-0 pointer-events-none"
        >
          <div ref={batchExportNodeRef}>
            <PosterRenderer
              category={batchExportTemplate.category}
              layoutVariant={batchExportTemplate.layoutVariant}
              dimensions={batchExportDimensions}
              formData={batchExportFormData ?? draft.formData}
              editorConfig={getBatchEditorConfig(batchExportTemplate, batchExportSnapshot ?? undefined)}
              autoLayout={batchExportAuto}
              officialLogoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
            />
          </div>
        </div>
      )}
    </div>
  );
};
