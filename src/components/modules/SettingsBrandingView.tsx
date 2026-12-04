import type * as React from 'react';
import { useEffect, useState } from 'react';
import { Download, RotateCcw, Save, Shield } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BRAND_COLORS } from '../../data/constants';
import { OFFICIAL_SDF_LOGO_URL } from '../../data/sampleData';
import type { ChurchSettings } from '../../types';
import { downloadLogoPng, recolorLogoImage } from '../../utils/logoRecolor';
import { BrandLogo } from '../common/UI';
import { PhotoUploadField } from '../studio/PhotoUploadField';

export const SettingsBrandingView: React.FC = () => {
  const {
    churchSettings,
    permissions,
    updateChurchSettings,
  } = usePortal();
  const [form, setForm] = useState<ChurchSettings>(churchSettings);
  const [saving, setSaving] = useState(false);
  const [logoTint, setLogoTint] = useState('#0754C8');
  const [logoAccent, setLogoAccent] = useState('#F4C542');
  const [logoTransp, setLogoTransp] = useState(true);
  const [logoPreview, setLogoPreview] = useState(churchSettings.officialLogoUrl);
  const [sourceLogo] = useState(churchSettings.officialLogoUrl);

  useEffect(() => {
    let active = true;
    recolorLogoImage(form.officialLogoUrl || OFFICIAL_SDF_LOGO_URL, {
      tintColor: logoTint,
      accentColor: logoAccent,
      transparentBg: logoTransp,
      recolor: true,
    })
      .then((res) => {
        if (active) setLogoPreview(res);
      })
      .catch(() => {
        if (active) setLogoPreview(form.officialLogoUrl);
      });
    return () => {
      active = false;
    };
  }, [form.officialLogoUrl, logoTint, logoAccent, logoTransp]);

  if (!permissions.canManageBranding) {
    return (
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-8 text-center">
        <Shield className="w-8 h-8 text-[#0754C8] mx-auto mb-2" />
        <h3 className="text-base font-bold text-[#06133D]">Administrator Access Required</h3>
        <p className="text-xs text-slate-600 mt-1">
          Only Administrators can modify official Seventh Day Fellowship branding and settings.
        </p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateChurchSettings(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#C5CEDB] p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <BrandLogo
              logoUrl={form.officialLogoUrl}
              churchName={form.churchName}
              size="lg"
            />
            <div>
              <h2 className="text-lg font-bold text-[#06133D]">
                Official Church Branding &amp; Settings
              </h2>
              <p className="text-xs text-slate-500">
                Updates apply immediately across the portal header and every generated poster.
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4 text-[#F4C542]" />
            <span>{saving ? 'Saving...' : 'Save Branding'}</span>
          </button>
        </div>

        <PhotoUploadField
          label="Official Seventh Day Fellowship Logo"
          value={form.officialLogoUrl}
          mediaCategory="church_logo"
          onChange={(url) =>
            setForm({ ...form, officialLogoUrl: url || OFFICIAL_SDF_LOGO_URL })
          }
          helperText="Using your official Seventh Day Fellowship (Worship • Grow • Serve) logo."
        />

        {/* Interactive Logo Color Customizer & Downloader */}
        <div className="p-4 rounded-2xl border border-[#C5CEDB] bg-[#F8FAFF] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-[#071B57]">
                Logo Color Customizer &amp; PNG Download
              </h3>
              <p className="text-[11px] text-slate-600">
                Change the logo colors to match any theme, remove white background, apply across the portal, or download as PNG.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, officialLogoUrl: logoPreview })}
                className="px-3 py-1.5 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-[11px] font-bold transition"
              >
                Use This Color Logo
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, officialLogoUrl: sourceLogo || OFFICIAL_SDF_LOGO_URL })}
                className="px-2.5 py-1.5 rounded-xl border border-[#C5CEDB] bg-white hover:bg-slate-100 text-[#071B57] text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Original</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadLogoPng(
                    sourceLogo || OFFICIAL_SDF_LOGO_URL,
                    {
                      tintColor: logoTint,
                      accentColor: logoAccent,
                      transparentBg: logoTransp,
                      recolor: true,
                    },
                    `${form.churchName}-recolored-logo`
                  )
                }
                className="px-3 py-1.5 rounded-xl bg-[#071B57] hover:bg-[#06133D] text-[#F4C542] text-[11px] font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="w-20 h-20 rounded-2xl border border-[#C5CEDB] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:8px_8px] bg-[#071B57]/10 p-1.5 flex items-center justify-center shrink-0">
              <img src={logoPreview} alt="Recolored Logo Preview" className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'Royal Blue', primary: '#0754C8', accent: '#F4C542' },
                  { label: 'Crown Gold', primary: '#F4C542', accent: '#FFFFFF' },
                  { label: 'Emerald Revival', primary: '#0D4A3E', accent: '#F4C542' },
                  { label: 'Imperial Burgundy', primary: '#5B1131', accent: '#F4C542' },
                  { label: 'Broadcast Teal', primary: '#0B5C7A', accent: '#25F4EE' },
                  { label: 'Pure White', primary: '#FFFFFF', accent: '#F4C542' },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setLogoTint(p.primary);
                      setLogoAccent(p.accent);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#C5CEDB] bg-white hover:bg-[#EAF3FF] text-[10px] font-bold text-[#06133D]"
                  >
                    <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: p.primary }} />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[11px]">
                <label className="inline-flex items-center gap-1.5 font-semibold text-[#071B57]">
                  <span>Primary Color:</span>
                  <input
                    type="color"
                    value={logoTint}
                    onChange={(e) => setLogoTint(e.target.value)}
                    className="w-7 h-7 rounded border border-[#C5CEDB] cursor-pointer"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold text-[#071B57]">
                  <span>Accent Detail:</span>
                  <input
                    type="color"
                    value={logoAccent}
                    onChange={(e) => setLogoAccent(e.target.value)}
                    className="w-7 h-7 rounded border border-[#C5CEDB] cursor-pointer"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold text-[#071B57] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={logoTransp}
                    onChange={(e) => setLogoTransp(e.target.checked)}
                    className="accent-[#0754C8]"
                  />
                  <span>Transparent Background</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#071B57] mb-1">
              Church / Ministry Name
            </label>
            <input
              type="text"
              required
              value={form.churchName}
              onChange={(e) => setForm({ ...form, churchName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#071B57] mb-1">
              TikTok / Social Handle
            </label>
            <input
              type="text"
              value={form.websiteOrHandle}
              onChange={(e) => setForm({ ...form, websiteOrHandle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#071B57] mb-1">
              Ministry Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#071B57] mb-1">
              Default Live Broadcast Platform
            </label>
            <input
              type="text"
              value={form.primaryPlatform}
              onChange={(e) => setForm({ ...form, primaryPlatform: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#071B57] mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#C5CEDB] text-sm"
            />
          </div>
        </div>

        <label className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFF] border border-[#C5CEDB] cursor-pointer">
          <div>
            <p className="text-xs font-bold text-[#071B57]">Enable Public Share Links</p>
            <p className="text-[11px] text-slate-600">
              Allow team members to copy public read-only links for approved posters.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.allowPublicShareLinks}
            onChange={(e) =>
              setForm({ ...form, allowPublicShareLinks: e.target.checked })
            }
            className="w-4 h-4 accent-[#0754C8]"
          />
        </label>
      </form>

      {/* Official Palette Reference */}
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 shadow-xs">
        <h3 className="text-sm font-bold text-[#06133D] mb-3">
          Brand Color System (Seventh Day Fellowship)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { name: 'Royal Blue', hex: BRAND_COLORS.royalBlue },
            { name: 'Deep Navy', hex: BRAND_COLORS.deepNavy },
            { name: 'Midnight Blue', hex: BRAND_COLORS.midnightBlue },
            { name: 'Gold Accent', hex: BRAND_COLORS.goldAccent },
            { name: 'Silver', hex: BRAND_COLORS.silver },
            { name: 'Light Blue', hex: BRAND_COLORS.lightBlue },
            { name: 'Emerald Revival', hex: BRAND_COLORS.emeraldDeep },
            { name: 'Royal Burgundy', hex: BRAND_COLORS.burgundyRoyal },
            { name: 'Broadcast Teal', hex: BRAND_COLORS.tealBroadcast },
            { name: 'White', hex: BRAND_COLORS.white },
          ].map((c) => (
            <div key={c.name} className="rounded-xl border border-[#C5CEDB] p-2 bg-[#F8FAFF]">
              <div
                className="h-9 rounded-lg border border-slate-200 mb-1.5"
                style={{ backgroundColor: c.hex }}
              />
              <p className="text-[11px] font-bold text-[#06133D]">{c.name}</p>
              <p className="text-[10px] text-slate-500 font-mono">{c.hex}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
