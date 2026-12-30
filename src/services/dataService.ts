import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../config/firebase';
import { isSupabaseConfigured, supabase } from '../config/supabase';
import { createId } from '../data/constants';
import {
  createSampleSavedDesigns,
  DEFAULT_CHURCH_SETTINGS,
  SAMPLE_ACTIVITIES,
  SAMPLE_MEDIA_ITEMS,
  SAMPLE_USERS,
} from '../data/sampleData';
import { INITIAL_TEMPLATES } from '../data/templates';
import { optimizeImageForPoster } from '../utils/fastImagePreview';
import type {
  ActivityLogItem,
  AppUser,
  ChurchSettings,
  MediaCategory,
  MediaItem,
  PosterDesign,
  PosterTemplate,
} from '../types';

const STORAGE_KEYS = {
  designs: 'sdf_portal_designs_v3',
  templates: 'sdf_portal_templates_v3',
  media: 'sdf_portal_media_v3',
  users: 'sdf_portal_users_v3',
  settings: 'sdf_portal_church_settings_v3',
  activities: 'sdf_portal_activities_v3',
} as const;

const LOCAL_DESIGN_DB = 'sdf_portal_local_designs';
const LOCAL_DESIGN_STORE = 'designs';

export type BackendMode = 'supabase' | 'firebase' | 'demo';

export function getActiveBackendMode(): BackendMode {
  if (isSupabaseConfigured) return 'supabase';
  if (isFirebaseConfigured) return 'firebase';
  return 'demo';
}

function normalizeSampleDesigns(designs: PosterDesign[]): PosterDesign[] {
  const normalized = designs.map((d) => {
    let next = d;
    if (d.isSample && d.editorConfig?.logoColorMode === 'auto-theme') {
      next = {
        ...next,
        editorConfig: {
          ...next.editorConfig,
          logoColorMode: 'original' as const,
        },
      };
    }
    if (
      (d.id === 'design_sample_crossover_night' || d.id === 'design_sample_crossover_god') &&
      d.category !== 'crossover'
    ) {
      next = { ...next, category: 'crossover' as const };
    }
    return next;
  });

  // Ensure newly added showcase sample designs are discoverable even when older designs are cached
  const existingIds = new Set(normalized.map((d) => d.id));
  const showcaseSamples = createSampleSavedDesigns().filter((s) =>
    [
      'design_sample_crossover_program',
      'design_sample_crossover_night',
      'design_sample_crossover_god',
      'design_sample_thanksgiving_support',
      'design_sample_social_sunday',
      'design_sample_speaker_solo',
    ].includes(s.id)
  );
  const missing = showcaseSamples.filter((s) => !existingIds.has(s.id));
  return missing.length > 0 ? [...missing, ...normalized] : normalized;
}

function mergeTemplatesWithDefaults(stored: PosterTemplate[]): PosterTemplate[] {
  const byId = new Map<string, PosterTemplate>();
  for (const t of stored) {
    byId.set(t.id, t);
  }
  const mergedDefaults = INITIAL_TEMPLATES.map((def) => {
    const existing = byId.get(def.id);
    if (!existing) return def;
    byId.delete(def.id);
    return {
      ...def,
      isApproved: existing.isApproved,
    };
  });
  return [...mergedDefaults, ...Array.from(byId.values())];
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Handle storage quota gracefully
  }
}

function writeLocalRequired<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    throw new Error('Unable to save this design in browser storage. Free some storage space and try again.');
  }
}

function openLocalDesignDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LOCAL_DESIGN_DB, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(LOCAL_DESIGN_STORE)) {
        database.createObjectStore(LOCAL_DESIGN_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Unable to open local design storage.'));
  });
}

function readIndexedDesigns(database: IDBDatabase): Promise<PosterDesign[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(LOCAL_DESIGN_STORE, 'readonly');
    const request = transaction.objectStore(LOCAL_DESIGN_STORE).getAll();
    request.onsuccess = () => resolve(request.result as PosterDesign[]);
    request.onerror = () =>
      reject(request.error ?? new Error('Unable to read local saved designs.'));
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Unable to read local saved designs.'));
  });
}

