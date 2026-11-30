import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Monitor,
  Sparkles,
  RotateCcw,
  Download,
  Upload,
  Eye,
  ChevronDown,
  ChevronUp,
  Users,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, Tooltip } from 'recharts';
import {
  useTheme,
  STANDARD_THEMES,
  PREMIUM_THEMES,
  FONT_STYLES,
} from '../context/ThemeContext';
import { preloadFontStyle } from '../fonts';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Avatar } from '../components/ui/Avatar';
import { FloatingInput } from '../components/ui/FloatingField';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const FONT_SIZE_PRESETS = [
  { label: 'Small', size: 14 },
  { label: 'Default', size: 16 },
  { label: 'Large', size: 18 },
  { label: 'Extra Large', size: 20 },
];

const HEADING_SCALES = [
  { label: 'Compact', value: 1.0 },
  { label: 'Default', value: 1.15 },
  { label: 'Large', value: 1.3 },
];

const TABLE_SCALES = [
  { label: 'Compact', value: 0.875 },
  { label: 'Default', value: 1.0 },
  { label: 'Large', value: 1.125 },
];

const DENSITY_OPTIONS = [
  { id: 'compact', label: 'Compact' },
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'spacious', label: 'Spacious' },
];

const RADIUS_OPTIONS = [
  { id: 'sharp', label: 'Sharp (4px)' },
  { id: 'default', label: 'Default (12px)' },
  { id: 'round', label: 'Round (20px)' },
];

const SCROLLBAR_OPTIONS = [
  { id: 'auto-hide', label: 'Auto-hide' },
  { id: 'always', label: 'Always visible' },
  { id: 'hidden', label: 'Hidden' },
];

const PREVIEW_CHART = [
  { day: 'Mon', v: 24 },
  { day: 'Tue', v: 32 },
  { day: 'Wed', v: 28 },
  { day: 'Thu', v: 41 },
  { day: 'Fri', v: 38 },
  { day: 'Sat', v: 49 },
];

const PREVIEW_MEMBERS = [
  { id: '1', name: 'Aarav Sharma', plan: 'Yearly', status: 'Active' },
  { id: '2', name: 'Priya Patel', plan: 'Quarterly', status: 'Expiring Soon' },
  { id: '3', name: 'Rohan Verma', plan: 'Monthly', status: 'Expired' },
];

