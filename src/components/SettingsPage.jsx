import React, { useRef, useState } from 'react';
import {
  Building2,
  Save,
  Upload,
  Download,
  Users,
  Plus,
  Pencil,
  Trash2,
  KeyRound,
  HardDrive,
  PenTool,
  X,
} from 'lucide-react';
import {
  updateOrganization,
  getOrgUsers,
  saveOrgUser,
  deleteOrgUser,
  changePassword,
  exportFullBackup,
  importFullBackup,
} from '../data/store';
import SignaturePadModal from './SignaturePadModal';

export default function SettingsPage({
  token,
  user,
  organization,
  onOrgUpdated,
  onBackupRestored,
}) {
  const isAdmin = user?.role === 'admin';
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // Org form
  const [orgForm, setOrgForm] = useState({
    name: organization?.name || '',
    type: organization?.type || 'Masjid',
    registration_no: organization?.registration_no || '',
    address: organization?.address || '',
    phone: organization?.phone || '',
    email: organization?.email || '',
    bank_info: organization?.bank_info || '',
    pengerusi_name: organization?.pengerusi_name || '',
    bendahari_name: organization?.bendahari_name || '',
    pemeriksa_name: organization?.pemeriksa_name || '',
    logo_url: organization?.logo_url || '',
    default_issuer_signature: organization?.default_issuer_signature || '',
  });
  const [orgMsg, setOrgMsg] = useState('');
  const [showSigPad, setShowSigPad] = useState(false);

  // Users
  const [ajkList, setAjkList] = useState(() =>
    isAdmin ? getOrgUsers(token) : []
  );
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState('bendahari');
  const [uPassword, setUPassword] = useState('');
  const [uError, setUError] = useState('');

  // Password
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confPwd, setConfPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  // Backup
  const [bakMsg, setBakMsg] = useState('');
  const [bakErr, setBakErr] = useState('');

  const handleSaveOrg = (e) => {
    e.preventDefault();
    try {
      const updated = updateOrganization(token, orgForm);
      onOrgUpdated(updated);
      setOrgMsg('Profil masjid/surau berjaya dikemaskini.');
      setTimeout(() => setOrgMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert('Saiz logo melebihi 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setOrgForm((prev) => ({ ...prev, logo_url: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const openNewAjk = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setURole('bendahari');
    setUPassword('');
    setUError('');
    setUserModalOpen(true);
  };

  const openEditAjk = (ajk) => {
    setEditingUser(ajk);
    setUName(ajk.name);
    setUEmail(ajk.email);
    setURole(ajk.role);
    setUPassword('');
    setUError('');
    setUserModalOpen(true);
  };

  const handleSaveAjk = (e) => {
    e.preventDefault();
    setUError('');
    try {
      saveOrgUser(token, {
        id: editingUser?.id,
        name: uName,
        email: uEmail,
        role: uRole,
        password: uPassword || undefined,
      });
      setAjkList(getOrgUsers(token));
      setUserModalOpen(false);
    } catch (err) {
      setUError(err.message);
    }
  };

  const handleDeleteAjk = (id) => {
    if (!confirm('Padam akaun AJK ini?')) return;
    try {
      deleteOrgUser(token, id);
      setAjkList(getOrgUsers(token));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleChangePwd = (e) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdErr('');
    if (newPwd !== confPwd) {
      setPwdErr('Pengesahan kata laluan baharu tidak sepadan.');
      return;
    }
    try {
      changePassword(token, curPwd, newPwd);
      setCurPwd('');
      setNewPwd('');
      setConfPwd('');
      setPwdMsg('Kata laluan berjaya dikemaskini.');
    } catch (err) {
      setPwdErr(err.message);
    }
  };

  const handleDownloadBackup = () => {
    const json = exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sandaran-masjid-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBakMsg('Fail sandaran berjaya dimuat turun.');
  };

  const handleRestoreFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBakMsg('');
    setBakErr('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        importFullBackup(String(ev.target.result || ''));
        setBakMsg('Data berjaya dipulihkan! Memuat semula paparan...');
        setTimeout(() => onBackupRestored(), 700);
      } catch (err) {
        setBakErr(err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
          Tetapan Sistem & Profil Masjid / Surau
        </h1>
        <p className="text-xs text-[#9ebcb9]">
          Urus maklumat organisasi, logo, tandatangan lalai, akaun AJK, kata laluan dan sandaran data
        </p>
      </div>

      {/* Organization Profile */}
      {isAdmin && (
        <form onSubmit={handleSaveOrg} className="gold-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#d4af57]/20 pb-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#f3d999]" />
              <h2 className="text-base font-bold text-[#f3d999]">
                Profil Masjid / Surau & Tandatangan Lalai
              </h2>
            </div>
            {orgMsg && (
              <span className="text-xs font-bold text-emerald-300">{orgMsg}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Jenis
              </label>
              <select
                value={orgForm.type}
                onChange={(e) => setOrgForm({ ...orgForm, type: e.target.value })}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              >
                <option value="Masjid">Masjid</option>
                <option value="Surau">Surau</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Nama Masjid / Surau *
              </label>
              <input
                type="text"
                required
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                No. Pendaftaran
              </label>
              <input
                type="text"
                value={orgForm.registration_no}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, registration_no: e.target.value })
                }
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                No. Telefon
              </label>
              <input
                type="text"
                value={orgForm.phone}
                onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Emel Rasmi
              </label>
              <input
                type="email"
                value={orgForm.email}
                onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Alamat Penuh
              </label>
              <input
                type="text"
                value={orgForm.address}
                onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
                className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Maklumat Akaun Bank Rasmi
              </label>
              <input
                type="text"
                value={orgForm.bank_info}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, bank_info: e.target.value })
                }
                placeholder="cth: Bank Islam • 1204-0100-5589-12"
                className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Nama Pengerusi
              </label>
              <input
                type="text"
                value={orgForm.pengerusi_name}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, pengerusi_name: e.target.value })
                }
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Nama Bendahari (Pengeluar Lalai)
              </label>
              <input
                type="text"
                value={orgForm.bendahari_name}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, bendahari_name: e.target.value })
                }
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Nama Pemeriksa Kira-kira
              </label>
              <input
                type="text"
                value={orgForm.pemeriksa_name}
                onChange={(e) =>
                  setOrgForm({ ...orgForm, pemeriksa_name: e.target.value })
                }
                className="w-full rounded-xl px-3 py-2 text-sm gold-input"
              />
            </div>
          </div>

          {/* Logo + Default Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl border border-[#d4af57]/25 bg-[#041b1d]/75 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {orgForm.logo_url ? (
                  <img
                    src={orgForm.logo_url}
                    alt="Logo"
                    className="h-12 w-12 rounded-xl object-contain bg-white p-1"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b3b3e] text-[#f3d999]">
                    <Building2 className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-[#f3d999]">Logo Rasmi</p>
                  <p className="text-[11px] text-[#9ebcb9]">Maksimum 3MB</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="rounded-full gold-pill-btn px-3 py-1.5 text-xs font-bold"
                >
                  Muat Naik
                </button>
                {orgForm.logo_url && (
                  <button
                    type="button"
                    onClick={() => setOrgForm({ ...orgForm, logo_url: '' })}
                    className="p-1.5 text-rose-300 hover:text-rose-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#d4af57]/25 bg-[#041b1d]/75 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#f3d999]">
                  Tandatangan Lalai Pengeluar
                </p>
                <p className="text-[11px] text-[#9ebcb9]">
                  {orgForm.default_issuer_signature
                    ? 'Tandatangan tersimpan ✓'
                    : 'Belum ditetapkan'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSigPad(true)}
                className="inline-flex items-center gap-1.5 rounded-full gold-pill-btn px-3 py-1.5 text-xs font-bold"
              >
                <PenTool className="h-3.5 w-3.5" />
                {orgForm.default_issuer_signature ? 'Ubah' : 'Tetapkan'}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full gold-btn px-6 py-2.5 text-xs font-extrabold"
            >
              <Save className="h-4 w-4" />
              Simpan Profil Organisasi
            </button>
          </div>
        </form>
      )}

      {/* AJK Users Management */}
      {isAdmin && (
        <div className="gold-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#f3d999]" />
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">
                  Pengurusan Akaun AJK
                </h2>
                <p className="text-xs text-[#9ebcb9]">
                  Tambah atau kemaskini akses Admin, Bendahari & Pemeriksa Kira-kira
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openNewAjk}
              className="inline-flex items-center gap-1.5 rounded-full gold-btn px-4 py-2 text-xs font-extrabold"
            >
              <Plus className="h-4 w-4" />
              Tambah AJK
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#d4af57]/25 text-[#d4af57] uppercase">
                  <th className="py-2.5 px-3">Nama</th>
                  <th className="py-2.5 px-3">Emel</th>
                  <th className="py-2.5 px-3">Peranan</th>
                  <th className="py-2.5 px-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af57]/15">
                {ajkList.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 px-3 font-bold text-[#f5f1e6]">{a.name}</td>
                    <td className="py-2.5 px-3 text-[#b7d1ce]">{a.email}</td>
                    <td className="py-2.5 px-3 uppercase font-bold text-[#f3d999]">
                      {a.role}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditAjk(a)}
                        className="p-1 text-[#9ebcb9] hover:text-[#f3d999]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {a.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAjk(a.id)}
                          className="p-1 text-[#9ebcb9] hover:text-rose-400 ml-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Password & Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleChangePwd} className="gold-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#f3d999]" />
            <div>
              <h2 className="text-base font-bold text-[#f3d999]">
                Tukar Kata Laluan Anda
              </h2>
              <p className="text-xs text-[#9ebcb9]">{user?.email}</p>
            </div>
          </div>

          {pwdMsg && (
            <div className="p-3 rounded-xl bg-emerald-950/75 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              {pwdMsg}
            </div>
          )}
          {pwdErr && (
            <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
              {pwdErr}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
              Kata Laluan Semasa
            </label>
            <input
              type="password"
              required
              value={curPwd}
              onChange={(e) => setCurPwd(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
              Kata Laluan Baharu (min. 6 aksara)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
              Sahkan Kata Laluan Baharu
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confPwd}
              onChange={(e) => setConfPwd(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-full gold-btn text-xs font-extrabold"
          >
            Kemaskini Kata Laluan
          </button>
        </form>

        <div className="gold-card rounded-2xl p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-[#f3d999]" />
            <div>
              <h2 className="text-base font-bold text-[#f3d999]">
                Mod Storan & Sandaran Data
              </h2>
              <p className="text-xs text-[#9ebcb9]">
                Mod semasa:{' '}
                <span className="font-bold text-[#f3d999]">
                  Storan Pelayar (Luar Talian)
                </span>
              </p>
            </div>
          </div>
          <p className="text-xs text-[#b7d1ce] leading-relaxed">
            Sistem ini berjalan terus tanpa pelayan (`index.html`) dan menyimpan semua rekod, profil, resit, invois serta tandatangan di dalam storan pelayar peranti ini. Gunakan butang di bawah untuk membuat salinan sandaran atau memindahkan data ke peranti lain.
          </p>

          {bakMsg && (
            <div className="p-3 rounded-xl bg-emerald-950/75 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              {bakMsg}
            </div>
          )}
          {bakErr && (
            <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
              {bakErr}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="px-4 py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Muat Turun Sandaran (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              Pulihkan Data (.json)
            </button>
          </div>
        </div>
      </div>

      {/* AJK Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/85">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editingUser ? 'Kemaskini Akaun AJK' : 'Tambah Akaun AJK Baharu'}
              </h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="p-1.5 text-[#9ebcb9] hover:text-[#f3d999]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAjk} className="p-6 space-y-4">
              {uError && (
                <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                  {uError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Penuh *
                </label>
                <input
                  type="text"
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Emel *
                </label>
                <input
                  type="email"
                  required
                  disabled={Boolean(editingUser)}
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Peranan
                </label>
                <select
                  value={uRole}
                  onChange={(e) => setURole(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm gold-input"
                >
                  <option value="admin">Admin / Setiausaha</option>
                  <option value="bendahari">Bendahari</option>
                  <option value="pemeriksa">Pemeriksa Kira-kira</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  {editingUser
                    ? 'Kata Laluan Baharu (Biarkan kosong jika kekal)'
                    : 'Kata Laluan (min. 6 aksara) *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={6}
                  value={uPassword}
                  onChange={(e) => setUPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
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

      <SignaturePadModal
        isOpen={showSigPad}
        title="Tetapkan Tandatangan Lalai Pengeluar"
        initialName={orgForm.bendahari_name || user?.name || ''}
        initialRole="Bendahari"
        initialDataUrl={orgForm.default_issuer_signature || ''}
        onSave={(sig) => {
          setOrgForm((prev) => ({
            ...prev,
            default_issuer_signature: sig.dataUrl,
          }));
          setShowSigPad(false);
        }}
        onClose={() => setShowSigPad(false)}
      />
    </div>
  );
}
