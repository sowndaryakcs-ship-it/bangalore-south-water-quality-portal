import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ArrowRight,
  MapPin,
  Droplets,
  CloudRain,
  Thermometer,
  Waves,
} from 'lucide-react';
import { LocalityWaterData, getLocalityName, getStatusMeta } from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';

interface HeroSectionProps {
  localities: LocalityWaterData[];
  onSelectLocalityAndExplore: (localityId: string) => void;
  onOpenExplorer: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  localities,
  onSelectLocalityAndExplore,
  onOpenExplorer,
}) => {
  const { lang, t } = useLanguage();
  const { liveWeather } = useFirebasePortal();
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? localities.filter(
        (loc) =>
          loc.name.toLowerCase().includes(trimmed) ||
          loc.nameKn.includes(query.trim()) ||
          loc.cluster.toLowerCase().includes(trimmed) ||
          t.explorer.clusterLabels[loc.cluster].includes(query.trim()) ||
          loc.pincode.includes(trimmed)
      )
    : localities.slice(0, 6);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      setSearchNotice(null);
      onSelectLocalityAndExplore(localities[0].id);
      return;
    }
    const exactOrFirst =
      localities.find(
        (loc) => loc.name.toLowerCase() === trimmed || loc.nameKn === query.trim()
      ) || matches[0];
    if (exactOrFirst) {
      setSearchNotice(null);
      setDropdownOpen(false);
      onSelectLocalityAndExplore(exactOrFirst.id);
    } else {
      setSearchNotice(
        `${t.hero.searchNoMatchPrefix} "${query.trim()}". ${t.hero.searchNoMatchHint}`
      );
    }
  };

  const handlePickSuggestion = (loc: LocalityWaterData) => {
    setQuery(getLocalityName(loc, lang));
    setSearchNotice(null);
    setDropdownOpen(false);
    onSelectLocalityAndExplore(loc.id);
  };

  const runoffLabel = liveWeather
    ? liveWeather.runoffRisk === 'high'
      ? t.hero.runoffHigh
      : liveWeather.runoffRisk === 'moderate'
        ? t.hero.runoffModerate
        : t.hero.runoffLow
    : '';

  const runoffColor = liveWeather
    ? liveWeather.runoffRisk === 'high'
      ? 'text-[#B91C1C]'
      : liveWeather.runoffRisk === 'moderate'
        ? 'text-[#B45309]'
        : 'text-[#0F766E]'
    : 'text-[#0F766E]';

  return (
    <section className="relative bg-[#EBF6FE]/82 backdrop-blur-[2px] border-b border-[#B7DCF4]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Proposition & Locality Search */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#0F766E]">
              <span>{t.tagline}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-[#475E7B]">{t.regionTag}</span>
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.15rem,4vw,3.45rem)] font-bold leading-[1.12] tracking-tight text-[#0B1F3A] text-balance">
              {t.hero.heading}
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#3B526E]">
              {t.hero.subtitle}
            </p>

            {/* Locality Search Bar */}
            <div ref={containerRef} className="relative mt-8 max-w-xl">
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <label htmlFor="hero-locality-search" className="sr-only">
                    {t.hero.searchPlaceholder}
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#5D7491]"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-locality-search"
                    type="text"
                    value={query}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSearchNotice(null);
                      setDropdownOpen(true);
                    }}
                    placeholder={t.hero.searchPlaceholder}
                    autoComplete="off"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] pl-10 pr-4 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0F766E] active:bg-[#115E59] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
                >
                  <span>{t.hero.searchButton}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              {searchNotice && (
                <p role="alert" className="mt-2.5 text-xs font-medium text-[#B91C1C]">
                  {searchNotice}
                </p>
              )}

              {/* Autocomplete Suggestions Dropdown */}
              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label={t.hero.matchingLocalities}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_14px_34px_rgba(11,31,58,0.14)]"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-[#F4F9FC] px-4 py-2 text-xs text-[#475E7B]">
                    <span>
                      {trimmed
                        ? `${t.hero.matchingLocalities} (${matches.length})`
                        : t.hero.southLocalities}
                    </span>
                    <span>{t.hero.liveOrBaselineTag}</span>
                  </div>
                  {matches.length > 0 ? (
                    <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                      {matches.map((loc) => {
                        const meta = getStatusMeta(loc.status, t);
                        return (
                          <li key={loc.id}>
                            <button
                              type="button"
                              onClick={() => handlePickSuggestion(loc)}
                              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#EEF9FB] cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <MapPin
                                  className="h-4 w-4 shrink-0 text-[#5D7491]"
                                  aria-hidden="true"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold text-[#0B1F3A]">
                                    {getLocalityName(loc, lang)}
                                  </div>
                                  <div className="text-xs text-[#5D7491]">
                                    {t.explorer.clusterLabels[loc.cluster]} · {t.explorer.pinPrefix}{' '}
                                    {loc.pincode}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono text-xs text-[#3B526E] tabular-nums">
                                  {loc.tds} mg/L
                                </span>
                                <span className={`text-xs font-semibold ${meta.textColor}`}>
                                  {meta.shortLabel}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="px-4 py-5 text-sm text-[#475E7B]">{t.hero.noFilterMatch}</div>
                  )}
                </div>
              )}

              {/* Quick Locality Jump Links (Bangalore South Urban Only) */}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#475E7B]">
                <span className="font-medium text-[#0B1F3A]">{t.hero.quickLookup}</span>
                {['jayanagar', 'koramangala', 'jp-nagar', 'btm-layout', 'kudlu'].map((id) => {
                  const loc = localities.find((l) => l.id === id);
                  if (!loc) return null;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handlePickSuggestion(loc)}
                      className="text-[#0F766E] underline decoration-[#0F766E]/30 underline-offset-4 transition-colors hover:text-[#0B1F3A] hover:decoration-[#0B1F3A] cursor-pointer whitespace-nowrap"
                    >
                      {getLocalityName(loc, lang)}
                    </button>
                  );
                })}
                <span aria-hidden="true" className="text-slate-300">
                  |
                </span>
                <button
                  type="button"
                  onClick={onOpenExplorer}
                  className="font-semibold text-[#0B1F3A] transition-colors hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
                >
                  {t.hero.openExplorerLink}
                </button>
              </div>
            </div>

            {/* Real-Time Open-Meteo Bangalore South Urban Weather & Runoff Risk Strip */}
            {liveWeather && (
              <div className="mt-7 max-w-xl rounded-xl border border-[#CBE8EE] bg-[#F4FAFC] px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#0F766E]">
                  <span className="inline-flex items-center gap-1.5">
                    <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.hero.weatherLabel}</span>
                  </span>
                  <span className="font-mono font-normal text-[#5D7491] tabular-nums">
                    {t.hero.weatherUpdated} {liveWeather.fetchedAt}{' '}
                    {lang === 'kn' ? 'ಭಾರತೀಯ ಸಮಯ' : 'IST'}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-[#5D7491] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-[#5D7491]">{t.hero.weatherTemp}</p>
                      <p className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {liveWeather.temperatureC.toFixed(1)}°C
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#5D7491]">{t.hero.weatherHumidity}</p>
                    <p className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {liveWeather.humidityPct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#5D7491]">{t.hero.weatherRainToday}</p>
                    <p className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {liveWeather.todayRainMm} mm
                    </p>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Waves className="h-3.5 w-3.5 mt-0.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-[#5D7491]">{t.hero.weatherRunoffLabel}</p>
                      <p className={`font-semibold ${runoffColor}`}>{runoffLabel}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Editorial Water Clarity Visual */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] overflow-hidden rounded-2xl border border-slate-200/80 bg-[#0B1F3A]">
              {!imageError ? (
                <img
                  src="/src/assets/images/hero_water_clarity_1795094661694.jpg"
                  alt="Calm clear turquoise water ripples in a modern architectural reservoir basin representing clean municipal drinking water"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#133A5C] to-[#0F766E] p-8 text-white">
                  <Droplets className="h-14 w-14 text-[#99F6E4]" aria-hidden="true" />
                  <p className="mt-4 font-display text-lg font-semibold">{t.brandTitle}</p>
                  <p className="mt-1 text-sm text-[#CFF0F4]">{t.tagline}</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071528]/90 via-[#071528]/55 to-transparent p-6 pt-16 text-white">
                <p className="font-display text-sm sm:text-base font-semibold tracking-tight text-white">
                  {t.hero.captionTitle}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#D5EEF5]">
                  <span>{t.hero.captionStat1}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.hero.captionStat2}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.hero.captionStat3}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
