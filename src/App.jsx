import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Wallet,
  Tags,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Building2,
  ShieldCheck,
  Sparkles,
  Receipt,
  FileText,
} from 'lucide-react';
import {
  getSavedToken,
  setSavedToken,
  getCurrentSession,
  getAccounts,
  getCategories,
  saveTransaction,
  updateTransactionDocument,
} from './data/store';
import { formatMYR } from './utils/formatters';
import AuthPage from './components/AuthPage';
import DashboardPage from './components/DashboardPage';
import TransactionsPage from './components/TransactionsPage';
import ReportsPage from './components/ReportsPage';
import { AccountsPage, CategoriesPage } from './components/AccountsCategoriesPages';
import SettingsPage from './components/SettingsPage';
import TransactionModal from './components/TransactionModal';
import DocumentViewerModal from './components/DocumentViewerModal';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Papan Pemuka', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transaksi & Resit', icon: ArrowLeftRight },
  { id: 'reports', label: 'Laporan', icon: BarChart3 },
  { id: 'accounts', label: 'Tabung & Akaun', icon: Wallet },
  { id: 'categories', label: 'Kategori', icon: Tags },
  { id: 'settings', label: 'Tetapan', icon: Settings },
];

const ROLE_LABELS = {
  admin: 'Admin / Pentadbir',
  bendahari: 'Bendahari',
  pemeriksa: 'Pemeriksa Kira-kira',
};

