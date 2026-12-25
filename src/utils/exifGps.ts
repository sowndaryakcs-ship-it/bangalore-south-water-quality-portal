export interface PhotoGpsMetadata {
  isGeotagged: boolean;
  lat?: number;
  lng?: number;
  formattedCoords?: string;
  dateStamp?: string;
}

function readUint16(view: DataView, offset: number, littleEndian: boolean): number {
  if (offset < 0 || offset + 2 > view.byteLength) return 0;
  return view.getUint16(offset, littleEndian);
}

function readUint32(view: DataView, offset: number, littleEndian: boolean): number {
  if (offset < 0 || offset + 4 > view.byteLength) return 0;
  return view.getUint32(offset, littleEndian);
}

function readAscii(view: DataView, offset: number, length: number): string {
  if (offset < 0 || offset + length > view.byteLength) return '';
  let out = '';
  for (let i = 0; i < length; i++) {
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, littleEndian: boolean): number | null {
  if (offset < 0 || offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  if (den === 0) return null;
  return num / den;
}

function readDmsTriple(view: DataView, offset: number, littleEndian: boolean): number | null {
  const deg = readRational(view, offset, littleEndian);
  const min = readRational(view, offset + 8, littleEndian);
  const sec = readRational(view, offset + 16, littleEndian);
  if (deg === null || min === null || sec === null) return null;
  return deg + min / 60 + sec / 3600;
}

function formatGpsCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(5)}°${latDir}, ${Math.abs(lng).toFixed(5)}°${lngDir}`;
}

function isValidCoordinates(lat: number | null, lng: number | null): boolean {
  if (lat === null || lng === null) return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  // Reject Null Island (0, 0) placeholder tags written by some non-GPS encoders
  if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return false;
  return true;
}

/**
 * Parses a TIFF structure starting at `tiffStart` inside `view` and extracts GPS IFD tags.
 */
function parseTiffForGps(view: DataView, tiffStart: number): PhotoGpsMetadata | null {
  if (tiffStart < 0 || tiffStart + 8 > view.byteLength) return null;

  const byteOrder = readUint16(view, tiffStart, false);
  let littleEndian: boolean;
  if (byteOrder === 0x4949) {
    littleEndian = true; // 'II'
  } else if (byteOrder === 0x4d4d) {
    littleEndian = false; // 'MM'
  } else {
    return null;
  }

  const magic = readUint16(view, tiffStart + 2, littleEndian);
  if (magic !== 42) return null;

  const ifd0Offset = readUint32(view, tiffStart + 4, littleEndian);
  const ifd0Start = tiffStart + ifd0Offset;
  if (ifd0Start + 2 > view.byteLength) return null;

  const ifd0Count = readUint16(view, ifd0Start, littleEndian);
  let gpsIfdOffset: number | null = null;

  for (let i = 0; i < ifd0Count; i++) {
    const entryOffset = ifd0Start + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = readUint16(view, entryOffset, littleEndian);
    if (tag === 0x8825) {
      // GPSInfoIFDPointer
      gpsIfdOffset = readUint32(view, entryOffset + 8, littleEndian);
      break;
    }
  }

  if (gpsIfdOffset === null) return null;

  const gpsStart = tiffStart + gpsIfdOffset;
  if (gpsStart + 2 > view.byteLength) return null;

  const gpsCount = readUint16(view, gpsStart, littleEndian);
  let latRef = '';
  let lngRef = '';
  let latVal: number | null = null;
  let lngVal: number | null = null;
  let dateStamp: string | undefined;

  for (let i = 0; i < gpsCount; i++) {
    const entryOffset = gpsStart + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;

    const tag = readUint16(view, entryOffset, littleEndian);
    const type = readUint16(view, entryOffset + 2, littleEndian);
    const count = readUint32(view, entryOffset + 4, littleEndian);
    const valueOffsetField = entryOffset + 8;

    if (tag === 0x0001 && type === 2) {
      // GPSLatitudeRef (ASCII, 2 bytes inline)
      latRef = readAscii(view, valueOffsetField, Math.min(count, 4)).toUpperCase();
    } else if (tag === 0x0003 && type === 2) {
      // GPSLongitudeRef (ASCII, 2 bytes inline)
      lngRef = readAscii(view, valueOffsetField, Math.min(count, 4)).toUpperCase();
    } else if (tag === 0x0002 && (type === 5 || type === 10) && count >= 3) {
      // GPSLatitude (3 RATIONALs)
      const dataOffset = tiffStart + readUint32(view, valueOffsetField, littleEndian);
      latVal = readDmsTriple(view, dataOffset, littleEndian);
    } else if (tag === 0x0004 && (type === 5 || type === 10) && count >= 3) {
      // GPSLongitude (3 RATIONALs)
      const dataOffset = tiffStart + readUint32(view, valueOffsetField, littleEndian);
      lngVal = readDmsTriple(view, dataOffset, littleEndian);
    } else if (tag === 0x001d && type === 2 && count > 4 && count <= 32) {
      // GPSDateStamp
      const dataOffset = tiffStart + readUint32(view, valueOffsetField, littleEndian);
      dateStamp = readAscii(view, dataOffset, count);
    }
  }

  if (latVal !== null && latRef === 'S') latVal = -Math.abs(latVal);
  if (lngVal !== null && lngRef === 'W') lngVal = -Math.abs(lngVal);

  if (!isValidCoordinates(latVal, lngVal)) {
    return null;
  }

  return {
    isGeotagged: true,
    lat: latVal!,
    lng: lngVal!,
    formattedCoords: formatGpsCoords(latVal!, lngVal!),
    dateStamp,
  };
}

/**
 * Parses XMP GPS tags (`exif:GPSLatitude` / `exif:GPSLongitude`) if present in XML metadata.
 */
function parseXmpCoordinate(raw: string): number | null {
  const cleaned = raw.trim();
  const dirMatch = cleaned.match(/([NSEW])$/i);
  const dir = dirMatch ? dirMatch[1].toUpperCase() : '';
  const numericPart = dir ? cleaned.slice(0, -1).trim() : cleaned;

  // Formats like "12,56.526N" or "12,56,31.56N" or "12.9421"
  const parts = numericPart.split(',').map((p) => Number(p.trim()));
  if (parts.some((n) => Number.isNaN(n))) return null;

  let decimal = 0;
  if (parts.length === 1) {
    decimal = parts[0];
  } else if (parts.length === 2) {
    decimal = Math.abs(parts[0]) + parts[1] / 60;
    if (parts[0] < 0) decimal = -decimal;
  } else if (parts.length >= 3) {
    decimal = Math.abs(parts[0]) + parts[1] / 60 + parts[2] / 3600;
    if (parts[0] < 0) decimal = -decimal;
  } else {
    return null;
  }

  if (dir === 'S' || dir === 'W') decimal = -Math.abs(decimal);
  return decimal;
}

function scanXmpForGps(bytes: Uint8Array): PhotoGpsMetadata | null {
  const maxScan = Math.min(bytes.length, 300000);
  let text = '';
  try {
    text = new TextDecoder('latin1').decode(bytes.subarray(0, maxScan));
  } catch {
    return null;
  }

  const latMatch =
    text.match(/exif:GPSLatitude\s*=\s*"([^"]+)"/i) ||
    text.match(/<exif:GPSLatitude>([^<]+)<\/exif:GPSLatitude>/i);
  const lngMatch =
    text.match(/exif:GPSLongitude\s*=\s*"([^"]+)"/i) ||
    text.match(/<exif:GPSLongitude>([^<]+)<\/exif:GPSLongitude>/i);

  if (!latMatch || !lngMatch) return null;

  const lat = parseXmpCoordinate(latMatch[1]);
  const lng = parseXmpCoordinate(lngMatch[1]);
  if (!isValidCoordinates(lat, lng)) return null;

  return {
    isGeotagged: true,
    lat: lat!,
    lng: lng!,
    formattedCoords: formatGpsCoords(lat!, lng!),
  };
}

/**
 * Inspects an uploaded image file's binary EXIF / XMP headers to verify whether
 * it contains genuine embedded GPS geotag coordinates.
 * Supports JPEG (APP1 EXIF & XMP), PNG (eXIf chunk), WebP (RIFF EXIF chunk),
 * and HEIC/HEIF/general Exif\0\0 headers.
 */
export async function extractPhotoGpsMetadata(file: File): Promise<PhotoGpsMetadata> {
  try {
    // EXIF/XMP metadata sits in the leading portion of image files; cap read to 4 MB safely
    const slice = file.slice(0, Math.min(file.size, 4 * 1024 * 1024));
    const buffer = await slice.arrayBuffer();
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);

    if (view.byteLength < 12) {
      return { isGeotagged: false };
    }

    // 1. JPEG: starts with 0xFFD8
    if (view.getUint16(0, false) === 0xffd8) {
      let offset = 2;
      while (offset + 4 <= view.byteLength) {
        if (view.getUint8(offset) !== 0xff) break;
        const marker = view.getUint8(offset + 1);
        offset += 2;

        // Start of Scan (0xDA) or End of Image (0xD9) -> stop scanning headers
        if (marker === 0xda || marker === 0xd9) break;
        // Standalone markers without length
        if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;

        if (offset + 2 > view.byteLength) break;
        const segLen = view.getUint16(offset, false);
        if (segLen < 2) break;

        if (marker === 0xe1 && offset + 8 <= view.byteLength) {
          // APP1: Check for "Exif\0\0"
          const header = readAscii(view, offset + 2, 6);
          if (header === 'Exif') {
            const parsed = parseTiffForGps(view, offset + 8);
            if (parsed?.isGeotagged) return parsed;
          }
        }
        offset += segLen;
      }
    }

    // 2. PNG: starts with 89 50 4E 47 0D 0A 1A 0A
    if (
      view.getUint32(0, false) === 0x89504e47 &&
      view.getUint32(4, false) === 0x0d0a1a0a
    ) {
      let offset = 8;
      while (offset + 12 <= view.byteLength) {
        const chunkLen = view.getUint32(offset, false);
        const chunkType = readAscii(view, offset + 4, 4);
        const dataStart = offset + 8;
        if (chunkType === 'eXIf' && dataStart + chunkLen <= view.byteLength) {
          const parsed = parseTiffForGps(view, dataStart);
          if (parsed?.isGeotagged) return parsed;
        }
        if (chunkType === 'IEND') break;
        offset = dataStart + chunkLen + 4;
      }
    }

    // 3. WebP: RIFF....WEBP
    if (
      readAscii(view, 0, 4) === 'RIFF' &&
      readAscii(view, 8, 4) === 'WEBP'
    ) {
      let offset = 12;
      while (offset + 8 <= view.byteLength) {
        const chunkId = readAscii(view, offset, 4);
        const chunkSize = view.getUint32(offset + 4, true);
        const dataStart = offset + 8;
        if (chunkId === 'EXIF' && dataStart + 8 <= view.byteLength) {
          const maybeExif = readAscii(view, dataStart, 4);
          const tiffOffset = maybeExif === 'Exif' ? dataStart + 6 : dataStart;
          const parsed = parseTiffForGps(view, tiffOffset);
          if (parsed?.isGeotagged) return parsed;
        }
        offset = dataStart + chunkSize + (chunkSize % 2);
      }
    }

    // 4. Generic Exif\0\0 scan (handles HEIC/HEIF/AVIF & non-standard containers)
    const scanLimit = Math.min(bytes.length - 14, 512000);
    for (let i = 0; i < scanLimit; i++) {
      if (
        bytes[i] === 0x45 && // E
        bytes[i + 1] === 0x78 && // x
        bytes[i + 2] === 0x69 && // i
        bytes[i + 3] === 0x66 && // f
        bytes[i + 4] === 0x00 &&
        bytes[i + 5] === 0x00
      ) {
        const parsed = parseTiffForGps(view, i + 6);
        if (parsed?.isGeotagged) return parsed;
      }
    }

    // 5. Fallback XMP GPS XML scan
    const xmpGps = scanXmpForGps(bytes);
    if (xmpGps?.isGeotagged) return xmpGps;

    return { isGeotagged: false };
  } catch {
    return { isGeotagged: false };
  }
}

/**
 * Extracts verified GPS coordinates embedded in stored complaint photo filenames
 * formatted as `filename.jpg [GPS: 12.93080, 77.58380]`.
 */
export function parseStoredPhotoGps(
  fileName: string
): { cleanName: string; lat: number; lng: number; formatted: string } | null {
  const match = fileName.match(/\s*\[GPS:\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\]\s*$/i);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!isValidCoordinates(lat, lng)) return null;
  return {
    cleanName: fileName.slice(0, match.index).trim() || fileName,
    lat,
    lng,
    formatted: formatGpsCoords(lat, lng),
  };
}
