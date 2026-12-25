import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Flag,
  MapPin,
  Compass,
  ArrowDown,
  ArrowLeft,
  Scale,
  FlaskConical,
  Trash2,
  Loader2,
  Crosshair,
} from 'lucide-react';
import {
  LocalityWaterData,
  WaterStatus,
  getLocalityName,
  getLocalizedWaterSource,
  getStatusMeta,
} from '../data/waterData';
import { useLanguage } from '../i18n/LanguageContext';
import { UIStrings } from '../i18n/translations';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { formatGpsCoordinates, useUserLocation } from '../context/LocationContext';
import { EmailPasswordAuthPanel } from './EmailPasswordAuthPanel';

interface AreaExplorerPageProps {
  localities: LocalityWaterData[];
  selectedLocalityId: string;
  onSelectLocality: (localityId: string) => void;
  onRaiseComplaintForLocality: (localityId: string) => void;
  onBackToHome: () => void;
  hideInlineBackButton?: boolean;
}

type FilterOption = 'all' | WaterStatus;

interface ParameterReadingCard {
  key: string;
  name: string;
  valueDisplay: string;
  unit: string;
  acceptableRange: string;
  statusLabel: string;
  statusTone: 'safe' | 'moderate' | 'attention';
  gaugePercent: number;
  idealStartPct: number;
  idealEndPct: number;
  explanation: string;
}

function buildParameterCards(loc: LocalityWaterData, t: UIStrings): ParameterReadingCard[] {
  const phStatus: ParameterReadingCard['statusTone'] =
    loc.ph >= 6.5 && loc.ph <= 8.0 ? 'safe' : loc.ph >= 6.0 && loc.ph <= 8.5 ? 'moderate' : 'attention';
  const phPct = Math.min(100, Math.max(2, ((loc.ph - 5.5) / 4.0) * 100));

  const tdsStatus: ParameterReadingCard['statusTone'] =
    loc.tds <= 500 ? 'safe' : loc.tds <= 750 ? 'moderate' : 'attention';
  const tdsPct = Math.min(100, Math.max(2, (loc.tds / 1200) * 100));

  const turbStatus: ParameterReadingCard['statusTone'] =
    loc.turbidity <= 1.0 ? 'safe' : loc.turbidity <= 2.5 ? 'moderate' : 'attention';
  const turbPct = Math.min(100, Math.max(2, (loc.turbidity / 5.0) * 100));

  const clStatus: ParameterReadingCard['statusTone'] =
    loc.residualChlorine >= 0.2 && loc.residualChlorine <= 0.5
      ? 'safe'
      : loc.residualChlorine >= 0.15 && loc.residualChlorine <= 0.8
        ? 'moderate'
        : 'attention';
  const clPct = Math.min(100, Math.max(2, (loc.residualChlorine / 0.6) * 100));

  const labelFor = (tone: 'safe' | 'moderate' | 'attention') =>
    tone === 'safe'
      ? t.explorer.statusWithin
      : tone === 'moderate'
        ? t.explorer.statusBorderline
        : t.explorer.statusExceeds;

  return [
    {
      key: 'ph',
      name: t.explorer.params.ph.name,
      valueDisplay: loc.ph.toFixed(1),
      unit: 'pH',
      acceptableRange: t.explorer.params.ph.range,
      statusLabel: labelFor(phStatus),
      statusTone: phStatus,
      gaugePercent: phPct,
      idealStartPct: 25,
      idealEndPct: 75,
      explanation: t.explorer.params.ph.desc,
    },
    {
      key: 'tds',
      name: t.explorer.params.tds.name,
      valueDisplay: `${loc.tds}`,
      unit: 'mg/L',
      acceptableRange: t.explorer.params.tds.range,
      statusLabel: labelFor(tdsStatus),
      statusTone: tdsStatus,
      gaugePercent: tdsPct,
      idealStartPct: 0,
      idealEndPct: 41.6,
      explanation: t.explorer.params.tds.desc,
    },
    {
      key: 'turbidity',
      name: t.explorer.params.turbidity.name,
      valueDisplay: loc.turbidity.toFixed(1),
      unit: 'NTU',
      acceptableRange: t.explorer.params.turbidity.range,
      statusLabel: labelFor(turbStatus),
      statusTone: turbStatus,
      gaugePercent: turbPct,
      idealStartPct: 0,
      idealEndPct: 20,
      explanation: t.explorer.params.turbidity.desc,
    },
    {
      key: 'chlorine',
      name: t.explorer.params.chlorine.name,
      valueDisplay: loc.residualChlorine.toFixed(2),
      unit: 'mg/L',
      acceptableRange: t.explorer.params.chlorine.range,
      statusLabel:
        clStatus === 'safe'
          ? t.explorer.statusWithin
          : loc.residualChlorine < 0.2
            ? t.explorer.statusBelowMin
            : t.explorer.statusExceeds,
      statusTone: clStatus,
      gaugePercent: clPct,
      idealStartPct: 33.3,
      idealEndPct: 83.3,
      explanation: t.explorer.params.chlorine.desc,
    },
  ];
}