function replaceIndexedDesigns(
  database: IDBDatabase,
  designs: PosterDesign[]
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(LOCAL_DESIGN_STORE, 'readwrite');
    const store = transaction.objectStore(LOCAL_DESIGN_STORE);
    store.clear();
    for (const design of designs) store.put(design);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Unable to write local saved designs.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Local saved-design write was cancelled.'));
  });
}

async function loadLocalDesigns(fallback: PosterDesign[]): Promise<PosterDesign[]> {
  const legacyDesigns = readLocal<PosterDesign[] | null>(STORAGE_KEYS.designs, null);
  const localDesigns = legacyDesigns ?? fallback;
  const database = await openLocalDesignDatabase();
  if (!database) return localDesigns;

  try {
    const storedDesigns = await readIndexedDesigns(database);
    const mergedDesigns = new Map(storedDesigns.map((design) => [design.id, design]));
    for (const design of localDesigns) {
      const stored = mergedDesigns.get(design.id);
      if (!stored || design.updatedAt > stored.updatedAt) {
        mergedDesigns.set(design.id, design);
      }
    }
    const allDesigns = [...mergedDesigns.values()].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    if (allDesigns.length > 0) await replaceIndexedDesigns(database, allDesigns);
    return allDesigns;
  } catch (error) {
    if (legacyDesigns && legacyDesigns.length > 0) return legacyDesigns;
    throw new Error(
      error instanceof Error ? error.message : 'Unable to load saved designs from this browser.'
    );
  } finally {
    database.close();
  }
}

async function saveLocalDesigns(designs: PosterDesign[]): Promise<void> {
  const database = await openLocalDesignDatabase();
  if (!database) {
    writeLocalRequired(STORAGE_KEYS.designs, designs);
    return;
  }

  try {
    await replaceIndexedDesigns(database, designs);
    writeLocal(STORAGE_KEYS.designs, designs);
  } finally {
    database.close();
  }
}

function mapDesignFromRow(r: Record<string, unknown>): PosterDesign {
  return {
    id: String(r.id),
    title: String(r.title),
    category: r.category as PosterDesign['category'],
    templateId: String(r.template_id),
    dimensions: r.dimensions as PosterDesign['dimensions'],
    formData: r.form_data as PosterDesign['formData'],
    editorConfig: r.editor_config as PosterDesign['editorConfig'],
    status: r.status as PosterDesign['status'],
    createdBy: String(r.created_by),
    createdByName: String(r.created_by_name),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    publicShareEnabled: Boolean(r.public_share_enabled),
    publicShareSlug: r.public_share_slug ? String(r.public_share_slug) : undefined,
    isSample: Boolean(r.is_sample),
  };
}

function mapDesignToRow(d: PosterDesign): Record<string, unknown> {
  return {
    id: d.id,
    title: d.title,
    category: d.category,
    template_id: d.templateId,
    dimensions: d.dimensions,
    form_data: d.formData,
    editor_config: d.editorConfig,
    status: d.status,
    created_by: d.createdBy,
    created_by_name: d.createdByName,
    created_at: d.createdAt,
    updated_at: d.updatedAt,
    public_share_enabled: d.publicShareEnabled,
    public_share_slug: d.publicShareSlug ?? null,
    is_sample: Boolean(d.isSample),
  };
}

