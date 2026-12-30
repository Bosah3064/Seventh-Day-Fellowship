import type * as React from 'react';
import { useRef, useState } from 'react';
import { Eraser, ImagePlus, Library, RotateCcw, Trash2, Upload } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { MediaCategory } from '../../types';
import {
  removeImageBackgroundClean,
  type BgRemovalMode,
  type BgRemovalStrength,
} from '../../utils/backgroundRemoval';
import { preloadImageUrl } from '../../utils/fastImagePreview';

interface PhotoUploadFieldProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  mediaCategory?: MediaCategory;
  helperText?: string;
}

export const PhotoUploadField: React.FC<PhotoUploadFieldProps> = ({
  label,
  value,
  onChange,
  mediaCategory = 'speaker_photo',
  helperText,
}) => {
  const { media, uploadMedia, notify } = usePortal();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [bgProgress, setBgProgress] = useState<string>('');
  const [autoRemoveOnUpload, setAutoRemoveOnUpload] = useState(false);
  const [bgStrength, setBgStrength] = useState<BgRemovalStrength>('balanced');
  const [bgMode, setBgMode] = useState<BgRemovalMode>('ai');
  const [originalBackup, setOriginalBackup] = useState<string | null>(null);
  const uploadSeqRef = useRef(0);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify({ type: 'error', title: 'Invalid file', description: 'Please choose an image file.' });
      return;
    }

    const seq = ++uploadSeqRef.current;
    const instantUrl = URL.createObjectURL(file);
    setOriginalBackup(null);

    setUploading(true);
    try {
      const uploadPromise = uploadMedia(file, mediaCategory);
      if (autoRemoveOnUpload) {
        setRemovingBg(true);
        setBgProgress('Removing BG...');
        try {
          const cutOut = await removeImageBackgroundClean(
            instantUrl,
            bgStrength,
            (p) => {
              setBgProgress(
                p.detail ||
                  (p.stage === 'loading-ai'
                    ? 'Loading AI...'
                    : p.stage === 'segmenting'
                    ? `Removing ${p.progress ?? 0}%`
                    : p.stage === 'refining'
                    ? 'Cleaning edges...'
                    : 'Fast cleanup...')
              );
            },
            bgMode
          );
          if (uploadSeqRef.current === seq) {
            onChange(cutOut);
          }
          const item = await uploadPromise;
          if (uploadSeqRef.current === seq) {
            await preloadImageUrl(item.url);
            setOriginalBackup(item.url);
          }
        } catch (err) {
          const item = await uploadPromise;
          if (uploadSeqRef.current === seq) {
            await preloadImageUrl(item.url);
            setOriginalBackup(null);
            onChange(item.url);
            notify({
              type: 'warning',
              title: 'Background removal unavailable',
              description:
                err instanceof Error
                  ? `The original photo was uploaded instead. ${err.message}`
                  : 'The original photo was uploaded instead.',
            });
          }
        } finally {
          setRemovingBg(false);
          setBgProgress('');
        }
      } else {
        const item = await uploadPromise;
        if (uploadSeqRef.current === seq) {
          await preloadImageUrl(item.url);
          onChange(item.url);
        }
      }
    } catch (err) {
      notify({
        type: 'error',
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload photo.',
      });
    } finally {
      URL.revokeObjectURL(instantUrl);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleRemoveBackground = async (
    strengthOverride?: BgRemovalStrength,
    modeOverride?: BgRemovalMode
  ) => {
    const sourceUrl = originalBackup || value;
    if (!sourceUrl) return;
    const chosenMode = modeOverride ?? bgMode;
    setRemovingBg(true);
    setBgProgress(chosenMode === 'fast' ? 'Fast cleaning...' : 'Preparing AI...');
    try {
      if (!originalBackup) setOriginalBackup(sourceUrl);
      const cutOut = await removeImageBackgroundClean(
        sourceUrl,
        strengthOverride ?? bgStrength,
        (p) => {
          setBgProgress(
            p.detail ||
              (p.stage === 'loading-ai'
                ? 'Loading AI...'
                : p.stage === 'segmenting'
                ? `Cleaning ${p.progress ?? 0}%`
                : p.stage === 'refining'
                ? 'Refining edges...'
                : 'Fast cleanup...')
          );
        },
        chosenMode
      );
      onChange(cutOut);
      notify({
        type: 'success',
        title:
          chosenMode === 'fast'
            ? 'Fast background cleanup complete'
            : 'Background automatically removed',
        description:
          'Clean transparent portrait cutout applied with edge defringing. Click Original to compare or switch mode anytime.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Background removal failed',
        description: err instanceof Error ? err.message : 'Could not process this image.',
      });
    } finally {
      setRemovingBg(false);
      setBgProgress('');
    }
  };

  const libraryChoices = media.filter(
    (m) =>
      m.category === mediaCategory ||
      m.category === 'speaker_photo' ||
      m.category === 'church_photo' ||
      m.category === 'event_image'
  );

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#071B57]">{label}</label>
      <div className="flex items-start gap-3 p-2.5 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF]">
        {value ? (
          <img
            src={value}
            alt={label}
            className="w-14 h-14 rounded-xl object-contain border border-[#C5CEDB] shrink-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:8px_8px] bg-white p-0.5"
          />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-[#EAF3FF] border border-dashed border-[#0754C8]/40 flex items-center justify-center text-[#0754C8] shrink-0">
            <ImagePlus className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFile}
            />
            <button
              type="button"
              disabled={uploading || removingBg}
              onClick={() => fileRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EAF3FF] text-[#071B57] border border-[#C5CEDB] text-[11px] font-semibold inline-flex items-center gap-1 transition"
            >
              <Library className="w-3.5 h-3.5 text-[#0754C8]" />
              <span>Media Library</span>
            </button>

            {value && (
              <button
                type="button"
                disabled={removingBg}
                onClick={() => handleRemoveBackground()}
                className="px-2.5 py-1.5 rounded-lg bg-[#071B57] hover:bg-[#06133D] text-[#F4C542] text-[11px] font-bold inline-flex items-center gap-1 transition disabled:opacity-60"
                title="Automatically remove background cleanly"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{removingBg ? bgProgress || 'Removing BG...' : 'Remove Background'}</span>
              </button>
            )}

            {originalBackup && value && (
              <button
                type="button"
                onClick={() => {
                  onChange(originalBackup);
                  setOriginalBackup(null);
                }}
                className="px-2 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#0754C8] border border-[#C5CEDB] text-[11px] font-semibold inline-flex items-center gap-1 transition"
                title="Restore original photo"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Original</span>
              </button>
            )}

            {value && (
              <button
                type="button"
                onClick={() => {
                  setOriginalBackup(null);
                  onChange('');
                }}
                className="px-2 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                title="Remove photo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <label className="inline-flex items-center gap-1.5 font-semibold text-[#071B57] cursor-pointer">
              <input
                type="checkbox"
                checked={autoRemoveOnUpload}
                onChange={(e) => setAutoRemoveOnUpload(e.target.checked)}
                className="accent-[#0754C8]"
              />
              <span>Auto-remove background on upload</span>
            </label>

            {value && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-slate-500">Mode:</span>
                  {(
                    [
                      { id: 'ai', label: 'AI Best' },
                      { id: 'fast', label: 'Fast' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      disabled={removingBg}
                      onClick={() => {
                        setBgMode(m.id);
                        if (originalBackup) handleRemoveBackground(undefined, m.id);
                      }}
                      className={`px-2 py-0.5 rounded-md font-bold transition ${
                        bgMode === m.id
                          ? 'bg-[#071B57] text-[#F4C542]'
                          : 'bg-white text-slate-600 border border-[#C5CEDB] hover:bg-[#EAF3FF]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-slate-500">Edge:</span>
                  {(['soft', 'balanced', 'strong'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={removingBg}
                      onClick={() => {
                        setBgStrength(lvl);
                        if (originalBackup) handleRemoveBackground(lvl);
                      }}
                      className={`px-2 py-0.5 rounded-md font-bold capitalize transition ${
                        bgStrength === lvl
                          ? 'bg-[#0754C8] text-white'
                          : 'bg-white text-slate-600 border border-[#C5CEDB] hover:bg-[#EAF3FF]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
      {value && (
        <p className="text-[10px] text-slate-500">
          Smart photo polish is applied to poster images; your original upload stays unchanged.
        </p>
      )}

      {pickerOpen && (
        <div className="p-3 rounded-xl border border-[#C5CEDB] bg-white shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#071B57]">
              Select from Media Library
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="text-[11px] text-[#0754C8] font-semibold"
            >
              Close
            </button>
          </div>
          {libraryChoices.length === 0 ? (
            <p className="text-xs text-slate-500">No photos uploaded in Media Library yet.</p>
          ) : (
            <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto">
              {libraryChoices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOriginalBackup(null);
                    onChange(item.url);
                    setPickerOpen(false);
                  }}
                  className="group relative rounded-lg overflow-hidden border border-[#C5CEDB] hover:border-[#0754C8] aspect-square bg-[#EAF3FF] p-0.5"
                  title={item.name}
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
