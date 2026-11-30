import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HexColorPicker } from 'react-colorful';
import {
  ArrowLeft,
  Palette,
  Upload,
  Trash2,
  RotateCcw,
  Sparkles,
  Check,
  AlertTriangle,
  Building2,
  Save,
  Eye,
  ChevronDown,
  ChevronUp,
  Users,
  Pipette,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
} from 'recharts';
import { useBranding } from '../context/BrandingContext';
import { useTheme } from '../context/ThemeContext';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  BRAND_PRESET_SWATCHES,
  extractDominantColorsFromDataUrl,
  generateBrandTokens,
  isValidHex,
  normalizeHex,
} from '../utils/brandTheme';
import {
  processLogoImage,
  readFileAsDataUrl,
  validateLogoFile,
} from '../utils/imageUtils';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatCard } from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Avatar } from '../components/ui/Avatar';
import { FloatingInput } from '../components/ui/FloatingField';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { BrandLogo } from '../components/ui/BrandLogo';
import { LogoCropModal } from '../components/branding/LogoCropModal';

const PREVIEW_CHART = [
  { day: 'Mon', val: 42 },
  { day: 'Tue', val: 58 },
  { day: 'Wed', val: 51 },
  { day: 'Thu', val: 67 },
  { day: 'Fri', val: 74 },
];

const PREVIEW_ROWS = [
  { id: '1', name: 'Aarav Sharma', plan: 'Yearly', status: 'Active' },
  { id: '2', name: 'Priya Nair', plan: 'Quarterly', status: 'Expiring' },
  { id: '3', name: 'Rohan Kulkarni', plan: 'Monthly', status: 'Active' },
];

