import React, { useMemo, useState } from 'react';
import { Printer, Building2 } from 'lucide-react';
import { getReportsSummary } from '../data/store';
import { formatMYR, formatDateMY } from '../utils/formatters';

export default function ReportsPage({
  token,
  organization,
  accounts,
  refreshKey,
}) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();

  const [startDate, setStartDate] = useState(`${y}-${m}-01`);
  const [endDate, setEndDate] = useState(`${y}-${m}-${String(lastDay).padStart(2, '0')}`);
  const [accountId, setAccountId] = useState('');

  const report = useMemo(
    () =>
      getReportsSummary(token, {
        startDate,
        endDate,
        accountId: accountId || null,
      }),
    [token, startDate, endDate, accountId, refreshKey]
  );

  return (
    <div className="space-y-5">
      {/* Filter Bar (No Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
            Laporan & Penyata Kewangan Rasmi
          </h1>
          <p className="text-xs text-[#9ebcb9]">
            Penyata pendapatan, perbelanjaan dan baki tabung untuk semakan AJK & Audit
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full gold-btn px-4 py-2 text-xs font-extrabold"
        >
          <Printer className="h-4 w-4" />
          Cetak Penyata (A4)
        </button>
      </div>

      <div className="no-print gold-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-[#e5d8b8] mb-1">
            Tarikh Mula
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-xs gold-input"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#e5d8b8] mb-1">
            Tarikh Akhir
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-xs gold-input"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#e5d8b8] mb-1">
            Tapis Tabung / Akaun
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-xs gold-input"
          >
            <option value="">Semua Tabung & Akaun</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Printable White Report Sheet */}
      <div className="print-only-container rounded-2xl bg-white text-slate-900 p-6 sm:p-10 shadow-2xl border border-slate-200 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
          <div className="flex items-start gap-3.5">
            {organization?.logo_url ? (
              <img
                src={organization.logo_url}
                alt={organization.name}
                className="h-14 w-14 rounded-xl object-contain border border-slate-200 p-1"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Building2 className="h-6 w-6" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {organization?.name}
              </h2>
              <p className="text-xs text-slate-600">{organization?.address}</p>
              <p className="text-xs text-slate-500">
                {organization?.registration_no
                  ? `No. Pendaftaran: ${organization.registration_no}`
                  : ''}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              PENYATA KEWANGAN RASMI
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-1">
              Tempoh: {formatDateMY(report.period.startDate)} –{' '}
              {formatDateMY(report.period.endDate)}
            </p>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <p className="text-slate-500">Baki Bawa Hadapan</p>
            <p className="mt-1 font-extrabold font-mono text-slate-900">
              {formatMYR(report.totals.openingBalance)}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200">
            <p className="text-emerald-700">Jumlah Pendapatan</p>
            <p className="mt-1 font-extrabold font-mono text-emerald-800">
              {formatMYR(report.totals.totalIncome)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-50 p-3 border border-rose-200">
            <p className="text-rose-700">Jumlah Perbelanjaan</p>
            <p className="mt-1 font-extrabold font-mono text-rose-800">
              {formatMYR(report.totals.totalExpense)}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
            <p className="text-amber-800">Lebihan / Defisit</p>
            <p className="mt-1 font-extrabold font-mono text-amber-900">
              {formatMYR(report.totals.netSurplus)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 text-white">
            <p className="text-slate-300">Baki Hantar Hadapan</p>
            <p className="mt-1 font-extrabold font-mono">
              {formatMYR(report.totals.closingBalance)}
            </p>
          </div>
        </div>

        {/* Income & Expense Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div>
            <h3 className="font-extrabold uppercase tracking-wider text-emerald-800 border-b border-emerald-200 pb-2 mb-2">
              Pecahan Pendapatan
            </h3>
            {report.incomeByCategory.length === 0 ? (
              <p className="text-slate-400 italic py-3">Tiada rekod pendapatan.</p>
            ) : (
              <table className="w-full">
                <tbody className="divide-y divide-slate-100">
                  {report.incomeByCategory.map((c) => (
                    <tr key={c.category_id}>
                      <td className="py-2 text-slate-800 font-medium">{c.name}</td>
                      <td className="py-2 text-right text-slate-500">{c.percentage}%</td>
                      <td className="py-2 text-right font-mono font-bold text-emerald-700">
                        {formatMYR(c.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div>
            <h3 className="font-extrabold uppercase tracking-wider text-rose-800 border-b border-rose-200 pb-2 mb-2">
              Pecahan Perbelanjaan
            </h3>
            {report.expenseByCategory.length === 0 ? (
              <p className="text-slate-400 italic py-3">Tiada rekod perbelanjaan.</p>
            ) : (
              <table className="w-full">
                <tbody className="divide-y divide-slate-100">
                  {report.expenseByCategory.map((c) => (
                    <tr key={c.category_id}>
                      <td className="py-2 text-slate-800 font-medium">{c.name}</td>
                      <td className="py-2 text-right text-slate-500">{c.percentage}%</td>
                      <td className="py-2 text-right font-mono font-bold text-rose-700">
                        {formatMYR(c.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Account Balances Table */}
        <div className="text-xs">
          <h3 className="font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-2 mb-2">
            Kedudukan Baki Mengikut Tabung / Akaun
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase">
                  <th className="py-2 px-3">Nama Tabung / Akaun</th>
                  <th className="py-2 px-3 text-right">Baki Awal</th>
                  <th className="py-2 px-3 text-right">Masuk</th>
                  <th className="py-2 px-3 text-right">Keluar</th>
                  <th className="py-2 px-3 text-right">Baki Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.accounts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 px-3 font-semibold text-slate-900">{a.name}</td>
                    <td className="py-2 px-3 text-right font-mono">
                      {formatMYR(a.opening_balance_period)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-emerald-700">
                      {formatMYR(a.period_in)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-rose-700">
                      {formatMYR(a.period_out)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                      {formatMYR(a.closing_balance_period)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sign-off */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 text-xs text-center">
          <div>
            <div className="h-14 border-b border-slate-400 mb-2" />
            <p className="font-bold text-slate-900">
              {organization?.bendahari_name || '________________________'}
            </p>
            <p className="text-slate-500">Disediakan oleh (Bendahari)</p>
          </div>
          <div>
            <div className="h-14 border-b border-slate-400 mb-2" />
            <p className="font-bold text-slate-900">
              {organization?.pemeriksa_name || '________________________'}
            </p>
            <p className="text-slate-500">Disemak oleh (Pemeriksa Kira-kira)</p>
          </div>
          <div>
            <div className="h-14 border-b border-slate-400 mb-2" />
            <p className="font-bold text-slate-900">
              {organization?.pengerusi_name || '________________________'}
            </p>
            <p className="text-slate-500">Disahkan oleh (Pengerusi)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
