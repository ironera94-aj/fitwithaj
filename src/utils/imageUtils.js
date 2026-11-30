const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'image/webp',
]);

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateLogoFile(file) {
  if (!file) return { ok: false, error: 'No file selected.' };
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported format. Please upload PNG, JPG, SVG, or WebP.',
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      ok: false,
      error: `File is ${sizeMB} MB. Maximum allowed size is 2 MB.`,
    };
  }
  return { ok: true };
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

function encodeCanvasOptimal(canvas) {
  try {
    const webp = canvas.toDataURL('image/webp', 0.88);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
  } catch {
    // Fallback to PNG below
  }
  return canvas.toDataURL('image/png');
}

export async function processLogoImage(
  dataUrl,
  { maxWidth = 800, maxHeight = 400, cropArea = null, squareSize = null } = {}
) {
  const img = await loadImage(dataUrl);
  const srcX = cropArea ? Math.max(0, cropArea.x) : 0;
  const srcY = cropArea ? Math.max(0, cropArea.y) : 0;
  const srcW = cropArea ? Math.max(1, cropArea.width) : img.naturalWidth || 512;
  const srcH = cropArea ? Math.max(1, cropArea.height) : img.naturalHeight || 512;

  let outW = srcW;
  let outH = srcH;

  if (squareSize) {
    const target = Math.min(squareSize, Math.max(srcW, srcH, 128));
    outW = Math.min(squareSize, target);
    outH = outW;
  } else {
    const ratio = Math.min(1, maxWidth / srcW, maxHeight / srcH);
    outW = Math.max(1, Math.round(srcW * ratio));
    outH = Math.max(1, Math.round(srcH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

  const compressed = encodeCanvasOptimal(canvas);
  return {
    dataUrl: compressed,
    width: outW,
    height: outH,
    bytes: compressed.length,
  };
}

export function getBrandingByteSize(branding) {
  try {
    return new Blob([JSON.stringify(branding || {})]).size;
  } catch {
    return JSON.stringify(branding || {}).length;
  }
}
