import QRCode from 'qrcode';
import aveonSymbolUrl from '../assets/aveon-symbol.png';

const LOCALHOST_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1']);
const QUIET_ZONE_MODULES = 4;
export const DEFAULT_PUBLIC_REGISTRATION_URL = 'https://expo.aveoninfotech.com/';

interface SymbolMetrics {
  drawW: number;
  drawH: number;
  drawX: number;
  drawY: number;
}

function getConfiguredBaseUrl(configuredUrl?: string): string {
  const candidate = (configuredUrl ?? '').trim();
  if (!candidate || candidate.includes('://', candidate.indexOf('://') + 3)) {
    return DEFAULT_PUBLIC_REGISTRATION_URL;
  }
  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      !LOCALHOST_HOSTNAMES.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
  } catch {
    // Fall back to default public URL
  }
  return DEFAULT_PUBLIC_REGISTRATION_URL;
}

export function resolvePublicQrUrl(
  rawUrl: string,
  configuredBaseUrl?: string
): { resolvedUrl: string; error: string | null } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { resolvedUrl: '', error: 'Please enter the deployed registration URL.' };
  }

  let parsed: URL;
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      // Complete HTTP/HTTPS URL: always treat as absolute, never prepend origin or base URL
      parsed = new URL(trimmed);
    } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      return { resolvedUrl: '', error: 'URL must start with https:// or http://.' };
    } else {
      // Relative path: resolve against the configured public registration base URL
      const base = getConfiguredBaseUrl(configuredBaseUrl);
      parsed = new URL(trimmed, base);
    }
  } catch {
    return {
      resolvedUrl: '',
      error: `Enter a valid URL (for example: ${DEFAULT_PUBLIC_REGISTRATION_URL}).`,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { resolvedUrl: '', error: 'URL must start with https:// or http://.' };
  }

  if (LOCALHOST_HOSTNAMES.has(parsed.hostname.toLowerCase())) {
    return {
      resolvedUrl: '',
      error: 'QR code URL cannot point to localhost. Enter the public deployed URL.',
    };
  }

  return { resolvedUrl: parsed.toString(), error: null };
}

export function validatePublicQrUrl(rawUrl: string): string | null {
  return resolvePublicQrUrl(rawUrl).error;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load Aveon symbol image.'));
    img.src = src;
  });
}

async function getSymbolBase64DataUrl(): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  const img = await loadImage(aveonSymbolUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }
  ctx.drawImage(img, 0, 0);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: img.naturalWidth,
    height: img.naturalHeight,
  };
}

function isProtectedFinderOrTiming(row: number, col: number, count: number): boolean {
  if (row <= 8 && col <= 8) return true;
  if (row <= 8 && col >= count - 9) return true;
  if (row >= count - 9 && col <= 8) return true;
  if (row === 6 || col === 6) return true;
  return false;
}

/**
 * Determines whether a QR module falls inside the V-contoured central knockout
 * tailored to the Aveon V-shaped symbol so surrounding modules remain whole squares.
 */
function isInsideVKnockout(
  row: number,
  col: number,
  moduleCount: number,
  symbolWidthModules: number,
  symbolHeightModules: number
): boolean {
  if (isProtectedFinderOrTiming(row, col, moduleCount)) {
    return false;
  }

  const center = (moduleCount - 1) / 2;
  const symbolTop = center - symbolHeightModules / 2;
  const symbolBottom = center + symbolHeightModules / 2;

  const padTop = 0.85;
  const padBottom = 0.95;
  const padSide = 1.05;

  const zoneTop = symbolTop - padTop;
  const zoneBottom = symbolBottom + padBottom;

  if (row < zoneTop || row > zoneBottom) {
    return false;
  }

  const t = Math.max(0, Math.min(1, (row - symbolTop) / symbolHeightModules));
  const topHalfWidth = symbolWidthModules / 2 + padSide;
  const tipHalfWidth = 1.35;
  const halfWidthAtRow =
    row < symbolTop
      ? topHalfWidth
      : topHalfWidth * (1 - t) + tipHalfWidth * t;

  return Math.abs(col - center) <= halfWidthAtRow;
}