export async function loadPortalData(): Promise<{
  designs: PosterDesign[];
  templates: PosterTemplate[];
  media: MediaItem[];
  users: AppUser[];
  settings: ChurchSettings;
  activities: ActivityLogItem[];
  supabaseSchemaMissing: boolean;
}> {
  if (isSupabaseConfigured && supabase) {
    try {
      const [designsRes, templatesRes, mediaRes, usersRes, settingsRes, actRes] =
        await Promise.all([
          supabase.from('designs').select('*').order('updated_at', { ascending: false }),
          supabase.from('templates').select('*'),
          supabase.from('media_items').select('*').order('uploaded_at', { ascending: false }),
          supabase.from('portal_users').select('*'),
          supabase.from('church_settings').select('*').eq('id', 'primary').maybeSingle(),
          supabase.from('activities').select('*').order('timestamp', { ascending: false }).limit(40),
        ]);

      const schemaMissing =
        designsRes.error?.code === 'PGRST205' ||
        templatesRes.error?.code === 'PGRST205' ||
        settingsRes.error?.code === 'PGRST205';

      if (schemaMissing) {
        return {
          designs: normalizeSampleDesigns(
            await loadLocalDesigns(createSampleSavedDesigns())
          ),
          templates: mergeTemplatesWithDefaults(
            readLocal<PosterTemplate[]>(STORAGE_KEYS.templates, INITIAL_TEMPLATES)
          ),
          media: readLocal<MediaItem[]>(STORAGE_KEYS.media, SAMPLE_MEDIA_ITEMS),
          users: readLocal<AppUser[]>(STORAGE_KEYS.users, SAMPLE_USERS),
          settings: readLocal<ChurchSettings>(STORAGE_KEYS.settings, DEFAULT_CHURCH_SETTINGS),
          activities: readLocal<ActivityLogItem[]>(STORAGE_KEYS.activities, SAMPLE_ACTIVITIES),
          supabaseSchemaMissing: true,
        };
      }

      const designs = normalizeSampleDesigns(
        designsRes.data && designsRes.data.length > 0
          ? designsRes.data.map((r) => mapDesignFromRow(r as Record<string, unknown>))
          : await loadLocalDesigns(createSampleSavedDesigns())
      );

      const templates = mergeTemplatesWithDefaults(
        templatesRes.data && templatesRes.data.length > 0
          ? templatesRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              name: String(r.name),
              category: r.category as PosterTemplate['category'],
              templateCategory: r.template_category as PosterTemplate['templateCategory'],
              layoutVariant: r.layout_variant as PosterTemplate['layoutVariant'],
              description: String(r.description),
              recommendedDimensions: r.recommended_dimensions as PosterTemplate['recommendedDimensions'],
              accentSwatch: String(r.accent_swatch),
              surfaceSwatch: String(r.surface_swatch),
              defaultConfig: r.default_config as PosterTemplate['defaultConfig'],
              isApproved: Boolean(r.is_approved),
              isSample: Boolean(r.is_sample),
              tags: (r.tags as string[]) ?? [],
            }))
          : readLocal<PosterTemplate[]>(STORAGE_KEYS.templates, INITIAL_TEMPLATES)
      );

      const media =
        mediaRes.data && mediaRes.data.length > 0
          ? mediaRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              name: String(r.name),
              category: r.category as MediaCategory,
              url: String(r.url),
              mimeType: String(r.mime_type),
              sizeBytes: Number(r.size_bytes ?? 0),
              uploadedBy: String(r.uploaded_by),
              uploadedAt: String(r.uploaded_at),
              isSample: Boolean(r.is_sample),
            }))
          : readLocal<MediaItem[]>(STORAGE_KEYS.media, SAMPLE_MEDIA_ITEMS);

      const users =
        usersRes.data && usersRes.data.length > 0
          ? usersRes.data.map((r: Record<string, unknown>) => ({
              uid: String(r.uid),
              email: String(r.email),
              displayName: String(r.display_name),
              role: r.role as AppUser['role'],
              department: r.department ? String(r.department) : undefined,
              avatarUrl: r.avatar_url ? String(r.avatar_url) : undefined,
              active: Boolean(r.active),
              createdAt: String(r.created_at),
              lastLoginAt: r.last_login_at ? String(r.last_login_at) : undefined,
            }))
          : readLocal<AppUser[]>(STORAGE_KEYS.users, SAMPLE_USERS);

      const sRow = settingsRes.data as Record<string, unknown> | null;
      const settings: ChurchSettings = sRow
        ? {
            churchName: String(sRow.church_name),
            tagline: String(sRow.tagline),
            officialLogoUrl: String(sRow.official_logo_url),
            primaryPlatform: String(sRow.primary_platform),
            websiteOrHandle: String(sRow.website_or_handle),
            contactEmail: String(sRow.contact_email),
            allowPublicShareLinks: Boolean(sRow.allow_public_share_links),
            defaultWorshipTime: String(sRow.default_worship_time),
            updatedAt: String(sRow.updated_at),
          }
        : readLocal<ChurchSettings>(STORAGE_KEYS.settings, DEFAULT_CHURCH_SETTINGS);

      const activities =
        actRes.data && actRes.data.length > 0
          ? actRes.data.map((r: Record<string, unknown>) => ({
              id: String(r.id),
              action: String(r.action),
              targetTitle: String(r.target_title),
              actorName: String(r.actor_name),
              actorRole: r.actor_role as ActivityLogItem['actorRole'],
              category: (r.category as ActivityLogItem['category']) ?? undefined,
              timestamp: String(r.timestamp),
            }))
          : readLocal<ActivityLogItem[]>(STORAGE_KEYS.activities, SAMPLE_ACTIVITIES);

      return {
        designs,
        templates,
        media,
        users,
        settings,
        activities,
        supabaseSchemaMissing: false,
      };
    } catch {
      // Fallback below
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const [designsSnap, templatesSnap, mediaSnap, usersSnap, settingsSnap, actSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'designs'), orderBy('updatedAt', 'desc'))),
          getDocs(collection(db, 'templates')),
          getDocs(query(collection(db, 'media'), orderBy('uploadedAt', 'desc'))),
          getDocs(collection(db, 'users')),
          getDoc(doc(db, 'churchSettings', 'primary')),
          getDocs(query(collection(db, 'activities'), orderBy('timestamp', 'desc'))),
        ]);

      return {
        designs: normalizeSampleDesigns(
          designsSnap.empty
            ? await loadLocalDesigns(createSampleSavedDesigns())
            : designsSnap.docs.map((d) => d.data() as PosterDesign)
        ),
        templates: mergeTemplatesWithDefaults(
          templatesSnap.empty
            ? INITIAL_TEMPLATES
            : templatesSnap.docs.map((d) => d.data() as PosterTemplate)
        ),
        media: mediaSnap.empty
          ? SAMPLE_MEDIA_ITEMS
          : mediaSnap.docs.map((d) => d.data() as MediaItem),
        users: usersSnap.empty
          ? SAMPLE_USERS
          : usersSnap.docs.map((d) => d.data() as AppUser),
        settings: settingsSnap.exists()
          ? (settingsSnap.data() as ChurchSettings)
          : DEFAULT_CHURCH_SETTINGS,
        activities: actSnap.empty
          ? SAMPLE_ACTIVITIES
          : actSnap.docs.map((d) => d.data() as ActivityLogItem),
        supabaseSchemaMissing: false,
      };
    } catch {
      // Fallback below
    }
  }

  return {
    designs: normalizeSampleDesigns(
      await loadLocalDesigns(createSampleSavedDesigns())
    ),
    templates: mergeTemplatesWithDefaults(
      readLocal<PosterTemplate[]>(STORAGE_KEYS.templates, INITIAL_TEMPLATES)
    ),
    media: readLocal<MediaItem[]>(STORAGE_KEYS.media, SAMPLE_MEDIA_ITEMS),
    users: readLocal<AppUser[]>(STORAGE_KEYS.users, SAMPLE_USERS),
    settings: readLocal<ChurchSettings>(STORAGE_KEYS.settings, DEFAULT_CHURCH_SETTINGS),
    activities: readLocal<ActivityLogItem[]>(STORAGE_KEYS.activities, SAMPLE_ACTIVITIES),
    supabaseSchemaMissing: false,
  };
}

