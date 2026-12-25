import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { FirebasePortalProvider } from '../context/FirebasePortalContext';
import { StandalonePageHeader, returnToHomePage } from '../components/StandalonePageHeader';
import { StandalonePageFooter } from '../components/StandalonePageFooter';
import { InteractiveWaterBackdrop } from '../components/InteractiveWaterBackdrop';
import { AwarenessAboutSection } from '../components/AwarenessAboutSection';
import '../index.css';

function AboutStandaloneApp() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = `${t.nav.about} — ${t.brandTitle}`;
  }, [t]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="subtle" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <StandalonePageHeader pageTitle={t.nav.about} pageSubtitle={t.regionTag} />
        <main className="flex-1 pb-10">
          <AwarenessAboutSection onBackToHome={returnToHomePage} hideInlineBackButton />
        </main>
        <StandalonePageFooter pageTitle={t.nav.about} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <AboutStandaloneApp />
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
