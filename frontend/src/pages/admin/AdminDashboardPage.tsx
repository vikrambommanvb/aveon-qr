import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, GitMerge, Layers, RefreshCw, Users } from 'lucide-react';
import {
  fetchAdminSummary,
  type AdminSummaryResponse,
  type AdminUser,
  type AdminVisitorRecord,
} from '../../api/admin';
import { ApiError } from '../../api/client';
import { VisitorDetailModal } from '../../components/admin/VisitorDetailModal';
import { formatVisitorDate } from '../../utils/date';
import { AdminLayout } from '../../components/layout/AdminLayout';

interface AdminDashboardPageProps {
  user?: AdminUser;
}

export function AdminDashboardPage({ user }: AdminDashboardPageProps) {
  const [summary, setSummary] = useState<AdminSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedVisitor, setSelectedVisitor] = useState<AdminVisitorRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminSummary()
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof ApiError ? err.message : 'Failed to load dashboard summary.';
        setError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  return (
    <AdminLayout user={user}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">
              Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
              Live exhibition visitor summary and service interest breakdown.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-muted)] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>

            <Link
              to="/admin/visitors"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              All Visitors
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-sm font-medium text-[var(--color-error)]"
          >
            {error}
          </div>
        )}

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            to="/admin/visitors"
            className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                Total Unique Visitors
              </span>
              <Users className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[var(--color-text-primary)]">
              {summary ? summary.total_visitors : '—'}
            </p>
          </Link>

          <Link
            to="/admin/visitors?category=BUILD"
            className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                BUILD Interested
              </span>
              <Layers className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[var(--color-text-primary)]">
              {summary ? summary.build_visitors : '—'}
            </p>
          </Link>

          <Link
            to="/admin/visitors?category=OPERATIONS"
            className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                OPERATIONS Interested
              </span>
              <Briefcase className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[var(--color-text-primary)]">
              {summary ? summary.operations_visitors : '—'}
            </p>
          </Link>

          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                Multiple-Service Visitors
              </span>
              <GitMerge className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[var(--color-text-primary)]">
              {summary ? summary.multi_service_visitors : '—'}
            </p>
          </div>
        </div>

        {/* Service-wise Counts */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              Visitors by Service
            </h2>
            <span className="text-xs text-[var(--color-text-muted)]">
              Click a service to view its visitors
            </span>
          </div>

          {isLoading && !summary ? (
            <p className="text-sm text-[var(--color-text-muted)]">
              Loading service breakdown...
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summary?.services.map((service) => (
                <Link
                  key={service.slug}
                  to={`/admin/visitors?service=${service.slug}`}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3.5 py-3 transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      {service.category}
                    </p>
                    <p className="text-sm font-medium text-[var(--color-text-primary)]">
                      {service.name}
                    </p>
                  </div>
                  <span className="inline-flex min-w-[2.25rem] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2 py-1 text-sm font-semibold text-[var(--color-text-primary)]">
                    {service.visitor_count}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Registrations */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              Recent Registrations
            </h2>
            <Link
              to="/admin/visitors"
              className="text-xs font-medium text-[var(--color-primary)] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Interested Services</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {!summary || summary.recent_visitors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-[var(--color-text-muted)]"
                    >
                      {isLoading
                        ? 'Loading recent registrations...'
                        : 'No visitor registrations recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  summary.recent_visitors.map((visitor) => (
                    <tr
                      key={visitor.id}
                      onClick={() => setSelectedVisitor(visitor)}
                      className="cursor-pointer transition-colors hover:bg-[var(--color-bg)]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                        {visitor.full_name}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                        {visitor.mobile_number}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                        {visitor.company || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {visitor.services.map((s) => (
                            <span
                              key={s.slug}
                              className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)]"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-[var(--color-text-muted)]">
                        {formatVisitorDate(visitor.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <VisitorDetailModal
        visitor={selectedVisitor}
        onClose={() => setSelectedVisitor(null)}
      />
    </AdminLayout>
  );
}
