import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Download,
  Printer,
  MessageCircle,
  QrCode,
  CheckCircle2,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { formatDateDDMMYYYY } from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function InvoicePage() {
  const { id } = useParams();
  const { payments, members, plans, gymSettings } = useGym();
  const { showToast } = useToast();

  const paymentIndex = payments.findIndex((p) => p.id === id);
  const payment = paymentIndex >= 0 ? payments[paymentIndex] : null;

  const member = useMemo(
    () => (payment ? members.find((m) => m.id === payment.memberId) : null),
    [members, payment]
  );

  const plan = useMemo(
    () => (payment?.planId ? plans.find((p) => p.id === payment.planId) : null),
    [plans, payment]
  );

  if (!payment) {
    return (
      <div className="space-y-6">
        <Link to="/payments">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Payments
          </Button>
        </Link>
        <EmptyState
          title="Invoice not found"
          description="The requested payment invoice does not exist."
        />
      </div>
    );
  }

  const invoiceNo =
    payment.invoiceNo ||
    `FWA-${String(payments.length - paymentIndex).padStart(4, '0')}`;

  const balanceDue =
    payment.balanceAfter !== undefined
      ? Number(payment.balanceAfter)
      : Number(member?.pendingDue) || 0;

  const upiUri =
    balanceDue > 0 && gymSettings.upiId
      ? `upi://pay?pa=${encodeURIComponent(gymSettings.upiId)}&pn=${encodeURIComponent(
          gymSettings.gymName || 'FitWithAj'
        )}&am=${balanceDue}&cu=INR&tn=${encodeURIComponent(invoiceNo)}`
      : '';

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(gymSettings.gymName || 'FitWithAj', 20, 24);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(gymSettings.address || '', 20, 31);
    doc.text(`Phone: ${gymSettings.phone || '—'}`, 20, 37);

    doc.setTextColor(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`INVOICE ${invoiceNo}`, 190, 24, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Date: ${formatDateDDMMYYYY(payment.date)}`, 190, 31, {
      align: 'right',
    });

    doc.setDrawColor(210);
    doc.line(20, 44, 190, 44);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Billed To:', 20, 54);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `${member?.name || 'Member'} (${member?.memberCode || '—'})`,
      20,
      61
    );
    doc.text(`Phone: ${member?.phone || '—'}`, 20, 67);

    doc.line(20, 75, 190, 75);

    doc.setFont('helvetica', 'bold');
    doc.text('Description', 20, 84);
    doc.text('Mode', 120, 84);
    doc.text('Amount (INR)', 190, 84, { align: 'right' });
    doc.line(20, 88, 190, 88);

    doc.setFont('helvetica', 'normal');
    const desc = `${payment.type}${plan ? ` — ${plan.name}` : ''}`;
    doc.text(desc, 20, 97);
    doc.text(payment.mode, 120, 97);
    doc.text(`Rs. ${Number(payment.amount).toLocaleString('en-IN')}`, 190, 97, {
      align: 'right',
    });

    if (payment.notes) {
      doc.setFontSize(9);
      doc.setTextColor(110);
      doc.text(`Notes: ${payment.notes}`, 20, 105);
      doc.setTextColor(20);
      doc.setFontSize(11);
    }

    doc.line(20, 116, 190, 116);
    doc.setFont('helvetica', 'bold');
    doc.text('Amount Paid:', 120, 126);
    doc.text(`Rs. ${Number(payment.amount).toLocaleString('en-IN')}`, 190, 126, {
      align: 'right',
    });
    doc.text('Balance Due:', 120, 134);
    doc.text(`Rs. ${balanceDue.toLocaleString('en-IN')}`, 190, 134, {
      align: 'right',
    });

    if (balanceDue > 0 && gymSettings.upiId) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Pay balance via UPI ID: ${gymSettings.upiId}`, 20, 150);
    }

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(gymSettings.invoiceFooter || '', 105, 275, { align: 'center' });

    doc.save(`${invoiceNo}.pdf`);
    showToast(`Downloaded ${invoiceNo}.pdf`);
  };

  const getWhatsAppUrl = () => {
    const cleanPhone = (member?.phone || '').replace(/\D/g, '');
    const formattedPhone =
      cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const msg = `Hello ${member?.name || ''}, here is your invoice *${invoiceNo}* from *${
      gymSettings.gymName || 'FitWithAj'
    }* (${formatDateDDMMYYYY(payment.date)}):\n- Plan/Type: ${
      plan?.name || payment.type
    }\n- Amount Paid: ${formatINR(payment.amount)} (${payment.mode})\n- Balance Due: ${formatINR(
      balanceDue
    )}\n${balanceDue > 0 && gymSettings.upiId ? `UPI ID: ${gymSettings.upiId}` : ''}`;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex items-center justify-between">
        <Link to="/payments">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Payments
          </Button>
        </Link>
      </div>

      <div className="no-print">
        <PageHeader
          title={`Invoice ${invoiceNo}`}
          subtitle={`Issued on ${formatDateDDMMYYYY(payment.date)}`}
          actions={
            <>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer className="h-4 w-4" strokeWidth={1.5} />
                Print
              </Button>
              <Button onClick={handleDownloadPDF}>
                <Download className="h-4 w-4" strokeWidth={1.5} />
                Download PDF
              </Button>
              {member?.phone && (
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-500/30 transition-colors hover:bg-emerald-500 hover:text-white dark:text-emerald-300"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  Share on WhatsApp
                </a>
              )}
            </>
          }
        />
      </div>

      {/* Printable Invoice Card */}
      <Card className="mx-auto max-w-3xl p-8" gradientBorder>
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row dark:border-white/10">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              {gymSettings.gymName || 'FitWithAj'}
            </h2>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {gymSettings.address}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
              Phone: {gymSettings.phone}
            </p>
          </div>

          <div className="sm:text-right">
            <Badge tone="lime">{invoiceNo}</Badge>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Invoice Date:{' '}
              <strong className="tabular-nums text-slate-800 dark:text-slate-200">
                {formatDateDDMMYYYY(payment.date)}
              </strong>
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Ref: {payment.receiptNo}
            </p>
          </div>
        </div>

        {/* Member Info */}
        <div className="grid grid-cols-1 gap-4 border-b border-slate-200/80 py-6 sm:grid-cols-2 dark:border-white/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Billed To
            </p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-white">
              {member?.name || 'Deleted Member'}
            </p>
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {member?.memberCode || '—'} · {member?.phone || '—'}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Payment Mode
            </p>
            <div className="mt-1">
              <Badge>{payment.mode}</Badge>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="py-6">
          <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                <tr>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {payment.type}
                      {plan ? ` — ${plan.name} (${plan.durationDays} days)` : ''}
                    </p>
                    {payment.notes && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {payment.notes}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatINR(payment.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals + UPI QR */}
          <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            {upiUri ? (
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/15 dark:bg-white/[0.04]">
                <div className="rounded-xl bg-white p-2">
                  <QRCodeSVG value={upiUri} size={96} level="M" />
                </div>
                <div className="text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <QrCode className="h-4 w-4 text-lime-600 dark:text-[#C6FF3D]" strokeWidth={1.5} />
                    Scan to Pay Balance
                  </p>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    UPI: <strong className="text-slate-700 dark:text-slate-200">{gymSettings.upiId}</strong>
                  </p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#FF6B2C]">
                    Due: {formatINR(balanceDue)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                {balanceDue === 0
                  ? 'Paid in Full — Zero Balance Due'
                  : 'Set UPI ID in Settings to generate payment QR'}
              </div>
            )}

            <div className="w-full space-y-2 sm:w-64">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">
                  Amount Paid
                </span>
                <span className="font-semibold tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                  {formatINR(payment.amount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200/80 pt-2 text-base font-bold dark:border-white/10">
                <span className="text-slate-900 dark:text-white">
                  Balance Due
                </span>
                <span
                  className={`tabular-nums ${
                    balanceDue > 0
                      ? 'text-[#FF6B2C]'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {formatINR(balanceDue)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        {gymSettings.invoiceFooter && (
          <p className="mt-6 border-t border-slate-200/80 pt-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            {gymSettings.invoiceFooter}
          </p>
        )}
      </Card>
    </div>
  );
}
