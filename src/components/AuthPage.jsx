import React, { useState } from 'react';
import { Building2, LogIn, UserPlus, Sparkles, ShieldCheck } from 'lucide-react';
import {
  loginUser,
  registerOrganization,
  loginOrCreateDemo,
} from '../data/store';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [orgType, setOrgType] = useState('Masjid');
  const [orgName, setOrgName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [adminName, setAdminName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    try {
      const session = loginUser({ email: loginEmail, password: loginPassword });
      onAuthSuccess(session);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    try {
      const session = registerOrganization({
        organizationName: orgName,
        organizationType: orgType,
        registrationNo: regNo,
        address,
        phone,
        adminName,
        email: regEmail,
        password: regPassword,
      });
      onAuthSuccess(session);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDemo = () => {
    setError('');
    try {
      const session = loginOrCreateDemo();
      onAuthSuccess(session);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen islamic-bg text-[#f5f1e6] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Branding Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af57]/40 bg-[#041d1f]/80 px-3.5 py-1.5 text-xs font-bold text-[#f3d999]">
            <ShieldCheck className="h-4 w-4 text-[#e5c16c]" />
            Sistem Pengurusan Kewangan, Resit & Invois
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e7c777] to-[#ae812a] text-[#052224] shadow-lg">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
                e-Kewangan Masjid & Surau
              </h1>
              <p className="text-xs sm:text-sm text-[#9ebcb9]">
                Edisi Lengkap dengan Resit, Invois & Tandatangan Digital
              </p>
            </div>
          </div>

          <div className="gold-card rounded-2xl p-5 space-y-3 text-xs sm:text-sm text-[#cbe0de]">
            <p className="font-bold text-[#f3d999]">
              Keistimewaan Sistem Ini:
            </p>
            <ul className="space-y-2 list-disc list-inside text-[#b7d1ce]">
              <li>Pendaftaran akaun Masjid / Surau beserta tabung & kategori lalai.</li>
              <li>Pengurusan AJK (Admin, Bendahari & Pemeriksa Kira-kira).</li>
              <li>Rekod Pendapatan, Perbelanjaan & Pindahan Antara Tabung.</li>
              <li>
                <strong className="text-[#f3d999]">Baharu:</strong> Penjanaan{' '}
                <strong>Resit Rasmi & Invois</strong> automatik bagi setiap transaksi dengan{' '}
                <strong>Dwi-Tandatangan Digital (Pengeluar & Penerima)</strong>.
              </li>
              <li>Penyata Kewangan Rasmi, Cetak A4 & Sandaran Data JSON.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full gold-pill-btn px-5 py-2.5 text-xs sm:text-sm font-bold transition"
          >
            <Sparkles className="h-4 w-4 text-[#e5c16c]" />
            Cuba Akaun Demo (Surau Al-Hidayah)
          </button>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-7 gold-card rounded-3xl p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#041b1d] p-1.5 border border-[#d4af57]/25 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
                mode === 'login'
                  ? 'gold-btn'
                  : 'text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Log Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
                mode === 'register'
                  ? 'gold-btn'
                  : 'text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Daftar Masjid / Surau
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-950/75 p-3 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                  Emel Pengguna
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="cth: bendahari@surau.my"
                  className="w-full rounded-xl px-4 py-2.5 text-sm gold-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                  Kata Laluan
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata laluan"
                  className="w-full rounded-xl px-4 py-2.5 text-sm gold-input"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full gold-btn py-3 text-sm font-extrabold transition"
              >
                Log Masuk ke Sistem
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Jenis
                  </label>
                  <select
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value)}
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
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="cth: Surau Al-Muttaqin"
                    className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    No. Pendaftaran (Pilihan)
                  </label>
                  <input
                    type="text"
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    placeholder="cth: JAIS/SR/2026-01"
                    className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    No. Telefon (Pilihan)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="cth: 03-8888 1234"
                    className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Alamat Masjid / Surau (Pilihan)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Alamat penuh untuk dipaparkan pada Resit, Invois & Laporan"
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#d4af57]/20">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Nama Pentadbir / Pengerusi *
                  </label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Nama penuh pentadbir"
                    className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Emel Pentadbir *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="emel@masjid.my"
                    className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Kata Laluan (min. 6 aksara) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Sekurang-kurangnya 6 aksara"
                  className="w-full rounded-xl px-3.5 py-2 text-sm gold-input"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full gold-btn py-3 text-sm font-extrabold transition"
              >
                Daftar & Mulakan Sistem
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
