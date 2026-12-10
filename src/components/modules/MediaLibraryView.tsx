import type * as React from 'react';
import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Eraser,
  Image as ImageIcon,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { MediaCategory, MediaItem } from '../../types';
import { removeImageBackgroundClean } from '../../utils/backgroundRemoval';
import { ConfirmModal, EmptyState, SampleBadge } from '../common/UI';

async function createBackgroundRemovedFile(dataUrl: string, name: string): Promise<File> {
  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error('Unable to prepare the background-removed image.');
  const blob = await response.blob();
  const baseName = name.replace(/\.[^/.]+$/, '').trim() || 'poster-image';
  return new File([blob], `${baseName}-background-removed.png`, { type: 'image/png' });
}

const MEDIA_CATEGORIES: Array<{ id: MediaCategory; label: string }> = [
  { id: 'church_logo', label: 'Official Church Logos' },
  { id: 'speaker_photo', label: 'Speaker Photographs' },
  { id: 'church_photo', label: 'Church Photographs' },
  { id: 'background_image', label: 'Background Images' },
  { id: 'event_image', label: 'Event Images' },
  { id: 'decorative_element', label: 'Decorative Elements' },
];

export const MediaLibraryView: React.FC = () => {
  const { media, permissions, uploadMedia, renameMedia, removeMedia, notify } =
    usePortal();
  const [filter, setFilter] = useState<MediaCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [uploadCat, setUploadCat] = useState<MediaCategory>('speaker_photo');
  const [customImageName, setCustomImageName] = useState('');
  const [autoRemoveBg, setAutoRemoveBg] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cleaningId, setCleaningId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return media.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (search.trim()) {
        return item.name.toLowerCase().includes(search.toLowerCase());
      }
      return true;
    });
  }, [filter, media, search]);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/'));
      for (let i = 0; i < fileArr.length; i++) {
        const file = fileArr[i];
        const givenName = customImageName.trim()
          ? fileArr.length > 1
            ? `${customImageName.trim()} (${i + 1})`
            : customImageName.trim()
          : undefined;
        const item = await uploadMedia(file, uploadCat, givenName);
        if (autoRemoveBg) {
          const sourceUrl = URL.createObjectURL(file);
          try {
            const cutOut = await removeImageBackgroundClean(sourceUrl, 'balanced');
            const cutOutFile = await createBackgroundRemovedFile(cutOut, item.name);
            await uploadMedia(
              cutOutFile,
              uploadCat,
              `${item.name} (Background Removed)`
            );
          } catch (err) {
            notify({
              type: 'warning',
              title: 'Original image saved',
              description:
                err instanceof Error
                  ? `The background-removed copy could not be created. ${err.message}`
                  : 'The background-removed copy could not be created.',
            });
          } finally {
            URL.revokeObjectURL(sourceUrl);
          }
        }
      }
      setCustomImageName('');
    } catch (err) {
      notify({
        type: 'error',
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload asset.',
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleCardRemoveBg = async (item: MediaItem) => {
    setCleaningId(item.id);
    try {
      const cleaned = await removeImageBackgroundClean(item.url, 'balanced');
      const cleanFile = await createBackgroundRemovedFile(cleaned, item.name);
      await uploadMedia(cleanFile, item.category, `${item.name} (Background Removed)`);
      notify({
        type: 'success',
        title: 'Background-removed copy saved',
        description: `The original "${item.name}" is unchanged.`,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Background removal failed',
        description: err instanceof Error ? err.message : 'Could not clean image background.',
      });
    } finally {
      setCleaningId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#06133D]">
              Church Image Gallery &amp; Media Library
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add and reuse images. Background removal creates a separate cutout copy and keeps the original unchanged.
            </p>
          </div>

          {permissions.canManageMedia && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={customImageName}
                onChange={(e) => setCustomImageName(e.target.value)}
                placeholder="Image name (e.g. Pastor Omwega)"
                className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-medium text-[#06133D] w-48 focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
              />
              <select
                value={uploadCat}
                onChange={(e) => setUploadCat(e.target.value as MediaCategory)}
                className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-[#071B57]"
              >
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] text-[11px] font-semibold text-[#071B57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRemoveBg}
                  onChange={(e) => setAutoRemoveBg(e.target.checked)}
                  className="accent-[#0754C8]"
                />
                <span>Also save cutout copy</span>
              </label>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFiles}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Adding Image...' : 'Add Image to Gallery'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              filter === 'all'
                ? 'bg-[#0754C8] text-white border-[#0754C8]'
                : 'bg-white text-slate-600 border-[#C5CEDB]'
            }`}
          >
            All ({media.length})
          </button>
          {MEDIA_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                filter === c.id
                  ? 'bg-[#0754C8] text-white border-[#0754C8]'
                  : 'bg-white text-slate-600 border-[#C5CEDB]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery by name..."
            className="pl-9 pr-3 py-1.5 rounded-xl border border-[#C5CEDB] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-6 h-6" />}
          title="No images in this gallery folder"
          description="Add speaker photos, church logos, or sanctuary backgrounds and give each image a clear name."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#C5CEDB] overflow-hidden shadow-xs flex flex-col"
              >
                <div className="aspect-square bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:10px_10px] bg-[#EAF3FF] relative overflow-hidden p-1.5 flex items-center justify-center">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                  {item.isSample && (
                    <SampleBadge className="absolute top-2 left-2" />
                  )}
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              await renameMedia(item.id, editingName);
                              setEditingId(null);
                            } else if (e.key === 'Escape') {
                              setEditingId(null);
                            }
                          }}
                          autoFocus
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-[#0754C8] text-xs font-semibold text-[#06133D]"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await renameMedia(item.id, editingName);
                            setEditingId(null);
                          }}
                          className="p-1 rounded-lg bg-[#0754C8] text-white"
                          title="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 rounded-lg bg-slate-100 text-slate-600"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-bold text-[#06133D] truncate" title={item.name}>
                          {item.name}
                        </p>
                        {permissions.canManageMedia && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditingName(item.name);
                            }}
                            className="p-1 rounded-md text-[#0754C8] hover:bg-[#EAF3FF] shrink-0"
                            title="Rename image"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                    <p className="text-[10px] text-slate-500 mt-0.5 capitalize">
                      {item.category.replace('_', ' ')} • {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
                    </p>
                  </div>
                  {permissions.canManageMedia && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={cleaningId === item.id}
                        onClick={() => handleCardRemoveBg(item)}
                        className="flex-1 py-1.5 rounded-lg bg-[#071B57] hover:bg-[#06133D] text-[#F4C542] text-[10px] font-bold inline-flex items-center justify-center gap-1 disabled:opacity-60"
                        title="Save a background-removed copy; the original stays unchanged"
                      >
                        <Eraser className="w-3 h-3" />
                        <span>{cleaningId === item.id ? 'Cleaning...' : 'Remove BG'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="px-2 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold inline-flex items-center justify-center"
                        title="Delete image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Media Asset?"
        message={`Remove "${deleteTarget?.name}" from the Media Library?`}
        confirmLabel="Remove"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeMedia(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
