import type * as React from 'react';
import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FolderHeart,
  Link as LinkIcon,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { POSTER_CATEGORIES } from '../../data/constants';
import { runAutoLayoutEngine } from '../../engine/layoutEngine';
import { downloadPosterPng } from '../../services/exportService';
import type { PosterCategory, PosterDesign } from '../../types';
import { ConfirmModal, EmptyState, SampleBadge, StatusBadge } from '../common/UI';
import { PosterRenderer } from '../studio/PosterRenderer';

export const SavedDesignsView: React.FC<{
  title?: string;
  subtitle?: string;
  allowedCategories?: PosterCategory[];
}> = ({
  title = 'Saved Designs & Poster Archive',
  subtitle = 'Drafts remain editable. Reopen any poster to continue editing, finalize it, or export PNG/JPG images.',
  allowedCategories,
}) => {
  const {
    designs,
    templates,
    permissions,
    churchSettings,
    openDesignInStudio,
    duplicateDesign,
    removeDesign,
    saveDesign,
    startNewPoster,
    notify,
  } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'final' | 'approved'>('all');
  const [deleteTarget, setDeleteTarget] = useState<PosterDesign | null>(null);
  const [batchTarget, setBatchTarget] = useState<PosterDesign | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const batchNodeRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return designs.filter((d) => {
      if (allowedCategories && !allowedCategories.includes(d.category)) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.createdByName.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allowedCategories, designs, search, statusFilter]);

  const handleCopyLink = async (design: PosterDesign) => {
    if (!churchSettings.allowPublicShareLinks) {
      notify({
        type: 'warning',
        title: 'Public sharing disabled',
        description: 'Admin can enable public share links in Settings & Branding.',
      });
      return;
    }
    const slug =
      design.publicShareSlug ||
      `${design.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}-${design.id.slice(-5)}`;
    const updated = await saveDesign({
      ...design,
      publicShareEnabled: true,
      publicShareSlug: slug,
    });
    const url = `${window.location.origin}${window.location.pathname}?share=${updated.publicShareSlug}`;
    await navigator.clipboard.writeText(url);
    notify({ type: 'success', title: 'Public share link copied', description: url });
  };

  const handleBatchExportImages = async () => {
    if (filtered.length === 0) return;
    setBatchBusy(true);
    try {
      for (const d of filtered) {
        setBatchTarget(d);
        await new Promise((r) => setTimeout(r, 140));
        if (batchNodeRef.current) {
          await downloadPosterPng(batchNodeRef.current, d.dimensions, d.title);
        }
      }
      notify({
        type: 'success',
        title: `Exported ${filtered.length} poster image${filtered.length === 1 ? '' : 's'}`,
        description: 'All filtered designs downloaded as high-resolution PNG images.',
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Batch image export interrupted',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBatchTarget(null);
      setBatchBusy(false);
    }
  };

  const batchTpl = batchTarget
    ? templates.find((t) => t.id === batchTarget.templateId) ?? templates[0]
    : null;
  const batchAuto = batchTarget
    ? runAutoLayoutEngine(
        batchTarget.category,
        batchTarget.formData,
        batchTarget.dimensions,
        batchTarget.templateId
      )
    : null;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#06133D]">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search designs..."
              className="pl-9 pr-3 py-2 rounded-xl border border-[#C5CEDB] text-xs focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'draft' | 'final' | 'approved')
            }
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-[#071B57]"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Drafts</option>
            <option value="final">Final</option>
            <option value="approved">Approved</option>
          </select>

          {filtered.length > 0 && (
            <button
              type="button"
              disabled={batchBusy}
              onClick={handleBatchExportImages}
              className="px-3.5 py-2 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
              title="Download all visible posters as PNG images at once"
            >
              <Download className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>{batchBusy ? 'Exporting Images...' : `Download All (${filtered.length} PNGs)`}</span>
            </button>
          )}

          {permissions.canCreatePoster && (
            <button
              type="button"
              onClick={() => startNewPoster(allowedCategories?.[0] ?? 'divine_service')}
              className="px-3.5 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderHeart className="w-6 h-6" />}
          title="No saved designs found"
          description="Create a new poster in the studio or adjust your status/search filters."
          action={
            permissions.canCreatePoster && (
              <button
                type="button"
                onClick={() => startNewPoster(allowedCategories?.[0] ?? 'divine_service')}
                className="px-4 py-2 rounded-xl bg-[#0754C8] text-white text-xs font-bold"
              >
                Create Poster Now
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((design) => {
            const tpl = templates.find((t) => t.id === design.templateId);
            const catMeta = POSTER_CATEGORIES.find((c) => c.id === design.category);
            const canEdit = permissions.canEditDesign(design);
            const canDelete = permissions.canDeleteDesign(design);

            return (
              <div
                key={design.id}
                className="bg-white rounded-2xl border border-[#C5CEDB] p-4 shadow-xs hover:border-[#0754C8] hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EAF3FF] text-[#0754C8] text-[11px] font-bold">
                      {catMeta?.shortLabel ?? design.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {design.isSample && <SampleBadge />}
                      <StatusBadge status={design.status} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#06133D] line-clamp-1">
                      {design.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Template: {tpl?.name ?? 'Custom'} • {design.dimensions.width}×
                      {design.dimensions.height}
                    </p>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span>Author: {design.createdByName}</span>
                    <span>Updated {new Date(design.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openDesignInStudio(design)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>
                      {!canEdit
                        ? 'View & Export Image'
                        : design.status === 'draft'
                          ? 'Continue Draft'
                          : 'Edit & Export Image'}
                    </span>
                  </button>

                  {permissions.canCreatePoster && (
                    <button
                      type="button"
                      onClick={() => duplicateDesign(design)}
                      className="p-2 rounded-xl border border-[#C5CEDB] hover:bg-[#EAF3FF] text-[#071B57]"
                      title="Duplicate design"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}

                  {permissions.canApproveDesign && design.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => saveDesign({ ...design, status: 'approved' })}
                      className="p-2 rounded-xl border border-[#C5CEDB] hover:bg-emerald-50 text-emerald-700"
                      title="Approve for congregation distribution"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopyLink(design)}
                    className="p-2 rounded-xl border border-[#C5CEDB] hover:bg-[#EAF3FF] text-[#0754C8]"
                    title="Copy public view link"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(design)}
                      className="p-2 rounded-xl border border-[#C5CEDB] hover:bg-rose-50 text-rose-600"
                      title="Delete design"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Off-screen renderer for Batch Image Download */}
      {batchTarget && batchTpl && batchAuto && (
        <div
          aria-hidden="true"
          className="fixed -left-[99999px] top-0 pointer-events-none"
        >
          <div ref={batchNodeRef}>
            <PosterRenderer
              category={batchTarget.category}
              layoutVariant={batchTpl.layoutVariant}
              dimensions={batchTarget.dimensions}
              formData={batchTarget.formData}
              editorConfig={batchTarget.editorConfig}
              autoLayout={batchAuto}
              officialLogoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Saved Design?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Design"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeDesign(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
