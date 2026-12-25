import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  BANGALORE_SOUTH_LOCALITIES,
  LocalityWaterData,
  findNearestSouthLocality,
} from '../data/waterData';
import { useFirebasePortal } from './FirebasePortalContext';
import { useLanguage } from '../i18n/LanguageContext';

export type LocationDetectionMethod = 'gps' | 'network' | 'pin-search' | 'manual';

export interface ActiveUserLocation {
  localityId: string;
  specificLabel: string;
  specificLabelKn?: string;
  pincode?: string;
  coords: { lat: number; lng: number };
  accuracyMeters?: number;
  distanceKm: number;
  method: LocationDetectionMethod;
  detectedAt: number;
  isOutsideSouthBengaluru: boolean;
}

export type GeoStatus =
  | 'prompt'
  | 'dismissed'
  | 'detecting'
  | 'active'
  | 'denied'
  | 'error';

interface BilingualMessage {
  en: string;
  kn: string;
}

const STORAGE_KEY = 'bwqp_user_location_v2';
const DISMISS_KEY = 'bwqp_location_prompt_dismissed_v1';

interface SouthLandmarkEntry {
  keys: string[];
  label: string;
  labelKn: string;
  pincode: string;
  lat: number;
  lng: number;
}

const BANGALORE_SOUTH_DIRECTORY: SouthLandmarkEntry[] = [
  { keys: ['560004', 'basavanagudi', 'vv puram', 'v.v. puram', 'bit', 'bangalore institute of technology', 'national college', 'gandhi bazaar', 'lalbagh west', 'shankarapuram'], label: 'Basavanagudi / V.V. Puram (560004)', labelKn: 'ಬಸವನಗುಡಿ / ವಿ.ವಿ. ಪುರಂ (560004)', pincode: '560004', lat: 12.9421, lng: 77.5738 },
  { keys: ['560011', 'jayanagar 1st', 'jayanagar 2nd', 'jayanagar 3rd', 'jayanagar 4th', 'jayanagar', 'madhavan park', 'south end circle'], label: 'Jayanagar 1st–4th Block (560011)', labelKn: 'ಜಯನಗರ 1–4ನೇ ಬ್ಲಾಕ್ (560011)', pincode: '560011', lat: 12.9308, lng: 77.5838 },
  { keys: ['560041', 'jayanagar 4th t', 'jayanagar 9th', 'jayanagar 5th', 'jayanagar 7th', 'jayanagar 8th', 'tilak nagar'], label: 'Jayanagar 4th T / 9th Block (560041)', labelKn: 'ಜಯನಗರ 4ನೇ ಟಿ / 9ನೇ ಬ್ಲಾಕ್ (560041)', pincode: '560041', lat: 12.9219, lng: 77.5936 },
  { keys: ['560078', 'jp nagar', 'j.p. nagar', 'jp nagar 1st', 'jp nagar 2nd', 'jp nagar 3rd', 'jp nagar 4th', 'jp nagar 5th', 'jp nagar 6th', 'jp nagar 7th', 'jp nagar 8th', 'puttenahalli', 'jaraganahalli', 'yelachenahalli'], label: 'JP Nagar Phases 1–8 (560078)', labelKn: 'ಜೆ.ಪಿ. ನಗರ ಹಂತ 1–8 (560078)', pincode: '560078', lat: 12.9063, lng: 77.5857 },
  { keys: ['560029', 'btm 1st', 'btm layout 1st', 'tavarekere', 'sg palya', 'madiwala west'], label: 'BTM Layout 1st Stage (560029)', labelKn: 'ಬಿಟಿಎಂ ಲೇಔಟ್ 1ನೇ ಹಂತ (560029)', pincode: '560029', lat: 12.9212, lng: 77.6104 },
  { keys: ['560076', 'btm 2nd', 'btm layout', 'btm', 'bilekahalli', 'arekere', 'hulimavu', 'bannerghatta road', 'bannerghatta', 'iimb', 'mico layout'], label: 'BTM 2nd Stage / Bannerghatta Rd (560076)', labelKn: 'ಬಿಟಿಎಂ 2ನೇ ಹಂತ / ಬನ್ನೇರುಘಟ್ಟ ರಸ್ತೆ (560076)', pincode: '560076', lat: 12.9022, lng: 77.6015 },
  { keys: ['560034', '560095', 'koramangala', 'koramangala 1st', 'koramangala 3rd', 'koramangala 4th', 'koramangala 5th', 'koramangala 6th', 'koramangala 7th', 'koramangala 8th', 'st johns', 'sony world', 'ejipura'], label: 'Koramangala Blocks 1–8 (560034)', labelKn: 'ಕೋರಮಂಗಲ ಬ್ಲಾಕ್ 1–8 (560034)', pincode: '560034', lat: 12.9352, lng: 77.6245 },
  { keys: ['560030', 'adugodi', 'lakkasandra', 'wilson garden'], label: 'Adugodi / Wilson Garden (560030)', labelKn: 'ಆಡುಗೋಡಿ / ವಿಲ್ಸನ್ ಗಾರ್ಡನ್ (560030)', pincode: '560030', lat: 12.9447, lng: 77.6085 },
  { keys: ['560102', 'hsr', 'hsr layout', 'hsr sector', 'agara', 'parangipalya', 'somasundarapalya'], label: 'HSR Layout Sectors 1–7 (560102)', labelKn: 'ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್ ಸೆಕ್ಟರ್ 1–7 (560102)', pincode: '560102', lat: 12.9121, lng: 77.6446 },
  { keys: ['560070', 'banashankari 2nd', 'banashankari', 'bsk 2nd', 'padmanabhanagar', 'kadirenahalli', 'kumaraswamy layout', 'k.s. layout'], label: 'Banashankari 2nd Stage / Padmanabhanagar (560070)', labelKn: 'ಬನಶಂಕರಿ 2ನೇ ಹಂತ / ಪದ್ಮನಾಭನಗರ (560070)', pincode: '560070', lat: 12.9255, lng: 77.5468 },
  { keys: ['560085', 'banashankari 3rd', 'bsk 3rd', 'kathriguppe', 'girinagar', 'hosakerehalli', 'ittamadu', 'pes university'], label: 'Banashankari 3rd Stage / Kathriguppe (560085)', labelKn: 'ಬನಶಂಕರಿ 3ನೇ ಹಂತ / ಕತ್ರಿಗುಪ್ಪೆ (560085)', pincode: '560085', lat: 12.9316, lng: 77.5484 },
  { keys: ['560061', 'uttarahalli', 'subramanyapura', 'chikkalasandra', 'poorna pragna'], label: 'Uttarahalli / Subramanyapura (560061)', labelKn: 'ಉತ್ತರಹಳ್ಳಿ / ಸುಬ್ರಹ್ಮಣ್ಯಪುರ (560061)', pincode: '560061', lat: 12.9052, lng: 77.5446 },
  { keys: ['560062', 'konanakunte', 'kanakapura road', 'doddakallasandra', 'vasanthapura'], label: 'Konanakunte / Kanakapura Rd (560062)', labelKn: 'ಕೋಣನಕುಂಟೆ / ಕನಕಪುರ ರಸ್ತೆ (560062)', pincode: '560062', lat: 12.8832, lng: 77.5624 },
  { keys: ['560068', 'bommanahalli', 'madiwala', 'silk board', 'hongasandra', 'begur', 'kudlu', 'kudlu gate', 'garvebhavipalya', 'roopena agrahara'], label: 'Bommanahalli / Kudlu / Begur (560068)', labelKn: 'ಬೊಮ್ಮನಹಳ್ಳಿ / ಕೂಡ್ಲು / ಬೇಗೂರು (560068)', pincode: '560068', lat: 12.8988, lng: 77.6305 },
  { keys: ['560100', 'electronic city', 'electronics city', 'ecity', 'neeladri', 'konappana agrahara', 'phase 1', 'phase 2'], label: 'Electronic City Phase 1 & 2 (560100)', labelKn: 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ ಹಂತ 1 ಮತ್ತು 2 (560100)', pincode: '560100', lat: 12.8452, lng: 77.6602 },
  { keys: ['560083', 'gottigere', 'kalena agrahara', 'nobel residency'], label: 'Gottigere / Bannerghatta South (560083)', labelKn: 'ಗೊಟ್ಟಿಗೆರೆ / ಬನ್ನೇರುಘಟ್ಟ ದಕ್ಷಿಣ (560083)', pincode: '560083', lat: 12.8582, lng: 77.5889 },
  { keys: ['560019', 'hanumanthanagar', 'srinagar', 'gavipuram', 'kempegowda nagar'], label: 'Hanumanthanagar / Gavipuram (560019)', labelKn: 'ಹನುಮಂತನಗರ / ಗವಿಪುರಂ (560019)', pincode: '560019', lat: 12.9428, lng: 77.5612 },
  { keys: ['560018', 'chamarajpet'], label: 'Chamarajpet (560018)', labelKn: 'ಚಾಮರಾಜಪೇಟೆ (560018)', pincode: '560018', lat: 12.9565, lng: 77.5642 },
];

export function formatGpsCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(5)}°${latDir}, ${Math.abs(lng).toFixed(5)}°${lngDir}`;
}

export function isPreciseGpsFix(loc: ActiveUserLocation | null): boolean {
  if (!loc) return false;
  return loc.method === 'gps' && (typeof loc.accuracyMeters !== 'number' || loc.accuracyMeters <= 150);
}

interface LocationContextValue {
  userLocation: ActiveUserLocation | null;
  activeLocality: LocalityWaterData;
  geoStatus: GeoStatus;
  geoMessage: string | null;
  isPreciseGps: boolean;
  viewMode: 'my-location' | 'all-areas';
  setViewMode: (mode: 'my-location' | 'all-areas') => void;
  detectMyLocation: (preferNetworkFallback?: boolean) => Promise<ActiveUserLocation | null>;
  detectPreciseGps: () => Promise<ActiveUserLocation | null>;
  pinpointByAddressOrPin: (query: string) => Promise<{ ok: boolean; message?: string }>;
  selectManualLocality: (localityId: string, specificLabel?: string) => void;
  dismissPrompt: () => void;
  clearUserLocation: () => void;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

function loadStoredLocation(): ActiveUserLocation | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveUserLocation>;
    if (
      parsed &&
      typeof parsed.localityId === 'string' &&
      BANGALORE_SOUTH_LOCALITIES.some((l) => l.id === parsed.localityId) &&
      typeof parsed.specificLabel === 'string' &&
      parsed.coords &&
      typeof parsed.coords.lat === 'number' &&
      typeof parsed.coords.lng === 'number'
    ) {
      return {
        localityId: parsed.localityId,
        specificLabel: parsed.specificLabel,
        specificLabelKn:
          typeof parsed.specificLabelKn === 'string' ? parsed.specificLabelKn : undefined,
        pincode: parsed.pincode,
        coords: parsed.coords,
        accuracyMeters:
          typeof parsed.accuracyMeters === 'number' ? parsed.accuracyMeters : undefined,
        distanceKm: typeof parsed.distanceKm === 'number' ? parsed.distanceKm : 0,
        method: parsed.method || 'manual',
        detectedAt: typeof parsed.detectedAt === 'number' ? parsed.detectedAt : Date.now(),
        isOutsideSouthBengaluru: Boolean(parsed.isOutsideSouthBengaluru),
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return null;
}

async function reverseGeocodeLabel(
  lat: number,
  lng: number
): Promise<{ label?: string; pincode?: string }> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat.toFixed(6)
      )}&lon=${encodeURIComponent(lng.toFixed(6))}&zoom=18&addressdetails=1`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    window.clearTimeout(timer);
    if (!res.ok) return {};
    const data = await res.json();
    const addr = data?.address || {};
    const roadWithNo = [addr.house_number, addr.road || addr.residential || addr.pedestrian]
      .filter(Boolean)
      .join(' ')
      .trim();
    const streetOrBlock = roadWithNo || addr.neighbourhood || addr.amenity;
    const neighbourhood = addr.suburb || addr.quarter || addr.city_district;
    const parts: string[] = [];
    if (streetOrBlock) parts.push(streetOrBlock);
    if (neighbourhood && neighbourhood !== streetOrBlock) parts.push(neighbourhood);
    if (parts.length === 0 && (addr.city || addr.town)) {
      parts.push(addr.city || addr.town);
    }
    return {
      label: parts.length > 0 ? parts.join(', ') : undefined,
      pincode: typeof addr.postcode === 'string' ? addr.postcode : undefined,
    };
  } catch {
    return {};
  }
}

