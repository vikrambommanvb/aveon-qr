import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { adminLogin } from '../../api/admin';
import { ApiError, getAdminToken } from '../../api/client';
import aveonInfotechLogo from '../../assets/aveon-infotech-logo.png';
import { FormField } from '../../components/ui/FormField';
import { COMPANY_INFO, EVENT_INFO } from '../../data/event';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (getAdminToken()) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!username.trim() || !password) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await adminLogin(username.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Please try again.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] px-4 py-8">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="mb-6 flex flex-col items-start gap-2">
          <img
            src={aveonInfotechLogo}
            alt={COMPANY_INFO.name}
            className="h-9 w-auto object-contain"
          />
          <div>
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
              Employee Sign In
            </h1>
            <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
              {COMPANY_INFO.name} · {EVENT_INFO.name}
            </p>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-error)]"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-4">
          <FormField
            id="admin-username"
            label="Username or Email"
            required
            type="text"
            autoComplete="username"
            placeholder="Enter employee username or email"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <FormField
            id="admin-password"
            label="Password"
            required
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3 text-base font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing In...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Sign In
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
