import type * as React from 'react';
import { useRef, useState } from 'react';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { runAutoLayoutEngine } from '../../engine/layoutEngine';
import { downloadPosterPdf, downloadPosterPng } from '../../services/exportService';
import { BrandLogo } from '../common/UI';
import { PosterRenderer } from '../studio/PosterRenderer';

export const PublicPosterView: React.FC<{ slug: string }> = ({ slug }) => {
  const { designs, templates, churchSettings, setPublicViewSlug, notify } = usePortal();
  const exportRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const design = designs.find(
    (d) => d.publicShareEnabled && d.publicShareSlug === slug
  );

  const exitPublic = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setPublicViewSlug(null);
  };

  if (!churchSettings.allowPublicShareLinks || !design) {
    return (
      <div className="min-h-screen bg-[#EAF3FF] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-[#C5CEDB] p-8 max-w-md text-center shadow-lg">
          <h2 className="text-lg font-bold text-[#06133D]">Shared Poster Unavailable</h2>
          <p className="text-xs text-slate-600 mt-2">
            This public link is either disabled or no longer exists.
          </p>
          <button
            type="button"
            onClick={exitPublic}
            className="mt-5 px-4 py-2 rounded-xl bg-[#0754C8] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Open Portal</span>
          </button>
        </div>
      </div>
    );
  }

  const tpl = templates.find((t) => t.id === design.templateId) ?? templates[0];
  const auto = runAutoLayoutEngine(
    design.category,
    design.formData,
    design.dimensions,
    design.templateId
  );
  const scale = Math.min(0.55, 560 / design.dimensions.width);

  return (
    <div className="min-h-screen bg-[#EAF3FF] py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="bg-white rounded-2xl border border-[#C5CEDB] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <BrandLogo
              logoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
            />
            <div>
              <h1 className="text-sm font-bold text-[#06133D]">{design.title}</h1>
              <p className="text-xs text-slate-500">{churchSettings.churchName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!exportRef.current) return;
                setBusy(true);
                try {
                  await downloadPosterPng(exportRef.current, design.dimensions, design.title);
                } catch {
                  notify({ type: 'error', title: 'Download failed' });
                } finally {
                  setBusy(false);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-[#0754C8] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!exportRef.current) return;
                setBusy(true);
                try {
                  await downloadPosterPdf(exportRef.current, design.dimensions, design.title);
                } catch {
                  notify({ type: 'error', title: 'Download failed' });
                } finally {
                  setBusy(false);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-[#F4C542] text-[#06133D] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={exitPublic}
              className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-[#071B57]"
            >
              Portal
            </button>
          </div>
        </div>

        <div className="flex justify-center">
          <div
            style={{
              width: Math.round(design.dimensions.width * scale),
              height: Math.round(design.dimensions.height * scale),
            }}
            className="rounded-xl overflow-hidden shadow-2xl bg-white"
          >
            <div
              style={{
                width: design.dimensions.width,
                height: design.dimensions.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              <PosterRenderer
                category={design.category}
                layoutVariant={tpl.layoutVariant}
                dimensions={design.dimensions}
                formData={design.formData}
                editorConfig={design.editorConfig}
                autoLayout={auto}
                officialLogoUrl={churchSettings.officialLogoUrl}
                churchName={churchSettings.churchName}
              />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="fixed -left-[99999px] top-0 pointer-events-none"
        >
          <div ref={exportRef}>
            <PosterRenderer
              category={design.category}
              layoutVariant={tpl.layoutVariant}
              dimensions={design.dimensions}
              formData={design.formData}
              editorConfig={design.editorConfig}
              autoLayout={auto}
              officialLogoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
