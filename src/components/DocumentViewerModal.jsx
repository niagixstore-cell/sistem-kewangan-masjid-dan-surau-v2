import React, { useState } from 'react';
import {
  X,
  Printer,
  FileText,
  Receipt,
  PenTool,
  Trash2,
  CheckCircle2,
  Clock,
  Building2,
} from 'lucide-react';
import {
  formatMYR,
  formatDateMY,
  formatDateTimeMY,
  numberToMalayWords,
} from '../utils/formatters';
import { getSignatureProgress } from '../data/store';
import SignaturePadModal from './SignaturePadModal';

export default function DocumentViewerModal({
  transaction,
  initialDocType = 'receipt',
  organization,
  onUpdateDocument,
  onClose,
}) {
  const [docType, setDocType] = useState(initialDocType);
  const [signingTarget, setSigningTarget] = useState(null);

  if (!transaction) return null;

  const isReceipt = docType === 'receipt';
  const doc = isReceipt ? transaction.receipt : transaction.invoice;
  if (!doc) return null;

  const sigProgress = getSignatureProgress(doc);

  const handleSaveSignature = (sigData) => {
    if (!signingTarget) return;
    const updatedDoc = {
      ...doc,
      [signingTarget]: sigData,
    };
    const nextProgress = getSignatureProgress(updatedDoc);
    if (isReceipt) {
      updatedDoc.status = nextProgress.label;
    }
    onUpdateDocument(transaction.id, docType, updatedDoc);
    setSigningTarget(null);
  };

  const handleClearSignature = (target) => {
    const emptySig = {
      ...(doc[target] || {}),
      dataUrl: '',
      signedAt: '',
    };
    const updatedDoc = {
      ...doc,
      [target]: emptySig,
    };
    const nextProgress = getSignatureProgress(updatedDoc);
    if (isReceipt) {
      updatedDoc.status = nextProgress.label;
    }
    onUpdateDocument(transaction.id, docType, updatedDoc);
  };

  const handleDocFieldChange = (field, value) => {
    onUpdateDocument(transaction.id, docType, {
      ...doc,
      [field]: value,
    });
  };

  const partyHeading =
    transaction.type === 'income'
      ? isReceipt
        ? 'DITERIMA DARIPADA (PENYUMBANG / PEMBAYAR)'
        : 'INVOIS KEPADA (PENYUMBANG / PEMBAYAR)'
      : isReceipt
        ? 'DIBAYAR KEPADA (PENERIMA / PEMBEKAL)'
        : 'INVOIS DARIPADA / KEPADA (PENERIMA / PEMBEKAL)';

  const items =
    transaction.items && transaction.items.length
      ? transaction.items
      : [
          {
            id: '1',
            description: transaction.description || transaction.category_name || 'Transaksi',
            qty: 1,
            unitPrice: transaction.amount,
          },
        ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-2 sm:p-6 backdrop-blur-xs print:static print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl space-y-4 print:max-w-none print:space-y-0">
        {/* Top Bar (Hidden on Print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl gold-card px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDocType('receipt')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                isReceipt ? 'gold-btn' : 'gold-pill-btn'
              }`}
            >
              <Receipt className="h-4 w-4" />
              Resit Rasmi
            </button>
            <button
              type="button"
              onClick={() => setDocType('invoice')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                !isReceipt ? 'gold-btn' : 'gold-pill-btn'
              }`}
            >
              <FileText className="h-4 w-4" />
              Invois Rasmi
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isReceipt && (
              <select
                value={doc.status || 'Dibayar'}
                onChange={(e) => handleDocFieldChange('status', e.target.value)}
                className="rounded-xl px-3 py-2 text-xs font-semibold gold-input"
              >
                <option value="Belum Dibayar">Status: Belum Dibayar</option>
                <option value="Dibayar">Status: Dibayar</option>
                <option value="Draf">Status: Draf</option>
              </select>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full gold-btn px-4 py-2 text-xs sm:text-sm font-extrabold"
            >
              <Printer className="h-4 w-4" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-[#f3d999] hover:bg-white/10"
              title="Tutup"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 White Paper Sheet */}
        <div className="print-only-container rounded-2xl bg-white text-slate-900 p-6 sm:p-10 shadow-2xl border border-slate-200">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b-2 border-slate-900 pb-6">
            <div className="flex items-start gap-4">
              {organization?.logo_url ? (
                <img
                  src={organization.logo_url}
                  alt={organization.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-contain border border-slate-200 bg-white p-1"
                />
              ) : (
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                    isReceipt
                      ? 'bg-emerald-700 text-white'
                      : 'bg-sky-700 text-white'
                  }`}
                >
                  <Building2 className="h-7 w-7" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {organization?.name}
                </h1>
                {organization?.registration_no && (
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    No. Pendaftaran: {organization.registration_no}
                  </p>
                )}
                {organization?.address && (
                  <p className="text-xs text-slate-600 mt-1 max-w-md leading-relaxed">
                    {organization.address}
                  </p>
                )}
                <p className="text-xs text-slate-600 mt-0.5">
                  {organization?.phone ? `Tel: ${organization.phone}` : ''}{' '}
                  {organization?.email ? `• Emel: ${organization.email}` : ''}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <span
                className={`inline-block rounded-lg px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                  isReceipt
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-sky-100 text-sky-800 border border-sky-200'
                }`}
              >
                {isReceipt ? 'RESIT RASMI' : 'INVOIS RASMI'}
              </span>
              <p className="mt-2 text-lg font-extrabold text-slate-900 font-mono">
                {doc.docNo}
              </p>
              <div className="mt-1.5 space-y-0.5 text-xs text-slate-600">
                <p>
                  Tarikh Keluar:{' '}
                  <span className="font-semibold text-slate-900">
                    {formatDateMY(doc.issueDate || transaction.transaction_date)}
                  </span>
                </p>
                {!isReceipt && (
                  <p>
                    Tarikh Akhir:{' '}
                    <span className="font-semibold text-slate-900">
                      {formatDateMY(doc.dueDate || transaction.transaction_date)}
                    </span>
                  </p>
                )}
                <p>
                  Jenis Rekod:{' '}
                  <span
                    className={`font-bold ${
                      transaction.type === 'income'
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {transaction.type === 'income' ? 'Pendapatan' : 'Perbelanjaan'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Party & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200">
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {partyHeading}
              </p>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {transaction.payee_or_payer || 'Umum'}
              </p>
              {transaction.party_address && (
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {transaction.party_address}
                </p>
              )}
              {transaction.party_phone && (
                <p className="mt-1 text-xs text-slate-600">
                  No. Tel: {transaction.party_phone}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-1.5 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                MAKLUMAT TRANSAKSI & BAYARAN
              </p>
              <div className="flex justify-between">
                <span className="text-slate-500">Kategori:</span>
                <span className="font-semibold text-slate-900">
                  {transaction.category_name || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tabung / Akaun:</span>
                <span className="font-semibold text-slate-900">
                  {transaction.account_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kaedah Bayaran:</span>
                <span className="font-semibold text-slate-900">
                  {transaction.payment_method || 'Tunai'}
                </span>
              </div>
              {transaction.reference_no && (
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Rujukan:</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {transaction.reference_no}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Status Dokumen:</span>
                <span className="font-bold text-slate-900">
                  {isReceipt ? sigProgress.label : doc.status || 'Dibayar'}
                </span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="py-6">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-slate-900 bg-slate-100 text-left text-xs font-bold uppercase tracking-wider text-slate-700">
                  <th className="py-3 px-3 w-12">Bil</th>
                  <th className="py-3 px-3">Keterangan / Butiran</th>
                  <th className="py-3 px-3 text-center w-20">Kuantiti</th>
                  <th className="py-3 px-3 text-right w-32">Harga Seunit</th>
                  <th className="py-3 px-3 text-right w-36">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, idx) => {
                  const lineTotal =
                    (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                  return (
                    <tr key={item.id || idx}>
                      <td className="py-3 px-3 text-slate-500 font-medium">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-900">
                        {item.description}
                      </td>
                      <td className="py-3 px-3 text-center text-slate-700">
                        {item.qty}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-700 font-mono text-xs">
                        {formatMYR(item.unitPrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900 font-mono">
                        {formatMYR(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900 bg-slate-50">
                  <td colSpan={3} className="py-3.5 px-3 text-xs text-slate-600">
                    <span className="font-bold text-slate-800">
                      Jumlah Dalam Perkataan:
                    </span>{' '}
                    {numberToMalayWords(transaction.amount)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-xs font-bold uppercase text-slate-700">
                    Jumlah Besar
                  </td>
                  <td className="py-3.5 px-3 text-right text-lg font-extrabold text-slate-900 font-mono">
                    {formatMYR(transaction.amount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-200 text-xs">
            <div>
              <p className="font-bold text-slate-700 mb-1">Catatan Dokumen:</p>
              <textarea
                rows={2}
                value={doc.notes || ''}
                onChange={(e) => handleDocFieldChange('notes', e.target.value)}
                placeholder="Tambah catatan rasmi untuk dokumen ini..."
                className="no-print w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
              />
              <p className="hidden print:block text-slate-600 leading-relaxed">
                {doc.notes || transaction.description || '-'}
              </p>
            </div>
            {organization?.bank_info && (
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
                <p className="font-bold text-slate-700 mb-1">
                  Maklumat Akaun Bank Rasmi:
                </p>
                <p className="text-slate-600 font-medium">
                  {organization.bank_info}
                </p>
              </div>
            )}
          </div>

          {/* Dual Signature Section */}
          <div className="pt-6">
            <div className="no-print mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Pengesahan Tandatangan Digital
                </span>
                {sigProgress.complete ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Lengkap (Pengeluar & Penerima)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    <Clock className="h-3.5 w-3.5" />
                    {sigProgress.label}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Issuer */}
              <div className="rounded-xl border border-slate-300 p-4 flex flex-col justify-between min-h-[210px]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Tandatangan Pengeluar
                    </p>
                    <div className="no-print flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSigningTarget('issuerSig')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                      >
                        <PenTool className="h-3 w-3" />
                        {doc.issuerSig?.dataUrl ? 'Ubah' : 'Tandatangan'}
                      </button>
                      {doc.issuerSig?.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearSignature('issuerSig')}
                          className="rounded-lg bg-rose-50 p-1 text-rose-600 hover:bg-rose-100 transition"
                          title="Padam Tandatangan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex h-24 items-center justify-center rounded-lg bg-slate-50/70 border border-dashed border-slate-200 my-2">
                    {doc.issuerSig?.dataUrl ? (
                      <img
                        src={doc.issuerSig.dataUrl}
                        alt="Tandatangan Pengeluar"
                        className="max-h-20 object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Belum ditandatangan
                      </span>
                    )}
                  </div>
                </div>
                <div className="border-t border-slate-300 pt-2 text-xs">
                  <p className="font-bold text-slate-900">
                    {doc.issuerSig?.name ||
                      organization?.bendahari_name ||
                      '________________________'}
                  </p>
                  <p className="text-slate-600">
                    {doc.issuerSig?.role || 'Pengeluar / Bendahari'}
                  </p>
                  {doc.issuerSig?.signedAt && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ditandatangan: {formatDateTimeMY(doc.issuerSig.signedAt)}
                    </p>
                  )}
                </div>
              </div>

              {/* Recipient */}
              <div className="rounded-xl border border-slate-300 p-4 flex flex-col justify-between min-h-[210px]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Tandatangan Penerima
                    </p>
                    <div className="no-print flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSigningTarget('recipientSig')}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-700 transition"
                      >
                        <PenTool className="h-3 w-3" />
                        {doc.recipientSig?.dataUrl ? 'Ubah' : 'Tandatangan'}
                      </button>
                      {doc.recipientSig?.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearSignature('recipientSig')}
                          className="rounded-lg bg-rose-50 p-1 text-rose-600 hover:bg-rose-100 transition"
                          title="Padam Tandatangan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex h-24 items-center justify-center rounded-lg bg-slate-50/70 border border-dashed border-slate-200 my-2">
                    {doc.recipientSig?.dataUrl ? (
                      <img
                        src={doc.recipientSig.dataUrl}
                        alt="Tandatangan Penerima"
                        className="max-h-20 object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Belum ditandatangan
                      </span>
                    )}
                  </div>
                </div>
                <div className="border-t border-slate-300 pt-2 text-xs">
                  <p className="font-bold text-slate-900">
                    {doc.recipientSig?.name ||
                      transaction.payee_or_payer ||
                      '________________________'}
                  </p>
                  <p className="text-slate-600">
                    {doc.recipientSig?.role || 'Penerima / Wakil'}
                  </p>
                  {doc.recipientSig?.signedAt && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ditandatangan: {formatDateTimeMY(doc.recipientSig.signedAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-6 text-center text-[11px] text-slate-400">
              Dokumen ini dijana secara elektronik oleh Sistem e-Kewangan{' '}
              {organization?.name}.
            </p>
          </div>
        </div>
      </div>

      <SignaturePadModal
        isOpen={Boolean(signingTarget)}
        title={
          signingTarget === 'issuerSig'
            ? `Tandatangan Pengeluar (${isReceipt ? 'Resit' : 'Invois'})`
            : `Tandatangan Penerima (${isReceipt ? 'Resit' : 'Invois'})`
        }
        initialName={
          signingTarget === 'issuerSig'
            ? doc.issuerSig?.name || organization?.bendahari_name || ''
            : doc.recipientSig?.name || transaction.payee_or_payer || ''
        }
        initialRole={
          signingTarget === 'issuerSig'
            ? doc.issuerSig?.role || 'Bendahari'
            : doc.recipientSig?.role || 'Penerima'
        }
        initialDataUrl={signingTarget ? doc[signingTarget]?.dataUrl || '' : ''}
        defaultSignatureUrl={
          signingTarget === 'issuerSig'
            ? organization?.default_issuer_signature || ''
            : ''
        }
        onSave={handleSaveSignature}
        onClose={() => setSigningTarget(null)}
      />
    </div>
  );
}