export async function saveDesignRecord(
  design: PosterDesign,
  allDesigns: PosterDesign[]
): Promise<PosterDesign[]> {
  const exists = allDesigns.some((d) => d.id === design.id);
  const updated = exists
    ? allDesigns.map((d) => (d.id === design.id ? design : d))
    : [design, ...allDesigns];

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('designs').upsert(mapDesignToRow(design));
    if (error) {
      throw new Error(`Unable to save poster: ${error.message}`);
    }
    writeLocal(STORAGE_KEYS.designs, updated);
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'designs', design.id), design);
    writeLocal(STORAGE_KEYS.designs, updated);
  } else {
    await saveLocalDesigns(updated);
  }
  return updated;
}

export async function deleteDesignRecord(
  id: string,
  allDesigns: PosterDesign[]
): Promise<PosterDesign[]> {
  const updated = allDesigns.filter((d) => d.id !== id);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('designs').delete().eq('id', id);
    if (error) throw new Error(`Unable to delete saved design: ${error.message}`);
    writeLocal(STORAGE_KEYS.designs, updated);
  } else if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'designs', id));
    writeLocal(STORAGE_KEYS.designs, updated);
  } else {
    await saveLocalDesigns(updated);
  }
  return updated;
}

export async function saveTemplateRecord(
  template: PosterTemplate,
  allTemplates: PosterTemplate[]
): Promise<PosterTemplate[]> {
  const exists = allTemplates.some((t) => t.id === template.id);
  const updated = exists
    ? allTemplates.map((t) => (t.id === template.id ? template : t))
    : [...allTemplates, template];

  writeLocal(STORAGE_KEYS.templates, updated);

  if (isSupabaseConfigured && supabase) {
    await supabase.from('templates').upsert({
      id: template.id,
      name: template.name,
      category: template.category,
      template_category: template.templateCategory,
      layout_variant: template.layoutVariant,
      description: template.description,
      recommended_dimensions: template.recommendedDimensions,
      accent_swatch: template.accentSwatch,
      surface_swatch: template.surfaceSwatch,
      default_config: template.defaultConfig,
      is_approved: template.isApproved,
      is_sample: Boolean(template.isSample),
      tags: template.tags,
      updated_at: new Date().toISOString(),
    });
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'templates', template.id), template);
  }
  return updated;
}

