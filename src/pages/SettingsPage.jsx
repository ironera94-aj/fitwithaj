import { useRef, useState } from 'react';
import { Download, Upload, Database, ShieldCheck } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { getTodayISO } from '../utils/dateUtils';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function SettingsPage() {
  const {
    plans,
    members,
    attendance,
    payments,
    trainers,
    classes,
    exportAllData,
    importAllData,
  } = useGym();
  const { showToast } = useToast();

  const fileInputRef = useRef(null);
  const [pendingImport, setPendingImport] = useState(null);

  const handleExportJSON = () => {
    const payload = exportAllData();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fitwithaj-backup-${getTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported full FitWithAj database as JSON.');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const data = parsed?.data || parsed;
        const requiredKeys = [
          'plans',
          'members',
          'attendance',
          'payments',
          'trainers',
          'classes',
        ];
        for (const key of requiredKeys) {
          if (!data || !Array.isArray(data[key])) {
            showToast(
              `Invalid JSON backup: missing "${key}" array.`,
              'error'
            );
            return;
          }
        }
        setPendingImport(parsed);
      } catch {
        showToast('Invalid JSON file. Could not parse backup.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    const res = importAllData(pendingImport);
    if (res.ok) {
      showToast('All data restored from JSON backup.');
    } else {
      showToast(res.error, 'error');
    }
    setPendingImport(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Backup"
        subtitle="Export your entire FitWithAj localStorage database or restore from a JSON backup."
      />

      {/* Current Database Overview */}
      <Card className="p-6" animate>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database
              className="h-5 w-5 text-lime-600 dark:text-[#C6FF3D]"
              strokeWidth={1.5}
            />
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
              Local Database Summary
            </h3>
          </div>
          <Badge tone="lime" dot>
            localStorage Active
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Members', count: members.length },
            { label: 'Plans', count: plans.length },
            { label: 'Attendance', count: attendance.length },
            { label: 'Payments', count: payments.length },
            { label: 'Trainers', count: trainers.length },
            { label: 'Classes', count: classes.length },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="font-heading mt-1 text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                {item.count}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Export & Import Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="flex flex-col justify-between p-6" gradientBorder animate delay={0.05}>
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
              <Download className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-heading mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              Export All Data as JSON
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Download a complete snapshot of all members, plans, attendance logs,
              payments, trainers, and class bookings.
            </p>
          </div>
          <div className="mt-6">
            <Button onClick={handleExportJSON}>
              <Download className="h-4 w-4" strokeWidth={1.5} />
              Export all data as JSON
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6" animate delay={0.1}>
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
              <Upload className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-heading mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              Import from JSON
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Restore a previously exported FitWithAj JSON backup. Your file will
              be validated before replacing current records.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" strokeWidth={1.5} />
              Import from JSON
            </Button>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" strokeWidth={1.5} />
              Schema validated
            </span>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        onConfirm={handleConfirmImport}
        title="Restore Backup Data?"
        confirmLabel="Yes, Restore Data"
        message={
          pendingImport
            ? `This will overwrite your current local data with ${(pendingImport.data || pendingImport).members.length} members and ${(pendingImport.data || pendingImport).payments.length} payments from the backup file. Continue?`
            : ''
        }
      />
    </div>
  );
}