function LogoDropCard({
  slot,
  title,
  hint,
  value,
  darkPreview = false,
  onSelectFile,
  onRemove,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onSelectFile(slot, file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
        dragging
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--border)] bg-[var(--surface-2)]'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[var(--text)]">{title}</p>
          {value && (
            <Badge tone="lime" dot>
              Uploaded
            </Badge>
          )}
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>

        <div
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`mt-3 flex h-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed p-3 transition-colors hover:border-[var(--accent)] ${
            darkPreview
              ? 'border-white/20 bg-[#0B0B0C]'
              : 'border-[var(--border)] bg-[var(--surface)]'
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={title}
              className="max-h-20 max-w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-center">
              <Upload
                className="h-5 w-5 text-[var(--accent)]"
                strokeWidth={1.5}
              />
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Drop PNG, JPG, SVG, WebP or tap
              </span>
            </div>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
          {value ? 'Replace' : 'Upload'}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRemove(slot)}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

export function BrandingPage() {
  const { branding, storageBytes, updateLogo, removeLogo, resetBranding } =
    useBranding();
  const { appearance, activeTheme, brandMeta, updateAppearance } = useTheme();
  const { gymSettings, updateGymSettings } = useGym();
  const { showToast } = useToast();

  const [uploadError, setUploadError] = useState('');
  const [cropTarget, setCropTarget] = useState(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const [hexInput, setHexInput] = useState(
    appearance.brandColor || '#C6FF3D'
  );
  const [logoSwatches, setLogoSwatches] = useState([]);
  const [extracting, setExtracting] = useState(false);
  const [previewInput, setPreviewInput] = useState('Aarav Sharma');

  const [gymForm, setGymForm] = useState({
    gymName: gymSettings?.gymName || 'FitWithAj',
    tagline: gymSettings?.tagline || 'Train Hard. Track Smart.',
    phone: gymSettings?.phone || '',
    email: gymSettings?.email || '',
    address: gymSettings?.address || '',
  });

  const isCustomActive = appearance.theme === 'custom';
  const activeBrandMeta =
    brandMeta ||
    generateBrandTokens(
      appearance.brandColor || '#C6FF3D',
      activeTheme.isDark,
      appearance.brandTinted !== false
    ).meta;

  const storageKB = Math.round(storageBytes / 1024);
  const isStorageLarge = storageBytes > 1.5 * 1024 * 1024;

  const handleSelectFile = async (slot, file) => {
    setUploadError('');
    const check = validateLogoFile(file);
    if (!check.ok) {
      setUploadError(check.error);
      showToast(check.error, 'error');
      return;
    }

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      if (slot === 'iconLogo') {
        setCropTarget(rawDataUrl);
        return;
      }

      const processed = await processLogoImage(rawDataUrl, {
        maxWidth: 800,
        maxHeight: 360,
      });
      updateLogo(slot, processed.dataUrl);
      showToast(
        `Saved ${slot === 'darkBgLogo' ? 'dark-background' : 'main'} logo (${Math.round(
          processed.bytes / 1024
        )} KB).`
      );
    } catch (err) {
      const msg = err?.message || 'Failed to process image.';
      setUploadError(msg);
      showToast(msg, 'error');
    }
  };

  const handleSaveCroppedIcon = (result) => {
    updateLogo('iconLogo', result.dataUrl);
    setCropTarget(null);
    showToast(
      `Saved square icon (${result.width}×${result.height}, ${Math.round(
        result.bytes / 1024
      )} KB).`
    );
  };

  const handleSaveGymDetails = (e) => {
    e.preventDefault();
    updateGymSettings({
      ...gymSettings,
      gymName: gymForm.gymName.trim() || 'FitWithAj',
      tagline: gymForm.tagline.trim(),
      phone: gymForm.phone.trim(),
      email: gymForm.email.trim(),
      address: gymForm.address.trim(),
    });
    showToast('Gym branding details saved.');
  };

  const applyBrandColor = (rawHex) => {
    setHexInput(rawHex);
    const norm = normalizeHex(rawHex);
    if (norm) {
      updateAppearance({
        theme: 'custom',
        brandColor: norm,
      });
    }
  };

  const handlePickFromLogo = async () => {
    const src = branding.mainLogo || branding.iconLogo || branding.darkBgLogo;
    if (!src) {
      showToast('Upload a logo first to extract colors.', 'info');
      return;
    }
    setExtracting(true);
    const colors = await extractDominantColorsFromDataUrl(src, 5);
    setExtracting(false);
    if (colors.length === 0) {
      showToast('Could not extract distinct colors from logo.', 'info');
      return;
    }
    setLogoSwatches(colors);
    applyBrandColor(colors[0]);
    showToast(`Extracted ${colors.length} brand colors from logo.`);
  };

  const handleConfirmReset = () => {
    resetBranding();
    setLogoSwatches([]);
    setHexInput('#C6FF3D');
    updateAppearance({
      theme: 'dark',
      brandColor: '#C6FF3D',
      brandMode: 'auto',
      brandTinted: true,
    });
    setResetOpen(false);
    showToast('Reset to FitWithAj defaults.', 'info');
  };

  const previewNode = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Live Brand Preview
          </span>
        </div>
        <Badge tone={isCustomActive ? 'lime' : 'slate'}>
          {isCustomActive ? 'Custom Theme' : activeTheme.name}
        </Badge>
      </div>

      {/* Mini Sidebar + Logo Preview */}
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--sidebar-bg)] px-4 py-3 text-[var(--sidebar-text)]">
        <BrandLogo variant="full" surface="dark" size={32} />
        <span className="text-[11px] font-medium text-[var(--sidebar-muted)]">
          Sidebar Preview
        </span>
      </div>

      {/* Readability & WCAG Contrast Panel */}
      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[var(--accent)]"
              strokeWidth={1.5}
            />
            <span className="text-xs font-semibold text-[var(--text)]">
              Readability (WCAG AA)
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              const norm = normalizeHex(hexInput) || appearance.brandColor || '#3B3C7E';
              updateAppearance({ theme: 'custom', brandColor: norm });
              showToast('Contrast guard applied: all tokens meet WCAG AA.');
            }}
          >
            Fix automatically
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { label: 'Body text', ratio: activeBrandMeta.contrastBodyText, min: 4.5 },
            { label: 'Muted text', ratio: activeBrandMeta.contrastMutedText, min: 4.5 },
            { label: 'Accent on card', ratio: activeBrandMeta.contrastAccentOnBg, min: 4.5 },
            { label: 'Button text', ratio: activeBrandMeta.contrastTextOnAccent, min: 4.5 },
            { label: 'Borders', ratio: activeBrandMeta.contrastBorders, min: 3.0 },
            { label: 'Sidebar icons', ratio: activeBrandMeta.contrastSidebarIcons, min: 3.0 },
          ].map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5"
            >
              <p className="text-[11px] text-[var(--text-muted)]">{row.label}</p>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="font-bold tabular-nums text-[var(--text)]">
                  {row.ratio}:1
                </span>
                <Badge tone={row.ratio >= row.min ? 'lime' : 'rose'}>
                  {row.ratio >= row.min ? 'Pass' : 'Fail'}
                </Badge>
              </div>
            </div>
          ))}
        </div>

        {(activeBrandMeta.adjustedForDark ||
          activeBrandMeta.adjustedForLight ||
          activeBrandMeta.bordersAdjusted) && (
          <div className="mt-2.5 space-y-1 text-[11px] font-medium text-[var(--text-muted)]">
            {activeBrandMeta.adjustedForDark && (
              <p>• Accent lightened for dark mode ({activeBrandMeta.effectiveAccent})</p>
            )}
            {activeBrandMeta.adjustedForLight && (
              <p>• Accent darkened for light mode ({activeBrandMeta.effectiveAccent})</p>
            )}
            {activeBrandMeta.bordersAdjusted && (
              <p>• Borders nudged to pass ≥ 3:1 visibility</p>
            )}
          </div>
        )}
      </Card>

      {/* StatCard */}
      <StatCard
        label="Active Members"
        value={128}
        delta="+12% this month"
        deltaTone="lime"
        icon={Users}
        accent="lime"
      />

      {/* Mini Chart */}
      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold text-[var(--text-muted)]">
          Weekly Check-Ins
        </p>
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={PREVIEW_CHART}>
              <XAxis
                dataKey="day"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface-solid)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: 'var(--text)',
                }}
              />
              <Line
                type="monotone"
                dataKey="val"
                stroke="var(--accent)"
                strokeWidth={2.5}
                dot={{ r: 3, fill: 'var(--accent)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Mini Table */}
      <Card className="overflow-hidden p-0">
        <table className="w-full text-left">
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {PREVIEW_ROWS.map((r) => (
              <tr key={r.id} className="hover:bg-[var(--row-hover)]">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Avatar name={r.name} size="sm" />
                    <span className="text-xs font-medium text-[var(--text)]">
                      {r.name}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-xs text-[var(--text-muted)]">
                  {r.plan}
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Mini Controls */}
      <Card className="space-y-3 p-4">
        <FloatingInput
          label="Member Search Preview"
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
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/settings">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Settings
            </Button>
          </Link>
          <Link to="/settings/appearance">
            <Button variant="ghost" size="sm">
              <Palette className="h-4 w-4" strokeWidth={1.5} />
              Appearance
            </Button>
          </Link>
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={() => setResetOpen(true)}
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          Reset to FitWithAj defaults
        </Button>
      </div>

      <PageHeader
        title="Branding & Custom Theme"
        subtitle="Upload your gym logos, edit studio details, and generate a WCAG-checked dark & light theme from your brand color."
      />

      {/* Mobile Collapsible Preview */}
      <div className="lg:hidden">
        <Card className="p-4">
          <button
            type="button"
            onClick={() => setMobilePreviewOpen((o) => !o)}
            className="flex min-h-[44px] w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
              <span className="text-sm font-semibold text-[var(--text)]">
                Live Preview
              </span>
            </div>
            {mobilePreviewOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            )}
          </button>
          {mobilePreviewOpen && <div className="mt-4">{previewNode}</div>}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls (60% -> 7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* PART 1: LOGO UPLOAD */}
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
                  Gym Logos
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  PNG, JPG, SVG, or WebP up to 2 MB. Downscaled automatically for fast storage.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={isStorageLarge ? 'amber' : 'slate'}>
                  {storageKB} KB stored
                </Badge>
                {(branding.mainLogo || branding.iconLogo || branding.darkBgLogo) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      resetBranding();
                      showToast('Restored default FitWithAj text logo.', 'info');
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Reset to default text logo
                  </Button>
                )}
              </div>
            </div>

            {isStorageLarge && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-600 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>
                  Logo storage is {storageKB} KB. Consider smaller images to keep browser localStorage fast.
                </span>
              </div>
            )}

            {uploadError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <LogoDropCard
                slot="mainLogo"
                title="Main Logo (Wide)"
                hint="Sidebar, login page & invoices (max 800px wide)."
                value={branding.mainLogo}
                onSelectFile={handleSelectFile}
                onRemove={(s) => {
                  removeLogo(s);
                  showToast('Main logo removed.', 'info');
                }}
              />
              <LogoDropCard
                slot="iconLogo"
                title="Square Icon"
                hint="Collapsed rail, favicon, mobile header & QR card (512×512)."
                value={branding.iconLogo}
                onSelectFile={handleSelectFile}
                onRemove={(s) => {
                  removeLogo(s);
                  showToast('Square icon removed.', 'info');
                }}
              />
              <div className="sm:col-span-2">
                <LogoDropCard
                  slot="darkBgLogo"
                  title="Dark-Background Logo (Optional)"
                  hint="Shown on dark sidebars and login panels if your main logo is dark."
                  value={branding.darkBgLogo}
                  darkPreview
                  onSelectFile={handleSelectFile}
                  onRemove={(s) => {
                    removeLogo(s);
                    showToast('Dark-background logo removed.', 'info');
                  }}
                />
              </div>
            </div>
          </Card>

          {/* GYM DETAILS */}
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Building2
                className="h-5 w-5 text-[var(--accent)]"
                strokeWidth={1.5}
              />
              <div>
                <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
                  Gym Details
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Reused on the login screen, printed receipts, and PDF invoices.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveGymDetails} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FloatingInput
                  label="Gym Name"
                  type="text"
                  value={gymForm.gymName}
                  onChange={(e) =>
                    setGymForm({ ...gymForm, gymName: e.target.value })
                  }
                />
                <FloatingInput
                  label="Tagline"
                  type="text"
                  value={gymForm.tagline}
                  onChange={(e) =>
                    setGymForm({ ...gymForm, tagline: e.target.value })
                  }
                />
                <FloatingInput
                  label="Phone"
                  type="tel"
                  value={gymForm.phone}
                  onChange={(e) =>
                    setGymForm({ ...gymForm, phone: e.target.value })
                  }
                />
                <FloatingInput
                  label="Email"
                  type="email"
                  value={gymForm.email}
                  onChange={(e) =>
                    setGymForm({ ...gymForm, email: e.target.value })
                  }
                />
              </div>
              <FloatingInput
                label="Address"
                type="text"
                value={gymForm.address}
                onChange={(e) =>
                  setGymForm({ ...gymForm, address: e.target.value })
                }
              />
              <div className="flex justify-end">
                <Button type="submit">
                  <Save className="h-4 w-4" strokeWidth={1.5} />
                  Save Gym Details
                </Button>
              </div>
            </form>
          </Card>

          {/* PART 2: BRAND COLOR PICKER */}
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-5 w-5 text-[var(--accent)]"
                  strokeWidth={1.5}
                />
                <div>
                  <h3 className="theme-display text-lg font-semibold text-[var(--text)]">
                    Brand Color Theme
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Custom (from your brand color) — generates full dark & light tokens automatically.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant={isCustomActive ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => updateAppearance({ theme: 'custom' })}
              >
                {isCustomActive && <Check className="h-4 w-4" />}
                {isCustomActive ? 'Active Theme' : 'Use Custom Brand Theme'}
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <div className="[&_.react-colorful]:!w-full [&_.react-colorful]:!rounded-xl">
                  <HexColorPicker
                    color={normalizeHex(appearance.brandColor) || '#C6FF3D'}
                    onChange={applyBrandColor}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <FloatingInput
                    label="Brand Hex Color"
                    type="text"
                    value={hexInput}
                    onChange={(e) => applyBrandColor(e.target.value)}
                    error={
                      hexInput && !isValidHex(hexInput)
                        ? 'Enter valid hex (e.g. #C6FF3D)'
                        : ''
                    }
                  />
                  <span
                    className="h-11 w-11 shrink-0 rounded-xl border border-[var(--border)]"
                    style={{
                      backgroundColor:
                        normalizeHex(hexInput) || appearance.brandColor,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Preset Swatches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_PRESET_SWATCHES.map((swatch) => {
                      const active =
                        normalizeHex(appearance.brandColor) === swatch &&
                        isCustomActive;
                      return (
                        <button
                          key={swatch}
                          type="button"
                          onClick={() => applyBrandColor(swatch)}
                          aria-label={`Select color ${swatch}`}
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-transform hover:scale-105 ${
                            active
                              ? 'border-[var(--text)] ring-2 ring-[var(--accent-soft)]'
                              : 'border-[var(--border)]'
                          }`}
                          style={{ backgroundColor: swatch }}
                        >
                          {active && (
                            <Check
                              className="h-4 w-4"
                              style={{ color: activeBrandMeta.accentContrast }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handlePickFromLogo}
                    disabled={extracting}
                  >
                    <Pipette className="h-4 w-4" strokeWidth={1.5} />
                    {extracting ? 'Extracting...' : 'Pick from logo'}
                  </Button>

                  {logoSwatches.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {logoSwatches.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => applyBrandColor(hex)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-white/20"
                            style={{ backgroundColor: hex }}
                          />
                          {hex}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dark / Light / Auto */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Custom Theme Mode
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'dark', label: 'Dark' },
                      { id: 'light', label: 'Light' },
                      { id: 'auto', label: 'Auto' },
                    ].map((m) => {
                      const active = appearance.brandMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            updateAppearance({
                              theme: 'custom',
                              brandMode: m.id,
                            })
                          }
                          className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-all ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--row-hover)]'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tinted vs Neutral backgrounds */}
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text)]">
                      Tinted backgrounds
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {appearance.brandTinted !== false
                        ? 'Subtle brand hue on surfaces'
                        : 'Neutral slate & charcoal surfaces'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={appearance.brandTinted !== false}
                    onChange={(e) =>
                      updateAppearance({
                        theme: 'custom',
                        brandTinted: e.target.checked,
                      })
                    }
                    className="h-5 w-5 accent-[var(--accent)]"
                  />
                </label>

                {isCustomActive && activeBrandMeta.adjustedForLight && (
                  <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                    Adjusted for readability on light backgrounds
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Sticky Live Preview (40% -> 5 cols) */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-20 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-5">
            {previewNode}
          </div>
        </div>
      </div>

      <LogoCropModal
        isOpen={Boolean(cropTarget)}
        imageSrc={cropTarget}
        onClose={() => setCropTarget(null)}
        onSave={handleSaveCroppedIcon}
      />

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset to FitWithAj defaults?"
        message="This will remove uploaded logos and reset your custom brand color back to the default FitWithAj Electric Lime theme."
        confirmLabel="Reset Defaults"
      />
    </div>
  );
}
