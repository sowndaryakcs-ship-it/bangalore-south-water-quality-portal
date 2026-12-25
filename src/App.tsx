import { useEffect, useCallback } from 'react';
import { Map, Flag, BookOpen, Droplets, ArrowRight } from 'lucide-react';
import { Navbar, PageRoute } from './components/Navbar';
import { LocationFocusBar } from './components/LocationFocusBar';
import { HeroSection } from './components/HeroSection';
import { MyLocationSpotlight } from './components/MyLocationSpotlight';
import { DashboardOverview } from './components/DashboardOverview';
import { WaterQualityAlerts } from './components/WaterQualityAlerts';
import { InteractiveWaterBackdrop } from './components/InteractiveWaterBackdrop';
import { Footer } from './components/Footer';
import { useLanguage } from './i18n/LanguageContext';
import { useFirebasePortal } from './context/FirebasePortalContext';
import { useUserLocation } from './context/LocationContext';

const PAGE_URLS: Record<PageRoute, string> = {
  home: '/',
  explorer: '/area-explorer.html',
  awareness: '/awareness.html',
  complaint: '/raise-complaint.html',
  about: '/about.html',
};

export default function App() {
  const { t } = useLanguage();
  const { localities, complaints, observations, advisories } = useFirebasePortal();
  const { activeLocality } = useUserLocation();

  // Redirect any legacy hash URLs to their dedicated standalone webpages
  useEffect(() => {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    if (hash === 'area-explorer' || hash === 'explorer' || hash === 'map') {
      window.location.replace(PAGE_URLS.explorer);
    } else if (hash === 'awareness' || hash === 'knowledge') {
      window.location.replace(PAGE_URLS.awareness);
    } else if (hash === 'raise-complaint' || hash === 'complaint' || hash === 'report') {
      window.location.replace(PAGE_URLS.complaint);
    } else if (hash === 'about') {
      window.location.replace(PAGE_URLS.about);
    }
  }, []);

  useEffect(() => {
    document.title = `${t.brandTitle} — ${t.tagline}`;
  }, [t]);

  // Real browser redirect to each dedicated standalone webpage
  // Pressing browser Back from any subpage natively returns straight to Home (/)
  const navigateToPage = useCallback((page: PageRoute) => {
    if (page === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.assign(PAGE_URLS[page]);
  }, []);

  const handleOpenLocalityInExplorer = useCallback((localityId: string) => {
    window.location.assign(`${PAGE_URLS.explorer}?locality=${encodeURIComponent(localityId)}`);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#DCF0FC] text-[#0B1F3A]">
      <InteractiveWaterBackdrop intensity="medium" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar currentPage="home" onNavigatePage={navigateToPage} />
        <LocationFocusBar />

        <main className="flex-1">
          <HeroSection
            localities={localities}
            onSelectLocalityAndExplore={handleOpenLocalityInExplorer}
            onOpenExplorer={() => navigateToPage('explorer')}
          />

          <MyLocationSpotlight
            contextPage="home"
            onOpenExplorer={handleOpenLocalityInExplorer}
          />

          <DashboardOverview
            localities={localities}
            reportedIssuesCount={complaints.length}
            liveObservationsCount={observations.length}
            selectedLocalityId={activeLocality.id}
            onSelectLocality={handleOpenLocalityInExplorer}
          />

          <WaterQualityAlerts
            alerts={advisories}
            localities={localities}
            onCheckAffectedArea={handleOpenLocalityInExplorer}
          />

          {/* Direct Redirect Cards to Each Dedicated Standalone Webpage */}
          <section className="border-t border-[#B7DCF4] bg-[#EBF6FE]/88 backdrop-blur-[2px] py-14 lg:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                  {t.quickPortalCards.heading}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#3B526E]">
                  {t.quickPortalCards.sub}
                </p>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href={PAGE_URLS.explorer}
                  className="group flex flex-col justify-between rounded-2xl border border-[#B7DCF4] bg-white/95 p-6 text-left transition-all duration-150 hover:border-[#0D9488] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,148,136,0.10)]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F5] text-[#0F766E]">
                      <Map className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                      {t.quickPortalCards.explorerTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475E7B]">
                      {t.quickPortalCards.explorerDesc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] group-hover:text-[#0B1F3A]">
                    <span>{t.quickPortalCards.explorerCta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>

                <a
                  href={PAGE_URLS.awareness}
                  className="group flex flex-col justify-between rounded-2xl border border-[#B7DCF4] bg-white/95 p-6 text-left transition-all duration-150 hover:border-[#0D9488] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,148,136,0.10)]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F5] text-[#0F766E]">
                      <Droplets className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                      {t.quickPortalCards.awarenessTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475E7B]">
                      {t.quickPortalCards.awarenessDesc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] group-hover:text-[#0B1F3A]">
                    <span>{t.quickPortalCards.awarenessCta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>

                <a
                  href={PAGE_URLS.complaint}
                  className="group flex flex-col justify-between rounded-2xl border border-[#B7DCF4] bg-white/95 p-6 text-left transition-all duration-150 hover:border-[#0D9488] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,148,136,0.10)]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F5] text-[#0F766E]">
                      <Flag className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                      {t.quickPortalCards.complaintTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475E7B]">
                      {t.quickPortalCards.complaintDesc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] group-hover:text-[#0B1F3A]">
                    <span>{t.quickPortalCards.complaintCta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>

                <a
                  href={PAGE_URLS.about}
                  className="group flex flex-col justify-between rounded-2xl border border-[#B7DCF4] bg-white/95 p-6 text-left transition-all duration-150 hover:border-[#0D9488] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(13,148,136,0.10)]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F5] text-[#0F766E]">
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                      {t.quickPortalCards.aboutTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475E7B]">
                      {t.quickPortalCards.aboutDesc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] group-hover:text-[#0B1F3A]">
                    <span>{t.quickPortalCards.aboutCta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              </div>
            </div>
          </section>
        </main>

        <Footer onNavigatePage={navigateToPage} />
      </div>
    </div>
  );
}
