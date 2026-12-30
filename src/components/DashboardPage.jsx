import React, { useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Scale,
  Plus,
  ArrowLeftRight,
  Receipt,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { getReportsSummary, getSignatureProgress } from '../data/store';
import { formatMYR, formatDateMY } from '../utils/formatters';

export default function DashboardPage({
  token,
  canEdit,
  refreshKey,
  onNavigate,
  onOpenNewTx,
  onOpenDoc,
}) {
  const summary = useMemo(
    () => getReportsSummary(token),
    [token, refreshKey]
  );

  const maxMonthly = useMemo(() => {
    let m = 100;
    for (const row of summary.monthly) {
      m = Math.max(m, row.income, row.expense);
    }
    return m;
  }, [summary.monthly]);

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
            Papan Pemuka Kewangan
          </h1>
          <p className="text-xs text-[#9ebcb9]">
            Ringkasan aliran tunai bulan semasa ({formatDateMY(summary.period.startDate)} – {formatDateMY(summary.period.endDate)})
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenNewTx('income')}
              className="inline-flex items-center gap-1.5 rounded-full gold-btn px-4 py-2 text-xs font-extrabold"
            >
              <Plus className="h-4 w-4" />
              Rekod Pendapatan
            </button>
            <button
              type="button"
              onClick={() => onOpenNewTx('expense')}
              className="inline-flex items-center gap-1.5 rounded-full gold-pill-btn px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              Rekod Perbelanjaan
            </button>
            <button
              type="button"
              onClick={() => onOpenNewTx('transfer')}
              className="inline-flex items-center gap-1.5 rounded-full gold-pill-btn px-4 py-2 text-xs font-bold"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Pindah Tabung
            </button>
          </div>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="gold-card-teal rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#cbe8ea]">
              Baki Dana Semasa
            </span>
            <Wallet className="h-5 w-5 text-[#f3d999]" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold font-mono text-white">
            {formatMYR(summary.totals.closingBalance)}
          </p>
          <p className="mt-1 text-[11px] text-[#a6d4d8]">
            Baki awal tempoh: {formatMYR(summary.totals.openingBalance)}
          </p>
        </div>

        <div className="gold-card-emerald rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Pendapatan Tempoh
            </span>
            <TrendingUp className="h-5 w-5 text-emerald-300" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold font-mono text-white">
            {formatMYR(summary.totals.totalIncome)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-200/80">
            {summary.incomeByCategory.length} kategori aktif
          </p>
        </div>

        <div className="gold-card-ruby rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
              Perbelanjaan Tempoh
            </span>
            <TrendingDown className="h-5 w-5 text-rose-300" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold font-mono text-white">
            {formatMYR(summary.totals.totalExpense)}
          </p>
          <p className="mt-1 text-[11px] text-rose-200/80">
            {summary.expenseByCategory.length} kategori aktif
          </p>
        </div>

        <div className="gold-card-amber rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-100">
              Lebihan / Defisit
            </span>
            <Scale className="h-5 w-5 text-amber-200" />
          </div>
          <p className="mt-2.5 text-2xl font-extrabold font-mono text-white">
            {formatMYR(summary.totals.netSurplus)}
          </p>
          <p className="mt-1 text-[11px] text-amber-100/85">
            {summary.totals.txCount} transaksi tempoh ini
          </p>
        </div>
      </div>

      {/* Monthly Chart + Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 gold-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#f3d999]">
                Aliran Tunai Bulanan ({summary.period.chartYear})
              </h2>
              <p className="text-xs text-[#9ebcb9]">
                Perbandingan pendapatan dan perbelanjaan setiap bulan
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400" />
                Pendapatan
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-400" />
                Perbelanjaan
              </span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-1.5 items-end h-48 pt-4 border-b border-[#d4af57]/20 pb-2">
            {summary.monthly.map((m) => {
              const incH = Math.round((m.income / maxMonthly) * 100);
              const expH = Math.round((m.expense / maxMonthly) * 100);
              return (
                <div
                  key={m.monthNum}
                  className="flex flex-col items-center justify-end h-full gap-1"
                  title={`${m.month}: Masuk ${formatMYR(m.income)} | Keluar ${formatMYR(m.expense)}`}
                >
                  <div className="flex items-end gap-0.5 w-full justify-center h-36">
                    <div
                      className="w-2 sm:w-2.5 rounded-t bg-emerald-400/90 transition-all"
                      style={{ height: `${Math.max(incH, m.income > 0 ? 4 : 0)}%` }}
                    />
                    <div
                      className="w-2 sm:w-2.5 rounded-t bg-rose-400/90 transition-all"
                      style={{ height: `${Math.max(expH, m.expense > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#9ebcb9]">
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 gold-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#f3d999]">
              Baki Tabung & Akaun
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#e5c16c] hover:underline"
            >
              Urus Tabung
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {summary.accounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between rounded-xl border border-[#d4af57]/20 bg-[#041b1d]/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#f5f1e6] truncate">
                    {acc.name}
                  </p>
                  <p className="text-[11px] text-[#8ab0ad] uppercase">
                    {acc.account_type}
                  </p>
                </div>
                <span className="text-sm font-extrabold font-mono text-[#f3d999]">
                  {formatMYR(acc.closing_balance_period)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions with Quick Resit/Invois */}
      <div className="gold-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#f3d999]">
            Transaksi Terkini & Dokumen Resit/Invois
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#e5c16c] hover:underline"
          >
            Lihat Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {summary.recentTransactions.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#9ebcb9]">
            Tiada transaksi direkodkan dalam tempoh ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#d4af57]/25 text-[#d4af57] uppercase">
                  <th className="py-2.5 px-3">Tarikh</th>
                  <th className="py-2.5 px-3">Pihak / Keterangan</th>
                  <th className="py-2.5 px-3">Tabung</th>
                  <th className="py-2.5 px-3 text-right">Jumlah</th>
                  <th className="py-2.5 px-3 text-right">Resit & Invois</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af57]/15">
                {summary.recentTransactions.map((tx) => {
                  const recProg = getSignatureProgress(tx.receipt);
                  return (
                    <tr key={tx.id} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 whitespace-nowrap text-[#b7d1ce]">
                        {formatDateMY(tx.transaction_date)}
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="font-bold text-[#f5f1e6]">
                          {tx.payee_or_payer || tx.description}
                        </p>
                        <p className="text-[11px] text-[#9ebcb9]">
                          {tx.category_name || 'Pindahan Tabung'} • {tx.description}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-[#b7d1ce]">
                        {tx.account_name}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-emerald-300'
                            : tx.type === 'expense'
                              ? 'text-rose-300'
                              : 'text-amber-300'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '⇄'}{' '}
                        {formatMYR(tx.amount)}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {tx.type !== 'transfer' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenDoc(tx, 'receipt')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/90 border border-emerald-500/40 px-2 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900"
                            >
                              <Receipt className="h-3 w-3" />
                              Resit {recProg.complete ? '✓' : ''}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDoc(tx, 'invoice')}
                              className="inline-flex items-center gap-1 rounded-lg bg-sky-950/90 border border-sky-500/40 px-2 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-900"
                            >
                              <FileText className="h-3 w-3" />
                              Invois
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#789a98]">Dalaman</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
