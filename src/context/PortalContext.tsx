import type * as React from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createId,
  DIMENSION_PRESETS,
  getPosterEditorConfigForFormat,
  normalizePosterDimensionsForCategory,
} from '../data/constants';
import {
  DEFAULT_CHURCH_SETTINGS,
  getInitialFormData,
  SAMPLE_ACTIVITIES,
  SAMPLE_MEDIA_ITEMS,
  SAMPLE_USERS,
} from '../data/sampleData';
import { INITIAL_TEMPLATES } from '../data/templates';
import {
  getPermissions,
  logoutSession,
  saveDemoUserSession,
  subscribeAuthSession,
  type Permissions,
} from '../services/authService';
import {
  appendActivityLog,
  deleteDesignRecord,
  deleteMediaAsset,
  getActiveBackendMode,
  loadPortalData,
  saveChurchSettingsRecord,
  saveDesignRecord,
  saveTemplateRecord,
  saveUserRecord,
  updateMediaAsset,
  uploadMediaAsset,
  type BackendMode,
} from '../services/dataService';
import type {
  ActivityLogItem,
  AppUser,
  ChurchSettings,
  MediaCategory,
  MediaItem,
  NavSection,
  PosterCategory,
  PosterDesign,
  PosterTemplate,
  UserRole,
} from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

interface PortalContextValue {
  user: AppUser | null;
  authLoading: boolean;
  dataLoading: boolean;
  permissions: Permissions;
  backendMode: BackendMode;
  isFirebaseConnected: boolean;
  supabaseSchemaMissing: boolean;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  designs: PosterDesign[];
  templates: PosterTemplate[];
  media: MediaItem[];
  users: AppUser[];
  churchSettings: ChurchSettings;
  activities: ActivityLogItem[];
  activeStudioDesign: PosterDesign | null;
  activeStudioTemplateIds: string[];
  startNewPoster: (category: PosterCategory, templateId?: string, initialDate?: string) => void;
  startNewPosterBatch: (templateIds: string[]) => void;
  startFromPreset: (
    title: string,
    category: PosterCategory,
    templateId: string,
    data: PosterDesign['formData']
  ) => void;
  openDesignInStudio: (design: PosterDesign) => void;
  saveDesign: (design: PosterDesign) => Promise<PosterDesign>;
  duplicateDesign: (design: PosterDesign) => Promise<PosterDesign>;
  removeDesign: (id: string) => Promise<void>;
  saveTemplate: (tpl: PosterTemplate) => Promise<void>;
  uploadMedia: (file: File, category: MediaCategory, customName?: string) => Promise<MediaItem>;
  renameMedia: (id: string, nextName: string) => Promise<void>;
  updateMedia: (item: MediaItem) => Promise<void>;
  removeMedia: (id: string) => Promise<void>;
  saveUser: (target: AppUser) => Promise<void>;
  updateChurchSettings: (settings: ChurchSettings) => Promise<void>;
  loginAsDemoRole: (role: UserRole) => void;
  setAuthenticatedUser: (user: AppUser | null) => void;
  logout: () => Promise<void>;
  toasts: ToastMessage[];
  notify: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  publicViewSlug: string | null;
  setPublicViewSlug: (slug: string | null) => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [supabaseSchemaMissing, setSupabaseSchemaMissing] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');

