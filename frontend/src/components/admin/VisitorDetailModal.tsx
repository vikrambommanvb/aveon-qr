import { X } from 'lucide-react';
import type { AdminVisitorRecord } from '../../api/admin';
import { formatVisitorDate } from '../../utils/date';

interface VisitorDetailModalProps {
  visitor: AdminVisitorRecord | null;
  onClose: () => void;
}

export function VisitorDetailModal({ visitor, onClose }: VisitorDetailModalProps) {
  if (!visitor) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-lg rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-lg">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
          <div>
            <h2
              id="visitor-detail-title"
              className="text-lg font-semibold text-[var(--color-text-primary)]"
            >
              {visitor.full_name}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Registered {formatVisitorDate(visitor.created_at)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close details"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[var(--color-text-muted)]">Mobile Number</dt>
            <dd className="font-medium text-[var(--color-text-primary)]">
              {visitor.mobile_number}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-text-muted)]">Email Address</dt>
            <dd className="font-medium text-[var(--color-text-primary)] break-all">
              {visitor.email}
            </dd>
          </div>

          {(visitor.company || visitor.designation) && (
            <>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  Company / Organization
                </dt>
                <dd className="font-medium text-[var(--color-text-primary)]">
                  {visitor.company || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">Designation</dt>
                <dd className="font-medium text-[var(--color-text-primary)]">
                  {visitor.designation || '—'}
                </dd>
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <dt className="text-xs text-[var(--color-text-muted)]">
              Interested Services
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {visitor.services.map((s) => (
                <span
                  key={s.slug}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-primary)]"
                >
                  {s.name}
                </span>
              ))}
            </dd>
          </div>

          {visitor.custom_service && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-[var(--color-text-muted)]">
                Specified Service
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--color-text-primary)]">
                {visitor.custom_service}
              </dd>
            </div>
          )}

          <div className="sm:col-span-2">
            <dt className="text-xs text-[var(--color-text-muted)]">
              Additional Notes / Enquiry
            </dt>
            <dd className="mt-1 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-text-primary)] whitespace-pre-wrap">
              {visitor.enquiry_message || 'No additional notes provided.'}
            </dd>
          </div>

          <div className="sm:col-span-2">
            <dt className="text-xs text-[var(--color-text-muted)]">Consent Status</dt>
            <dd className="font-medium text-[var(--color-success)]">
              {visitor.consent_given ? 'Consent given' : 'Not given'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
