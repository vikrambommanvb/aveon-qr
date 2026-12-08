import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  exportVisitorsCsv,
  fetchAdminVisitors,
  type AdminUser,
  type AdminVisitorRecord,
} from '../../api/admin';
import { ApiError } from '../../api/client';
import { VisitorDetailModal } from '../../components/admin/VisitorDetailModal';
import { AdminLayout } from '../../components/layout/AdminLayout';
import type { ServiceCategory } from '../../types/registration';
import { formatVisitorDate } from '../../utils/date';

interface AdminVisitorsPageProps {
  user?: AdminUser;
}

const PAGE_SIZE = 20;

const SERVICE_FILTER_OPTIONS = [
  { id: 'software-development', label: 'Software Development' },
  { id: 'other-services', label: 'Other Services' },
];

export function AdminVisitorsPage({ user }: AdminVisitorsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = (searchParams.get('category') ?? '').toUpperCase();
  const activeCategory: ServiceCategory | '' =
    categoryParam === 'BUILD' || categoryParam === 'OPERATIONS' ? categoryParam : '';
  const activeService = searchParams.get('service') ?? '';
  const sortParam = searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest';

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [visitors, setVisitors] = useState<AdminVisitorRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<AdminVisitorRecord | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    fetchAdminVisitors({
      search: debouncedSearch,
      category: activeCategory,
      service: activeService,
      sort: sortParam,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((res) => {
        if (!active) return;
        setTotalCount(res.total_count);
        setFilteredCount(res.filtered_count);
        setTotalPages(res.total_pages);
        setVisitors(res.visitors);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof ApiError ? err.message : 'Failed to load visitors.';
        setError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, activeCategory, activeService, sortParam, page, refreshKey]);

  const activeServiceObj = SERVICE_FILTER_OPTIONS.find((s) => s.id === activeService);

  const headingTitle = activeServiceObj
    ? activeServiceObj.label
    : activeCategory === 'BUILD'
      ? 'BUILD Services Visitors'
      : activeCategory === 'OPERATIONS'
        ? 'OPERATIONS Services Visitors'
        : 'All Visitors';

  const handleServiceSelect = (serviceSlug: string) => {
    const next = new URLSearchParams(searchParams);
    if (serviceSlug) {
      next.set('service', serviceSlug);
      next.delete('category');
    } else {
      next.delete('service');
    }
    setPage(1);
    setIsLoading(true);
    setSearchParams(next);
  };

  const handleSortChange = (nextSort: 'newest' | 'oldest') => {
    const next = new URLSearchParams(searchParams);
    if (nextSort === 'oldest') {
      next.set('sort', 'oldest');
    } else {
      next.delete('sort');
    }
    setPage(1);
    setIsLoading(true);
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
    setIsLoading(true);
    setSearchParams({});
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportVisitorsCsv({
        search: debouncedSearch,
        category: activeCategory,
        service: activeService,
        sort: sortParam,
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to export CSV.';
      setError(message);
    } finally {
      setIsExporting(false);
    }
  };

  const hasFilters = Boolean(debouncedSearch.trim() || activeCategory || activeService);

  return (
    <AdminLayout user={user}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">
              {headingTitle}
            </h1>
            <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
              Showing{' '}
              <span className="font-semibold text-[var(--color-text-primary)]">
                {filteredCount}
              </span>{' '}
              {filteredCount === 1 ? 'visitor' : 'visitors'}
              {hasFilters ? ` (out of ${totalCount} total unique visitors)` : ''}.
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

            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={isExporting || filteredCount === 0}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Export CSV
            </button>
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

        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
          {/* Filter Controls */}
          <div className="flex flex-col gap-3 border-b border-[var(--color-border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search visitors"
                placeholder="Search name, mobile, email, service, notes..."
                value={searchInput}
                onChange={(e) => {
                  setIsLoading(true);
                  setSearchInput(e.target.value);
                }}
                className="w-full min-h-[40px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-10 pr-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter by service"
                value={activeService}
                onChange={(e) => handleServiceSelect(e.target.value)}
                className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-border-focus)] focus:outline-none"
              >
                <option value="">All Services</option>
                {SERVICE_FILTER_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort order"
                value={sortParam}
                onChange={(e) =>
                  handleSortChange(e.target.value === 'oldest' ? 'oldest' : 'newest')
                }
                className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-border-focus)] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Mobile Number</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">Interested Service</th>
                  <th className="px-4 py-3">Specified Service</th>
                  <th className="px-4 py-3">Additional Notes</th>
                  <th className="px-4 py-3">Registration Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {isLoading && visitors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-[var(--color-text-muted)]"
                    >
                      Loading visitors...
                    </td>
                  </tr>
                ) : visitors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-[var(--color-text-muted)]"
                    >
                      {hasFilters
                        ? 'No visitors match the selected filters.'
                        : 'No visitor registrations recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  visitors.map((visitor) => (
                    <tr
                      key={visitor.id}
                      onClick={() => setSelectedVisitor(visitor)}
                      className="cursor-pointer transition-colors hover:bg-[var(--color-bg)]"
                    >
                      <td className="px-4 py-3.5 align-top font-medium text-[var(--color-text-primary)]">
                        {visitor.full_name}
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap text-[var(--color-text-secondary)]">
                        {visitor.mobile_number}
                      </td>
                      <td className="px-4 py-3.5 align-top text-[var(--color-text-secondary)]">
                        {visitor.email}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap gap-1">
                          {visitor.services.map((service) => (
                            <span
                              key={service.slug}
                              className="inline-block rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]"
                            >
                              {service.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-[var(--color-text-secondary)]">
                        {visitor.custom_service || '—'}
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-[220px] truncate text-[var(--color-text-secondary)]">
                        {visitor.enquiry_message || '—'}
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-[var(--color-text-muted)]">
                        {formatVisitorDate(visitor.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="divide-y divide-[var(--color-border-subtle)] md:hidden">
            {isLoading && visitors.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-[var(--color-text-muted)]">
                Loading visitors...
              </div>
            ) : visitors.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-[var(--color-text-muted)]">
                {hasFilters
                  ? 'No visitors match the selected filters.'
                  : 'No visitor registrations recorded yet.'}
              </div>
            ) : (
              visitors.map((visitor) => (
                <button
                  key={visitor.id}
                  type="button"
                  onClick={() => setSelectedVisitor(visitor)}
                  className="flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-[var(--color-bg)] cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {visitor.full_name}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {formatVisitorDate(visitor.created_at)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {visitor.mobile_number} · {visitor.email}
                  </p>
                  {visitor.custom_service && (
                    <p className="text-xs font-medium text-[var(--color-text-primary)]">
                      Specified: {visitor.custom_service}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {visitor.services.map((service) => (
                      <span
                        key={service.slug}
                        className="inline-block rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)]"
                      >
                        {service.name}
                      </span>
                    ))}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] px-4 py-3 text-sm">
              <span className="text-xs text-[var(--color-text-muted)]">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <VisitorDetailModal
        visitor={selectedVisitor}
        onClose={() => setSelectedVisitor(null)}
      />
    </AdminLayout>
  );
}
