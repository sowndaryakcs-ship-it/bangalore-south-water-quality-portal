/**
 * Client-side canvas image compression helper so portraits (About page) and
 * complaint evidence photos stay crisp while remaining comfortably under
 * Firestore document size limits (<220 KB per image document).
 */
export async function compressImageFileToDataUrl(
  file: File,
  options?: {
    maxDimension?: number;
    quality?: number;
    maxBase64Chars?: number;
  }
): Promise<string> {
  const maxDimension = options?.maxDimension ?? 480;
  const initialQuality = options?.quality ?? 0.78;
  const maxBase64Chars = options?.maxBase64Chars ?? 210000;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let quality = initialQuality;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);

    // Step down quality if the encoded JPEG still exceeds the safe Firestore budget
    while (dataUrl.length > maxBase64Chars && quality > 0.35) {
      quality = Number((quality - 0.12).toFixed(2));
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    // Final downscale fallback for very dense high-contrast images
    if (dataUrl.length > maxBase64Chars) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.max(1, Math.round(width * 0.65));
      smallerCanvas.height = Math.max(1, Math.round(height * 0.65));
      const sCtx = smallerCanvas.getContext('2d');
      if (sCtx) {
        sCtx.fillStyle = '#FFFFFF';
        sCtx.fillRect(0, 0, smallerCanvas.width, smallerCanvas.height);
        sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
        dataUrl = smallerCanvas.toDataURL('image/jpeg', 0.62);
      }
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