export const AreaExplorerPage: React.FC<AreaExplorerPageProps> = ({
  localities,
  selectedLocalityId,
  onSelectLocality,
  onRaiseComplaintForLocality,
  onBackToHome,
  hideInlineBackButton = false,
}) => {
  const { lang, t } = useLanguage();
  const {
    user,
    isAdmin,
    observations,
    logWaterObservation,
    deleteObservation,
  } = useFirebasePortal();

  const { userLocation, geoStatus, isPreciseGps, detectPreciseGps } = useUserLocation();

  const [statusFilter, setStatusFilter] = useState<FilterOption>('all');
  const [hoveredMapId, setHoveredMapId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [compareLocalityId, setCompareLocalityId] = useState<string>('');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // Live Water Observation Form State
  const [obsObserverName, setObsObserverName] = useState('');
  const [obsSourceKey, setObsSourceKey] = useState<'cauvery' | 'borewell' | 'tanker' | 'mixed'>('cauvery');
  const [obsPh, setObsPh] = useState('7.3');
  const [obsTds, setObsTds] = useState('260');
  const [obsTurbidity, setObsTurbidity] = useState('0.8');
  const [obsChlorine, setObsChlorine] = useState('0.28');
  const [obsNotes, setObsNotes] = useState('');
  const [obsSubmitting, setObsSubmitting] = useState(false);
  const [obsSuccess, setObsSuccess] = useState(false);
  const [obsError, setObsError] = useState<string | null>(null);

  const comboboxRef = useRef<HTMLDivElement>(null);
  const detailsSectionRef = useRef<HTMLDivElement>(null);
  const loggerSectionRef = useRef<HTMLDivElement>(null);

  const activeLocality =
    localities.find((loc) => loc.id === selectedLocalityId) || localities[0];
  const compareLocality = compareLocalityId
    ? localities.find((loc) => loc.id === compareLocalityId && loc.id !== activeLocality.id) || null
    : null;

  const activeMeta = getStatusMeta(activeLocality.status, t);
  const parameterCards = buildParameterCards(activeLocality, t);

  const localityObservations = observations.filter((o) => o.localityId === activeLocality.id);

  useEffect(() => {
    if (user?.displayName && !obsObserverName) {
      setObsObserverName(user.displayName);
    }
  }, [user, obsObserverName]);

  const visibleMapLocalities =
    statusFilter === 'all'
      ? localities
      : localities.filter((loc) => loc.status === statusFilter);

  const filteredDropdownLocalities = filterText.trim()
    ? localities.filter(
        (loc) =>
          loc.name.toLowerCase().includes(filterText.trim().toLowerCase()) ||
          loc.nameKn.includes(filterText.trim()) ||
          loc.cluster.toLowerCase().includes(filterText.trim().toLowerCase()) ||
          t.explorer.clusterLabels[loc.cluster].includes(filterText.trim()) ||
          loc.pincode.includes(filterText.trim())
      )
    : localities;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setObsError(null);
    setObsSuccess(false);

    const phNum = Number(obsPh);
    const tdsNum = Number(obsTds);
    const turbNum = Number(obsTurbidity);
    const clNum = Number(obsChlorine);

    if (obsObserverName.trim().length < 2) {
      setObsError(
        lang === 'kn'
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).'
          : 'Please enter your observer name (at least 2 characters).'
      );
      return;
    }
    if (Number.isNaN(phNum) || phNum < 0 || phNum > 14) {
      setObsError(
        lang === 'kn' ? 'pH ಮೌಲ್ಯ 0 ಮತ್ತು 14 ರ ನಡುವೆ ಇರಬೇಕು.' : 'pH must be between 0 and 14.'
      );
      return;
    }
    if (Number.isNaN(tdsNum) || tdsNum < 0 || tdsNum > 5000) {
      setObsError(
        lang === 'kn'
          ? 'TDS ಮೌಲ್ಯ 0 ಮತ್ತು 5000 mg/L ನಡುವೆ ಇರಬೇಕು.'
          : 'TDS must be between 0 and 5000 mg/L.'
      );
      return;
    }
    if (Number.isNaN(turbNum) || turbNum < 0 || turbNum > 100) {
      setObsError(
        lang === 'kn'
          ? 'ಮಬ್ಬುತನ (Turbidity) 0 ಮತ್ತು 100 NTU ನಡುವೆ ಇರಬೇಕು.'
          : 'Turbidity must be between 0 and 100 NTU.'
      );
      return;
    }
    if (Number.isNaN(clNum) || clNum < 0 || clNum > 5) {
      setObsError(
        lang === 'kn'
          ? 'ಉಳಿಕೆ ಕ್ಲೋರಿನ್ 0 ಮತ್ತು 5 mg/L ನಡುವೆ ಇರಬೇಕು.'
          : 'Residual Chlorine must be between 0 and 5 mg/L.'
      );
      return;
    }

    setObsSubmitting(true);
    try {
      await logWaterObservation({
        localityId: activeLocality.id,
        localityName: activeLocality.name,
        observerName: obsObserverName.trim(),
        waterSource: t.complaint.sourceOptions[obsSourceKey],
        ph: phNum,
        tds: tdsNum,
        turbidity: turbNum,
        residualChlorine: clNum,
        notes: obsNotes.trim() || undefined,
      });
      setObsNotes('');
      setObsSuccess(true);
    } catch (err) {
      setObsError(
        err instanceof Error
          ? err.message
          : lang === 'kn'
            ? 'ನೀರಿನ ಪರೀಕ್ಷಾ ವರದಿಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Unable to save water observation.'
      );
    } finally {
      setObsSubmitting(false);
    }
  };

  const renderStatusIcon = (status: WaterStatus, size = 'h-4 w-4') => {
    if (status === 'safe') {
      return <CheckCircle2 className={`${size} text-[#0F766E] shrink-0`} aria-hidden="true" />;
    }
    if (status === 'moderate') {
      return <AlertTriangle className={`${size} text-[#B45309] shrink-0`} aria-hidden="true" />;
    }
    return <AlertOctagon className={`${size} text-[#B91C1C] shrink-0`} aria-hidden="true" />;
  };

  // 6-month + Live TDS SVG Trend Chart geometry
  const chartWidth = 440;
  const chartHeight = 168;
  const padX = 36;
  const padTop = 22;
  const padBottom = 28;
  const maxTds = Math.max(600, ...activeLocality.monthlyTrend.map((p) => p.tds)) + 80;

  const points = activeLocality.monthlyTrend.map((pt, idx) => {
    const x =
      padX + (idx / (activeLocality.monthlyTrend.length - 1)) * (chartWidth - padX * 2);
    const y =
      padTop + (1 - pt.tds / maxTds) * (chartHeight - padTop - padBottom);
    return { ...pt, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    chartHeight - padBottom
  } L ${points[0].x} ${chartHeight - padBottom} Z`;
  const bisLineY =
    padTop + (1 - 500 / maxTds) * (chartHeight - padTop - padBottom);

  const toneTextColor = (tone: 'safe' | 'moderate' | 'attention') =>
    tone === 'safe'
      ? 'text-[#0F766E]'
      : tone === 'moderate'
        ? 'text-[#B45309]'
        : 'text-[#B91C1C]';

  const toneBarColor = (tone: 'safe' | 'moderate' | 'attention') =>
    tone === 'safe' ? '#0D9488' : tone === 'moderate' ? '#D97706' : '#DC2626';

  const scrollToDetails = () => {
    detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToLogger = () => {
    loggerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const formatObsDate = (ms: number) =>
    new Date(ms).toLocaleString(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="bg-transparent">
      {/* Page Title & Controls Band */}
      <section className="border-b border-[#B7DCF4] bg-[#EBF6FE]/88 backdrop-blur-[2px]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-11">
          {!hideInlineBackButton && (
            <button
              type="button"
              onClick={onBackToHome}
              className="mb-5 inline-flex items-center gap-1.5 rounded-lg border border-[#B7DCF4] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.backToHome}</span>
            </button>
          )}

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-xs font-medium text-[#0F766E]">{t.explorer.pageKicker}</p>
                <button
                  type="button"
                  disabled={geoStatus === 'detecting'}
                  onClick={() => void detectPreciseGps()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#99DFDA] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0D9488] hover:bg-[#E6F6F5] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {geoStatus === 'detecting' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {geoStatus === 'detecting'
                      ? lang === 'kn'
                        ? 'ನಿಖರ GPS ಲಾಕ್ ಆಗುತ್ತಿದೆ...'
                        : 'Locking Precise GPS...'
                      : lang === 'kn'
                        ? 'ನಿಖರ GPS ಬಳಸಿ'
                        : 'Use Precise GPS'}
                  </span>
                </button>
                {userLocation && (
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      isPreciseGps
                        ? 'bg-[#E6F6F5] text-[#0F766E] border border-[#99DFDA]'
                        : 'bg-white text-[#475E7B] border border-[#B7DCF4]'
                    }`}
                  >
                    <span>
                      {formatGpsCoordinates(userLocation.coords.lat, userLocation.coords.lng)}
                    </span>
                    {typeof userLocation.accuracyMeters === 'number' && (
                      <span>
                        (±
                        {userLocation.accuracyMeters < 1000
                          ? `${userLocation.accuracyMeters}m`
                          : `${(userLocation.accuracyMeters / 1000).toFixed(1)}km`}
                        )
                      </span>
                    )}
                  </span>
                )}
              </div>
              <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                {t.explorer.pageHeading}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#3B526E]">
                {t.explorer.pageIntro}
              </p>
            </div>

            {/* Searchable Primary Locality Dropdown + Optional Compare Selector */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[540px]">
              {/* Primary Locality Searchable Combobox */}
              <div ref={comboboxRef} className="relative">
                <label
                  htmlFor="explorer-locality-trigger"
                  className="block text-xs font-semibold text-[#3B526E] mb-1.5"
                >
                  {t.explorer.selectLocalityLabel}
                </label>
                <button
                  id="explorer-locality-trigger"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  onClick={() => {
                    setDropdownOpen((prev) => !prev);
                    setFilterText('');
                  }}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-300 bg-[#F8FBFD] px-3.5 text-left text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] focus-visible:outline-2 focus-visible:outline-[#0D9488] cursor-pointer"
                >
                  <span className="truncate">
                    {getLocalityName(activeLocality, lang)}{' '}
                    <span className="font-normal text-[#5D7491]">({activeLocality.pincode})</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5D7491] transition-transform duration-150 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 left-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_14px_34px_rgba(11,31,58,0.14)]">
                    <div className="border-b border-slate-100 p-2.5">
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647B96]"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={filterText}
                          onChange={(e) => setFilterText(e.target.value)}
                          placeholder={t.explorer.filterPlaceholder}
                          autoFocus
                          className="h-9 w-full rounded-lg border border-slate-200 bg-[#F4F9FC] pl-9 pr-3 text-sm text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <ul
                      role="listbox"
                      aria-label={t.explorer.selectLocalityLabel}
                      className="max-h-64 divide-y divide-slate-100 overflow-y-auto"
                    >
                      {filteredDropdownLocalities.length > 0 ? (
                        filteredDropdownLocalities.map((loc) => {
                          const meta = getStatusMeta(loc.status, t);
                          const isSelected = loc.id === activeLocality.id;
                          return (
                            <li key={loc.id}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                  onSelectLocality(loc.id);
                                  setDropdownOpen(false);
                                  setFilterText('');
                                }}
                                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                  isSelected ? 'bg-[#EEF9FB] font-semibold' : 'hover:bg-[#F4F9FC]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-[#0B1F3A]">
                                    {getLocalityName(loc, lang)}
                                  </p>
                                  <p className="text-xs text-[#5D7491]">
                                    {t.explorer.clusterLabels[loc.cluster]} · {loc.pincode}
                                  </p>
                                </div>
                                <span className={`text-xs font-semibold shrink-0 ${meta.textColor}`}>
                                  {meta.shortLabel}
                                </span>
                              </button>
                            </li>
                          );
                        })
                      ) : (
                        <li className="px-4 py-4 text-xs text-[#5D7491]">
                          {t.explorer.noLocalitiesFound} "{filterText}".
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {/* Optional Compare Selector */}
              <div>
                <label
                  htmlFor="explorer-compare-select"
                  className="block text-xs font-semibold text-[#3B526E] mb-1.5"
                >
                  {t.explorer.compareLocalityLabel}
                </label>
                <select
                  id="explorer-compare-select"
                  value={compareLocalityId}
                  onChange={(e) => setCompareLocalityId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-[#F8FBFD] px-3.5 text-sm text-[#0B1F3A] transition-colors hover:border-[#0D9488] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                >
                  <option value="">{t.explorer.compareNone}</option>
                  {localities
                    .filter((l) => l.id !== activeLocality.id)
                    .map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {getLocalityName(loc, lang)} ({loc.tds} mg/L)
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Transparent Live vs 2025–2026 South Baseline Notice */}
          <div
            role="note"
            className="mt-6 rounded-xl border border-[#BFE8EE] bg-[#EEF9FB] px-4 py-3.5 text-xs sm:text-sm text-[#0B1F3A]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 flex-1 min-w-[240px]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                <p>
                  <strong className="font-semibold">
                    {activeLocality.isLiveOverride
                      ? t.explorer.sourceBannerLiveStrong
                      : t.explorer.sourceBannerBaseStrong}
                  </strong>{' '}
                  {activeLocality.isLiveOverride
                    ? t.explorer.sourceBannerLiveRest
                    : t.explorer.sourceBannerBaseRest}
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToLogger}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E52] whitespace-nowrap cursor-pointer shrink-0"
              >
                <FlaskConical className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                <span>{t.explorer.logReadingCta}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: Interactive Bangalore South Urban Map + Live Summary Panel */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div
            role="group"
            aria-label="Filter map markers"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-white border border-slate-200/80 p-1"
          >
            {(
              [
                { id: 'all', label: `${t.explorer.filterAll} (${localities.length})` },
                {
                  id: 'safe',
                  label: `${t.explorer.filterSafe} (${localities.filter((l) => l.status === 'safe').length})`,
                },
                {
                  id: 'moderate',
                  label: `${t.explorer.filterModerate} (${localities.filter((l) => l.status === 'moderate').length})`,
                },
                {
                  id: 'attention',
                  label: `${t.explorer.filterAttention} (${localities.filter((l) => l.status === 'attention').length})`,
                },
              ] as { id: FilterOption; label: string }[]
            ).map((opt) => {
              const isSelected = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B1F3A] text-white shadow-xs font-semibold'
                      : 'text-[#475E7B] hover:text-[#0B1F3A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={scrollToDetails}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0F766E] transition-colors hover:text-[#0B1F3A] cursor-pointer whitespace-nowrap"
          >
            <span>{t.explorer.scrollToDetails}</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Interactive Bangalore South Urban Cartographic SVG Map */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#EDF6FB] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 text-xs text-[#475E7B]">
              <div className="flex items-center gap-2 font-medium text-[#0B1F3A]">
                <Compass className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                <span>{t.explorer.atlasTitle}</span>
              </div>
              <span className="font-mono text-[11px] text-[#5D7491] tabular-nums">
                {t.explorer.atlasMeta}
              </span>
            </div>

            <div className="relative w-full overflow-x-auto">
              <svg
                viewBox="0 0 800 620"
                role="img"
                aria-label={t.explorer.atlasTitle}
                className="h-auto w-full min-w-[540px] select-none block"
              >
                <defs>
                  <pattern
                    id="southUrbanGrid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#D3E4F0"
                      strokeWidth="0.8"
                    />
                  </pattern>
                </defs>

                <rect width="800" height="620" fill="#EDF6FB" />
                <rect width="800" height="620" fill="url(#southUrbanGrid)" />

                {/* Bangalore South Urban Footprint Polygon */}
                <path
                  d="M 186 72 L 352 68 L 516 116 L 642 184 L 712 318 L 716 462 L 632 588 L 484 592 L 336 534 L 204 452 L 104 342 L 124 202 Z"
                  fill="#F8FCFE"
                  stroke="#BFD6E6"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Key South Bengaluru Water Bodies */}
                <g aria-hidden="true">
                  {/* Lalbagh Lake */}
                  <ellipse cx="322" cy="144" rx="16" ry="9" fill="#BCE6F2" stroke="#85CBE0" strokeWidth="1" />
                  <text x="344" y="147" fontSize="9" fill="#4E7390" fontFamily="DM Sans, Noto Sans Kannada, sans-serif">
                    {lang === 'kn' ? 'ಲಾಲ್‌ಬಾಗ್ ಕೆರೆ' : 'Lalbagh Lake'}
                  </text>

                  {/* Madiwala Lake */}
                  <ellipse cx="524" cy="316" rx="22" ry="13" fill="#BCE6F2" stroke="#85CBE0" strokeWidth="1" />
                  <text x="492" y="341" fontSize="9" fill="#4E7390" fontFamily="DM Sans, Noto Sans Kannada, sans-serif">
                    {lang === 'kn' ? 'ಮಡಿವಾಳ ಕೆರೆ' : 'Madiwala Lake'}
                  </text>

                  {/* Agara Lake */}
                  <ellipse cx="662" cy="316" rx="18" ry="10" fill="#BCE6F2" stroke="#85CBE0" strokeWidth="1" />
                  <text x="634" y="300" fontSize="9" fill="#4E7390" fontFamily="DM Sans, Noto Sans Kannada, sans-serif">
                    {lang === 'kn' ? 'ಅಗರ ಕೆರೆ' : 'Agara Lake'}
                  </text>

                  {/* Puttenahalli Lake */}
                  <ellipse cx="322" cy="432" rx="14" ry="8" fill="#BCE6F2" stroke="#85CBE0" strokeWidth="1" />
                  <text x="276" y="454" fontSize="8.5" fill="#4E7390" fontFamily="DM Sans, Noto Sans Kannada, sans-serif">
                    {lang === 'kn' ? 'ಪುಟ್ಟೇನಹಳ್ಳಿ ಕೆರೆ' : 'Puttenahalli Lake'}
                  </text>

                  {/* Hulimavu Lake */}
                  <ellipse cx="448" cy="496" rx="20" ry="11" fill="#BCE6F2" stroke="#85CBE0" strokeWidth="1" />
                  <text x="418" y="520" fontSize="9" fill="#4E7390" fontFamily="DM Sans, Noto Sans Kannada, sans-serif">
                    {lang === 'kn' ? 'ಹುಳಿಮಾವು ಕೆರೆ' : 'Hulimavu Lake'}
                  </text>
                </g>

                {/* Major South Bengaluru Arterial Corridors */}
                <g stroke="#DCEAF3" strokeWidth="5" fill="none" strokeLinecap="round" aria-hidden="true">
                  {/* Hosur Road / Elevated Expressway: Adugodi -> Koramangala -> Silk Board -> Kudlu -> Electronic City */}
                  <path d="M 432 98 L 462 174 L 542 260 L 584 366 L 632 446 L 562 544 L 540 598" />
                  {/* Bannerghatta Road: V.V. Puram -> Adugodi/Dairy Circle -> BTM -> Hulimavu -> South */}
                  <path d="M 268 112 L 386 196 L 448 256 L 434 348 L 382 472 L 368 574" />
                  {/* Kanakapura Road: Basavanagudi -> Jayanagar -> Banashankari -> JP Nagar/Kothnur */}
                  <path d="M 244 82 L 198 186 L 236 286 L 204 374 L 278 404 L 266 520" />
                </g>

                {/* South Outer Ring Road Arc (Banashankari -> JP Nagar -> BTM -> Silk Board -> HSR) */}
                <path
                  d="M 118 338 C 194 358, 306 372, 454 336 C 534 328, 608 326, 704 294"
                  fill="none"
                  stroke="#9FC2D9"
                  strokeWidth="2.4"
                  strokeDasharray="6 5"
                  aria-hidden="true"
                />

                {/* Corridor Labels */}
                <g
                  fill="#6E8BA6"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, Noto Sans Kannada, sans-serif"
                  aria-hidden="true"
                >
                  <text x="148" y="64">{t.explorer.clusterLabels['Central-South']}</text>
                  <text x="568" y="154">{t.explorer.clusterLabels['South-East Corridor']}</text>
                  <text x="140" y="544">{t.explorer.clusterLabels['Outer South']}</text>
                  <text x="636" y="514">
                    {lang === 'kn' ? 'ಹೊಸೂರು ರಸ್ತೆ / NH-44' : 'Hosur Rd / NH-44'}
                  </text>
                </g>

                {/* Clickable Bangalore South Urban Locality Markers */}
                {visibleMapLocalities.map((loc) => {
                  const meta = getStatusMeta(loc.status, t);
                  const isSelected = loc.id === activeLocality.id;
                  const isCompared = compareLocality?.id === loc.id;
                  const isHovered = loc.id === hoveredMapId;
                  const isGeoDetected = userLocation?.localityId === loc.id;
                  const { x, y } = loc.mapCoords;
                  const labelOffsetY =
                    loc.id === 'electronic-city' || loc.id === 'jp-nagar' || loc.id === 'byrasandra'
                      ? 23
                      : -15;
                  const displayName = getLocalityName(loc, lang);

                  return (
                    <g
                      key={loc.id}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => onSelectLocality(loc.id)}
                      onMouseEnter={() => setHoveredMapId(loc.id)}
                      onMouseLeave={() => setHoveredMapId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectLocality(loc.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${displayName}, ${meta.shortLabel}, TDS ${loc.tds} mg/L, pH ${loc.ph}`}
                      className="cursor-pointer outline-none"
                    >
                      {isGeoDetected && (
                        <circle
                          r={27}
                          fill="#06B6D4"
                          fillOpacity={0.12}
                          stroke="#0D9488"
                          strokeWidth={1.6}
                          strokeDasharray="4 3"
                        />
                      )}
                      {(isSelected || isHovered || isCompared || loc.isLiveOverride) && (
                        <circle
                          r={isSelected ? 20 : 15}
                          fill={isCompared ? '#0B1F3A' : meta.markerFill}
                          fillOpacity={isSelected ? 0.22 : 0.12}
                          stroke={isCompared ? '#0B1F3A' : meta.markerFill}
                          strokeWidth={isSelected || isCompared ? 1.8 : loc.isLiveOverride ? 1.2 : 0}
                          strokeDasharray={isCompared ? '3 2' : undefined}
                        />
                      )}

                      {loc.status === 'safe' && (
                        <circle
                          r={isSelected ? 9 : 7.5}
                          fill={meta.markerFill}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                      )}
                      {loc.status === 'moderate' && (
                        <rect
                          x={isSelected ? -7.5 : -6.5}
                          y={isSelected ? -7.5 : -6.5}
                          width={isSelected ? 15 : 13}
                          height={isSelected ? 15 : 13}
                          rx="2"
                          transform="rotate(45)"
                          fill={meta.markerFill}
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                        />
                      )}
                      {loc.status === 'attention' && (
                        <polygon
                          points={isSelected ? '0,-10 9.5,7.5 -9.5,7.5' : '0,-8.5 8,6.5 -8,6.5'}
                          fill={meta.markerFill}
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />
                      )}

                      <g transform={`translate(0, ${labelOffsetY})`}>
                        <text
                          textAnchor="middle"
                          fontSize={isSelected ? '11.2' : '10'}
                          fontWeight={isSelected ? '700' : '600'}
                          fontFamily="DM Sans, Noto Sans Kannada, sans-serif"
                          fill="#FFFFFF"
                          stroke="#FFFFFF"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        >
                          {displayName}
                        </text>
                        <text
                          textAnchor="middle"
                          fontSize={isSelected ? '11.2' : '10'}
                          fontWeight={isSelected ? '700' : '600'}
                          fontFamily="DM Sans, Noto Sans Kannada, sans-serif"
                          fill={isSelected ? '#0B1F3A' : '#1E3A5F'}
                        >
                          {displayName}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Cartographic Scale Bar */}
                <g transform="translate(24, 560)" aria-hidden="true">
                  <line x1="0" y1="22" x2="72" y2="22" stroke="#475E7B" strokeWidth="1.5" />
                  <line x1="0" y1="17" x2="0" y2="27" stroke="#475E7B" strokeWidth="1.5" />
                  <line x1="72" y1="17" x2="72" y2="27" stroke="#475E7B" strokeWidth="1.5" />
                  <text
                    x="0"
                    y="12"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, Noto Sans Kannada, monospace"
                    fill="#475E7B"
                  >
                    {t.explorer.mapScale}
                  </text>
                </g>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 bg-white px-4 py-3.5 text-xs text-[#3B526E]">
              <div className="flex flex-wrap items-center gap-5">
                <span className="font-semibold text-[#0B1F3A]">{t.explorer.legendTitle}</span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#0D9488]" aria-hidden="true" />
                  <span>{t.explorer.legendSafe}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rotate-45 rounded-[1px] bg-[#D97706]"
                    aria-hidden="true"
                  />
                  <span>{t.explorer.legendModerate}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block h-0 w-0 border-x-[6px] border-b-[10px] border-x-transparent border-b-[#DC2626]"
                    aria-hidden="true"
                  />
                  <span>{t.explorer.legendAttention}</span>
                </span>
              </div>
              <span className="text-[#5D7491]">{t.explorer.clickMarkerHint}</span>
            </div>
          </div>

          {/* Anchored Locality Quick Summary Panel */}
          <aside
            aria-label={getLocalityName(activeLocality, lang)}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#5D7491]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A] truncate">
                  <MapPin className="h-3.5 w-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.explorer.clusterLabels[activeLocality.cluster]} · {t.explorer.pinPrefix}{' '}
                    {activeLocality.pincode}
                  </span>
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold shrink-0 ${
                    activeLocality.isLiveOverride
                      ? 'bg-[#E6F6F5] text-[#0F766E]'
                      : 'bg-[#EEF5FA] text-[#475E7B]'
                  }`}
                >
                  {activeLocality.isLiveOverride
                    ? t.explorer.dataSourceLiveBadge
                    : t.explorer.dataSourceBaseBadge}
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold text-[#0B1F3A]">
                {getLocalityName(activeLocality, lang)}
              </h2>

              <p className="mt-1 font-mono text-[11px] text-[#5D7491]">
                {t.explorer.bbmpRefLabel} {activeLocality.bbmpSampleCode}
              </p>

              <div
                className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${activeMeta.surfaceBg} ${activeMeta.borderColor} ${activeMeta.textColor}`}
              >
                {renderStatusIcon(activeLocality.status)}
                <span>{activeMeta.label}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#3B526E]">
                {activeLocality.summary[lang]}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-200/80 py-5">
                <div>
                  <p className="text-xs text-[#5D7491]">{t.explorer.params.ph.name}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                    {activeLocality.ph.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-[#647B96]">{t.explorer.params.ph.target}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5D7491]">{t.explorer.params.tds.name}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                    {activeLocality.tds}{' '}
                    <span className="text-xs font-normal text-[#5D7491]">mg/L</span>
                  </p>
                  <p className="text-[11px] text-[#647B96]">{t.explorer.params.tds.target}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5D7491]">{t.explorer.params.turbidity.name}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                    {activeLocality.turbidity.toFixed(1)}{' '}
                    <span className="text-xs font-normal text-[#5D7491]">NTU</span>
                  </p>
                  <p className="text-[11px] text-[#647B96]">{t.explorer.params.turbidity.target}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5D7491]">{t.explorer.params.chlorine.name}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                    {activeLocality.residualChlorine.toFixed(2)}{' '}
                    <span className="text-xs font-normal text-[#5D7491]">mg/L</span>
                  </p>
                  <p className="text-[11px] text-[#647B96]">{t.explorer.params.chlorine.target}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-[#475E7B]">
                <p>
                  <span className="font-semibold text-[#0B1F3A]">{t.explorer.supplyMixLabel}</span>{' '}
                  {activeLocality.waterSource[lang]}
                </p>
                <p>
                  <span className="font-semibold text-[#0B1F3A]">{t.explorer.guidanceLabel}</span>{' '}
                  {activeLocality.recommendation[lang]}
                </p>
                {activeLocality.lastUpdatedLabel && (
                  <p className="font-mono text-[11px] text-[#0F766E]">
                    {activeLocality.lastUpdatedLabel[lang]}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={scrollToLogger}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] cursor-pointer whitespace-nowrap"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                <span>{t.explorer.logReadingCta}</span>
              </button>
              <button
                type="button"
                onClick={() => onRaiseComplaintForLocality(activeLocality.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
              >
                <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {t.explorer.complaintForLocality} {getLocalityName(activeLocality, lang)}
                </span>
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Optional Side-by-Side Comparison Card */}
      {compareLocality && (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#BFE8EE] bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Scale className="h-5 w-5 text-[#0D9488]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {t.explorer.compareHeading}
                  </h3>
                  <p className="text-xs text-[#5D7491]">{t.explorer.compareSub}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompareLocalityId('')}
                className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A] cursor-pointer"
              >
                ✕ {t.explorer.compareNone}
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-[#5D7491]">
                    <th className="py-2.5 pr-4">{t.about.tableParam}</th>
                    <th className="py-2.5 px-4 text-[#0B1F3A]">
                      {getLocalityName(activeLocality, lang)}
                    </th>
                    <th className="py-2.5 px-4 text-[#0B1F3A]">
                      {getLocalityName(compareLocality, lang)}
                    </th>
                    <th className="py-2.5 pl-4">{t.about.tableIsLimit}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-xs sm:text-sm tabular-nums">
                  <tr>
                    <td className="py-3 pr-4 font-sans font-medium text-[#0B1F3A]">
                      {t.explorer.params.ph.name}
                    </td>
                    <td className="py-3 px-4 font-semibold">{activeLocality.ph.toFixed(1)} pH</td>
                    <td className="py-3 px-4 font-semibold">{compareLocality.ph.toFixed(1)} pH</td>
                    <td className="py-3 pl-4 text-[#0F766E]">6.5 – 8.5</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans font-medium text-[#0B1F3A]">
                      {t.explorer.params.tds.name}
                    </td>
                    <td className="py-3 px-4 font-semibold">{activeLocality.tds} mg/L</td>
                    <td className="py-3 px-4 font-semibold">{compareLocality.tds} mg/L</td>
                    <td className="py-3 pl-4 text-[#0F766E]">≤ 500 mg/L</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans font-medium text-[#0B1F3A]">
                      {t.explorer.params.turbidity.name}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {activeLocality.turbidity.toFixed(1)} NTU
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {compareLocality.turbidity.toFixed(1)} NTU
                    </td>
                    <td className="py-3 pl-4 text-[#0F766E]">≤ 1.0 NTU</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans font-medium text-[#0B1F3A]">
                      {t.explorer.params.chlorine.name}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {activeLocality.residualChlorine.toFixed(2)} mg/L
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {compareLocality.residualChlorine.toFixed(2)} mg/L
                    </td>
                    <td className="py-3 pl-4 text-[#0F766E]">0.20 – 0.50 mg/L</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Part 2: Detailed 6-Month & Live Trend + 4 Parameter Gauge Cards */}
      <section
        ref={detailsSectionRef}
        className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 6-Month & Live TDS Trend Chart */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t.explorer.trendTitle} — {getLocalityName(activeLocality, lang)}
                </h3>
                <p className="mt-0.5 text-xs text-[#5D7491]">{t.explorer.trendSub}</p>
              </div>
              <span className="font-mono text-xs font-medium text-[#0F766E] tabular-nums">
                {t.explorer.currentReadingPrefix} {activeLocality.tds} mg/L
              </span>
            </div>

            <div className="mt-4 w-full">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                role="img"
                aria-label={t.explorer.trendTitle}
                className="h-auto w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="explorerTdsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={activeMeta.markerFill} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={activeMeta.markerFill} stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = padTop + ratio * (chartHeight - padTop - padBottom);
                  const val = Math.round(maxTds * (1 - ratio));
                  return (
                    <g key={ratio}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        stroke="#E8F0F6"
                        strokeWidth="1"
                      />
                      <text
                        x={padX - 6}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#647B96"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                <line
                  x1={padX}
                  y1={bisLineY}
                  x2={chartWidth - padX}
                  y2={bisLineY}
                  stroke="#0B1F3A"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <text
                  x={chartWidth - padX}
                  y={bisLineY - 5}
                  textAnchor="end"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, Noto Sans Kannada, monospace"
                  fill="#0B1F3A"
                >
                  {t.explorer.bisLimitLine}
                </text>

                <path d={areaPath} fill="url(#explorerTdsArea)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke={activeMeta.markerFill}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {points.map((pt, idx) => {
                  const isHovered = hoveredPointIndex === idx;
                  return (
                    <g
                      key={idx}
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="13" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 5.5 : 4}
                        fill="#FFFFFF"
                        stroke={activeMeta.markerFill}
                        strokeWidth="2.5"
                      />
                      <text
                        x={pt.x}
                        y={chartHeight - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="DM Sans, Noto Sans Kannada, sans-serif"
                        fill="#475E7B"
                      >
                        {pt.month[lang]}
                      </text>
                      {isHovered && (
                        <g transform={`translate(${pt.x}, ${pt.y - 16})`}>
                          <rect x="-48" y="-16" width="96" height="20" rx="4" fill="#0B1F3A" />
                          <text
                            x="0"
                            y="-3"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontFamily="IBM Plex Mono, monospace"
                            fill="#FFFFFF"
                          >
                            {pt.tds} mg/L · pH {pt.ph}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="mt-2 text-xs text-[#5D7491]">{t.explorer.hoverPointHint}</p>
          </div>

          {/* 4 Parameter Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {parameterCards.map((card) => (
              <div
                key={card.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-[#0B1F3A]">{card.name}</h4>
                    <span className={`text-[11px] font-semibold ${toneTextColor(card.statusTone)}`}>
                      {card.statusLabel}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                      {card.valueDisplay}
                    </span>
                    <span className="font-mono text-xs text-[#5D7491]">{card.unit}</span>
                  </div>

                  <p className="mt-1 text-[11px] text-[#5D7491]">
                    {t.explorer.paramRangePrefix} {card.acceptableRange}
                  </p>

                  {/* Gauge with shaded acceptable band */}
                  <div className="relative mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EAF2F8]">
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 bg-[#CBEFE9]"
                      style={{
                        left: `${card.idealStartPct}%`,
                        width: `${card.idealEndPct - card.idealStartPct}%`,
                      }}
                    />
                    <div
                      className="relative h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${card.gaugePercent}%`,
                        backgroundColor: toneBarColor(card.statusTone),
                      }}
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#475E7B]">{card.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Part 3: Real-Time Water Quality Observation Logger + Live Locality Readings Feed */}
      <section
        ref={loggerSectionRef}
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Submit Live Reading Form */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 lg:col-span-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
              <FlaskConical className="h-4.5 w-4.5 text-[#0D9488]" aria-hidden="true" />
              <h3>
                {t.explorer.obsPanelTitle} — {getLocalityName(activeLocality, lang)}
              </h3>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#475E7B]">{t.explorer.obsPanelSub}</p>

            {!user ? (
              <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8FBFD] p-5">
                <p className="mb-4 text-center text-sm text-[#3B526E]">
                  {t.explorer.obsSignInPrompt}
                </p>
                <EmailPasswordAuthPanel mode="citizen" compact />
              </div>
            ) : (
              <form onSubmit={handleLogObservation} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {t.explorer.obsObserverName}
                    </label>
                    <input
                      type="text"
                      value={obsObserverName}
                      onChange={(e) => setObsObserverName(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {t.explorer.obsWaterSource}
                    </label>
                    <select
                      value={obsSourceKey}
                      onChange={(e) =>
                        setObsSourceKey(
                          e.target.value as 'cauvery' | 'borewell' | 'tanker' | 'mixed'
                        )
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    >
                      <option value="cauvery">{t.complaint.sourceOptions.cauvery}</option>
                      <option value="borewell">{t.complaint.sourceOptions.borewell}</option>
                      <option value="tanker">{t.complaint.sourceOptions.tanker}</option>
                      <option value="mixed">{t.complaint.sourceOptions.mixed}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {t.explorer.params.ph.name} (0–14)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="14"
                      value={obsPh}
                      onChange={(e) => setObsPh(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 font-mono text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {lang === 'kn' ? 'ಟಿಡಿಎಸ್ (mg/L)' : 'TDS (mg/L)'}
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="5000"
                      value={obsTds}
                      onChange={(e) => setObsTds(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 font-mono text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {t.explorer.params.turbidity.name} (NTU)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={obsTurbidity}
                      onChange={(e) => setObsTurbidity(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 font-mono text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      {t.explorer.params.chlorine.name} (mg/L)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="5"
                      value={obsChlorine}
                      onChange={(e) => setObsChlorine(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 font-mono text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A]">
                    {t.explorer.obsNotesLabel}
                  </label>
                  <input
                    type="text"
                    value={obsNotes}
                    onChange={(e) => setObsNotes(e.target.value)}
                    placeholder={t.explorer.obsNotesPlaceholder}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-[#F8FBFD] px-3 text-sm text-[#0B1F3A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                  />
                </div>

                {obsError && <p className="text-xs font-medium text-[#B91C1C]">{obsError}</p>}
                {obsSuccess && (
                  <p className="text-xs font-medium text-[#0F766E]">{t.explorer.obsSuccessMsg}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={obsSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 cursor-pointer"
                  >
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>{obsSubmitting ? t.explorer.obsSubmitting : t.explorer.obsSubmitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Live Locality Observations Feed */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                {t.explorer.obsFeedTitle} ({localityObservations.length})
              </h3>
              <span className="font-mono text-xs text-[#0F766E]">
                {getLocalityName(activeLocality, lang)}
              </span>
            </div>

            {localityObservations.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-1">
                {localityObservations.slice(0, 10).map((obs) => {
                  const canDelete = isAdmin || Boolean(user && user.uid === obs.authorId);
                  return (
                    <li key={obs.id} className="py-3.5 first:pt-1 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0B1F3A]">{obs.observerName}</span>
                        <span className="font-mono text-[11px] text-[#5D7491] tabular-nums">
                          {formatObsDate(obs.createdAtMs)}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-[#0B1F3A] tabular-nums">
                        <span>pH {obs.ph.toFixed(1)}</span>
                        <span>TDS {obs.tds} mg/L</span>
                        <span>NTU {obs.turbidity.toFixed(1)}</span>
                        <span>Cl₂ {obs.residualChlorine.toFixed(2)}</span>
                      </div>

                      <p className="mt-1 text-xs text-[#5D7491]">
                        {getLocalizedWaterSource(obs.waterSource, lang)}
                      </p>
                      {obs.notes && <p className="mt-1 text-xs text-[#3B526E]">{obs.notes}</p>}

                      {canDelete && (
                        <div className="mt-2 flex items-center gap-3 text-[11px]">
                          <button
                            type="button"
                            onClick={() => void deleteObservation(obs.id)}
                            className="inline-flex items-center gap-1 font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>{t.explorer.obsDeleteBtn}</span>
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-[#5D7491]">{t.explorer.obsFeedEmpty}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
