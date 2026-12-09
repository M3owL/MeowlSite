/**
 * Logo trimming.
 *
 * Why this exists: every Steam wordmark is served on a fixed 16:9 canvas --
 * measured on real assets, `logo.png` is always 640x360 and `logo_2x.png`
 * 1280x720, whatever the artwork inside actually looks like. The wordmark is
 * centred in that canvas with transparent padding, and the amount of padding
 * varies per game: Power Network Tycoon fills the full width but only ~75% of
 * the height, ShantyTown nearly fills it, and an uploaded 1280x720 wordmark can
 * fill all of it.
 *
 * Rendering that canvas with `object-contain` therefore gives every card a
 * different optical logo size, and a logo that never sits on the same baseline
 * as its neighbours. Measuring the alpha bounding box and cropping to it makes
 * every wordmark render at the same cap height.
 *
 * `alphaBounds` is pure so it can be tested in Node; the canvas plumbing around
 * it is browser-only.
 */

/**
 * Bounding box of the pixels that are not effectively transparent.
 *
 * @param {Uint8ClampedArray} rgba  RGBA bytes, 4 per pixel, row-major.
 * @param {number} width
 * @param {number} height
 * @param {{threshold?: number, minCoverage?: number}} options
 *   `threshold` is the alpha value above which a pixel counts as ink (0-255).
 *   `minCoverage` rejects a box covering less than this fraction of the canvas,
 *   which is how a stray watermark pixel is told apart from a real wordmark.
 * @returns {{x: number, y: number, width: number, height: number} | null}
 *   `null` means "do not trim": no ink at all, or the box is already the full
 *   canvas, or it is too small to be the logo.
 */
export function alphaBounds(rgba, width, height, options = {}) {
  const { threshold = 8, minCoverage = 0.02 } = options;

  if (!rgba || !width || !height) return null;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      if (rgba[rowStart + x * 4 + 3] < threshold) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  // Fully transparent: nothing to show, and nothing to crop to.
  if (maxX < 0 || maxY < 0) return null;

  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;

  // Already tight. Cropping would produce an identical bitmap for more memory.
  if (boxWidth === width && boxHeight === height) return null;

  if ((boxWidth * boxHeight) / (width * height) < minCoverage) return null;

  return { x: minX, y: minY, width: boxWidth, height: boxHeight };
}

/** Longest edge used when scanning for the alpha box. 1024 is plenty to find it. */
const SCAN_MAX_EDGE = 1024;

/** One fetch + decode per URL per session. */
const cache = new Map();

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    // Steam and Supabase storage both answer `Access-Control-Allow-Origin: *`,
    // which is what makes the canvas readable instead of tainted. If a host
    // ever stops sending it, `getImageData` throws and the caller falls back to
    // the untrimmed image.
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

async function trim(url) {
  if (typeof document === 'undefined') return null;

  const image = await loadImage(url);
  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;
  if (!naturalWidth || !naturalHeight) return null;

  const scale = Math.min(1, SCAN_MAX_EDGE / Math.max(naturalWidth, naturalHeight));
  const scanWidth = Math.max(1, Math.round(naturalWidth * scale));
  const scanHeight = Math.max(1, Math.round(naturalHeight * scale));

  const scan = document.createElement('canvas');
  scan.width = scanWidth;
  scan.height = scanHeight;

  const scanContext = scan.getContext('2d', { willReadFrequently: true });
  if (!scanContext) return null;

  scanContext.drawImage(image, 0, 0, scanWidth, scanHeight);

  let pixels;
  try {
    pixels = scanContext.getImageData(0, 0, scanWidth, scanHeight).data;
  } catch {
    // Tainted canvas: the host did not allow the read. Show the image as-is.
    return null;
  }

  const box = alphaBounds(pixels, scanWidth, scanHeight);
  if (!box) return null;

  // Back to natural pixels so the crop keeps full resolution.
  const cropX = Math.round(box.x / scale);
  const cropY = Math.round(box.y / scale);
  const cropWidth = Math.max(1, Math.round(box.width / scale));
  const cropHeight = Math.max(1, Math.round(box.height / scale));

  const out = document.createElement('canvas');
  out.width = cropWidth;
  out.height = cropHeight;

  const outContext = out.getContext('2d');
  if (!outContext) return null;

  outContext.drawImage(
    image,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    cropWidth,
    cropHeight,
  );

  return {
    src: out.toDataURL('image/png'),
    width: cropWidth,
    height: cropHeight,
    naturalWidth,
    naturalHeight,
    /** Fraction of the original canvas the wordmark actually occupies. */
    coverage: (cropWidth * cropHeight) / (naturalWidth * naturalHeight),
  };
}

/**
 * Resolve a logo URL to a trimmed data URL.
 *
 * @returns {Promise<{src: string, width: number, height: number,
 *   naturalWidth: number, naturalHeight: number, coverage: number} | null>}
 *   `null` means the image should be rendered untrimmed (or could not be read).
 */
export function trimLogo(url) {
  if (!url) return Promise.resolve(null);
  if (cache.has(url)) return cache.get(url);

  const pending = trim(url).catch(() => null);
  cache.set(url, pending);
  return pending;
}

/** Test seam: forget cached results. */
export function clearLogoCache() {
  cache.clear();
}
