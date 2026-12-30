import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Save } from 'lucide-react';
import { PAYMENT_METHODS } from '../data/store';
import { formatMYR } from '../utils/formatters';

export default function TransactionModal({
  open,
  defaultType = 'income',
  initialTransaction = null,
  accounts = [],
  categories = [],
  onSave,
  onClose,
}) {
  const [type, setType] = useState(defaultType);
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [payeeOrPayer, setPayeeOrPayer] = useState('');
  const [partyPhone, setPartyPhone] = useState('');
  const [partyAddress, setPartyAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [referenceNo, setReferenceNo] = useState('');
  const [description, setDescription] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [items, setItems] = useState([
    { id: '1', description: '', qty: 1, unitPrice: '' },
  ]);

  const activeAccounts = accounts.filter((a) => a.is_active);
  const activeCategories = categories.filter(
    (c) => c.is_active && c.type === type
  );

  useEffect(() => {
    if (!open) return;
    if (initialTransaction) {
      setType(initialTransaction.type);
      setTransactionDate(initialTransaction.transaction_date);
      setDueDate(
        initialTransaction.invoice?.dueDate || initialTransaction.transaction_date
      );
      setAccountId(String(initialTransaction.account_id || ''));
      setToAccountId(String(initialTransaction.to_account_id || ''));
      setCategoryId(String(initialTransaction.category_id || ''));
      setPayeeOrPayer(initialTransaction.payee_or_payer || '');
      setPartyPhone(initialTransaction.party_phone || '');
      setPartyAddress(initialTransaction.party_address || '');
      setPaymentMethod(initialTransaction.payment_method || PAYMENT_METHODS[0]);
      setReferenceNo(initialTransaction.reference_no || '');
      setDescription(initialTransaction.description || '');
      setTransferAmount(String(initialTransaction.amount || ''));
      setItems(
        initialTransaction.items?.length
          ? initialTransaction.items.map((it) => ({ ...it }))
          : [
              {
                id: '1',
                description: initialTransaction.description || '',
                qty: 1,
                unitPrice: initialTransaction.amount || '',
              },
            ]
      );
    } else {
      const today = new Date().toISOString().slice(0, 10);
      const nextType = defaultType || 'income';
      setType(nextType);
      setTransactionDate(today);
      setDueDate(today);
      setAccountId(String(activeAccounts[0]?.id || ''));
      setToAccountId(String(activeAccounts[1]?.id || activeAccounts[0]?.id || ''));
      const firstCat = categories.find(
        (c) => c.is_active && c.type === nextType
      );
      setCategoryId(String(firstCat?.id || ''));
      setPayeeOrPayer('');
      setPartyPhone('');
      setPartyAddress('');
      setPaymentMethod(PAYMENT_METHODS[0]);
      setReferenceNo('');
      setDescription('');
      setTransferAmount('');
      setItems([{ id: String(Date.now()), description: '', qty: 1, unitPrice: '' }]);
    }
  }, [open, initialTransaction, defaultType]);

  if (!open) return null;

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    if (nextType !== 'transfer') {
      const firstCat = categories.find(
        (c) => c.is_active && c.type === nextType
      );
      setCategoryId(String(firstCat?.id || ''));
    }
  };

  const handleItemChange = (idx, field, val) => {
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, [field]: val } : it))
    );
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now() + Math.random()), description: '', qty: 1, unitPrice: '' },
    ]);
  };

  const removeItem = (idx) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const itemsTotal = items.reduce(
    (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0),
    0
  );
  const finalAmount = type === 'transfer' ? Number(transferAmount) || 0 : itemsTotal;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (finalAmount <= 0) return;

    const cleanItems =
      type === 'transfer'
        ? []
        : items
            .filter((it) => it.description.trim() && Number(it.unitPrice) > 0)
            .map((it) => ({
              id: it.id,
              description: it.description.trim(),
              qty: Math.max(1, Number(it.qty) || 1),
              unitPrice: Number(it.unitPrice) || 0,
            }));

    onSave({
      ...(initialTransaction?.id ? { id: initialTransaction.id } : {}),
      type,
      transaction_date: transactionDate,
      due_date: dueDate,
      account_id: Number(accountId),
      to_account_id: type === 'transfer' ? Number(toAccountId) : null,
      category_id: type === 'transfer' ? null : Number(categoryId),
      payee_or_payer:
        type === 'transfer'
          ? 'Pindahan Dalaman Tabung'
          : payeeOrPayer.trim() || 'Umum',
      party_phone: partyPhone.trim(),
      party_address: partyAddress.trim(),
      payment_method: paymentMethod,
      reference_no: referenceNo.trim(),
      description:
        description.trim() ||
        cleanItems.map((i) => i.description).join(', ') ||
        'Transaksi Masjid / Surau',
      items: cleanItems,
      amount: finalAmount,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-xs overflow-y-auto">
      <div className="my-auto w-full max-w-2xl rounded-3xl gold-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/85">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#f3d999]">
              {initialTransaction ? 'Kemaskini Rekod Transaksi' : 'Rekod Transaksi Baharu'}
            </h2>
            <p className="text-xs text-[#9ebcb9]">
              {type !== 'transfer'
                ? 'Resit Rasmi & Invois akan dijana secara automatik selepas transaksi disimpan.'
                : 'Rekod pindahan dana antara tabung / akaun masjid atau surau.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Type Switcher */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
                type === 'income'
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                  : 'bg-[#041c1e] border-[#d4af57]/25 text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Pendapatan
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
                type === 'expense'
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                  : 'bg-[#041c1e] border-[#d4af57]/25 text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              Perbelanjaan
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('transfer')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold border transition ${
                type === 'transfer'
                  ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                  : 'bg-[#041c1e] border-[#d4af57]/25 text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
              Pindahan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Tarikh Transaksi
              </label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                {type === 'transfer' ? 'Dari Tabung / Akaun' : 'Tabung / Akaun'}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              >
                {activeAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' ? (
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Ke Tabung / Akaun
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Kategori
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                >
                  {activeCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {type === 'transfer' ? (
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Jumlah Pindahan (RM) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono gold-input"
              />
            </div>
          ) : (
            <>
              {/* Party Info */}
              <div className="rounded-2xl border border-[#d4af57]/25 bg-[#041b1d]/80 p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#d4af57]">
                  {type === 'income'
                    ? 'Maklumat Penyumbang / Pembayar (Untuk Resit & Invois)'
                    : 'Maklumat Penerima / Pembekal (Untuk Resit & Invois)'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                      Nama Pihak / Syarikat *
                    </label>
                    <input
                      type="text"
                      required
                      value={payeeOrPayer}
                      onChange={(e) => setPayeeOrPayer(e.target.value)}
                      placeholder={
                        type === 'income'
                          ? 'cth: En. Hakim / Jemaah Surau'
                          : 'cth: Ustaz Ali / Kedai Elektrik'
                      }
                      className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                      No. Telefon (Pilihan)
                    </label>
                    <input
                      type="text"
                      value={partyPhone}
                      onChange={(e) => setPartyPhone(e.target.value)}
                      placeholder="cth: 012-345 6789"
                      className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Alamat (Pilihan)
                  </label>
                  <input
                    type="text"
                    value={partyAddress}
                    onChange={(e) => setPartyAddress(e.target.value)}
                    placeholder="Alamat pihak terlibat untuk paparan dokumen"
                    className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                  />
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#f3d999]">
                    Butiran Item (Resit & Invois)
                  </label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="inline-flex items-center gap-1 rounded-full gold-pill-btn px-3 py-1 text-xs font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Baris
                  </button>
                </div>

                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2 items-center rounded-xl border border-[#d4af57]/20 bg-[#041b1d]/70 p-2"
                  >
                    <div className="col-span-12 sm:col-span-6">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(idx, 'description', e.target.value)
                        }
                        placeholder="Keterangan item / bayaran..."
                        className="w-full rounded-lg px-2.5 py-1.5 text-sm gold-input"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.qty}
                        onChange={(e) => handleItemChange(idx, 'qty', e.target.value)}
                        className="w-full rounded-lg px-2 py-1.5 text-sm text-center gold-input"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleItemChange(idx, 'unitPrice', e.target.value)
                        }
                        placeholder="Harga (RM)"
                        className="w-full rounded-lg px-2.5 py-1.5 text-sm text-right font-mono gold-input"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        disabled={items.length <= 1}
                        onClick={() => removeItem(idx)}
                        className="p-1.5 text-[#9ebcb9] hover:text-rose-400 disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between rounded-xl border border-[#d4af57]/40 bg-[#041d1f] px-4 py-2.5">
                  <span className="text-xs font-bold uppercase text-[#e5d8b8]">
                    Jumlah Keseluruhan
                  </span>
                  <span className="text-lg font-extrabold font-mono text-[#f3d999]">
                    {formatMYR(finalAmount)}
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Kaedah Bayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                No. Rujukan (Pilihan)
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="cth: FPX-12345"
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
            {type !== 'transfer' && (
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Tarikh Akhir Invois
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
              Keterangan / Catatan Tambahan
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan ringkas transaksi..."
              className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#d4af57]/20">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full gold-pill-btn px-5 py-2 text-xs font-bold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={finalAmount <= 0}
              className="inline-flex items-center gap-2 rounded-full gold-btn px-6 py-2 text-xs font-extrabold disabled:opacity-45"
            >
              <Save className="h-4 w-4" />
              {initialTransaction
                ? 'Simpan Perubahan'
                : type === 'transfer'
                  ? 'Simpan Pindahan'
                  : 'Simpan & Jana Resit/Invois'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
