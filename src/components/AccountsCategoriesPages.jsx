import React, { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowLeftRight, X } from 'lucide-react';
import {
  saveAccount,
  deleteAccount,
  saveCategory,
  deleteCategory,
} from '../data/store';
import { formatMYR } from '../utils/formatters';

export function AccountsPage({
  token,
  canEdit,
  accounts,
  onChanged,
  onOpenTransfer,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState('tabung');
  const [accountNo, setAccountNo] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [description, setDescription] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setAccountType('tabung');
    setAccountNo('');
    setOpeningBalance('0');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (acc) => {
    setEditing(acc);
    setName(acc.name);
    setAccountType(acc.account_type);
    setAccountNo(acc.account_no || '');
    setOpeningBalance(String(acc.opening_balance || 0));
    setDescription(acc.description || '');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      saveAccount(token, {
        id: editing?.id,
        name,
        account_type: accountType,
        account_no: accountNo,
        opening_balance: Number(openingBalance) || 0,
        description,
      });
      setModalOpen(false);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = (id) => {
    if (!confirm('Padam tabung/akaun ini?')) return;
    try {
      deleteAccount(token, id);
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
            Tabung & Akaun Masjid / Surau
          </h1>
          <p className="text-xs text-[#9ebcb9]">
            Urus tunai di tangan, akaun bank rasmi, dan tabung-tabung khas
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenTransfer}
              className="inline-flex items-center gap-1.5 rounded-full gold-pill-btn px-4 py-2 text-xs font-bold"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Pindah Antara Tabung
            </button>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-1.5 rounded-full gold-btn px-4 py-2 text-xs font-extrabold"
            >
              <Plus className="h-4 w-4" />
              Tambah Tabung
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc) => (
          <div key={acc.id} className="gold-card rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-[#041d1f] border border-[#d4af57]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#f3d999]">
                  {acc.account_type}
                </span>
                <h3 className="mt-1.5 text-base font-extrabold text-[#f5f1e6]">
                  {acc.name}
                </h3>
                {acc.account_no && (
                  <p className="text-xs font-mono text-[#9ebcb9]">
                    No. Akaun: {acc.account_no}
                  </p>
                )}
                {acc.description && (
                  <p className="text-xs text-[#9ebcb9] mt-1">{acc.description}</p>
                )}
              </div>
              {canEdit && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(acc)}
                    className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999] hover:bg-white/10"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(acc.id)}
                    className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-rose-400 hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#d4af57]/20 pt-3 text-xs">
              <div>
                <p className="text-[11px] text-[#9ebcb9]">Baki Awal</p>
                <p className="font-mono font-bold text-[#e5d8b8]">
                  {formatMYR(acc.opening_balance)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#9ebcb9]">Transaksi</p>
                <p className="font-bold text-[#e5d8b8]">{acc.tx_count} rekod</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#9ebcb9]">Baki Semasa</p>
                <p className="font-mono text-sm font-extrabold text-[#f3d999]">
                  {formatMYR(acc.current_balance)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/85">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editing ? 'Kemaskini Tabung / Akaun' : 'Tambah Tabung / Akaun'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#9ebcb9] hover:text-[#f3d999]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Tabung / Akaun *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Jenis
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                  >
                    <option value="tunai">Tunai</option>
                    <option value="bank">Bank</option>
                    <option value="tabung">Tabung Khas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Baki Awal (RM)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm font-mono gold-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  No. Akaun Bank (Pilihan)
                </label>
                <input
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full gold-pill-btn px-4 py-2 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full gold-btn px-5 py-2 text-xs font-extrabold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function CategoriesPage({ token, canEdit, categories, onChanged }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('income');
  const [color, setColor] = useState('#059669');

  const incomeCats = categories.filter((c) => c.type === 'income');
  const expenseCats = categories.filter((c) => c.type === 'expense');

  const openNew = (defaultType) => {
    setEditing(null);
    setName('');
    setType(defaultType);
    setColor(defaultType === 'income' ? '#059669' : '#dc2626');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || '#059669');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      saveCategory(token, { id: editing?.id, name, type, color });
      setModalOpen(false);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = (id) => {
    if (!confirm('Padam kategori ini?')) return;
    try {
      deleteCategory(token, id);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  const renderList = (title, list, catType) => (
    <div className="gold-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-[#f3d999]">{title}</h2>
        {canEdit && (
          <button
            type="button"
            onClick={() => openNew(catType)}
            className="inline-flex items-center gap-1 rounded-full gold-pill-btn px-3 py-1 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        )}
      </div>
      <div className="space-y-2">
        {list.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-xl border border-[#d4af57]/20 bg-[#041b1d]/70 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: c.color }}
              />
              <span className="text-xs font-semibold text-[#f5f1e6] truncate">
                {c.name}
              </span>
              <span className="text-[11px] text-[#789a98]">
                ({c.tx_count})
              </span>
            </div>
            {canEdit && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="p-1 text-[#9ebcb9] hover:text-[#f3d999]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="p-1 text-[#9ebcb9] hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
          Kategori Pendapatan & Perbelanjaan
        </h1>
        <p className="text-xs text-[#9ebcb9]">
          Susun kategori kutipan dan perbelanjaan mengikut keperluan masjid atau surau
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderList('Kategori Pendapatan', incomeCats, 'income')}
        {renderList('Kategori Perbelanjaan', expenseCats, 'expense')}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/85">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editing ? 'Kemaskini Kategori' : 'Tambah Kategori Baharu'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#9ebcb9] hover:text-[#f3d999]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Jenis
                  </label>
                  <select
                    value={type}
                    disabled={Boolean(editing)}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                  >
                    <option value="income">Pendapatan</option>
                    <option value="expense">Perbelanjaan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Warna
                  </label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 w-full rounded-xl bg-[#041c1e] border border-[#d4af57]/30 p-1"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full gold-pill-btn px-4 py-2 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full gold-btn px-5 py-2 text-xs font-extrabold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