export default function App() {
  const [token, setToken] = useState(() => getSavedToken());
  const [session, setSession] = useState(() => getCurrentSession(getSavedToken()));
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Transaction Modal
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txDefaultType, setTxDefaultType] = useState('income');
  const [editingTx, setEditingTx] = useState(null);

  // Post-save quick Resit/Invois banner
  const [justSavedTx, setJustSavedTx] = useState(null);

  // Document Viewer (Resit & Invois)
  const [viewerState, setViewerState] = useState(null); // { tx, docType }

  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  const handleAuthSuccess = (authRes) => {
    setToken(authRes.token);
    setSession({ user: authRes.user, organization: authRes.organization });
    setActivePage('dashboard');
    triggerRefresh();
  };

  const handleLogout = () => {
    setSavedToken('');
    setToken('');
    setSession(null);
    setJustSavedTx(null);
    setViewerState(null);
  };

  const accounts = useMemo(
    () => (session ? getAccounts(token) : []),
    [session, token, refreshKey]
  );

  const categories = useMemo(
    () => (session ? getCategories(token) : []),
    [session, token, refreshKey]
  );

  if (!session) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const { user, organization } = session;
  const canEdit = ['admin', 'bendahari'].includes(user.role);

  const openNewTx = (defaultType = 'income') => {
    setEditingTx(null);
    setTxDefaultType(defaultType);
    setTxModalOpen(true);
  };

  const openEditTx = (tx) => {
    setEditingTx(tx);
    setTxDefaultType(tx.type);
    setTxModalOpen(true);
  };

  const handleSaveTx = (payload) => {
    try {
      const saved = saveTransaction(token, payload);
      setTxModalOpen(false);
      setEditingTx(null);
      triggerRefresh();
      if (!payload.id && saved.type !== 'transfer') {
        setJustSavedTx(saved);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateDoc = (txId, docType, updatedDoc) => {
    try {
      const updatedTx = updateTransactionDocument(token, txId, docType, updatedDoc);
      setViewerState((prev) =>
        prev ? { ...prev, tx: updatedTx } : null
      );
      if (justSavedTx?.id === txId) {
        setJustSavedTx(updatedTx);
      }
      triggerRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="p-5 border-b border-[#d4af57]/20 flex items-center gap-3">
        {organization?.logo_url ? (
          <img
            src={organization.logo_url}
            alt={organization.name}
            className="h-11 w-11 rounded-xl object-contain bg-white p-1 shrink-0"
          />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#e7c777] to-[#ae812a] text-[#052224] shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#f3d999] truncate">
            {organization?.name}
          </p>
          <p className="text-[11px] text-[#9ebcb9] truncate">
            e-Kewangan & Resit/Invois
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePage(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                active
                  ? 'gold-btn font-extrabold'
                  : 'text-[#cbe0de] hover:bg-[#d4af57]/15 hover:text-[#f3d999]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-[#d4af57]/20 bg-[#03181a]/75">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#f5f1e6] truncate">
              {user.name}
            </div>
            <div className="text-[11px] text-[#d4af57] truncate font-medium">
              {ROLE_LABELS[user.role] || user.role}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log Keluar"
            className="p-2 rounded-xl text-[#a6c4c1] hover:text-[#f3d999] hover:bg-[#d4af57]/15 transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex islamic-bg text-[#f5f1e6] print:block print:bg-white">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-gradient-to-b from-[#041d1f] via-[#06292c] to-[#041b1d] border-r border-[#d4af57]/25 z-30 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-gradient-to-b from-[#041d1f] via-[#06292c] to-[#041b1d] border-r border-[#d4af57]/30 h-full shadow-2xl z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3.5 p-2 rounded-xl text-[#d4af57] hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-0 print:pl-0 print:pb-0 ${viewerState ? 'no-print' : ''}`}>
        {/* Mobile Header */}
        <header className="no-print lg:hidden sticky top-0 z-20 bg-[#052326]/95 backdrop-blur-md border-b border-[#d4af57]/25 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-1 rounded-xl text-[#f3d999] hover:bg-[#d4af57]/15"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#f3d999] truncate">
                {organization?.name}
              </div>
              <div className="text-[11px] text-[#9ebcb9] truncate">
                {ROLE_LABELS[user.role] || user.role}
              </div>
            </div>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => openNewTx('income')}
              className="p-2 rounded-full gold-btn shrink-0"
              title="Rekod Transaksi"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </header>

        {/* Audit Notice */}
        {!canEdit && (
          <div className="no-print bg-[#0b3e45]/90 border-b border-[#d4af57]/30 px-4 sm:px-8 py-2 text-xs text-[#f3d999] font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#e5c16c] shrink-0" />
            <span>
              Mod Pemeriksa Kira-kira (Audit): Anda boleh menyemak semua rekod, meneliti resit/invois dan mencetak laporan kewangan rasmi.
            </span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
          {/* Post-Transaction Auto Resit & Invois Banner */}
          {justSavedTx && (
            <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/50 bg-emerald-950/85 px-5 py-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-[#052224]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-100">
                    Transaksi berjaya disimpan! Resit & Invois telah dijana secara automatik.
                  </p>
                  <p className="text-xs text-emerald-300 mt-0.5">
                    {justSavedTx.payee_or_payer} • {formatMYR(justSavedTx.amount)} •{' '}
                    <span className="font-mono font-bold">
                      {justSavedTx.receipt?.docNo}
                    </span>{' '}
                    &{' '}
                    <span className="font-mono font-bold">
                      {justSavedTx.invoice?.docNo}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setViewerState({ tx: justSavedTx, docType: 'receipt' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-[#052224] hover:bg-emerald-300"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  Buka & Tandatangan Resit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setViewerState({ tx: justSavedTx, docType: 'invoice' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-3.5 py-2 text-xs font-extrabold text-[#052224] hover:bg-sky-300"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Buka & Tandatangan Invois
                </button>
                <button
                  type="button"
                  onClick={() => setJustSavedTx(null)}
                  className="p-1.5 rounded-lg text-emerald-200 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Active Page */}
          <div className="no-print">
            {activePage === 'dashboard' && (
              <DashboardPage
                token={token}
                canEdit={canEdit}
                refreshKey={refreshKey}
                onNavigate={setActivePage}
                onOpenNewTx={openNewTx}
                onOpenDoc={(tx, docType) => setViewerState({ tx, docType })}
              />
            )}
            {activePage === 'transactions' && (
              <TransactionsPage
                token={token}
                canEdit={canEdit}
                accounts={accounts}
                categories={categories}
                refreshKey={refreshKey}
                onOpenNewTx={openNewTx}
                onEditTx={openEditTx}
                onOpenDoc={(tx, docType) => setViewerState({ tx, docType })}
                onChanged={triggerRefresh}
              />
            )}
            {activePage === 'accounts' && (
              <AccountsPage
                token={token}
                canEdit={canEdit}
                accounts={accounts}
                onChanged={triggerRefresh}
                onOpenTransfer={() => openNewTx('transfer')}
              />
            )}
            {activePage === 'categories' && (
              <CategoriesPage
                token={token}
                canEdit={canEdit}
                categories={categories}
                onChanged={triggerRefresh}
              />
            )}
            {activePage === 'settings' && (
              <SettingsPage
                token={token}
                user={user}
                organization={organization}
                onOrgUpdated={(updatedOrg) =>
                  setSession((prev) => ({ ...prev, organization: updatedOrg }))
                }
                onBackupRestored={() => {
                  const next = getCurrentSession(getSavedToken());
                  setSession(next);
                  triggerRefresh();
                }}
              />
            )}
          </div>

          {/* Reports page manages its own no-print vs print-only-container */}
          {activePage === 'reports' && (
            <ReportsPage
              token={token}
              organization={organization}
              accounts={accounts}
              refreshKey={refreshKey}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#041d1f]/95 backdrop-blur-md border-t border-[#d4af57]/30 px-2 py-2 grid grid-cols-5 gap-1">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                active ? 'text-[#f3d999]' : 'text-[#84a6a3]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-0.5 truncate max-w-full">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <TransactionModal
        open={txModalOpen}
        defaultType={txDefaultType}
        initialTransaction={editingTx}
        accounts={accounts}
        categories={categories}
        onSave={handleSaveTx}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />

      {viewerState && (
        <DocumentViewerModal
          transaction={viewerState.tx}
          initialDocType={viewerState.docType}
          organization={organization}
          onUpdateDocument={handleUpdateDoc}
          onClose={() => setViewerState(null)}
        />
      )}
    </div>
  );
}
