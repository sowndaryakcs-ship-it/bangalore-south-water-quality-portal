import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { FirebasePortalProvider } from '../context/FirebasePortalContext';
import { LocationProvider } from '../context/LocationContext';
import { StandalonePageHeader } from '../components/StandalonePageHeader';
import { StandalonePageFooter } from '../components/StandalonePageFooter';
import { LocationFocusBar } from '../components/LocationFocusBar';
import { MyLocationSpotlight } from '../components/MyLocationSpotlight';
import { InteractiveWaterBackdrop } from '../components/InteractiveWaterBackdrop';
import { WaterKnowledgeHub } from '../components/WaterKnowledgeHub';
import '../index.css';

function AwarenessStandaloneApp() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = `${t.nav.awareness} — ${t.brandTitle}`;
  }, [t]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="subtle" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <StandalonePageHeader pageTitle={t.nav.awareness} pageSubtitle={t.regionTag} />
        <LocationFocusBar />
        <main className="flex-1">
          <section className="border-b border-[#B7DCF4] bg-[#EBF6FE]/88 backdrop-blur-[2px]">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
              <p className="text-xs font-medium text-[#0F766E]">{t.awarenessPage.kicker}</p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                {t.awarenessPage.heading}
              </h1>
              <p className="mt-2.5 max-w-3xl text-sm sm:text-base leading-relaxed text-[#3B526E]">
                {t.awarenessPage.intro}
              </p>
            </div>
          </section>

          <MyLocationSpotlight contextPage="awareness" />
          <div className="pt-6 pb-12">
            <WaterKnowledgeHub />
          </div>
        </main>
        <StandalonePageFooter pageTitle={t.nav.awareness} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <FirebasePortalProvider>
        <LocationProvider>
          <AwarenessStandaloneApp />
        </LocationProvider>
      </FirebasePortalProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
