import type * as React from 'react';
import { AuthView } from './components/auth/AuthView';
import { BrandLogo, ToastContainer } from './components/common/UI';
import { DashboardView } from './components/dashboard/DashboardView';
import { AppShell } from './components/layout/AppShell';
import { AnnouncementManagement } from './components/modules/AnnouncementManagement';
import { AppreciationReports } from './components/modules/AppreciationReports';
import { MediaLibraryView } from './components/modules/MediaLibraryView';
import { ProgrammeManagement } from './components/modules/ProgrammeManagement';
import { PublicPosterView } from './components/modules/PublicPosterView';
import { SavedDesignsView } from './components/modules/SavedDesignsView';
import { SettingsBrandingView } from './components/modules/SettingsBrandingView';
import { UserManagementView } from './components/modules/UserManagementView';
import { PosterStudio } from './components/studio/PosterStudio';
import { TemplateLibraryView } from './components/templates/TemplateLibraryView';
import { PortalProvider, usePortal } from './context/PortalContext';

const PortalRouter: React.FC = () => {
  const { user, authLoading, dataLoading, activeSection, churchSettings, publicViewSlug } =
    usePortal();

  if (publicViewSlug) {
    return <PublicPosterView slug={publicViewSlug} />;
  }

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen bg-[#EAF3FF] flex flex-col items-center justify-center p-6">
        <BrandLogo
          logoUrl={churchSettings.officialLogoUrl}
          churchName={churchSettings.churchName}
          size="lg"
          className="animate-pulse"
        />
        <p className="mt-4 text-sm font-bold text-[#071B57]">
          Loading {churchSettings.churchName} Portal...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'studio':
        return <PosterStudio />;
      case 'templates':
        return <TemplateLibraryView />;
      case 'programmes':
        return <ProgrammeManagement />;
      case 'announcements':
        return <AnnouncementManagement />;
      case 'appreciation_reports':
        return <AppreciationReports />;
      case 'saved_designs':
        return <SavedDesignsView />;
      case 'media':
        return <MediaLibraryView />;
      case 'users':
        return <UserManagementView />;
      case 'settings':
        return <SettingsBrandingView />;
      default:
        return <DashboardView />;
    }
  };

  return <AppShell>{renderSection()}</AppShell>;
};

export function App() {
  return (
    <PortalProvider>
      <PortalRouter />
      <ToastContainer />
    </PortalProvider>
  );
}

export default App;