export async function uploadMediaAsset(
  file: File,
  category: MediaCategory,
  uploadedBy: string,
  allMedia: MediaItem[],
  customName?: string
): Promise<{ item: MediaItem; updatedMedia: MediaItem[] }> {
  const optimizedFile = await optimizeImageForPoster(file);
  const id = createId('media');
  let url = '';

  if (isSupabaseConfigured && supabase) {
    const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${category}/${id}-${safeName}`;
    const { error } = await supabase.storage.from('sdf-media').upload(path, optimizedFile, {
      contentType: optimizedFile.type || 'image/png',
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from('sdf-media').getPublicUrl(path);
      url = data.publicUrl;
    }
  } else if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `sdf-media/${category}/${id}-${optimizedFile.name}`);
    await uploadBytes(storageRef, optimizedFile);
    url = await getDownloadURL(storageRef);
  }

  if (!url) {
    url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(optimizedFile);
    });
  }

  const cleanCustom = customName?.trim();
  const item: MediaItem = {
    id,
    name: cleanCustom || file.name.replace(/\.[^/.]+$/, ''),
    category,
    url,
    mimeType: optimizedFile.type || 'image/png',
    sizeBytes: optimizedFile.size,
    uploadedBy,
    uploadedAt: new Date().toISOString(),
    isSample: false,
  };

  const updatedMedia = [item, ...allMedia];
  writeLocal(STORAGE_KEYS.media, updatedMedia);

  if (isSupabaseConfigured && supabase) {
    void supabase.from('media_items').upsert({
      id: item.id,
      name: item.name,
      category: item.category,
      url: item.url,
      mime_type: item.mimeType,
      size_bytes: item.sizeBytes,
      uploaded_by: item.uploadedBy,
      uploaded_at: item.uploadedAt,
      is_sample: false,
    });
  } else if (isFirebaseConfigured && db) {
    void setDoc(doc(db, 'media', item.id), item);
  }

  return { item, updatedMedia };
}

export async function updateMediaAsset(
  item: MediaItem,
  allMedia: MediaItem[]
): Promise<MediaItem[]> {
  const updated = allMedia.map((m) => (m.id === item.id ? item : m));
  writeLocal(STORAGE_KEYS.media, updated);
  if (isSupabaseConfigured && supabase) {
    await supabase.from('media_items').upsert({
      id: item.id,
      name: item.name,
      category: item.category,
      url: item.url,
      mime_type: item.mimeType,
      size_bytes: item.sizeBytes,
      uploaded_by: item.uploadedBy,
      uploaded_at: item.uploadedAt,
      is_sample: Boolean(item.isSample),
    });
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'media', item.id), item);
  }
  return updated;
}

export async function deleteMediaAsset(
  id: string,
  allMedia: MediaItem[]
): Promise<MediaItem[]> {
  const updated = allMedia.filter((m) => m.id !== id);
  writeLocal(STORAGE_KEYS.media, updated);
  if (isSupabaseConfigured && supabase) {
    await supabase.from('media_items').delete().eq('id', id);
  } else if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'media', id));
  }
  return updated;
}

export async function saveUserRecord(user: AppUser, allUsers: AppUser[]): Promise<AppUser[]> {
  const exists = allUsers.some((u) => u.uid === user.uid);
  const updated = exists
    ? allUsers.map((u) => (u.uid === user.uid ? user : u))
    : [...allUsers, user];

  writeLocal(STORAGE_KEYS.users, updated);
  if (isSupabaseConfigured && supabase) {
    await supabase.from('portal_users').upsert({
      uid: user.uid,
      email: user.email,
      display_name: user.displayName,
      role: user.role,
      department: user.department ?? 'General',
      avatar_url: user.avatarUrl ?? null,
      active: user.active,
      created_at: user.createdAt,
      last_login_at: user.lastLoginAt ?? null,
    });
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', user.uid), user);
  }
  return updated;
}

export async function saveChurchSettingsRecord(settings: ChurchSettings): Promise<ChurchSettings> {
  const next = { ...settings, updatedAt: new Date().toISOString() };
  writeLocal(STORAGE_KEYS.settings, next);
  if (isSupabaseConfigured && supabase) {
    await supabase.from('church_settings').upsert({
      id: 'primary',
      church_name: next.churchName,
      tagline: next.tagline,
      official_logo_url: next.officialLogoUrl,
      primary_platform: next.primaryPlatform,
      website_or_handle: next.websiteOrHandle,
      contact_email: next.contactEmail,
      allow_public_share_links: next.allowPublicShareLinks,
      default_worship_time: next.defaultWorshipTime,
      updated_at: next.updatedAt,
    });
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'churchSettings', 'primary'), next);
  }
  return next;
}

export async function appendActivityLog(
  entry: Omit<ActivityLogItem, 'id' | 'timestamp'>,
  current: ActivityLogItem[]
): Promise<ActivityLogItem[]> {
  const item: ActivityLogItem = {
    ...entry,
    id: createId('act'),
    timestamp: new Date().toISOString(),
  };
  const updated = [item, ...current].slice(0, 40);
  writeLocal(STORAGE_KEYS.activities, updated);
  if (isSupabaseConfigured && supabase) {
    await supabase.from('activities').insert({
      id: item.id,
      action: item.action,
      target_title: item.targetTitle,
      actor_name: item.actorName,
      actor_role: item.actorRole,
      category: item.category ?? null,
      timestamp: item.timestamp,
    });
  } else if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'activities', item.id), item);
  }
  return updated;
}
