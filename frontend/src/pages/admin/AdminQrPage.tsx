import { useEffect, useState } from 'react';
import { Download, QrCode } from 'lucide-react';
import type { AdminUser } from '../../api/admin';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { FormField } from '../../components/ui/FormField';
import {
  DEFAULT_PUBLIC_REGISTRATION_URL,
  generateBrandedQrPngDataUrl,
  generateBrandedQrSvg,
  resolvePublicQrUrl,
} from '../../utils/qr';

interface AdminQrPageProps {
  user?: AdminUser;
}

function getInitialTargetUrl(): string {
  const envUrl = (import.meta.env.VITE_PUBLIC_REGISTRATION_URL ?? '').trim();
  if (!envUrl || envUrl.includes('://', envUrl.indexOf('://') + 3)) {
    return DEFAULT_PUBLIC_REGISTRATION_URL;
  }
  const { resolvedUrl, error } = resolvePublicQrUrl(envUrl, DEFAULT_PUBLIC_REGISTRATION_URL);
  return error ? DEFAULT_PUBLIC_REGISTRATION_URL : resolvedUrl;
}

export function AdminQrPage({ user }: AdminQrPageProps) {
  const [targetUrl, setTargetUrl] = useState<string>(getInitialTargetUrl);
  const [previewPngUrl, setPreviewPngUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const configuredBaseUrl = getInitialTargetUrl();
  const { resolvedUrl, error: urlError } = resolvePublicQrUrl(targetUrl, configuredBaseUrl);
  const isValidPublicUrl = Boolean(resolvedUrl) && urlError === null;

  useEffect(() => {
    if (!isValidPublicUrl) {
      return;
    }

    let active = true;
    generateBrandedQrPngDataUrl(resolvedUrl, 1024)
      .then((dataUrl) => {
        if (active) {
          setPreviewPngUrl(dataUrl);
          setGenerationError(null);
        }
      })
      .catch(() => {
        if (active) {
          setPreviewPngUrl(null);
          setGenerationError('Unable to generate QR preview.');
        }
      });

    return () => {
      active = false;
    };
  }, [isValidPublicUrl, resolvedUrl]);

  const displayedPreviewUrl = isValidPublicUrl ? previewPngUrl : null;
  const canDownload = isValidPublicUrl && !isDownloading;

  const handleDownloadPng = async () => {
    if (!canDownload) return;
    setIsDownloading(true);
    try {
      const dataUrl = await generateBrandedQrPngDataUrl(resolvedUrl, 1024);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'aveon-psg2026-qr.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadSvg = async () => {
    if (!canDownload) return;
    setIsDownloading(true);
    try {
      const svgContent = await generateBrandedQrSvg(resolvedUrl);
      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'aveon-psg2026-qr.svg';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <AdminLayout user={user}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">
            Exhibition QR Code
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Generate a print-ready QR code with the Aveon symbol (Error Correction H)
            pointing to the deployed visitor registration URL.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <FormField
              id="qr-target-url"
              label="Public Registration URL"
              required
              type="url"
              placeholder={DEFAULT_PUBLIC_REGISTRATION_URL}
              hint="Enter an absolute https:// URL or a relative path (never localhost)."
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              error={(targetUrl.trim() ? urlError : null) ?? generationError ?? undefined}
            />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!canDownload}
                onClick={() => void handleDownloadPng()}
                className="inline-flex min-h-[var(--touch-target-min)] flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PNG (1024px)
              </button>
              <button
                type="button"
                disabled={!canDownload}
                onClick={() => void handleDownloadSvg()}
                className="inline-flex min-h-[var(--touch-target-min)] flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-muted)] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download SVG
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 text-center shadow-[var(--shadow-sm)]">
            {displayedPreviewUrl ? (
              <div className="flex flex-col items-center gap-3">
                <img
                  src={displayedPreviewUrl}
                  alt="Aveon Infotech PSG Products 2026 Registration QR Code"
                  className="h-72 w-72 sm:h-80 sm:w-80 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-white p-2 object-contain"
                />
                <p className="max-w-xs break-all text-xs text-[var(--color-text-muted)]">
                  {resolvedUrl}
                </p>
              </div>
            ) : (
              <div className="flex h-72 w-72 sm:h-80 sm:w-80 items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)]">
                <div className="flex flex-col items-center gap-2 px-4">
                  <QrCode className="h-10 w-10" aria-hidden="true" />
                  <span className="text-xs">
                    Enter a valid public URL to preview and download the branded QR code.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
