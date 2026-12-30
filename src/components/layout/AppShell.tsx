import type * as React from 'react';
import { useEffect, useState, useTransition } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronRight,
  FolderHeart,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  Settings,
  ShieldCheck,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { NavSection } from '../../types';
import { BrandLogo } from '../common/UI';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'studio', label: 'Poster Creation Studio', icon: Palette },
  { id: 'templates', label: 'Template Library', icon: LayoutTemplate },
  { id: 'programmes', label: 'Programme Management', icon: CalendarDays },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'appreciation_reports', label: 'Appreciation & Reports', icon: BarChart3 },
  { id: 'saved_designs', label: 'Saved Designs', icon: FolderHeart },
  { id: 'media', label: 'Media & Image Gallery', icon: ImageIcon },
  { id: 'countdown', label: 'New Year 2027 Countdown', icon: Timer },
  { id: 'users', label: 'User Management', icon: Users, adminOnly: true },
  { id: 'settings', label: 'Settings & Branding', icon: Settings, adminOnly: true },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    permissions,
    activeSection,
    setActiveSection,
    churchSettings,
    backendMode,
    loginAsDemoRole,
    logout,
    startNewPoster,
  } = usePortal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(activeSection === 'studio');
  const [pendingNavSection, setPendingNavSection] = useState<NavSection | null>(null);
  const [isNavigationPending, startNavigationTransition] = useTransition();

  useEffect(() => {
    setSidebarHidden(activeSection === 'studio');
  }, [activeSection]);

  useEffect(() => {
    if (pendingNavSection === activeSection) {
      setPendingNavSection(null);
    }
  }, [activeSection, pendingNavSection]);

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !permissions.canManageUsers) return false;
    return true;
  });

  const handleNav = (id: NavSection) => {
    setPendingNavSection(id);
    startNavigationTransition(() => setActiveSection(id));
    setMobileOpen(false);
  };

  const selectedSection = pendingNavSection ?? activeSection;

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#C5CEDB]">
      {/* Brand Header */}
      <div className="p-5 bg-gradient-to-br from-[#0754C8] to-[#071B57] text-white">
        <div className="flex items-center gap-3">
          <BrandLogo
            logoUrl={churchSettings.officialLogoUrl}
            churchName={churchSettings.churchName}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4C542]">
              Design &amp; Media
            </p>
            <h1 className="text-sm font-bold truncate">{churchSettings.churchName}</h1>
          </div>
        </div>
      </div>

      {/* Primary Quick Create */}
      {permissions.canCreatePoster && (
        <div className="p-4 border-b border-[#EAF3FF]">
          <button
            type="button"
            onClick={() => {
              startNewPoster('divine_service');
              setMobileOpen(false);
            }}
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Palette className="w-4 h-4 text-[#F4C542]" />
            <span>New Poster in Studio</span>
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-busy={isNavigationPending}>
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = selectedSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-[#EAF3FF] text-[#0754C8] border border-[#0754C8]/25 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#06133D]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#0754C8]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-[#0754C8] shrink-0" />}
            </button>
          );
        })}
      </nav>

      {/* User & Mode Footer */}
      <div className="p-3.5 border-t border-[#C5CEDB]/70 bg-[#F8FAFF]">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="w-9 h-9 rounded-full bg-[#071B57] text-white flex items-center justify-center text-xs font-bold shrink-0 ring-2 ring-[#F4C542]/60">
            {user?.displayName.slice(0, 2).toUpperCase() ?? 'SF'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#06133D] truncate">{user?.displayName}</p>
            <p className="text-[11px] text-[#0754C8] font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              {user?.role.replace('_', ' ')}
            </p>
          </div>
        </div>

        {backendMode === 'demo' && (
          <div className="mb-2.5">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Demo Role Switcher
            </label>
            <select
              value={user?.role ?? 'ADMIN'}
              onChange={(e) =>
                loginAsDemoRole(e.target.value as 'ADMIN' | 'MEDIA_TEAM' | 'VIEWER')
              }
              className="w-full text-xs rounded-lg border border-[#C5CEDB] bg-white px-2.5 py-1.5 font-medium text-[#06133D] focus:outline-none focus:ring-2 focus:ring-[#0754C8]"
            >
              <option value="ADMIN">Admin (Full Access)</option>
              <option value="MEDIA_TEAM">Media Team (Creator)</option>
              <option value="VIEWER">Viewer (Read &amp; Download)</option>
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={logout}
          className="w-full py-2 px-3 rounded-xl border border-[#C5CEDB] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-xs font-semibold text-slate-600 flex items-center justify-center gap-2 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  const currentNavLabel =
    NAV_ITEMS.find((n) => n.id === selectedSection)?.label ?? 'Portal';

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] text-[#06133D]">
      {/* Desktop Sidebar (auto-hides in Poster Creation Studio for maximum form space) */}
      {!sidebarHidden && (
        <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
          {SidebarContent}
        </aside>
      )}

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#06133D]/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-lg bg-white/15 text-white"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#C5CEDB] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {isNavigationPending && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-0.5 animate-pulse bg-gradient-to-r from-[#0754C8] via-[#F4C542] to-[#0754C8]"
            />
          )}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#C5CEDB] text-[#071B57] hover:bg-[#EAF3FF]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarHidden((prev) => !prev)}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF] text-xs font-bold transition shrink-0"
              aria-label={sidebarHidden ? 'Show navigation sidebar' : 'Hide navigation sidebar'}
              title={sidebarHidden ? 'Show sidebar' : 'Hide sidebar for more space'}
            >
              {sidebarHidden ? (
                <>
                  <PanelLeftOpen className="w-4 h-4 text-[#0754C8]" />
                  <span>Menu</span>
                </>
              ) : (
                <PanelLeftClose className="w-4 h-4 text-[#0754C8]" />
              )}
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#06133D] truncate">
                  {currentNavLabel}
                </h2>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    backendMode !== 'demo'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-[#EAF3FF] text-[#0754C8] border-[#C5CEDB]'
                  }`}
                >
                  {backendMode === 'supabase'
                    ? 'Supabase Connected'
                    : backendMode === 'firebase'
                    ? 'Firebase Connected'
                    : 'Local Demo Mode'}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block truncate">
                {churchSettings.churchName} • {churchSettings.websiteOrHandle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {permissions.canCreatePoster && activeSection !== 'studio' && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startNewPoster('sabbath_programme')}
                  className="px-3 py-1.5 rounded-xl bg-[#EAF3FF] hover:bg-[#DCEAFF] text-[#0754C8] text-xs font-semibold flex items-center gap-1.5 border border-[#C5CEDB] transition"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Sabbath Prog.</span>
                </button>
                <button
                  type="button"
                  onClick={() => startNewPoster('appreciation')}
                  className="px-3 py-1.5 rounded-xl bg-[#EAF3FF] hover:bg-[#DCEAFF] text-[#0754C8] text-xs font-semibold flex items-center gap-1.5 border border-[#C5CEDB] transition"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Appreciation</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main
          className={`flex-1 w-full mx-auto ${
            activeSection === 'studio'
              ? 'p-3 sm:p-4 lg:px-5 lg:py-4 max-w-full'
              : 'p-4 sm:p-6 lg:p-8 max-w-[1600px]'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
