import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Receipt,
  FileText,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
} from 'lucide-react';
import {
  getTransactions,
  deleteTransaction,
  getSignatureProgress,
} from '../data/store';
import { formatMYR, formatDateMY } from '../utils/formatters';

function SigStatus({ doc }) {
  const prog = getSignatureProgress(doc);
  if (prog.complete) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/90 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Pengeluar ✓ • Penerima ✓
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/90 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold text-amber-200">
      <Clock className="h-3 w-3" />
      {prog.issuer ? 'Pengeluar ✓' : 'Pengeluar ✗'} •{' '}
      {prog.recipient ? 'Penerima ✓' : 'Penerima ✗'}
    </span>
  );
}

export default function TransactionsPage({
  token,
  canEdit,
  accounts,
  categories,
  refreshKey,
  onOpenNewTx,
  onEditTx,
  onOpenDoc,
  onChanged,
}) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const transactions = useMemo(
    () =>
      getTransactions(token, {
        search,
        type,
        accountId,
        categoryId,
        startDate,
        endDate,
      }),
    [token, search, type, accountId, categoryId, startDate, endDate, refreshKey]
  );

  const handleDelete = (id) => {
    if (!confirm('Padam rekod transaksi ini beserta Resit & Invoisnya?')) return;
    try {
      deleteTransaction(token, id);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
            Rekod Transaksi, Resit & Invois
          </h1>
          <p className="text-xs text-[#9ebcb9]">
            Setiap rekod pendapatan & perbelanjaan boleh dijana Resit Rasmi dan Invois dengan dwi-tandatangan
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => onOpenNewTx('income')}
            className="inline-flex items-center gap-1.5 rounded-full gold-btn px-4 py-2 text-xs font-extrabold"
          >
            <Plus className="h-4 w-4" />
            Rekod Transaksi Baharu
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="gold-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#789a98]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pihak, keterangan, no. resit/invois..."
            className="w-full rounded-xl pl-9 pr-3 py-2 text-xs gold-input"
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-xl px-3 py-2 text-xs gold-input"
        >
          <option value="">Semua Jenis</option>
          <option value="income">Pendapatan</option>
          <option value="expense">Perbelanjaan</option>
          <option value="transfer">Pindahan Tabung</option>
        </select>
        <select
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="rounded-xl px-3 py-2 text-xs gold-input"
        >
          <option value="">Semua Tabung</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl px-3 py-2 text-xs gold-input"
        >
          <option value="">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="flex gap-1.5">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-1/2 rounded-xl px-2 py-2 text-[11px] gold-input"
            title="Tarikh Mula"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-1/2 rounded-xl px-2 py-2 text-[11px] gold-input"
            title="Tarikh Akhir"
          />
        </div>
      </div>

      {/* Table */}
      <div className="gold-card rounded-2xl overflow-hidden">
        {transactions.length === 0 ? (
          <div className="py-14 text-center text-xs text-[#9ebcb9]">
            Tiada rekod transaksi ditemui.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#d4af57]/25 bg-[#041d1f]/80 text-[#d4af57] uppercase">
                  <th className="py-3 px-4">Tarikh & Jenis</th>
                  <th className="py-3 px-4">Pihak / Keterangan</th>
                  <th className="py-3 px-4">No. Resit & Invois</th>
                  <th className="py-3 px-4">Tandatangan (Resit)</th>
                  <th className="py-3 px-4 text-right">Jumlah</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af57]/15">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/5 transition">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[#f5f1e6]">
                        {formatDateMY(tx.transaction_date)}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          tx.type === 'income'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                            : tx.type === 'expense'
                              ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {tx.type === 'income' ? (
                          <ArrowDownLeft className="h-3 w-3" />
                        ) : tx.type === 'expense' ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : (
                          <ArrowLeftRight className="h-3 w-3" />
                        )}
                        {tx.type === 'income'
                          ? 'Pendapatan'
                          : tx.type === 'expense'
                            ? 'Perbelanjaan'
                            : 'Pindahan'}
                      </span>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-bold text-[#f5f1e6] truncate">
                        {tx.payee_or_payer || tx.description}
                      </p>
                      <p className="text-[11px] text-[#9ebcb9] truncate">
                        {tx.type === 'transfer'
                          ? `${tx.account_name} → ${tx.to_account_name}`
                          : `${tx.category_name || '-'} • ${tx.account_name}`}
                      </p>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {tx.type !== 'transfer' ? (
                        <div className="space-y-0.5 font-mono text-[11px]">
                          <div className="text-emerald-300 font-bold">
                            {tx.receipt?.docNo}
                          </div>
                          <div className="text-sky-300 font-bold">
                            {tx.invoice?.docNo}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#789a98]">-</span>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {tx.type !== 'transfer' ? (
                        <SigStatus doc={tx.receipt} />
                      ) : (
                        <span className="text-[11px] text-[#789a98]">Dalaman</span>
                      )}
                    </td>

                    <td
                      className={`py-3 px-4 text-right font-mono font-extrabold whitespace-nowrap ${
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

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {tx.type !== 'transfer' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onOpenDoc(tx, 'receipt')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                              Resit
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDoc(tx, 'invoice')}
                              className="inline-flex items-center gap-1 rounded-lg bg-sky-950/90 border border-sky-500/40 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-900"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Invois
                            </button>
                          </>
                        )}
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditTx(tx)}
                              className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999] hover:bg-white/10"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(tx.id)}
                              className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-rose-400 hover:bg-rose-950/50"
                              title="Padam"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