export function AppearancePage() {
  const {
    theme,
    activeTheme,
    appearance,
    updateAppearance,
    setTheme,
    resetAppearance,
    importAppearance,
  } = useTheme();
  const { showToast } = useToast();

  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [previewInput, setPreviewInput] = useState('Aarav Sharma');
  const fileRef = useRef(null);

  const isPresetSize = FONT_SIZE_PRESETS.some(
    (p) => p.size === appearance.fontSize
  );

  const handleExportAppearance = () => {
    const blob = new Blob([JSON.stringify(appearance, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fitwithaj-appearance.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported appearance settings as JSON.');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const res = importAppearance(parsed);
        if (res.ok) {
          showToast('Imported appearance settings.');
        } else {
          showToast(res.error, 'error');
        }
      } catch {
        showToast('Invalid appearance JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const renderLivePreviewContent = () => (
    <div className="space-y-4">
      <StatCard
        label="Active Members"
        value={128}
        icon={Users}
        trend="+12% this month"
        trendUp
        sparklineData={PREVIEW_CHART}
      />

      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Weekly Check-Ins
        </p>
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={PREVIEW_CHART}>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-solid)',
                  color: 'var(--text)',
                  fontSize: '11px',
                }}
              />
              <Line
                type="monotone"
                dataKey="v"
                stroke={activeTheme.accent}
                strokeWidth={2}
                dot={{ r: 3, fill: activeTheme.accent }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Mini Members Table */}
      <Card className="overflow-hidden">
        <table
          className="w-full text-left"
          style={{ fontSize: 'calc(0.8125rem * var(--table-scale, 1))' }}
        >
          <thead className="border-b border-[var(--border)] bg-[var(--surface-solid)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-3 py-2.5">Member</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {PREVIEW_MEMBERS.map((m) => (
              <tr key={m.id} className="hover:bg-[var(--row-hover)]">
                <td
                  style={{
                    paddingTop: 'var(--row-height, 0.75rem)',
                    paddingBottom: 'var(--row-height, 0.75rem)',
                  }}
                  className="px-3"
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={m.name} size="sm" />
                    <span className="font-medium text-[var(--text)]">
                      {m.name}
                    </span>
                  </div>
                </td>
                <td className="px-3">
                  <StatusBadge status={m.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Controls Preview */}
      <Card className="space-y-3 p-4">
        <FloatingInput
          label="Quick Search Preview"
          type="text"
          value={previewInput}
          onChange={(e) => setPreviewInput(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Primary Action</Button>
          <Button variant="secondary" size="sm">
            Secondary
          </Button>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-2 text-xs text-[var(--text)]">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[var(--accent)]"
            strokeWidth={1.5}
          />
          <span>Sample toast: Changes saved automatically.</span>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/settings">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Settings
          </Button>
        </Link>
        <Link to="/">
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4" strokeWidth={1.5} />
            Test on this screen
          </Button>
        </Link>
      </div>

      <PageHeader
        title="Appearance"
        subtitle="Customize theme, font style, text size, and layout density. Changes saved automatically."
      />

      {/* Mobile Collapsible Preview Card */}
      <div className="lg:hidden">
        <Card className="overflow-hidden">
          <button
            type="button"
            onClick={() => setMobilePreviewOpen((o) => !o)}
            className="flex min-h-[44px] w-full items-center justify-between px-4 py-3 text-sm font-semibold text-[var(--text)]"
            aria-expanded={mobilePreviewOpen}
          >
            <span className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
              Live Preview
            </span>
            {mobilePreviewOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          {mobilePreviewOpen && (
            <div className="border-t border-[var(--border)] p-4">
              {renderLivePreviewContent()}
            </div>
          )}
        </Card>
      </div>

      {/* Desktop 60 / 40 Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left 60% Controls */}
        <div className="space-y-6 lg:col-span-3">
          {/* 1. Theme Section */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
                  Theme
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Choose Dark, Light, Auto (follow system), Custom Brand, or a Premium luxury theme.
                </p>
              </div>
              <Link to="/settings/branding">
                <Button variant="secondary" size="sm">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Logo & Brand Color
                </Button>
              </Link>
            </div>

            {/* Auto + Dark + Light */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setTheme('auto')}
                className={`flex min-h-[44px] items-center justify-between rounded-xl border p-3 text-left transition-all ${
                  theme === 'auto'
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                    : 'border-[var(--border)] hover:bg-[var(--row-hover)]'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                  <Monitor className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
                  Auto (System)
                </span>
                {theme === 'auto' && (
                  <Check className="h-4 w-4 text-[var(--accent)]" />
                )}
              </button>

              {STANDARD_THEMES.map((item) => {
                const isSelected = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                        : 'border-[var(--border)] hover:bg-[var(--row-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-5 w-5 rounded-full border border-[var(--border)]"
                        style={{ backgroundColor: item.bg }}
                      />
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {item.isDark ? 'Dark' : 'Light'} · {item.name}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-[var(--accent)]" />
                    )}
                  </button>
                );
              })}

              {/* Custom Brand Theme Card */}
              <button
                type="button"
                onClick={() => setTheme('custom')}
                className={`flex min-h-[44px] items-center justify-between rounded-xl border p-3 text-left transition-all sm:col-span-3 ${
                  theme === 'custom'
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                    : 'border-[var(--border)] hover:bg-[var(--row-hover)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-5 w-5 rounded-full border border-[var(--border)]"
                    style={{
                      backgroundColor: appearance.brandColor || '#C6FF3D',
                    }}
                  />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text)]">
                      Brand · Custom (from your brand color)
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {appearance.brandColor || '#C6FF3D'} ·{' '}
                      {appearance.brandMode || 'auto'} mode
                    </p>
                  </div>
                </div>
                {theme === 'custom' ? (
                  <Check className="h-4 w-4 text-[var(--accent)]" />
                ) : (
                  <Link
                    to="/settings/branding"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Customize
                  </Link>
                )}
              </button>
            </div>

            {/* Premium Heading */}
            <div className="mt-5 mb-3 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Premium
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {PREMIUM_THEMES.map((item) => {
                const isSelected = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                        : 'border-[var(--border)] hover:-translate-y-0.5'
                    }`}
                    style={{ backgroundColor: item.bg, color: item.text }}
                  >
                    <div
                      className="mb-2.5 rounded-xl p-2.5"
                      style={{
                        backgroundColor: item.surface,
                        border: `1px solid ${item.border}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] opacity-75">Preview</span>
                        <div className="flex gap-1">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.accent }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.secondary }}
                          />
                        </div>
                      </div>
                      <div
                        className="mt-2 inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          background: item.accentGradient,
                          color: item.accentContrast,
                        }}
                      >
                        Btn
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{item.name}</span>
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 2. Font Style Section */}
          <Card className="p-5 sm:p-6">
            <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
              Font Style
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FONT_STYLES.map((f) => {
                const selected = appearance.font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateAppearance({ font: f.id })}
                    onMouseEnter={() => preloadFontStyle(f.id)}
                    onFocus={() => preloadFontStyle(f.id)}
                    className={`flex min-h-[44px] flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent-soft)]'
                        : 'border-[var(--border)] hover:bg-[var(--row-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text)]">
                        {f.name}
                      </span>
                      {selected && (
                        <Check className="h-4 w-4 text-[var(--accent)]" />
                      )}
                    </div>
                    <p
                      className="mt-2 text-lg font-bold text-[var(--text)]"
                      style={{ fontFamily: f.display }}
                    >
                      {f.sample}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {f.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 3. Font Size Section */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
                Font Size
              </h3>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--text)] tabular-nums">
                Font size: {appearance.fontSize}px
                {!isPresetSize ? ' (Custom)' : ''}
              </span>
            </div>

            {/* Preset Segmented Control */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FONT_SIZE_PRESETS.map((p) => {
                const active = appearance.fontSize === p.size;
                return (
                  <button
                    key={p.size}
                    type="button"
                    onClick={() => updateAppearance({ fontSize: p.size })}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'theme-btn-primary border-transparent'
                        : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                    }`}
                  >
                    {p.label} ({p.size}px)
                  </button>
                );
              })}
            </div>

            {/* Fine-tune Slider 13px - 22px */}
            <div className="mt-5 flex items-center gap-3">
              <span className="text-xs font-bold text-[var(--text-muted)]">
                A
              </span>
              <input
                type="range"
                min={13}
                max={22}
                step={1}
                value={appearance.fontSize}
                onChange={(e) =>
                  updateAppearance({ fontSize: Number(e.target.value) })
                }
                aria-label="Font size slider"
                className="flex-1 accent-[var(--accent)]"
              />
              <span className="text-xl font-bold text-[var(--text)]">A</span>
            </div>

            {/* Fine-tune: Heading Scale & Table Text Size */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Fine-tune: Heading Scale
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {HEADING_SCALES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() =>
                        updateAppearance({ headingScale: s.value })
                      }
                      className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-xs font-semibold ${
                        appearance.headingScale === s.value
                          ? 'theme-btn-primary border-transparent'
                          : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Fine-tune: Table Text Size
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {TABLE_SCALES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => updateAppearance({ tableScale: s.value })}
                      className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-xs font-semibold ${
                        appearance.tableScale === s.value
                          ? 'theme-btn-primary border-transparent'
                          : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* 4. Layout Density Section */}
          <Card className="p-5 sm:p-6">
            <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
              Layout Density
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Adjust table row heights, card padding, and input spacing.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {DENSITY_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => updateAppearance({ density: d.id })}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    appearance.density === d.id
                      ? 'theme-btn-primary border-transparent'
                      : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </Card>

          {/* 5. Other Options + Reset & Export/Import */}
          <Card className="space-y-5 p-5 sm:p-6">
            <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
              Other
            </h3>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Rounded Corners
              </p>
              <div className="grid grid-cols-3 gap-2">
                {RADIUS_OPTIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updateAppearance({ radius: r.id })}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                      appearance.radius === r.id
                        ? 'theme-btn-primary border-transparent'
                        : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Scrollbar Style
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SCROLLBAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateAppearance({ scrollbarStyle: opt.id })}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                      (appearance.scrollbarStyle || 'auto-hide') === opt.id
                        ? 'theme-btn-primary border-transparent'
                        : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3">
                <span className="text-sm font-medium text-[var(--text)]">
                  Reduce motion
                </span>
                <input
                  type="checkbox"
                  checked={appearance.reduceMotion}
                  onChange={(e) =>
                    updateAppearance({ reduceMotion: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3">
                <span className="text-sm font-medium text-[var(--text)]">
                  High contrast
                </span>
                <input
                  type="checkbox"
                  checked={appearance.highContrast}
                  onChange={(e) =>
                    updateAppearance({ highContrast: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleExportAppearance}
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Export JSON
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Import JSON
                </Button>
              </div>

              <Button
                variant="destructive"
                size="sm"
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                Reset to defaults
              </Button>
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              Changes saved automatically. Apply to all staff on this device:
              appearance preferences are stored per browser.
            </p>
          </Card>
        </div>

        {/* Right 40% Sticky Live Preview (Desktop) */}
        <aside className="hidden lg:col-span-2 lg:block">
          <div className="sticky top-20 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Live Preview
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Changes saved automatically
              </span>
            </div>
            {renderLivePreviewContent()}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetAppearance();
          showToast('Appearance reset to defaults.', 'info');
        }}
        title="Reset Appearance?"
        confirmLabel="Reset to Defaults"
        message="This will restore theme, font style, font size, density, and accessibility toggles to their defaults."
      />
    </div>
  );
}
