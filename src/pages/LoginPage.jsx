import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Sun,
  Moon,
  Users,
  Calendar,
  Award,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { FitWithAjLogo } from '../components/ui/FitWithAjLogo';

const ROLES = ['Admin', 'Receptionist'];

export function LoginPage() {
  const { session, login } = useAuth();
  const { activeTheme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState('Admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  if (session) {
    const redirectTo = location.state?.from?.pathname || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const next = {};
    if (!username.trim()) next.username = 'Username is required.';
    if (!password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const triggerShake = () => {
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      triggerShake();
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const result = login({ username, password, role, rememberMe });
      setIsSubmitting(false);

      if (!result.ok) {
        triggerShake();
        showToast(result.error, 'error');
        return;
      }

      showToast(
        `Welcome back, ${result.session.displayName} (${result.session.role})!`
      );
      const redirectTo = location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    }, 350);
  };

  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* Left 55% Theme-Aware Panel with Subtle Grain/Gradient */}
      <section className="login-grain-bg relative hidden w-[55%] flex-col justify-between overflow-hidden border-r border-[var(--border)] bg-[var(--sidebar-bg)] p-12 text-[var(--sidebar-text)] lg:flex xl:p-16">
        <div className="login-grid-texture pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative z-10 inline-flex w-fit items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--row-hover)] px-4 py-2">
          <FitWithAjLogo size={36} />
          <span className="font-heading text-lg font-bold tracking-tight text-[var(--sidebar-text)]">
            Fit<span className="font-light text-[var(--sidebar-muted)]">With</span>
            <span className="text-[var(--accent)]">Aj</span>
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            Gym Operations Suite
          </span>
          <h1 className="theme-display mt-5 text-5xl leading-[1.1] font-bold tracking-tight text-[var(--sidebar-text)] xl:text-6xl">
            Train Hard.
            <br />
            <span className="text-[var(--accent)]">Track Smart.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--sidebar-muted)]">
            Manage members, plans, attendance and payments, all in one place.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-3">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--row-hover)] px-4 py-2.5 text-sm font-medium text-[var(--sidebar-text)]">
            <Users className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
            <span>500+ Members</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--row-hover)] px-4 py-2.5 text-sm font-medium text-[var(--sidebar-text)]">
            <Calendar className="h-4 w-4 text-[var(--secondary)]" strokeWidth={1.5} />
            <span>12 Classes/Week</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--row-hover)] px-4 py-2.5 text-sm font-medium text-[var(--sidebar-text)]">
            <Award className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
            <span>6 Trainers</span>
          </div>
        </div>
      </section>

      {/* Right 45% Login Form Panel */}
      <section className="relative z-10 flex w-full flex-col justify-between px-5 py-6 sm:px-10 lg:w-[45%] lg:px-12 xl:px-16">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--row-hover)]"
            aria-label="Toggle color theme"
          >
            {activeTheme.isDark ? (
              <Sun className="h-4.5 w-4.5" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4.5 w-4.5" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-6">
          <div
            key={shakeKey}
            className={`theme-card animate-fade-slide-up rounded-2xl p-7 sm:p-8 ${
              shakeKey > 0 ? 'animate-shake' : ''
            }`}
          >
            <div className="mb-6 flex items-center gap-3">
              <FitWithAjLogo size={40} />
              <span className="font-heading text-2xl font-bold tracking-tight text-[var(--text)]">
                Fit
                <span className="font-light text-[var(--text-muted)]">With</span>
                <span className="text-[var(--accent)]">Aj</span>
              </span>
            </div>

            <h2 className="theme-display text-2xl font-bold tracking-tight text-[var(--text)]">
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Sign in to manage your gym
            </p>

            {/* Role Segmented Toggle */}
            <div className="mt-6 grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
              {ROLES.map((item) => {
                const active = role === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`min-h-[40px] rounded-lg py-2 text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? 'theme-btn-primary shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" strokeWidth={1.5} />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (errors.username) {
                        setErrors((prev) => ({ ...prev, username: '' }));
                      }
                    }}
                    placeholder={role === 'Admin' ? 'admin' : 'reception'}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pr-4 pl-10 text-sm text-[var(--text)] transition-all outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                  />
                </div>
                {errors.username && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.username}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" strokeWidth={1.5} />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pr-10 pl-10 text-sm text-[var(--text)] transition-all outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() => showToast('Contact admin to reset', 'info')}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="theme-btn-primary mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-sm transition-all hover:shadow-[var(--glow)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>

        <footer className="text-center text-xs text-[var(--text-muted)]">
          © 2026 FitWithAj. Stay strong.
        </footer>
      </section>
    </div>
  );
}
