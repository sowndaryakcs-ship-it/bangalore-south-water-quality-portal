import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { FirebasePortalProvider, useFirebasePortal } from '../context/FirebasePortalContext';
import { LocationProvider, useUserLocation } from '../context/LocationContext';
import { StandalonePageHeader, returnToHomePage } from '../components/StandalonePageHeader';
import { StandalonePageFooter } from '../components/StandalonePageFooter';
import { LocationFocusBar } from '../components/LocationFocusBar';
import { InteractiveWaterBackdrop } from '../components/InteractiveWaterBackdrop';
import { AreaExplorerPage } from '../components/AreaExplorerPage';
import '../index.css';

function AreaExplorerStandaloneApp() {
  const { t } = useLanguage();
  const { localities } = useFirebasePortal();
  const { userLocation } = useUserLocation();

  const [selectedLocalityId, setSelectedLocalityId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('locality');
    if (fromQuery && localities.some((l) => l.id === fromQuery)) {
      return fromQuery;
    }
    if (userLocation && localities.some((l) => l.id === userLocation.localityId)) {
      return userLocation.localityId;
    }
    return localities[0].id;
  });

  // Whenever the user newly detects or changes their specific location via LocationFocusBar, jump right to it!
  useEffect(() => {
    if (userLocation && localities.some((l) => l.id === userLocation.localityId)) {
      setSelectedLocalityId(userLocation.localityId);
    }
  }, [userLocation, localities]);

  useEffect(() => {
    document.title = `${t.nav.explorer} — ${t.brandTitle}`;
  }, [t]);

  const handleSelectLocality = (localityId: string) => {
    setSelectedLocalityId(localityId);
    const url = new URL(window.location.href);
    url.searchParams.set('locality', localityId);
    window.history.replaceState(null, '', url.toString());
  };

  // Replace current history entry so pressing browser Back from Raise a Complaint STILL returns to Home
  const handleRaiseComplaintForLocality = (localityId: string) => {
    window.location.replace(`/raise-complaint.html?locality=${encodeURIComponent(localityId)}`);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="subtle" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <StandalonePageHeader pageTitle={t.nav.explorer} pageSubtitle={t.regionTag} />
        <LocationFocusBar onLocalityChanged={handleSelectLocality} />
        <main className="flex-1">
          <AreaExplorerPage
            localities={localities}
            selectedLocalityId={selectedLocalityId}
            onSelectLocality={handleSelectLocality}
            onRaiseComplaintForLocality={handleRaiseComplaintForLocality}
            onBackToHome={returnToHomePage}
            hideInlineBackButton
          />
        </main>
        <StandalonePageFooter pageTitle={t.nav.explorer} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <LocationProvider>
          <AreaExplorerStandaloneApp />
        </LocationProvider>
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