  const [designs, setDesigns] = useState<PosterDesign[]>([]);
  const [templates, setTemplates] = useState<PosterTemplate[]>(INITIAL_TEMPLATES);
  const [media, setMedia] = useState<MediaItem[]>(SAMPLE_MEDIA_ITEMS);
  const mediaRef = useRef(media);
  const [users, setUsers] = useState<AppUser[]>(SAMPLE_USERS);
  const [churchSettings, setChurchSettings] = useState<ChurchSettings>(DEFAULT_CHURCH_SETTINGS);
  const [activities, setActivities] = useState<ActivityLogItem[]>(SAMPLE_ACTIVITIES);
  const [activeStudioDesign, setActiveStudioDesign] = useState<PosterDesign | null>(null);
  const [activeStudioTemplateIds, setActiveStudioTemplateIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [publicViewSlug, setPublicViewSlug] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('share');
    }
    return null;
  });

  const backendMode = getActiveBackendMode();

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = createId('toast');
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  useEffect(() => {
    let mounted = true;
    loadPortalData().then((data) => {
      if (!mounted) return;
      setDesigns(data.designs);
      setTemplates(data.templates);
      mediaRef.current = data.media;
      setMedia(data.media);
      setUsers(data.users);
      setChurchSettings(data.settings);
      setActivities(data.activities);
      setSupabaseSchemaMissing(data.supabaseSchemaMissing);
      setDataLoading(false);
    }).catch((error: unknown) => {
      if (!mounted) return;
      setDataLoading(false);
      notify({
        type: 'error',
        title: 'Unable to load saved designs',
        description:
          error instanceof Error ? error.message : 'The local design archive could not be loaded.',
      });
    });
    return () => {
      mounted = false;
    };
  }, [notify]);

  useEffect(() => {
    const unsub = subscribeAuthSession((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    }, users);
    return unsub;
  }, [users]);

  const permissions = useMemo(() => getPermissions(user), [user]);

  const recordActivity = useCallback(
    async (action: string, targetTitle: string, category?: PosterCategory) => {
      if (!user) return;
      const updated = await appendActivityLog(
        {
          action,
          targetTitle,
          actorName: user.displayName,
          actorRole: user.role,
          category,
        },
        activities
      );
      setActivities(updated);
    },
    [activities, user]
  );

  const startNewPoster = useCallback(
    (category: PosterCategory, templateId?: string, initialDate?: string) => {
      const chosenTpl =
        (templateId && templates.find((t) => t.id === templateId)) ||
        templates.find((t) => t.category === category && t.isApproved) ||
        templates[0];

      const initialData = getInitialFormData(
        category,
        chosenTpl.layoutVariant,
        chosenTpl.tags.includes('Host Circle')
      );
      if (initialDate) {
        const mutable = initialData as unknown as Record<string, unknown>;
        if ('date' in mutable) mutable.date = initialDate;
        if ('startDate' in mutable) mutable.startDate = initialDate;
        if ('eventDates' in mutable) mutable.eventDates = initialDate;
      }

      const dimensions = normalizePosterDimensionsForCategory(
        category,
        structuredClone(DIMENSION_PRESETS[chosenTpl.recommendedDimensions])
      );
      const now = new Date().toISOString();
      const draft: PosterDesign = {
        id: createId('design'),
        title: `${chosenTpl.name} – ${initialDate || new Date().toLocaleDateString()}`,
        category,
        templateId: chosenTpl.id,
        dimensions,
        formData: initialData,
        editorConfig: structuredClone(
          getPosterEditorConfigForFormat(category, dimensions, chosenTpl.defaultConfig)
        ),
        status: 'draft',
        createdBy: user?.uid ?? 'demo-media',
        createdByName: user?.displayName ?? 'Media Team',
        createdAt: now,
        updatedAt: now,
        publicShareEnabled: false,
      };
      setActiveStudioTemplateIds([]);
      setActiveStudioDesign(draft);
      setActiveSection('studio');
    },
    [templates, user]
  );

  const startNewPosterBatch = useCallback(
    (templateIds: string[]) => {
      const selectedTemplates = [...new Set(templateIds)]
        .map((id) => templates.find((template) => template.id === id))
        .filter((template): template is PosterTemplate => Boolean(template));
      const category = selectedTemplates[0]?.category;

      if (!permissions.canCreatePoster) {
        notify({
          type: 'warning',
          title: 'Permission restricted',
          description: 'You need Media Team access to create a batch of posters.',
        });
        return;
      }
      if (selectedTemplates.length < 2) {
        notify({
          type: 'warning',
          title: 'Select at least two templates',
          description: 'Choose two or more templates from one category to create a batch.',
        });
        return;
      }
      if (selectedTemplates.some((template) => template.category !== category)) {
        notify({
          type: 'error',
          title: 'Templates must share one category',
          description: 'Select templates from the same category so one form can fill them all.',
        });
        return;
      }

      const firstTemplate = selectedTemplates[0];
      const dimensions = normalizePosterDimensionsForCategory(
        firstTemplate.category,
        structuredClone(DIMENSION_PRESETS[firstTemplate.recommendedDimensions])
      );
      const now = new Date().toISOString();
      const draft: PosterDesign = {
        id: createId('design'),
        title: `${firstTemplate.name} – Batch – ${new Date().toLocaleDateString()}`,
        category: firstTemplate.category,
        templateId: firstTemplate.id,
        dimensions,
        formData: getInitialFormData(firstTemplate.category),
        editorConfig: structuredClone(
          getPosterEditorConfigForFormat(
            firstTemplate.category,
            dimensions,
            firstTemplate.defaultConfig
          )
        ),
        status: 'draft',
        createdBy: user?.uid ?? 'demo-media',
        createdByName: user?.displayName ?? 'Media Team',
        createdAt: now,
        updatedAt: now,
        publicShareEnabled: false,
      };
      setActiveStudioTemplateIds(selectedTemplates.map((template) => template.id));
      setActiveStudioDesign(draft);
      setActiveSection('studio');
    },
    [notify, permissions.canCreatePoster, templates, user]
  );

  const startFromPreset = useCallback(
    (
      title: string,
      category: PosterCategory,
      templateId: string,
      data: PosterDesign['formData']
    ) => {
      const chosenTpl =
        templates.find((t) => t.id === templateId) ||
        templates.find((t) => t.category === category && t.isApproved) ||
        templates[0];

      const dimensions = normalizePosterDimensionsForCategory(
        category,
        structuredClone(DIMENSION_PRESETS[chosenTpl.recommendedDimensions])
      );
      const now = new Date().toISOString();
      const draft: PosterDesign = {
        id: createId('design'),
        title,
        category,
        templateId: chosenTpl.id,
        dimensions,
        formData: structuredClone(data),
        editorConfig: structuredClone(
          getPosterEditorConfigForFormat(category, dimensions, chosenTpl.defaultConfig)
        ),
        status: 'draft',
        createdBy: user?.uid ?? 'demo-media',
        createdByName: user?.displayName ?? 'Media Team',
        createdAt: now,
        updatedAt: now,
        publicShareEnabled: false,
      };
      setActiveStudioTemplateIds([]);
      setActiveStudioDesign(draft);
      setActiveSection('studio');
    },
    [templates, user]
  );

  const openDesignInStudio = useCallback((design: PosterDesign) => {
    setActiveStudioTemplateIds([]);
    const copy = structuredClone(design);
    copy.dimensions = normalizePosterDimensionsForCategory(copy.category, copy.dimensions);
    copy.editorConfig = getPosterEditorConfigForFormat(
      copy.category,
      copy.dimensions,
      copy.editorConfig
    );
    setActiveStudioDesign(copy);
    setActiveSection('studio');
  }, []);

  const saveDesign = useCallback(
    async (design: PosterDesign): Promise<PosterDesign> => {
      const now = new Date().toISOString();
      const nextDesign: PosterDesign = {
        ...design,
        updatedAt: now,
        isSample: false,
      };
      const updatedList = await saveDesignRecord(nextDesign, designs);
      setDesigns(updatedList);
      setActiveStudioDesign(nextDesign);
      await recordActivity(
        design.status === 'final' ? 'Saved final poster' : 'Saved design draft',
        nextDesign.title,
        nextDesign.category
      );
      return nextDesign;
    },
    [designs, recordActivity]
  );

  const duplicateDesign = useCallback(
    async (design: PosterDesign): Promise<PosterDesign> => {
      const now = new Date().toISOString();
      const copy: PosterDesign = {
        ...structuredClone(design),
        id: createId('design'),
        title: `${design.title} (Copy)`,
        status: 'draft',
        createdBy: user?.uid ?? design.createdBy,
        createdByName: user?.displayName ?? design.createdByName,
        createdAt: now,
        updatedAt: now,
        publicShareEnabled: false,
        publicShareSlug: undefined,
        isSample: false,
      };
      const updatedList = await saveDesignRecord(copy, designs);
      setDesigns(updatedList);
      await recordActivity('Duplicated poster design', copy.title, copy.category);
      notify({ type: 'success', title: 'Design duplicated', description: copy.title });
      return copy;
    },
    [designs, notify, recordActivity, user]
  );

  const removeDesign = useCallback(
    async (id: string) => {
      const target = designs.find((d) => d.id === id);
      const updated = await deleteDesignRecord(id, designs);
      setDesigns(updated);
      if (activeStudioDesign?.id === id) {
        setActiveStudioDesign(null);
      }
      if (target) {
        await recordActivity('Deleted design', target.title, target.category);
      }
      notify({ type: 'info', title: 'Design removed' });
    },
    [activeStudioDesign?.id, designs, notify, recordActivity]
  );

  const saveTemplate = useCallback(
    async (tpl: PosterTemplate) => {
      const updated = await saveTemplateRecord(tpl, templates);
      setTemplates(updated);
      await recordActivity('Updated template', tpl.name, tpl.category);
      notify({ type: 'success', title: 'Template saved', description: tpl.name });
    },
    [notify, recordActivity, templates]
  );

  const uploadMedia = useCallback(
    async (file: File, category: MediaCategory, customName?: string): Promise<MediaItem> => {
      const res = await uploadMediaAsset(
        file,
        category,
        user?.displayName ?? 'Media Team',
        mediaRef.current,
        customName
      );
      mediaRef.current = res.updatedMedia;
      setMedia(res.updatedMedia);
      await recordActivity('Uploaded media asset', res.item.name);
      notify({ type: 'success', title: 'Image added to gallery', description: res.item.name });
      return res.item;
    },
    [notify, recordActivity, user?.displayName]
  );

  const renameMedia = useCallback(
    async (id: string, nextName: string) => {
      const target = mediaRef.current.find((m) => m.id === id);
      const trimmed = nextName.trim();
      if (!target || !trimmed) return;
      const updatedItem = { ...target, name: trimmed, isSample: false };
      const updated = await updateMediaAsset(updatedItem, mediaRef.current);
      mediaRef.current = updated;
      setMedia(updated);
      notify({ type: 'success', title: 'Image renamed', description: trimmed });
    },
    [notify]
  );

  const updateMedia = useCallback(
    async (item: MediaItem) => {
      const updated = await updateMediaAsset(item, mediaRef.current);
      mediaRef.current = updated;
      setMedia(updated);
    },
    []
  );

  const removeMedia = useCallback(
    async (id: string) => {
      const updated = await deleteMediaAsset(id, mediaRef.current);
      mediaRef.current = updated;
      setMedia(updated);
      notify({ type: 'info', title: 'Media asset deleted' });
    },
    [notify]
  );

  const saveUser = useCallback(
    async (target: AppUser) => {
      const updated = await saveUserRecord(target, users);
      setUsers(updated);
      if (user?.uid === target.uid) {
        setUser(target);
        saveDemoUserSession(target);
      }
      await recordActivity('Updated user role', `${target.displayName} (${target.role})`);
      notify({
        type: 'success',
        title: 'User updated',
        description: `${target.displayName} is now ${target.role}`,
      });
    },
    [notify, recordActivity, user?.uid, users]
  );

  const updateChurchSettings = useCallback(
    async (settings: ChurchSettings) => {
      const saved = await saveChurchSettingsRecord(settings);
      setChurchSettings(saved);
      await recordActivity('Updated church branding', saved.churchName);
      notify({
        type: 'success',
        title: 'Church branding saved',
        description: 'Official logo and identity updated across the portal.',
      });
    },
    [notify, recordActivity]
  );

  const loginAsDemoRole = useCallback(
    (role: UserRole) => {
      const matched = users.find((u) => u.role === role) ?? SAMPLE_USERS[0];
      saveDemoUserSession(matched);
      setUser(matched);
      notify({
        type: 'info',
        title: `Signed in as ${role.replace('_', ' ')}`,
        description: matched.displayName,
      });
    },
    [notify, users]
  );

  const logout = useCallback(async () => {
    await logoutSession();
    setUser(null);
    setActiveSection('dashboard');
    notify({ type: 'info', title: 'Signed out' });
  }, [notify]);

  const value: PortalContextValue = {
    user,
    authLoading,
    dataLoading,
    permissions,
    backendMode,
    isFirebaseConnected: backendMode !== 'demo',
    supabaseSchemaMissing,
    activeSection,
    setActiveSection,
    designs,
    templates,
    media,
    users,
    churchSettings,
    activities,
    activeStudioDesign,
    activeStudioTemplateIds,
    startNewPoster,
    startNewPosterBatch,
    startFromPreset,
    openDesignInStudio,
    saveDesign,
    duplicateDesign,
    removeDesign,
    saveTemplate,
    uploadMedia,
    renameMedia,
    updateMedia,
    removeMedia,
    saveUser,
    updateChurchSettings,
    loginAsDemoRole,
    setAuthenticatedUser: setUser,
    logout,
    toasts,
    notify,
    dismissToast,
    publicViewSlug,
    setPublicViewSlug,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
