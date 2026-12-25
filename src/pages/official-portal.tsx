import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { FirebasePortalProvider } from '../context/FirebasePortalContext';
import { LocationProvider } from '../context/LocationContext';
import { StandalonePageHeader } from '../components/StandalonePageHeader';
import { StandalonePageFooter } from '../components/StandalonePageFooter';
import { InteractiveWaterBackdrop } from '../components/InteractiveWaterBackdrop';
import { OfficialAdminPortal } from '../components/OfficialAdminPortal';
import '../index.css';

function OfficialPortalStandaloneApp() {
  const { lang, t } = useLanguage();

  const pageTitle = lang === 'kn' ? 'ಆಡಳಿತಗಾರರ ಪೋರ್ಟಲ್' : 'Administrator Desk';

  useEffect(() => {
    document.title = `${pageTitle} — ${t.brandTitle}`;
  }, [pageTitle, t]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="subtle" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <StandalonePageHeader
          pageTitle={pageTitle}
          pageSubtitle={
            lang === 'kn'
              ? 'ತಂಡದ ಸದಸ್ಯರಿಗೆ ಮಾತ್ರ — ದೂರು ಪರಿಶೀಲನೆ ಮತ್ತು ಪರಿಹಾರ'
              : 'Team Members Only — Complaint Resolution & Portal Oversight'
          }
        />
        <main className="flex-1">
          <OfficialAdminPortal />
        </main>
        <StandalonePageFooter pageTitle={pageTitle} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <LocationProvider>
          <OfficialPortalStandaloneApp />
        </LocationProvider>
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
