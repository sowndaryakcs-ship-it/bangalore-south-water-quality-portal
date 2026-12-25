import React, { useState } from 'react';
import {
  LocateFixed,
  Loader2,
  MapPin,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Wifi,
  SlidersHorizontal,
  X,
  Crosshair,
} from 'lucide-react';
import { formatGpsCoordinates, useUserLocation } from '../context/LocationContext';
import { useFirebasePortal } from '../context/FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalityName, getStatusMeta } from '../data/waterData';

interface LocationFocusBarProps {
  /** Optional callback when user switches locality from this bar (e.g. Area Explorer syncing URL) */
  onLocalityChanged?: (localityId: string) => void;
  /** Compact variant for secondary pages */
  compact?: boolean;
}

/**
 * Persistent cross-page location banner & switcher:
 * - Acquires multi-sample high-accuracy device GPS via watchPosition
 * - Displays exact GPS coordinates + accuracy radius alongside matched Bangalore South station
 * - Works on laptops & phones with Street / PIN / direct GPS coordinate pinpointing
 */
export const LocationFocusBar: React.FC<LocationFocusBarProps> = ({
  onLocalityChanged,
  compact = false,
}) => {
  const { lang, t } = useLanguage();
  const kn = lang === 'kn';
  const { localities } = useFirebasePortal();
  const {
    userLocation,
    activeLocality,
    geoStatus,
    geoMessage,
    isPreciseGps,
    detectPreciseGps,
    detectMyLocation,
    pinpointByAddressOrPin,
    selectManualLocality,
    dismissPrompt,
  } = useUserLocation();

  const [pinInput, setPinInput] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [showRefine, setShowRefine] = useState(false);

  const meta = getStatusMeta(activeLocality.status, t);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setPinBusy(true);
    const res = await pinpointByAddressOrPin(pinInput);
    setPinBusy(false);
    if (res.ok) {
      setPinInput('');
      setShowRefine(false);
    } else if (res.message) {
      setPinError(res.message);
    }
  };

  const handleManualSelect = (nextId: string) => {
    selectManualLocality(nextId);
    onLocalityChanged?.(nextId);
  };

  const renderStatusIcon = () => {
    if (activeLocality.status === 'safe') {
      return <CheckCircle2 className="h-4 w-4 text-[#0F766E] shrink-0" aria-hidden="true" />;
    }
    if (activeLocality.status === 'moderate') {
      return <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0" aria-hidden="true" />;
    }
    return <AlertOctagon className="h-4 w-4 text-[#B91C1C] shrink-0" aria-hidden="true" />;
  };

  const methodBadgeLabel = () => {
    if (!userLocation) return '';
    if (userLocation.method === 'gps') {
      const mUnit = kn ? 'ಮೀ.' : 'm';
      const kmUnit = kn ? 'ಕಿ.ಮೀ.' : 'km';
      const acc =
        userLocation.accuracyMeters && userLocation.accuracyMeters < 1000
          ? ` ±${userLocation.accuracyMeters}${mUnit}`
          : userLocation.accuracyMeters
            ? ` ±${(userLocation.accuracyMeters / 1000).toFixed(1)}${kmUnit}`
            : '';
      return isPreciseGps
        ? kn
          ? `ನಿಖರ GPS${acc}`
          : `Precise GPS${acc}`
        : kn
          ? `ಅಂದಾಜು GPS${acc}`
          : `Coarse GPS${acc}`;
    }
    if (userLocation.method === 'network')
      return kn ? 'ಅಂದಾಜು ನೆಟ್‌ವರ್ಕ್' : 'Approx. Network';
    if (userLocation.method === 'pin-search')
      return kn ? 'ನಿಖರ ವಿಳಾಸ / ಪಿನ್' : 'Exact Street/PIN';
    return kn ? 'ಆಯ್ಕೆಮಾಡಿದ ಪ್ರದೇಶ' : 'Selected Area';
  };

  return (
    <div className="border-b border-[#B7DCF4] bg-[#E8F5FE]/90 backdrop-blur-sm">
      <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${compact ? 'py-2.5' : 'py-3.5'}`}>
        {/* State 1: Initial Permission Request */}
        {!userLocation && geoStatus === 'prompt' && (
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                <Crosshair className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-[#0B1F3A]">
                  {t.locationBar.promptTitle}
                </p>
                <p className="mt-0.5 text-xs text-[#3B526E]">{t.locationBar.promptBody}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void detectPreciseGps()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{kn ? 'ನಿಖರ GPS ಬಳಸಿ' : 'Use Precise GPS'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRefine((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#9ECDF0] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] whitespace-nowrap cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>{kn ? 'ಬೀದಿ / ಪಿನ್ / GPS' : 'Street / PIN / GPS'}</span>
              </button>
              <button
                type="button"
                onClick={dismissPrompt}
                aria-label={t.explorer.geoDismissBtn}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475E7B] hover:bg-white/80 hover:text-[#0B1F3A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* State 2: Locking Precise GPS */}
        {geoStatus === 'detecting' && (
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#0B1F3A]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0D9488]" aria-hidden="true" />
            <span>
              {kn
                ? 'ನಿಖರ GPS ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಲಾಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ (ಹೆಚ್ಚು ನಿಖರತೆ)...'
                : 'Locking onto precise GPS coordinates (high accuracy)...'}
            </span>
          </div>
        )}

        {/* State 3: Active Specific Location Bar with Exact GPS Coordinates */}
        {userLocation && geoStatus !== 'detecting' && (
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] whitespace-nowrap">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.locationBar.yourLocationLabel}</span>
              </span>

              <span className="text-xs sm:text-sm font-bold text-[#0B1F3A] truncate max-w-[240px] sm:max-w-sm">
                {userLocation.specificLabel}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap ${
                  isPreciseGps
                    ? 'bg-[#E6F6F5] text-[#0F766E] border border-[#99DFDA]'
                    : userLocation.method === 'network'
                      ? 'bg-[#FEF6E6] text-[#B45309] border border-[#F3D19C]'
                      : 'bg-white text-[#3B526E] border border-slate-200'
                }`}
                title={formatGpsCoordinates(userLocation.coords.lat, userLocation.coords.lng)}
              >
                <Crosshair className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{formatGpsCoordinates(userLocation.coords.lat, userLocation.coords.lng)}</span>
                <span className="opacity-80">· {methodBadgeLabel()}</span>
              </span>

              <span className="text-[11px] font-medium text-[#475E7B] whitespace-nowrap">
                · {t.locationBar.stationLabel} {getLocalityName(activeLocality, lang)}
                {userLocation.distanceKm > 0.1
                  ? ` (~${userLocation.distanceKm.toFixed(1)} ${kn ? 'ಕಿ.ಮೀ.' : 'km'})`
                  : ''}
              </span>

              <span className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap">
                {renderStatusIcon()}
                <span className={meta.textColor}>{meta.shortLabel}</span>
              </span>

              <span className="hidden xl:inline-flex items-center gap-2 font-mono text-xs text-[#3B526E] tabular-nums whitespace-nowrap">
                <span>pH {activeLocality.ph.toFixed(1)}</span>
                <span>·</span>
                <span>TDS {activeLocality.tds} mg/L</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label htmlFor="global-location-switcher" className="sr-only">
                {t.locationBar.switchAreaLabel}
              </label>
              <select
                id="global-location-switcher"
                value={activeLocality.id}
                onChange={(e) => handleManualSelect(e.target.value)}
                className="h-8 rounded-lg border border-[#A5D1F1] bg-white px-2.5 text-xs font-semibold text-[#0B1F3A] focus:border-[#0D9488] focus:outline-none"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {getLocalityName(loc, lang)} ({loc.pincode})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowRefine((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5D1F1] bg-white px-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>{kn ? 'ಬೀದಿ / ಪಿನ್ / GPS' : 'Street / PIN / GPS'}</span>
              </button>

              <button
                type="button"
                onClick={() => void detectPreciseGps()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0D9488] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{kn ? 'ನಿಖರ GPS' : 'Precise GPS'}</span>
              </button>
            </div>
          </div>
        )}

        {/* State 4: Dismissed / Denied / Error compact bar */}
        {!userLocation &&
          (geoStatus === 'dismissed' || geoStatus === 'denied' || geoStatus === 'error') && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-[#3B526E]">
                <MapPin className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>{geoMessage || t.locationBar.inactiveHint}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void detectPreciseGps()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] whitespace-nowrap cursor-pointer"
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{kn ? 'ನಿಖರ GPS ಬಳಸಿ' : 'Use Precise GPS'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void detectMyLocation(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5D1F1] bg-white px-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] whitespace-nowrap cursor-pointer"
                >
                  <Wifi className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>{t.locationBar.networkBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRefine((prev) => !prev)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5D1F1] bg-white px-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0D9488] whitespace-nowrap cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>{kn ? 'ಬೀದಿ / ಪಿನ್ / GPS' : 'Street / PIN / GPS'}</span>
                </button>
              </div>
            </div>
          )}

        {/* Helpful notice when coarse/network fallback was used */}
        {geoMessage && userLocation && (
          <p className="mt-2 text-xs text-[#3B526E]">{geoMessage}</p>
        )}
        {userLocation?.isOutsideSouthBengaluru && (
          <p className="mt-1.5 text-xs text-[#3B526E]">{t.explorer.geoOutsideNote}</p>
        )}

        {/* Exact Street / Landmark / PIN / GPS Coordinate Pinpointer Drawer */}
        {showRefine && (
          <form
            onSubmit={handlePinSubmit}
            className="mt-3 flex flex-col gap-2 rounded-xl border border-[#A5D1F1] bg-white p-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D7491]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                placeholder={
                  kn
                    ? 'ಬೀದಿ, ಬ್ಲಾಕ್, 6-ಅಂಕಿಯ ಪಿನ್ ಅಥವಾ GPS (ಉದಾ: 12.9308, 77.5838)...'
                    : 'Enter street, block, 6-digit PIN, or GPS coords (e.g., 12.9308, 77.5838)...'
                }
                className="h-9 w-full rounded-lg border border-slate-300 bg-[#F4FAFF] pl-9 pr-3 text-xs sm:text-sm text-[#0B1F3A] placeholder:text-[#6B829E] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                disabled={pinBusy}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#132E52] disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                {pinBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                )}
                <span>{t.locationBar.pinApplyBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => void detectPreciseGps()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#99DFDA] bg-[#E6F6F5] px-3 text-xs font-semibold text-[#0F766E] hover:bg-[#D5F0ED] whitespace-nowrap cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{kn ? 'ನಿಖರ GPS' : 'Precise GPS'}</span>
              </button>
            </div>
            {pinError && (
              <p role="alert" className="w-full text-xs font-medium text-[#B91C1C] sm:basis-full">
                {pinError}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