async function fetchNetworkLocation(): Promise<{
  lat: number;
  lng: number;
  label: string;
  pincode?: string;
} | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://ipwho.is/', { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.success && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const labelParts = [data.city, data.region].filter(Boolean);
        return {
          lat: data.latitude,
          lng: data.longitude,
          label: labelParts.join(', ') || 'Bengaluru',
          pincode: typeof data.postal === 'string' ? data.postal : undefined,
        };
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json', {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const lat = Number(data?.latitude);
      const lng = Number(data?.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        const labelParts = [data.city, data.region].filter(Boolean);
        return {
          lat,
          lng,
          label: labelParts.join(', ') || 'Bengaluru',
        };
      }
    }
  } catch {
    // Both network fallbacks failed
  }

  return null;
}

/**
 * Acquires the tightest possible GPS position using `navigator.geolocation.watchPosition`
 * with `enableHighAccuracy: true` and `maximumAge: 0`. Samples fixes up to ~5.5 seconds
 * and resolves early as soon as accuracy reaches <= 25 meters.
 */
function acquirePreciseGpsPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    let bestPosition: GeolocationPosition | null = null;
    let settled = false;
    let watchId: number | null = null;
    let settleTimer: number | null = null;
    let hardTimer: number | null = null;

    const cleanup = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (hardTimer !== null) {
        window.clearTimeout(hardTimer);
        hardTimer = null;
      }
    };

    const finishWith = (pos: GeolocationPosition) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(pos);
    };

    const failWith = (err: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const acc = pos.coords.accuracy;
        const bestAcc = bestPosition?.coords.accuracy ?? Infinity;
        if (!bestPosition || (Number.isFinite(acc) && acc < bestAcc)) {
          bestPosition = pos;
        }

        // Achieved sub-25m satellite/Wi-Fi lock -> return immediately
        if (Number.isFinite(acc) && acc <= 25) {
          finishWith(pos);
          return;
        }

        // Start a short refinement window after first fix so GPS hardware can tighten accuracy
        if (settleTimer === null) {
          settleTimer = window.setTimeout(() => {
            if (bestPosition) finishWith(bestPosition);
          }, 3500);
        }
      },
      (err) => {
        if (bestPosition) {
          finishWith(bestPosition);
        } else {
          failWith(err);
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 12000,
      }
    );

    hardTimer = window.setTimeout(() => {
      if (bestPosition) {
        finishWith(bestPosition);
      } else {
        // Fallback single coarse reading if high-accuracy watch timed out without a single sample
        navigator.geolocation.getCurrentPosition(
          (pos) => finishWith(pos),
          (err) => failWith(err),
          { enableHighAccuracy: false, maximumAge: 60000, timeout: 5000 }
        );
      }
    }, 8500);
  });
}

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const { localities } = useFirebasePortal();

  const [rawUserLocation, setRawUserLocation] = useState<ActiveUserLocation | null>(() =>
    loadStoredLocation()
  );
  const [geoStatus, setGeoStatus] = useState<GeoStatus>(() => {
    const stored = loadStoredLocation();
    if (stored) return 'active';
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === '1') return 'dismissed';
    } catch {
      // Ignore storage error
    }
    return 'prompt';
  });
  const [geoMessageObj, setGeoMessageObj] = useState<BilingualMessage | null>(null);
  const [viewMode, setViewMode] = useState<'my-location' | 'all-areas'>('my-location');

  const saveLocation = useCallback((loc: ActiveUserLocation) => {
    setRawUserLocation(loc);
    setGeoStatus('active');
    setGeoMessageObj(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
      window.localStorage.removeItem(DISMISS_KEY);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next = loadStoredLocation();
        setRawUserLocation(next);
        if (next) setGeoStatus('active');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const buildAndSaveLocation = useCallback(
    (
      lat: number,
      lng: number,
      method: LocationDetectionMethod,
      customLabel?: string,
      pincode?: string,
      accuracyMeters?: number,
      customLabelKn?: string
    ): ActiveUserLocation => {
      const { locality, distanceKm } = findNearestSouthLocality(lat, lng, localities);
      const isOutside = distanceKm > 25;
      const specificLabel =
        customLabel?.trim() ||
        (method === 'gps'
          ? `${locality.name} · ${formatGpsCoordinates(lat, lng)}`
          : `${locality.name} (${locality.pincode})`);
      const specificLabelKn =
        customLabelKn?.trim() ||
        (!customLabel?.trim()
          ? method === 'gps'
            ? `${locality.nameKn} · ${formatGpsCoordinates(lat, lng)}`
            : `${locality.nameKn} (${locality.pincode})`
          : undefined);

      const nextLoc: ActiveUserLocation = {
        localityId: locality.id,
        specificLabel,
        specificLabelKn,
        pincode: pincode || locality.pincode,
        coords: { lat, lng },
        accuracyMeters,
        distanceKm,
        method,
        detectedAt: Date.now(),
        isOutsideSouthBengaluru: isOutside,
      };
      saveLocation(nextLoc);
      return nextLoc;
    },
    [localities, saveLocation]
  );

  const detectMyLocation = useCallback(
    async (preferNetworkFallback = false): Promise<ActiveUserLocation | null> => {
      setGeoStatus('detecting');
      setGeoMessageObj(null);

      const tryNetworkFallback = async (
        reasonPrefix?: BilingualMessage
      ): Promise<ActiveUserLocation | null> => {
        const net = await fetchNetworkLocation();
        if (net) {
          const rev = await reverseGeocodeLabel(net.lat, net.lng);
          const created = buildAndSaveLocation(
            net.lat,
            net.lng,
            'network',
            rev.label || net.label,
            rev.pincode || net.pincode
          );
          setGeoMessageObj(
            reasonPrefix || {
              en: 'Using approximate ISP network location. For exact ward/street accuracy on a laptop, click "Street / PIN / GPS" and enter your PIN code or GPS coordinates.',
              kn: 'ಅಂದಾಜು ISP ನೆಟ್‌ವರ್ಕ್ ಸ್ಥಳವನ್ನು ಬಳಸಲಾಗುತ್ತಿದೆ. ನಿಖರ ವಾರ್ಡ್/ರಸ್ತೆಗಾಗಿ "ಬೀದಿ / ಪಿನ್ / GPS" ಕ್ಲಿಕ್ ಮಾಡಿ ಪಿನ್ ಕೋಡ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ ನಮೂದಿಸಿ.',
            }
          );
          return created;
        }
        return null;
      };

      if (preferNetworkFallback) {
        const netLoc = await tryNetworkFallback();
        if (!netLoc) {
          setGeoStatus('error');
          setGeoMessageObj({
            en: 'Could not auto-detect network location. Enter your Bangalore South street, PIN code, or GPS coordinates below.',
            kn: 'ನೆಟ್‌ವರ್ಕ್ ಸ್ಥಳವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಕೆಳಗೆ ನಿಮ್ಮ ರಸ್ತೆ, ಪಿನ್ ಕೋಡ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ ನಮೂದಿಸಿ.',
          });
        }
        return netLoc;
      }

      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        const netLoc = await tryNetworkFallback();
        if (!netLoc) {
          setGeoStatus('error');
          setGeoMessageObj({
            en: 'Browser GPS is unavailable on this device. Enter your street, 6-digit PIN code, or GPS coordinates below.',
            kn: 'ಈ ಸಾಧನದಲ್ಲಿ ಬ್ರೌಸರ್ GPS ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ನಿಮ್ಮ ರಸ್ತೆ, 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ ನಮೂದಿಸಿ.',
          });
        }
        return netLoc;
      }

      try {
        const pos = await acquirePreciseGpsPosition();
        const { latitude, longitude, accuracy } = pos.coords;
        const accuracyMeters =
          typeof accuracy === 'number' && Number.isFinite(accuracy)
            ? Math.round(accuracy)
            : undefined;

        const rev = await reverseGeocodeLabel(latitude, longitude);
        const created = buildAndSaveLocation(
          latitude,
          longitude,
          'gps',
          rev.label,
          rev.pincode,
          accuracyMeters
        );

        if (accuracyMeters && accuracyMeters > 150) {
          const distStr =
            accuracyMeters >= 1000
              ? `${(accuracyMeters / 1000).toFixed(1)} km`
              : `${accuracyMeters} m`;
          const distStrKn =
            accuracyMeters >= 1000
              ? `${(accuracyMeters / 1000).toFixed(1)} ಕಿ.ಮೀ.`
              : `${accuracyMeters} ಮೀ.`;
          setGeoMessageObj({
            en: `Device reported coarse positioning (±${distStr}). Move near a window / turn on device GPS, or enter exact street, PIN, or GPS coordinates via "Street / PIN / GPS".`,
            kn: `ಸಾಧನವು ಅಂದಾಜು ಸ್ಥಳವನ್ನು ನೀಡಿದೆ (±${distStrKn}). ನಿಖರ GPS ಗಾಗಿ ಕಿಟಕಿ ಹತ್ತಿರ ತೆರಳಿ ಅಥವಾ "ಬೀದಿ / ಪಿನ್ / GPS" ಮೂಲಕ ನಿಖರ ವಿವರ ನಮೂದಿಸಿ.`,
          });
        }
        return created;
      } catch (err) {
        const geoErr = err as GeolocationPositionError | undefined;
        const msgLower = (geoErr?.message || '').toLowerCase();
        const isPolicyBlocked =
          msgLower.includes('permissions policy') ||
          msgLower.includes('feature policy') ||
          msgLower.includes('origin does not have permission');

        if (geoErr?.code === 1 && !isPolicyBlocked) {
          setGeoStatus('denied');
          setGeoMessageObj({
            en: 'GPS permission was blocked in the browser. Allow location access in browser settings or click "Street / PIN / GPS" to enter your area or coordinates.',
            kn: 'ಬ್ರೌಸರ್‌ನಲ್ಲಿ GPS ಅನುಮತಿಯನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಅಥವಾ "ಬೀದಿ / ಪಿನ್ / GPS" ಕ್ಲಿಕ್ ಮಾಡಿ.',
          });
          return null;
        }

        const netLoc = await tryNetworkFallback({
          en: 'Precise GPS hardware was unavailable on this browser/device, so we matched your approximate network area. Use "Street / PIN / GPS" to enter exact coordinates or PIN.',
          kn: 'ಈ ಬ್ರೌಸರ್/ಸಾಧನದಲ್ಲಿ ನಿಖರ GPS ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ ಅಂದಾಜು ನೆಟ್‌ವರ್ಕ್ ಪ್ರದೇಶವನ್ನು ಹೊಂದಿಸಲಾಗಿದೆ. ನಿಖರ GPS ಅಥವಾ ಪಿನ್‌ಗಾಗಿ "ಬೀದಿ / ಪಿನ್ / GPS" ಬಳಸಿ.',
        });
        if (!netLoc) {
          setGeoStatus('error');
          setGeoMessageObj({
            en: 'GPS service could not be reached. Enter your Bangalore South street, 6-digit PIN, or GPS coordinates below.',
            kn: 'GPS ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಕೆಳಗೆ ನಿಮ್ಮ ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ರಸ್ತೆ, 6 ಅಂಕಿಯ ಪಿನ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ ನಮೂದಿಸಿ.',
          });
        }
        return netLoc;
      }
    },
    [buildAndSaveLocation]
  );

  const detectPreciseGps = useCallback(
    () => detectMyLocation(false),
    [detectMyLocation]
  );

  const pinpointByAddressOrPin = useCallback(
    async (rawQuery: string): Promise<{ ok: boolean; message?: string }> => {
      const q = rawQuery.trim();
      if (q.length < 2) {
        return {
          ok: false,
          message:
            lang === 'kn'
              ? 'ದಯವಿಟ್ಟು ಪ್ರದೇಶ, ರಸ್ತೆ ಹೆಸರು, 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ (ಉದಾ: 12.9308, 77.5838) ನಮೂದಿಸಿ.'
              : 'Enter a locality, street name, 6-digit PIN code, or GPS coordinates (e.g., 12.9308, 77.5838).',
        };
      }

      // Direct GPS lat, lng coordinate input support (e.g., "12.9308, 77.5838")
      const coordMatch = q.match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
      if (coordMatch) {
        const lat = Number(coordMatch[1]);
        const lng = Number(coordMatch[2]);
        if (
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          lat >= -90 &&
          lat <= 90 &&
          lng >= -180 &&
          lng <= 180 &&
          !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001)
        ) {
          const rev = await reverseGeocodeLabel(lat, lng);
          buildAndSaveLocation(
            lat,
            lng,
            'gps',
            rev.label || formatGpsCoordinates(lat, lng),
            rev.pincode,
            10
          );
          return { ok: true };
        }
      }

      const qLower = q.toLowerCase();
      const digitsOnly = q.replace(/\D/g, '');

      const directoryMatch = BANGALORE_SOUTH_DIRECTORY.find((entry) =>
        entry.keys.some(
          (k) =>
            (digitsOnly.length === 6 && k === digitsOnly) ||
            qLower === k ||
            (k.length >= 4 && qLower.includes(k))
        )
      );

      if (directoryMatch && (digitsOnly.length === 6 || qLower.length <= 24)) {
        buildAndSaveLocation(
          directoryMatch.lat,
          directoryMatch.lng,
          'pin-search',
          directoryMatch.label,
          directoryMatch.pincode,
          undefined,
          directoryMatch.labelKn
        );
        return { ok: true };
      }

      const directMatch = localities.find(
        (loc) =>
          loc.name.toLowerCase().includes(qLower) ||
          loc.nameKn.includes(q) ||
          loc.pincode === digitsOnly
      );

      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 5000);
        const searchStr =
          qLower.includes('bengaluru') || qLower.includes('bangalore')
            ? q
            : `${q}, Bengaluru, Karnataka, India`;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=in&viewbox=77.45,13.06,77.79,12.76&bounded=1&limit=1&q=${encodeURIComponent(
            searchStr
          )}`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/json' },
          }
        );
        window.clearTimeout(timer);
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length > 0) {
            const top = rows[0];
            const lat = Number(top.lat);
            const lng = Number(top.lon);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              const addr = top.address || {};
              const shortParts = [
                addr.road || addr.neighbourhood || addr.suburb || q,
                addr.suburb || addr.city_district || 'Bengaluru',
              ].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);
              buildAndSaveLocation(
                lat,
                lng,
                'pin-search',
                shortParts.join(', '),
                typeof addr.postcode === 'string'
                  ? addr.postcode
                  : directoryMatch?.pincode || directMatch?.pincode
              );
              return { ok: true };
            }
          }
        }
      } catch {
        // Fall through to verified local directory match
      }

      if (directoryMatch) {
        buildAndSaveLocation(
          directoryMatch.lat,
          directoryMatch.lng,
          'pin-search',
          `${q} — ${directoryMatch.label}`,
          directoryMatch.pincode,
          undefined,
          `${q} — ${directoryMatch.labelKn}`
        );
        return { ok: true };
      }

      if (directMatch) {
        saveLocation({
          localityId: directMatch.id,
          specificLabel: `${q} — ${directMatch.name}`,
          specificLabelKn: `${q} — ${directMatch.nameKn}`,
          pincode: directMatch.pincode,
          coords: directMatch.geoCoords,
          distanceKm: 0,
          method: 'pin-search',
          detectedAt: Date.now(),
          isOutsideSouthBengaluru: false,
        });
        return { ok: true };
      }

      return {
        ok: false,
        message:
          lang === 'kn'
            ? 'ಬೆಂಗಳೂರಿನಲ್ಲಿ ಆ ವಿಳಾಸವನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಬ್ಲಾಕ್, ರಸ್ತೆ, 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಅಥವಾ GPS ನಿರ್ದೇಶಾಂಕ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not pinpoint that address inside Bengaluru. Try a Bangalore South block, road, 6-digit PIN, or GPS coordinates (e.g., 12.9308, 77.5838).',
      };
    },
    [buildAndSaveLocation, lang, localities, saveLocation]
  );

  const selectManualLocality = useCallback(
    (localityId: string, specificLabel?: string) => {
      const found = localities.find((l) => l.id === localityId);
      if (!found) return;
      saveLocation({
        localityId: found.id,
        specificLabel: specificLabel?.trim() || `${found.name} (${found.pincode})`,
        specificLabelKn: specificLabel?.trim()
          ? specificLabel.trim()
          : `${found.nameKn} (${found.pincode})`,
        pincode: found.pincode,
        coords: found.geoCoords,
        distanceKm: 0,
        method: 'manual',
        detectedAt: Date.now(),
        isOutsideSouthBengaluru: false,
      });
    },
    [localities, saveLocation]
  );

  const dismissPrompt = useCallback(() => {
    setGeoStatus('dismissed');
    setGeoMessageObj(null);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore
    }
  }, []);

  const clearUserLocation = useCallback(() => {
    setRawUserLocation(null);
    setGeoStatus('prompt');
    setGeoMessageObj(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(DISMISS_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const activeLocality = useMemo(() => {
    if (rawUserLocation) {
      const matched = localities.find((l) => l.id === rawUserLocation.localityId);
      if (matched) return matched;
    }
    return localities[0];
  }, [localities, rawUserLocation]);

  // Expose localized `specificLabel` dynamically when user toggles EN ↔ ಕನ್ನಡ
  const userLocation = useMemo<ActiveUserLocation | null>(() => {
    if (!rawUserLocation) return null;
    if (lang !== 'kn') return rawUserLocation;

    if (rawUserLocation.specificLabelKn) {
      return { ...rawUserLocation, specificLabel: rawUserLocation.specificLabelKn };
    }
    const dirMatch = BANGALORE_SOUTH_DIRECTORY.find(
      (entry) => entry.label === rawUserLocation.specificLabel
    );
    if (dirMatch) {
      return { ...rawUserLocation, specificLabel: dirMatch.labelKn };
    }
    const locMatch = localities.find((l) => l.id === rawUserLocation.localityId);
    if (
      locMatch &&
      rawUserLocation.specificLabel === `${locMatch.name} (${locMatch.pincode})`
    ) {
      return { ...rawUserLocation, specificLabel: `${locMatch.nameKn} (${locMatch.pincode})` };
    }
    return rawUserLocation;
  }, [lang, localities, rawUserLocation]);

  const geoMessage = geoMessageObj ? geoMessageObj[lang] : null;
  const isPreciseGps = isPreciseGpsFix(userLocation);

  const value: LocationContextValue = {
    userLocation,
    activeLocality,
    geoStatus,
    geoMessage,
    isPreciseGps,
    viewMode,
    setViewMode,
    detectMyLocation,
    detectPreciseGps,
    pinpointByAddressOrPin,
    selectManualLocality,
    dismissPrompt,
    clearUserLocation,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export function useUserLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useUserLocation must be used within a LocationProvider');
  }
  return ctx;
}
