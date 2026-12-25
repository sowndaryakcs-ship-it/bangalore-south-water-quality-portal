import React from 'react';
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Droplets,
  ArrowRight,
  Flag,
  Compass,
  Bell,
  Crosshair,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { formatGpsCoordinates, useUserLocation } from '../context/LocationContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalityName, getStatusMeta } from '../data/waterData';
import { pickText } from '../i18n/translations';

interface MyLocationSpotlightProps {
  /** Which page is rendering this spotlight to tailor CTAs & density */
  contextPage: 'home' | 'awareness' | 'about';
  onOpenExplorer?: (localityId: string) => void;
}

/**
 * Displays complete live details & precise GPS telemetry for the user's detected/selected location
 * while letting users refresh their GPS lock or inspect all 14 South Urban areas.
 */
export const MyLocationSpotlight: React.FC<MyLocationSpotlightProps> = ({
  contextPage,
  onOpenExplorer,
}) => {
  const { lang, t } = useLanguage();
  const kn = lang === 'kn';
  const { complaints, advisories, observations } = useFirebasePortal();
  const { userLocation, activeLocality, geoStatus, isPreciseGps, detectPreciseGps } =
    useUserLocation();

  if (!userLocation) return null;

  const meta = getStatusMeta(activeLocality.status, t);
  const localComplaints = complaints.filter((c) => c.localityId === activeLocality.id);
  const localAdvisories = advisories.filter((a) => a.localityId === activeLocality.id);
  const localObs = observations.filter((o) => o.localityId === activeLocality.id);

  const formattedCoords = formatGpsCoordinates(userLocation.coords.lat, userLocation.coords.lng);
  const mapsPinHref = `https://www.google.com/maps?q=${encodeURIComponent(
    `${userLocation.coords.lat.toFixed(6)},${userLocation.coords.lng.toFixed(6)}`
  )}`;

  const accuracyLabel =
    userLocation.method === 'gps' && typeof userLocation.accuracyMeters === 'number'
      ? userLocation.accuracyMeters < 1000
        ? `±${userLocation.accuracyMeters} ${kn ? 'ಮೀ.' : 'm'}`
        : `±${(userLocation.accuracyMeters / 1000).toFixed(1)} ${kn ? 'ಕಿ.ಮೀ.' : 'km'}`
      : userLocation.method === 'network'
        ? kn
          ? 'ಅಂದಾಜು ನೆಟ್‌ವರ್ಕ್'
          : 'Approx. Network'
        : kn
          ? 'ಆಯ್ಕೆಮಾಡಿದ ಪಿನ್'
          : 'Pinpointed';

  const renderStatusIcon = () => {
    if (activeLocality.status === 'safe') {
      return <CheckCircle2 className="h-5 w-5 text-[#0F766E] shrink-0" aria-hidden="true" />;
    }
    if (activeLocality.status === 'moderate') {
      return <AlertTriangle className="h-5 w-5 text-[#B45309] shrink-0" aria-hidden="true" />;
    }
    return <AlertOctagon className="h-5 w-5 text-[#B91C1C] shrink-0" aria-hidden="true" />;
  };

  const filtrationGuidance =
    activeLocality.tds > 500
      ? kn
        ? `ನಿಮ್ಮ ಪ್ರದೇಶದ TDS (${activeLocality.tds} mg/L) 500 mg/L ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿರುವುದರಿಂದ RO + UV ಶುದ್ಧೀಕರಣವನ್ನು 150–250 mg/L ಗೆ ಸರಿಹೊಂದಿಸಿ ಬಳಸಿ ಮತ್ತು ನಿಯಮಿತವಾಗಿ ಸೆಡಿಮೆಂಟ್ ಫಿಲ್ಟರ್ ಸ್ವಚ್ಛಗೊಳಿಸಿ.`
        : `Because your area's TDS (${activeLocality.tds} mg/L) exceeds the 500 mg/L BIS desirable target, use RO + UV calibrated to 150–250 mg/L output and replace sediment cartridges every 3–4 months.`
      : kn
        ? `ನಿಮ್ಮ ಪ್ರದೇಶದ TDS (${activeLocality.tds} mg/L) BIS IS 10500 ಮಿತಿಯಲ್ಲಿದೆ. ಆರೋಗ್ಯಕರ ಖನಿಜಗಳನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು UV + UF ಅಥವಾ ಸೆಡಿಮೆಂಟ್ ಫಿಲ್ಟರ್ ಸಾಕಾಗುತ್ತದೆ; ಮಳೆಗಾಲದಲ್ಲಿ ನೀರು ಮಬ್ಬಾಗಿದ್ದರೆ ಕುದಿಸಿ.`
        : `Your area's TDS (${activeLocality.tds} mg/L) is comfortably within BIS IS 10500 limits. UV + UF filtration preserves natural minerals without wasting RO reject water; boil briefly during post-rain turbidity spikes.`;

  return (
    <section
      aria-label={t.locationSpotlight.heading}
      className="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-[#9ECDF0] bg-white/95 p-5 sm:p-6 shadow-[0_8px_28px_rgba(11,31,58,0.06)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0F766E]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.locationSpotlight.kicker}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-[#475E7B]">{activeLocality.bbmpSampleCode}</span>
            </div>

            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1F3A]">
              {userLocation.specificLabel}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#475E7B]">
              {t.locationSpotlight.matchedStationPrefix}{' '}
              <strong className="font-semibold text-[#0B1F3A]">
                {getLocalityName(activeLocality, lang)}
              </strong>{' '}
              ({t.explorer.clusterLabels[activeLocality.cluster]} · {t.explorer.pinPrefix}{' '}
              {activeLocality.pincode}) · {pickText(activeLocality.waterSource, lang)}
            </p>

            {/* Precise GPS Coordinates & Verification Bar */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono font-semibold ${
                  isPreciseGps
                    ? 'border-[#99DFDA] bg-[#E6F6F5] text-[#0F766E]'
                    : 'border-[#B7DCF4] bg-[#F2F9FF] text-[#0B1F3A]'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>GPS: {formattedCoords}</span>
                <span className="font-sans text-[11px] opacity-85">({accuracyLabel})</span>
              </span>

              <a
                href={mapsPinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:text-[#0B1F3A] underline decoration-[#99DFDA] underline-offset-2"
              >
                <span>{kn ? 'ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ನೋಡಿ' : 'Verify Pin on Maps'}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>

              <button
                type="button"
                disabled={geoStatus === 'detecting'}
                onClick={() => void detectPreciseGps()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#9ECDF0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] hover:text-[#0F766E] disabled:opacity-60 cursor-pointer"
              >
                {geoStatus === 'detecting' ? (
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                ) : (
                  <Crosshair className="h-3 w-3 text-[#0D9488]" aria-hidden="true" />
                )}
                <span>{kn ? 'ನಿಖರ GPS ನವೀಕರಿಸಿ' : 'Refresh Precise GPS'}</span>
              </button>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 self-start rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold ${meta.surfaceBg} ${meta.borderColor} ${meta.textColor}`}
          >
            {renderStatusIcon()}
            <span>{meta.label}</span>
          </div>
        </div>

        {/* Live 4-Parameter Metrics Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#C6E6F9] bg-[#F2F9FF] p-3.5">
            <p className="text-[11px] font-medium text-[#475E7B]">{t.explorer.params.ph.name}</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
              {activeLocality.ph.toFixed(1)}
              <span className="ml-1 text-xs font-normal text-[#5D7491]">pH</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#5D7491]">{t.explorer.params.ph.target}</p>
          </div>

          <div className="rounded-xl border border-[#C6E6F9] bg-[#F2F9FF] p-3.5">
            <p className="text-[11px] font-medium text-[#475E7B]">{t.explorer.params.tds.name}</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
              {activeLocality.tds}
              <span className="ml-1 text-xs font-normal text-[#5D7491]">mg/L</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#5D7491]">{t.explorer.params.tds.target}</p>
          </div>

          <div className="rounded-xl border border-[#C6E6F9] bg-[#F2F9FF] p-3.5">
            <p className="text-[11px] font-medium text-[#475E7B]">
              {t.explorer.params.turbidity.name}
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
              {activeLocality.turbidity.toFixed(1)}
              <span className="ml-1 text-xs font-normal text-[#5D7491]">NTU</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#5D7491]">{t.explorer.params.turbidity.target}</p>
          </div>

          <div className="rounded-xl border border-[#C6E6F9] bg-[#F2F9FF] p-3.5">
            <p className="text-[11px] font-medium text-[#475E7B]">
              {t.explorer.params.chlorine.name}
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0B1F3A] tabular-nums">
              {activeLocality.residualChlorine.toFixed(2)}
              <span className="ml-1 text-xs font-normal text-[#5D7491]">mg/L</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#5D7491]">{t.explorer.params.chlorine.target}</p>
          </div>
        </div>

        {/* Summary, Tailored Guidance & Local Activity Row */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-2.5 text-sm leading-relaxed text-[#3B526E]">
            <p>{pickText(activeLocality.summary, lang)}</p>
            <div className="rounded-xl border border-[#BEE3F8] bg-[#EDF7FE] px-4 py-3 text-xs sm:text-sm text-[#0B1F3A]">
              <span className="font-semibold text-[#0F766E]">
                {contextPage === 'awareness'
                  ? t.locationSpotlight.tailoredAwarenessLabel
                  : t.explorer.guidanceLabel}{' '}
              </span>
              <span>
                {contextPage === 'awareness'
                  ? filtrationGuidance
                  : pickText(activeLocality.recommendation, lang)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-xl border border-[#C6E6F9] bg-[#F7FBFF] p-4">
            <div className="space-y-2 text-xs text-[#3B526E]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>{t.locationSpotlight.localAlertsLabel}</span>
                </span>
                <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                  {localAdvisories.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Flag className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>{t.locationSpotlight.localComplaintsLabel}</span>
                </span>
                <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                  {localComplaints.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>{t.locationSpotlight.localReadingsLabel}</span>
                </span>
                <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                  {localObs.length}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#D6ECFA]">
              <button
                type="button"
                onClick={() => {
                  if (onOpenExplorer) {
                    onOpenExplorer(activeLocality.id);
                  } else {
                    window.location.assign(
                      `/area-explorer.html?locality=${encodeURIComponent(activeLocality.id)}`
                    );
                  }
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.locationSpotlight.fullDetailsBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <a
                href={`/raise-complaint.html?locality=${encodeURIComponent(activeLocality.id)}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#9ECDF0] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] whitespace-nowrap"
              >
                <Flag className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>{t.nav.complaint}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
