import QRCode from 'qrcode';
import aveonSymbolUrl from '../assets/aveon-symbol.png';

const LOCALHOST_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1']);

export function validatePublicQrUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return 'Please enter the deployed registration URL.';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Enter a valid URL (for example: https://register.aveoninfotech.com/).';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'URL must start with https:// or http://.';
  }

  if (LOCALHOST_HOSTNAMES.has(parsed.hostname.toLowerCase())) {
    return 'QR code URL cannot point to localhost. Enter the public deployed URL.';
  }

  return null;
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

export async function generateBrandedQrPngDataUrl(
  url: string,
  size = 1024
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  await QRCode.toCanvas(canvas, url, {
    width: size,
    margin: 4,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  const symbolImg = await loadImage(aveonSymbolUrl);

  // Keep white contrast box around ~20% of total QR size (safe for EC level H)
  const boxSize = Math.round(size * 0.21);
  const boxX = Math.round((size - boxSize) / 2);
  const boxY = Math.round((size - boxSize) / 2);
  const padding = Math.round(boxSize * 0.14);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxSize, boxSize, Math.round(size * 0.015));
  ctx.fill();

  const maxSymbolArea = boxSize - padding * 2;
  const aspect = symbolImg.naturalWidth / symbolImg.naturalHeight;
  const drawW = aspect >= 1 ? maxSymbolArea : Math.round(maxSymbolArea * aspect);
  const drawH = aspect >= 1 ? Math.round(maxSymbolArea / aspect) : maxSymbolArea;
  const drawX = Math.round((size - drawW) / 2);
  const drawY = Math.round((size - drawH) / 2);

  ctx.drawImage(symbolImg, drawX, drawY, drawW, drawH);

  return canvas.toDataURL('image/png');
}

export async function generateBrandedQrSvg(url: string): Promise<string> {
  const rawSvg = await QRCode.toString(url, {
    type: 'svg',
    margin: 4,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });

  const viewBoxMatch = rawSvg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  const vbWidth = viewBoxMatch ? Number(viewBoxMatch[1]) : 41;
  const vbHeight = viewBoxMatch ? Number(viewBoxMatch[2]) : 41;

  const { dataUrl, width, height } = await getSymbolBase64DataUrl();

  const boxSize = vbWidth * 0.21;
  const boxX = (vbWidth - boxSize) / 2;
  const boxY = (vbHeight - boxSize) / 2;
  const padding = boxSize * 0.14;
  const maxSymbolArea = boxSize - padding * 2;
  const aspect = width / height;
  const drawW = aspect >= 1 ? maxSymbolArea : maxSymbolArea * aspect;
  const drawH = aspect >= 1 ? maxSymbolArea / aspect : maxSymbolArea;
  const drawX = (vbWidth - drawW) / 2;
  const drawY = (vbHeight - drawH) / 2;
  const radius = vbWidth * 0.015;

  const overlay = [
    `<rect x="${boxX.toFixed(2)}" y="${boxY.toFixed(2)}" width="${boxSize.toFixed(2)}" height="${boxSize.toFixed(2)}" rx="${radius.toFixed(2)}" fill="#ffffff"/>`,
    `<image href="${dataUrl}" x="${drawX.toFixed(2)}" y="${drawY.toFixed(2)}" width="${drawW.toFixed(2)}" height="${drawH.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`,
  ].join('');

  return rawSvg.replace('</svg>', `${overlay}</svg>`);
}
