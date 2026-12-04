import { useMemo, useState } from 'react';
import type * as React from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { DIMENSION_PRESETS } from '../../data/constants';
import { PROGRAMME_STARTERS } from '../../data/programmeStarters';
import { getInitialFormData } from '../../data/sampleData';
import { runAutoLayoutEngine } from '../../engine/layoutEngine';
import type { PosterTemplate } from '../../types';
import { PosterRenderer } from '../studio/PosterRenderer';
import { ChurchEventsCalendar } from './ChurchEventsCalendar';
import { SavedDesignsView } from './SavedDesignsView';

export const ProgrammeManagement: React.FC = () => {
  const { startNewPoster, startFromPreset, permissions, templates, churchSettings } = usePortal();
  const [previewTpl, setPreviewTpl] = useState<PosterTemplate | null>(null);

  const sabbathTemplates = useMemo(
    () => templates.filter((t) => t.category === 'sabbath_programme'),
    [templates]
  );

  return (
    <div className="space-y-5">
      {permissions.canCreatePoster && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => startNewPoster('sabbath_programme', 'tpl-sabbath-royal-gold')}
              className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] text-[#0754C8] flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#06133D]">Combined Sabbath Programme</p>
                <p className="text-xs text-slate-500">Morning Manna to Divine Service</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => startNewPoster('divine_service', 'tpl-divine-blue-silver')}
              className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#071B57] text-[#F4C542] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#06133D]">Divine Service Poster</p>
                <p className="text-xs text-slate-500">Royal Blue &amp; Silver flyer</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => startNewPoster('mission_reading', 'tpl-mission-reading')}
              className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] text-[#0754C8] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#06133D]">SDA Mission Reading</p>
                <p className="text-xs text-slate-500">Story blocks &amp; offering</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => startNewPoster('mentorship_meeting', 'tpl-mentorship-meeting')}
              className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#0754C8] text-[#F4C542] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#06133D]">Mentorship Meeting</p>
                <p className="text-xs text-slate-500">Curved split &amp; facilitator</p>
              </div>
            </button>
          </div>

          {/* 1-Click Programme Draft Starters */}
          <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#0754C8]" />
              <div>
                <h3 className="text-sm font-bold text-[#06133D]">
                  1-Click Programme Draft Starters
                </h3>
                <p className="text-xs text-slate-500">
                  Pre-structured Seventh Day Fellowship programme templates to draft any Sabbath,
                  ordinance, prayer altar, or special day in seconds.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PROGRAMME_STARTERS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    startFromPreset(st.title, st.category, st.templateId, st.data)
                  }
                  className="p-3.5 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] hover:bg-[#EAF3FF] hover:border-[#0754C8] text-left transition flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#06133D]">{st.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#071B57] text-[#F4C542] text-[10px] font-bold shrink-0">
                      {st.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">{st.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

          <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0754C8]" />
                <div>
                  <h3 className="text-sm font-bold text-[#06133D]">
                    Sabbath Programme Templates — Standard &amp; Advanced (1080×1920)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Launch Combined Royal Blue &amp; Gold, Harvest Emerald, Daytime Sky Blue, or advanced multi-session Sabbath layouts.
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EAF3FF] text-[#0754C8] text-[11px] font-bold">
                {sabbathTemplates.length} Sabbath Styles
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {sabbathTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-3 rounded-xl border border-[#C5CEDB] bg-[#F8FAFF] hover:bg-[#EAF3FF] hover:border-[#0754C8] text-left transition flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className="w-8 h-8 rounded-lg shrink-0 border border-white/60 shadow-xs mt-0.5"
                      style={{ backgroundColor: tpl.surfaceSwatch }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#06133D] line-clamp-1">
                        {tpl.name}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {tpl.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1 border-t border-[#C5CEDB]/60">
                    <button
                      type="button"
                      onClick={() => setPreviewTpl(tpl)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[#071B57] text-[11px] font-bold inline-flex items-center gap-1 transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#0754C8]" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => startNewPoster('sabbath_programme', tpl.id)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0754C8] hover:bg-[#071B57] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#F4C542]" />
                      Choose &amp; Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {previewTpl && (() => {
            const idx = sabbathTemplates.findIndex((t) => t.id === previewTpl.id);
            const dim = DIMENSION_PRESETS[previewTpl.recommendedDimensions];
            const sample = getInitialFormData(previewTpl.category);
            const auto = runAutoLayoutEngine(previewTpl.category, sample, dim, previewTpl.id);
            const scale = Math.min(400 / dim.width, 640 / dim.height);
            const prevTpl = idx > 0 ? sabbathTemplates[idx - 1] : null;
            const nextTpl = idx >= 0 && idx < sabbathTemplates.length - 1 ? sabbathTemplates[idx + 1] : null;

            return (
              <div className="fixed inset-0 z-50 bg-[#06133D]/75 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border border-[#C5CEDB] shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-7 bg-[#EDF2FA] p-5 flex items-center justify-center relative">
                    {prevTpl && (
                      <button
                        type="button"
                        onClick={() => setPreviewTpl(prevTpl)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#C5CEDB] shadow flex items-center justify-center hover:bg-[#0754C8] hover:text-white"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}
                    <div
                      style={{
                        width: Math.round(dim.width * scale),
                        height: Math.round(dim.height * scale),
                      }}
                      className="rounded-xl overflow-hidden shadow-xl bg-white"
                    >
                      <div
                        style={{
                          width: dim.width,
                          transform: `scale(${scale})`,
                          transformOrigin: 'top left',
                        }}
                      >
                        <PosterRenderer
                          category={previewTpl.category}
                          layoutVariant={previewTpl.layoutVariant}
                          dimensions={dim}
                          formData={sample}
                          editorConfig={previewTpl.defaultConfig}
                          autoLayout={auto}
                          officialLogoUrl={churchSettings.officialLogoUrl}
                          churchName={churchSettings.churchName}
                        />
                      </div>
                    </div>
                    {nextTpl && (
                      <button
                        type="button"
                        onClick={() => setPreviewTpl(nextTpl)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#C5CEDB] shadow flex items-center justify-center hover:bg-[#0754C8] hover:text-white"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                  <div className="md:col-span-5 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-base font-extrabold text-[#06133D]">
                          {previewTpl.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setPreviewTpl(null)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {previewTpl.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#EAF3FF] text-[#0754C8] text-[11px] font-bold">
                          {dim.width}×{dim.height}
                        </span>
                        {previewTpl.tags.map((t) => (
                          <span key={t} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = previewTpl;
                        setPreviewTpl(null);
                        startNewPoster('sabbath_programme', chosen.id);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <Sparkles className="w-4 h-4 text-[#F4C542]" />
                      Choose &amp; Edit This Template
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          <ChurchEventsCalendar
            allowedCategories={[
              'sabbath_programme',
              'divine_service',
              'lesson_discussion',
              'mission_reading',
              'mentorship_meeting',
            ]}
            title="Sabbath & Programme Calendar"
            subtitle="Track every Sabbath service date or click a calendar day to draft a pre-dated Sabbath Programme or Divine Service."
          />

          <SavedDesignsView
        title="Programme & Ministry Archive"
        subtitle="Manage Combined Sabbath Programmes, Divine Services, Lesson Discussions, Mission Readings & Mentorship Meetings."
        allowedCategories={[
          'sabbath_programme',
          'divine_service',
          'lesson_discussion',
          'mission_reading',
          'mentorship_meeting',
        ]}
      />
    </div>
  );
};
