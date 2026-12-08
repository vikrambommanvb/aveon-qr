import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Code2,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  QrCode,
  Users,
  X,
} from 'lucide-react';
import { adminLogout, type AdminUser } from '../../api/admin';
import aveonInfotechLogo from '../../assets/aveon-infotech-logo.png';
import { COMPANY_INFO, EVENT_INFO } from '../../data/event';

interface AdminLayoutProps {
  user?: AdminUser;
  children: ReactNode;
}

export function AdminLayout({ user, children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get('category') ?? '';
  const activeService = searchParams.get('service') ?? '';

  const isDashboard = location.pathname === '/admin';
  const isAllVisitors =
    location.pathname === '/admin/visitors' && !activeCategory && !activeService;
  const isSoftwareDev =
    location.pathname === '/admin/visitors' &&
    activeService === 'software-development';
  const isOtherServices =
    location.pathname === '/admin/visitors' && activeService === 'other-services';
  const isQrPage = location.pathname === '/admin/qr';

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    await adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)]'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-4">
          <div className="flex flex-col gap-1">
            <img
              src={aveonInfotechLogo}
              alt={COMPANY_INFO.name}
              className="h-8 w-auto object-contain object-left"
            />
            <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
              PSG Products 2026 · Admin
            </p>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin sidebar" className="flex flex-col gap-1 px-3">
          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass(isDashboard)}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/visitors"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass(isAllVisitors)}
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>All Visitors</span>
          </Link>

          <div className="mt-3 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Interested Services
          </div>

          <Link
            to="/admin/visitors?service=software-development"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass(isSoftwareDev)}
          >
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Software Development</span>
          </Link>

          <Link
            to="/admin/visitors?service=other-services"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass(isOtherServices)}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Other Services</span>
          </Link>

          <div className="mt-3 border-t border-[var(--color-border-subtle)] pt-3">
            <Link
              to="/admin/qr"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass(isQrPage)}
            >
              <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>QR Generator</span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] p-3">
        {user && (
          <div className="mb-2 px-2">
            <p className="truncate text-xs font-medium text-[var(--color-text-primary)]">
              {user.full_name}
            </p>
            <p className="truncate text-[11px] text-[var(--color-text-muted)]">
              {user.email || user.username}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="flex w-full min-h-[40px] items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] disabled:opacity-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border-subtle)] bg-[var(--color-surface)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--color-surface)] shadow-xl">
            <div className="h-full overflow-y-auto">{sidebarContent}</div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-primary)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <img
              src={aveonInfotechLogo}
              alt={COMPANY_INFO.name}
              className="h-7 w-auto object-contain"
            />
          </div>
          <span className="text-xs text-[var(--color-text-muted)]">
            {EVENT_INFO.name}
          </span>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