function computeSymbolMetrics(
  totalSizePx: number,
  moduleCount: number,
  aspect: number
): {
  moduleSize: number;
  symbolWidthModules: number;
  symbolHeightModules: number;
  metrics: SymbolMetrics;
} {
  const totalGridModules = moduleCount + QUIET_ZONE_MODULES * 2;
  const moduleSize = totalSizePx / totalGridModules;

  const symbolWidthModules = Math.max(5.4, Math.min(8.4, moduleCount * 0.22));
  const symbolHeightModules = symbolWidthModules / aspect;

  const drawW = symbolWidthModules * moduleSize;
  const drawH = symbolHeightModules * moduleSize;
  const drawX = (totalSizePx - drawW) / 2;
  const drawY = (totalSizePx - drawH) / 2 - moduleSize * 0.12;

  return {
    moduleSize,
    symbolWidthModules,
    symbolHeightModules,
    metrics: { drawW, drawH, drawX, drawY },
  };
}

export async function generateBrandedQrPngDataUrl(
  url: string,
  size = 1024
): Promise<string> {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'H' });
  const moduleCount = qr.modules.size;
  const symbolImg = await loadImage(aveonSymbolUrl);
  const aspect = symbolImg.naturalWidth / symbolImg.naturalHeight;

  const { moduleSize, symbolWidthModules, symbolHeightModules, metrics } =
    computeSymbolMetrics(size, moduleCount, aspect);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#000000';
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (!qr.modules.get(r, c)) continue;
      if (isInsideVKnockout(r, c, moduleCount, symbolWidthModules, symbolHeightModules)) {
        continue;
      }

      const x0 = Math.round((c + QUIET_ZONE_MODULES) * moduleSize);
      const y0 = Math.round((r + QUIET_ZONE_MODULES) * moduleSize);
      const x1 = Math.round((c + 1 + QUIET_ZONE_MODULES) * moduleSize);
      const y1 = Math.round((r + 1 + QUIET_ZONE_MODULES) * moduleSize);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  }

  ctx.drawImage(
    symbolImg,
    metrics.drawX,
    metrics.drawY,
    metrics.drawW,
    metrics.drawH
  );

  return canvas.toDataURL('image/png');
}

export async function generateBrandedQrSvg(url: string): Promise<string> {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'H' });
  const moduleCount = qr.modules.size;
  const totalGridModules = moduleCount + QUIET_ZONE_MODULES * 2;
  const { dataUrl, width, height } = await getSymbolBase64DataUrl();
  const aspect = width / height;

  const { symbolWidthModules, symbolHeightModules, metrics } = computeSymbolMetrics(
    totalGridModules,
    moduleCount,
    aspect
  );

  const pathParts: string[] = [];
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (!qr.modules.get(r, c)) continue;
      if (isInsideVKnockout(r, c, moduleCount, symbolWidthModules, symbolHeightModules)) {
        continue;
      }
      const x = c + QUIET_ZONE_MODULES;
      const y = r + QUIET_ZONE_MODULES;
      pathParts.push(`M${x} ${y}h1v1h-1z`);
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalGridModules} ${totalGridModules}" shape-rendering="crispEdges">`,
    `<rect width="${totalGridModules}" height="${totalGridModules}" fill="#ffffff"/>`,
    `<path fill="#000000" d="${pathParts.join('')}"/>`,
    `<image href="${dataUrl}" x="${metrics.drawX.toFixed(3)}" y="${metrics.drawY.toFixed(3)}" width="${metrics.drawW.toFixed(3)}" height="${metrics.drawH.toFixed(3)}" preserveAspectRatio="xMidYMid meet"/>`,
    `</svg>`,
  ].join('');
}
