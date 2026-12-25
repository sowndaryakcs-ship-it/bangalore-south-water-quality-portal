import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { FirebasePortalProvider, useFirebasePortal } from '../context/FirebasePortalContext';
import { LocationProvider, useUserLocation } from '../context/LocationContext';
import { StandalonePageHeader, returnToHomePage } from '../components/StandalonePageHeader';
import { StandalonePageFooter } from '../components/StandalonePageFooter';
import { LocationFocusBar } from '../components/LocationFocusBar';
import { InteractiveWaterBackdrop } from '../components/InteractiveWaterBackdrop';
import { ReportIssueSection } from '../components/ReportIssueSection';
import '../index.css';

function RaiseComplaintStandaloneApp() {
  const { t } = useLanguage();
  const { localities } = useFirebasePortal();
  const { userLocation } = useUserLocation();

  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('locality');
  const prefilledLocalityId =
    fromQuery && localities.some((l) => l.id === fromQuery)
      ? fromQuery
      : userLocation && localities.some((l) => l.id === userLocation.localityId)
        ? userLocation.localityId
        : localities[0].id;

  useEffect(() => {
    document.title = `${t.nav.complaint} — ${t.brandTitle}`;
  }, [t]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="subtle" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <StandalonePageHeader pageTitle={t.nav.complaint} pageSubtitle={t.regionTag} />
        <LocationFocusBar />
        <main className="flex-1">
          <ReportIssueSection
            localities={localities}
            prefilledLocalityId={prefilledLocalityId}
            onBackToHome={returnToHomePage}
            hideInlineBackButton
          />
        </main>
        <StandalonePageFooter pageTitle={t.nav.complaint} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <LocationProvider>
          <RaiseComplaintStandaloneApp />
        </LocationProvider>
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
