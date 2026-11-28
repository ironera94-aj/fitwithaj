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

const GYM_BG_IMAGE =
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80';

export function LoginPage() {
  const { session, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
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

  const handleForgotPassword = () => {
    showToast('Contact admin to reset', 'info');
  };

  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-emerald-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Full-bleed High-Quality Gym Photo + Blurred Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      >
        <img
          src={GYM_BG_IMAGE}
          alt=""
          className="h-full w-full scale-105 object-cover blur-xs"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/75 via-slate-900/65 to-emerald-900/75 dark:from-slate-950/85 dark:via-slate-950/80 dark:to-emerald-950/85" />
      </div>

      {/* Left 55% Motivational Panel (Desktop only) */}
      <section className="relative z-10 hidden w-[55%] flex-col justify-between p-12 text-white lg:flex xl:p-16">
        {/* Top brand badge */}
        <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md">
          <FitWithAjLogo size={36} />
          <span className="font-heading text-lg font-bold tracking-tight text-white">
            Fit<span className="font-light text-emerald-100">With</span>
            <span className="text-emerald-300">Aj</span>
          </span>
        </div>

        {/* Center Hero Copy */}
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-400/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            Friendly Gym Suite
          </span>
          <h1 className="font-heading mt-5 text-5xl leading-[1.12] font-extrabold tracking-tight text-white drop-shadow-sm xl:text-6xl">
            Train Hard.
            <br />
            <span className="text-emerald-300">Track Smart.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-emerald-50/90">
            Manage members, plans, attendance and payments, all in one place.
          </p>
        </div>

        {/* Bottom 3 Playful Stat Chips */}
        <div className="flex flex-wrap gap-3">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
            <Users className="h-4 w-4 text-emerald-300" />
            <span>500+ Members</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
            <Calendar className="h-4 w-4 text-emerald-300" />
            <span>12 Classes/Week</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
            <Award className="h-4 w-4 text-emerald-300" />
            <span>6 Trainers</span>
          </div>
        </div>
      </section>

      {/* Right 45% Glassmorphism Login Form Panel */}
      <section className="relative z-10 flex w-full flex-col justify-between px-5 py-6 sm:px-10 lg:w-[45%] lg:px-12 xl:px-16">
        {/* Top-right theme toggle */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/40 bg-white/80 text-slate-700 shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-white dark:border-white/15 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:bg-slate-900"
            aria-label="Toggle color theme"
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5 text-emerald-400" />
            ) : (
              <Moon className="h-4.5 w-4.5 text-emerald-600" />
            )}
          </button>
        </div>

        {/* Glassmorphism Card */}
        <div className="mx-auto my-auto w-full max-w-md py-6">
          <div
            key={shakeKey}
            className={`animate-fade-slide-up rounded-3xl border border-white/60 bg-white/85 p-7 shadow-2xl shadow-emerald-950/25 backdrop-blur-xl sm:p-8 dark:border-white/15 dark:bg-slate-900/75 dark:shadow-black/50 ${
              shakeKey > 0 ? 'animate-shake' : ''
            }`}
          >
            {/* Custom AJ-Dumbbell SVG Logo */}
            <div className="mb-6 flex items-center gap-3">
              <FitWithAjLogo size={42} className="shadow-md shadow-emerald-500/25 rounded-2xl" />
              <span className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Fit
                <span className="font-light text-slate-500 dark:text-slate-300">
                  With
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  Aj
                </span>
              </span>
            </div>

            <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back!
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Sign in to manage your gym
            </p>

            {/* Playful Rounded Role Segmented Toggle */}
            <div className="mt-6 grid grid-cols-2 rounded-2xl border border-emerald-100 bg-emerald-50/90 p-1.5 dark:border-white/10 dark:bg-slate-950/60">
              {ROLES.map((item) => {
                const active = role === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`rounded-xl py-2 text-xs font-bold transition-all sm:text-sm ${
                      active
                        ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                        : 'text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-300'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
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
                    className="w-full rounded-2xl border border-slate-200/90 bg-white/90 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-all outline-none focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/20 dark:border-white/15 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-500"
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
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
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
                    className="w-full rounded-2xl border border-slate-200/90 bg-white/90 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition-all outline-none focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/20 dark:border-white/15 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Remember me & Forgot password */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-emerald-500"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-emerald-600 transition-colors hover:underline dark:text-emerald-400"
                >
                  Forgot password?
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-0.5 hover:bg-emerald-600 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs font-medium text-white/80 drop-shadow-xs">
          © 2026 FitWithAj. Stay strong.
        </footer>
      </section>
    </div>
  );
}
