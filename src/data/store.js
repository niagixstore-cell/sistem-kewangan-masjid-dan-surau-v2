const DB_KEY = 'masjid_kewangan_resit_invois_db_v1';
const SESSION_KEY = 'masjid_kewangan_resit_invois_token_v1';

export const MONTHS_MY = [
  'Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis',
];

export const DEFAULT_ACCOUNTS_TEMPLATE = [
  {
    name: 'Tunai di Tangan',
    account_type: 'tunai',
    description: 'Wang tunai fizikal di bawah jagaan Bendahari',
    opening_balance: 0,
  },
  {
    name: 'Akaun Bank Utama',
    account_type: 'bank',
    description: 'Akaun semasa bank rasmi masjid/surau',
    opening_balance: 0,
  },
  {
    name: 'Tabung Pembangunan',
    account_type: 'tabung',
    description: 'Dana khas untuk pembinaan dan naik taraf',
    opening_balance: 0,
  },
  {
    name: 'Tabung Kebajikan & Asnaf',
    account_type: 'tabung',
    description: 'Dana bantuan fakir miskin, anak yatim & khairat',
    opening_balance: 0,
  },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Kutipan Jumaat', color: '#059669' },
  { name: 'Tabung Harian / Waktu', color: '#10b981' },
  { name: 'Sumbangan & Infaq Am', color: '#0d9488' },
  { name: 'Derma Pembangunan', color: '#0284c7' },
  { name: 'Sumbangan Kebajikan & Asnaf', color: '#2563eb' },
  { name: 'Program & Majlis (Ramadan / Korban)', color: '#7c3aed' },
  { name: 'Sewaan & Aset', color: '#d97706' },
  { name: 'Geran / Peruntukan Kerajaan', color: '#047857' },
  { name: 'Lain-lain Pendapatan', color: '#64748b' },
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Bil Utiliti (Elektrik, Air & Internet)', color: '#dc2626' },
  { name: 'Elaun Imam, Bilal & Siak', color: '#ea580c' },
  { name: 'Saguhati Penceramah & Kuliah', color: '#d97706' },
  { name: 'Penyelenggaraan & Pembaikan', color: '#b91c1c' },
  { name: 'Jamuan, Majlis & Program', color: '#e11d48' },
  { name: 'Bantuan Kebajikan & Asnaf', color: '#9333ea' },
  { name: 'Pembangunan & Naik Taraf', color: '#0369a1' },
  { name: 'Kebersihan & Kelengkapan Masjid', color: '#0f766e' },
  { name: 'Pentadbiran & Alat Tulis', color: '#475569' },
  { name: 'Lain-lain Perbelanjaan', color: '#64748b' },
];

export const PAYMENT_METHODS = [
  'Tunai',
  'Pemindahan Bank / FPX',
  'DuitNow QR',
  'Cek',
];

function createEmptyDb() {
  return {
    seq: {
      organizations: 1,
      users: 1,
      accounts: 1,
      categories: 1,
      transactions: 1,
      receipts: 1,
      invoices: 1,
    },
    organizations: [],
    users: [],
    accounts: [],
    categories: [],
    transactions: [],
  };
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.organizations)) {
        if (!parsed.seq.receipts) parsed.seq.receipts = parsed.transactions.length + 1;
        if (!parsed.seq.invoices) parsed.seq.invoices = parsed.transactions.length + 1;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Gagal membaca pangkalan data:', err);
  }
  const fresh = createEmptyDb();
  saveDb(fresh);
  return fresh;
}

export function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Gagal menyimpan pangkalan data:', err);
  }
}

export function getSavedToken() {
  return localStorage.getItem(SESSION_KEY) || '';
}

export function setSavedToken(token) {
  if (token) localStorage.setItem(SESSION_KEY, token);
  else localStorage.removeItem(SESSION_KEY);
}

export function formatDocNumber(prefix, seqNum, dateStr) {
  const year = dateStr ? dateStr.slice(0, 4) : new Date().getFullYear();
  return `${prefix}-${year}-${String(seqNum).padStart(4, '0')}`;
}

export function getSignatureProgress(doc) {
  if (!doc) {
    return {
      issuer: false,
      recipient: false,
      label: 'Belum Ditandatangan',
      complete: false,
    };
  }
  const issuer = Boolean(doc.issuerSig?.dataUrl);
  const recipient = Boolean(doc.recipientSig?.dataUrl);
  if (issuer && recipient) {
    return { issuer, recipient, label: 'Lengkap Ditandatangan', complete: true };
  }
  if (issuer || recipient) {
    return { issuer, recipient, label: 'Ditandatangan Sebahagian', complete: false };
  }
  return { issuer, recipient, label: 'Belum Ditandatangan', complete: false };
}

function seedOrgDefaults(db, orgId) {
  const now = new Date().toISOString();
  const accountIds = {};
  for (const acc of DEFAULT_ACCOUNTS_TEMPLATE) {
    const id = db.seq.accounts++;
    db.accounts.push({
      id,
      organization_id: orgId,
      name: acc.name,
      account_type: acc.account_type,
      account_no: '',
      opening_balance: acc.opening_balance,
      description: acc.description,
      is_active: 1,
      created_at: now,
    });
    accountIds[acc.name] = id;
  }

  const categoryIds = {};
  for (const cat of DEFAULT_INCOME_CATEGORIES) {
    const id = db.seq.categories++;
    db.categories.push({
      id,
      organization_id: orgId,
      name: cat.name,
      type: 'income',
      color: cat.color,
      is_active: 1,
      created_at: now,
    });
    categoryIds[`income:${cat.name}`] = id;
  }

  for (const cat of DEFAULT_EXPENSE_CATEGORIES) {
    const id = db.seq.categories++;
    db.categories.push({
      id,
      organization_id: orgId,
      name: cat.name,
      type: 'expense',
      color: cat.color,
      is_active: 1,
      created_at: now,
    });
    categoryIds[`expense:${cat.name}`] = id;
  }

  return { accountIds, categoryIds };
}

function makeDocPair(db, org, txData) {
  const recNo = formatDocNumber('RES', db.seq.receipts++, txData.transaction_date);
  const invNo = formatDocNumber('INV', db.seq.invoices++, txData.transaction_date);
  const issuerName = org?.bendahari_name || org?.pengerusi_name || '';
  const issuerRole = org?.bendahari_name ? 'Bendahari' : 'Pentadbir / Pengeluar';
  const partyName = txData.payee_or_payer || '-';

  return {
    receipt: {
      docNo: recNo,
      issueDate: txData.transaction_date,
      status: 'Belum Ditandatangan',
      notes: txData.description || 'Terima kasih atas urusan anda.',
      issuerSig: { name: issuerName, role: issuerRole, dataUrl: '', signedAt: '' },
      recipientSig: {
        name: partyName,
        role: txData.type === 'income' ? 'Penyumbang / Pembayar' : 'Penerima',
        dataUrl: '',
        signedAt: '',
      },
    },
    invoice: {
      docNo: invNo,
      issueDate: txData.transaction_date,
      dueDate: txData.due_date || txData.transaction_date,
      status: 'Dibayar',
      notes: txData.description || '',
      issuerSig: { name: issuerName, role: issuerRole, dataUrl: '', signedAt: '' },
      recipientSig: {
        name: partyName,
        role: txData.type === 'income' ? 'Pembayar' : 'Penerima / Pembekal',
        dataUrl: '',
        signedAt: '',
      },
    },
  };
}

export function registerOrganization({
  organizationName,
  organizationType = 'Masjid',
  registrationNo = '',
  address = '',
  phone = '',
  adminName,
  email,
  password,
}) {
  const db = loadDb();
  if (!organizationName?.trim() || !adminName?.trim() || !email?.trim() || !password) {
    throw new Error('Sila lengkapkan nama masjid/surau, nama pentadbir, emel dan kata laluan.');
  }
  if (password.length < 6) {
    throw new Error('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
  }
  const cleanEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('Emel ini telah didaftarkan. Sila gunakan emel lain atau log masuk.');
  }

  const now = new Date().toISOString();
  const orgId = db.seq.organizations++;
  const org = {
    id: orgId,
    name: organizationName.trim(),
    type: organizationType === 'Surau' ? 'Surau' : 'Masjid',
    registration_no: registrationNo.trim(),
    address: address.trim(),
    phone: phone.trim(),
    email: cleanEmail,
    logo_url: '',
    bank_info: '',
    pengerusi_name: adminName.trim(),
    bendahari_name: adminName.trim(),
    pemeriksa_name: '',
    default_issuer_signature: '',
    created_at: now,
  };
  db.organizations.push(org);

  const user = {
    id: db.seq.users++,
    organization_id: orgId,
    name: adminName.trim(),
    email: cleanEmail,
    password,
    role: 'admin',
    is_active: 1,
    created_at: now,
  };
  db.users.push(user);

  seedOrgDefaults(db, orgId);
  saveDb(db);

  const token = `local:${user.id}:${orgId}`;
  setSavedToken(token);
  return { token, user: sanitizeUser(user), organization: org };
}

export function loginUser({ email, password }) {
  const db = loadDb();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === password
  );
  if (!user) throw new Error('Emel atau kata laluan tidak tepat.');
  if (!user.is_active) throw new Error('Akaun anda telah dinyahaktifkan.');

  const org = db.organizations.find((o) => o.id === user.organization_id);
  const token = `local:${user.id}:${user.organization_id}`;
  setSavedToken(token);
  return { token, user: sanitizeUser(user), organization: org };
}

export function loginOrCreateDemo() {
  const db = loadDb();
  const demoEmail = 'demo@suraualhidayah.my';
  let user = db.users.find((u) => u.email === demoEmail);
  if (user) {
    const org = db.organizations.find((o) => o.id === user.organization_id);
    const token = `local:${user.id}:${user.organization_id}`;
    setSavedToken(token);
    return { token, user: sanitizeUser(user), organization: org };
  }

  const now = new Date().toISOString();
  const orgId = db.seq.organizations++;
  const org = {
    id: orgId,
    name: 'Surau Al-Hidayah Taman Harmoni',
    type: 'Surau',
    registration_no: 'JAIS/SR/2024-0891',
    address: 'Jalan Harmoni 3, Taman Harmoni, 43000 Kajang, Selangor',
    phone: '03-8736 4412',
    email: demoEmail,
    logo_url: '',
    bank_info: 'Bank Islam Malaysia Berhad • 1204-0100-5589-12',
    pengerusi_name: 'Tn. Hj. Zulkifli bin Omar',
    bendahari_name: 'Hj. Ahmad Fauzi bin Ismail',
    pemeriksa_name: 'En. Kamaruddin bin Yusof',
    default_issuer_signature: '',
    created_at: now,
  };
  db.organizations.push(org);

  user = {
    id: db.seq.users++,
    organization_id: orgId,
    name: 'Hj. Ahmad Fauzi bin Ismail',
    email: demoEmail,
    password: 'password123',
    role: 'admin',
    is_active: 1,
    created_at: now,
  };
  db.users.push(user);

  const { accountIds, categoryIds } = seedOrgDefaults(db, orgId);
  // Set realistic opening balances
  const bankAcc = db.accounts.find((a) => a.id === accountIds['Akaun Bank Utama']);
  if (bankAcc) bankAcc.opening_balance = 15000;
  const tunaiAcc = db.accounts.find((a) => a.id === accountIds['Tunai di Tangan']);
  if (tunaiAcc) tunaiAcc.opening_balance = 1200;

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const sampleTxs = [
    {
      type: 'income',
      transaction_date: yesterday,
      amount: 2500,
      account_id: accountIds['Akaun Bank Utama'],
      category_id: categoryIds['income:Sumbangan & Infaq Am'],
      description: 'Infaq pembinaan bumbung ruang solat tambahan',
      payee_or_payer: 'Syarikat Maju Jaya Sdn. Bhd.',
      party_phone: '012-345 6789',
      party_address: 'No. 14, Kawasan Perindustrian Kajang',
      payment_method: 'Pemindahan Bank / FPX',
      reference_no: 'FPX-992817',
      items: [
        { id: '1', description: 'Infaq Pembangunan & Baik Pulih Bumbung', qty: 1, unitPrice: 2500 },
      ],
    },
    {
      type: 'expense',
      transaction_date: today,
      amount: 350,
      account_id: accountIds['Tunai di Tangan'],
      category_id: categoryIds['expense:Saguhati Penceramah & Kuliah'],
      description: 'Kuliah Maghrib Khas & Soal Jawab Feqah',
      payee_or_payer: 'Ustaz Mohd Ridzuan bin Salleh',
      party_phone: '019-772 3104',
      party_address: 'Bandar Baru Bangi, Selangor',
      payment_method: 'Tunai',
      reference_no: 'TUNAI-012',
      items: [
        { id: '1', description: 'Saguhati Kuliah Maghrib Khas', qty: 1, unitPrice: 300 },
        { id: '2', description: 'Elaun Perjalanan Penceramah', qty: 1, unitPrice: 50 },
      ],
    },
  ];

  for (const t of sampleTxs) {
    const docs = makeDocPair(db, org, t);
    db.transactions.push({
      id: db.seq.transactions++,
      organization_id: orgId,
      to_account_id: null,
      ...t,
      ...docs,
      created_by: user.id,
      created_at: now,
      updated_at: now,
    });
  }

  saveDb(db);
  const token = `local:${user.id}:${orgId}`;
  setSavedToken(token);
  return { token, user: sanitizeUser(user), organization: org };
}

export function getCurrentSession(token) {
  if (!token || !token.startsWith('local:')) return null;
  const db = loadDb();
  const userId = Number(token.split(':')[1]);
  const user = db.users.find((u) => u.id === userId && u.is_active);
  if (!user) return null;
  const org = db.organizations.find((o) => o.id === user.organization_id);
  if (!org) return null;
  return { user: sanitizeUser(user), organization: org };
}

function sanitizeUser(u) {
  return {
    id: u.id,
    organization_id: u.organization_id,
    name: u.name,
    email: u.email,
    role: u.role,
    is_active: u.is_active,
    created_at: u.created_at,
  };
}

function requireAuth(token) {
  const db = loadDb();
  if (!token || !token.startsWith('local:')) {
    throw new Error('Sesi tidak sah. Sila log masuk semula.');
  }
  const userId = Number(token.split(':')[1]);
  const user = db.users.find((u) => u.id === userId);
  if (!user || !user.is_active) {
    throw new Error('Akaun tidak aktif atau tidak dijumpai.');
  }
  return { db, user, orgId: user.organization_id };
}

function enrichTransaction(db, tx) {
  const acc = db.accounts.find((a) => a.id === tx.account_id);
  const toAcc = tx.to_account_id
    ? db.accounts.find((a) => a.id === tx.to_account_id)
    : null;
  const cat = tx.category_id
    ? db.categories.find((c) => c.id === tx.category_id)
    : null;
  const creator = tx.created_by
    ? db.users.find((u) => u.id === tx.created_by)
    : null;
  return {
    ...tx,
    account_name: acc?.name || '-',
    account_type: acc?.account_type || 'tabung',
    to_account_name: toAcc?.name || null,
    category_name: cat?.name || null,
    category_color: cat?.color || null,
    created_by_name: creator?.name || null,
  };
}

export function getAccounts(token) {
  const { db, orgId } = requireAuth(token);
  const txs = db.transactions.filter((t) => t.organization_id === orgId);
  return db.accounts
    .filter((a) => a.organization_id === orgId)
    .map((a) => {
      const total_income = txs
        .filter((t) => t.type === 'income' && t.account_id === a.id)
        .reduce((s, t) => s + t.amount, 0);
      const total_expense = txs
        .filter((t) => t.type === 'expense' && t.account_id === a.id)
        .reduce((s, t) => s + t.amount, 0);
      const total_transfer_in = txs
        .filter((t) => t.type === 'transfer' && t.to_account_id === a.id)
        .reduce((s, t) => s + t.amount, 0);
      const total_transfer_out = txs
        .filter((t) => t.type === 'transfer' && t.account_id === a.id)
        .reduce((s, t) => s + t.amount, 0);
      const tx_count = txs.filter(
        (t) => t.account_id === a.id || t.to_account_id === a.id
      ).length;
      const current_balance = Number(
        (
          (Number(a.opening_balance) || 0) +
          total_income -
          total_expense +
          total_transfer_in -
          total_transfer_out
        ).toFixed(2)
      );
      return {
        ...a,
        total_income,
        total_expense,
        total_transfer_in,
        total_transfer_out,
        tx_count,
        current_balance,
      };
    });
}

export function saveAccount(token, payload) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran untuk tindakan ini.');
  }
  if (!payload.name?.trim()) {
    throw new Error('Nama tabung atau akaun wajib diisi.');
  }

  if (payload.id) {
    const acc = db.accounts.find(
      (a) => a.id === payload.id && a.organization_id === orgId
    );
    if (!acc) throw new Error('Tabung/akaun tidak dijumpai.');
    acc.name = payload.name.trim();
    if (['tunai', 'bank', 'tabung'].includes(payload.account_type)) {
      acc.account_type = payload.account_type;
    }
    acc.account_no = String(payload.account_no || '').trim();
    acc.opening_balance = Number(payload.opening_balance) || 0;
    acc.description = String(payload.description || '').trim();
    if (typeof payload.is_active === 'boolean') {
      acc.is_active = payload.is_active ? 1 : 0;
    }
    saveDb(db);
    return acc;
  }

  const acc = {
    id: db.seq.accounts++,
    organization_id: orgId,
    name: payload.name.trim(),
    account_type: ['tunai', 'bank', 'tabung'].includes(payload.account_type)
      ? payload.account_type
      : 'tabung',
    account_no: String(payload.account_no || '').trim(),
    opening_balance: Number(payload.opening_balance) || 0,
    description: String(payload.description || '').trim(),
    is_active: 1,
    created_at: new Date().toISOString(),
  };
  db.accounts.push(acc);
  saveDb(db);
  return acc;
}

export function deleteAccount(token, accountId) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran.');
  }
  if (
    db.transactions.some(
      (t) =>
        t.organization_id === orgId &&
        (t.account_id === accountId || t.to_account_id === accountId)
    )
  ) {
    throw new Error(
      'Tabung/akaun ini mempunyai rekod transaksi. Nyahaktifkannya jika tidak lagi digunakan.'
    );
  }
  db.accounts = db.accounts.filter((a) => a.id !== accountId);
  saveDb(db);
}

export function getCategories(token, typeFilter = '') {
  const { db, orgId } = requireAuth(token);
  return db.categories
    .filter((c) => c.organization_id === orgId && (!typeFilter || c.type === typeFilter))
    .map((c) => ({
      ...c,
      tx_count: db.transactions.filter(
        (t) => t.organization_id === orgId && t.category_id === c.id
      ).length,
    }))
    .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
}

export function saveCategory(token, payload) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran.');
  }
  if (!payload.name?.trim()) throw new Error('Nama kategori wajib diisi.');

  if (payload.id) {
    const cat = db.categories.find(
      (c) => c.id === payload.id && c.organization_id === orgId
    );
    if (!cat) throw new Error('Kategori tidak dijumpai.');
    cat.name = payload.name.trim();
    if (payload.color) cat.color = payload.color;
    if (typeof payload.is_active === 'boolean') {
      cat.is_active = payload.is_active ? 1 : 0;
    }
    saveDb(db);
    return cat;
  }

  const cat = {
    id: db.seq.categories++,
    organization_id: orgId,
    name: payload.name.trim(),
    type: payload.type === 'expense' ? 'expense' : 'income',
    color: payload.color || '#059669',
    is_active: 1,
    created_at: new Date().toISOString(),
  };
  db.categories.push(cat);
  saveDb(db);
  return cat;
}

export function deleteCategory(token, categoryId) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran.');
  }
  if (
    db.transactions.some(
      (t) => t.organization_id === orgId && t.category_id === categoryId
    )
  ) {
    throw new Error('Kategori ini telah digunakan dalam transaksi.');
  }
  db.categories = db.categories.filter((c) => c.id !== categoryId);
  saveDb(db);
}

export function getTransactions(token, filters = {}) {
  const { db, orgId } = requireAuth(token);
  const q = (filters.search || '').trim().toLowerCase();
  return db.transactions
    .filter((t) => t.organization_id === orgId)
    .filter((t) => !filters.startDate || t.transaction_date >= filters.startDate)
    .filter((t) => !filters.endDate || t.transaction_date <= filters.endDate)
    .filter((t) => !filters.type || t.type === filters.type)
    .filter((t) => !filters.categoryId || t.category_id === Number(filters.categoryId))
    .filter(
      (t) =>
        !filters.accountId ||
        t.account_id === Number(filters.accountId) ||
        t.to_account_id === Number(filters.accountId)
    )
    .map((t) => enrichTransaction(db, t))
    .filter((t) => {
      if (!q) return true;
      return [
        t.description,
        t.reference_no,
        t.payee_or_payer,
        t.category_name,
        t.account_name,
        t.receipt?.docNo,
        t.invoice?.docNo,
      ].some((v) => String(v || '').toLowerCase().includes(q));
    })
    .sort(
      (a, b) =>
        b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id
    );
}

export function saveTransaction(token, payload) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran untuk merekod transaksi.');
  }

  const org = db.organizations.find((o) => o.id === orgId);
  const now = new Date().toISOString();
  const amount = Number(payload.amount) || 0;
  if (amount <= 0) throw new Error('Jumlah mestilah lebih daripada RM 0.00.');

  if (payload.type === 'transfer') {
    if (!payload.account_id || !payload.to_account_id) {
      throw new Error('Sila pilih tabung asal dan tabung tujuan.');
    }
    if (Number(payload.account_id) === Number(payload.to_account_id)) {
      throw new Error('Tabung asal dan tabung tujuan tidak boleh sama.');
    }
  }

  if (payload.id) {
    const tx = db.transactions.find(
      (t) => t.id === payload.id && t.organization_id === orgId
    );
    if (!tx) throw new Error('Rekod transaksi tidak dijumpai.');
    Object.assign(tx, {
      type: payload.type,
      transaction_date: payload.transaction_date,
      amount,
      account_id: Number(payload.account_id),
      to_account_id:
        payload.type === 'transfer' ? Number(payload.to_account_id) : null,
      category_id:
        payload.type === 'transfer' ? null : Number(payload.category_id),
      description: String(payload.description || '').trim(),
      payee_or_payer: String(payload.payee_or_payer || '').trim(),
      party_phone: String(payload.party_phone || '').trim(),
      party_address: String(payload.party_address || '').trim(),
      payment_method: payload.payment_method || 'Tunai',
      reference_no: String(payload.reference_no || '').trim(),
      items: payload.items || [],
      updated_at: now,
    });
    if (tx.receipt) tx.receipt.issueDate = payload.transaction_date;
    if (tx.invoice) {
      tx.invoice.issueDate = payload.transaction_date;
      tx.invoice.dueDate = payload.due_date || payload.transaction_date;
    }
    saveDb(db);
    return enrichTransaction(db, tx);
  }

  const baseTx = {
    id: db.seq.transactions++,
    organization_id: orgId,
    type: payload.type,
    transaction_date: payload.transaction_date,
    amount,
    account_id: Number(payload.account_id),
    to_account_id:
      payload.type === 'transfer' ? Number(payload.to_account_id) : null,
    category_id:
      payload.type === 'transfer' ? null : Number(payload.category_id),
    description: String(payload.description || '').trim(),
    payee_or_payer: String(payload.payee_or_payer || '').trim(),
    party_phone: String(payload.party_phone || '').trim(),
    party_address: String(payload.party_address || '').trim(),
    payment_method: payload.payment_method || 'Tunai',
    reference_no: String(payload.reference_no || '').trim(),
    items:
      payload.items && payload.items.length
        ? payload.items
        : [
            {
              id: '1',
              description: payload.description || 'Transaksi Surau/Masjid',
              qty: 1,
              unitPrice: amount,
            },
          ],
    created_by: user.id,
    created_at: now,
    updated_at: now,
  };

  if (payload.type !== 'transfer') {
    const docs = makeDocPair(db, org, {
      ...baseTx,
      due_date: payload.due_date,
    });
    baseTx.receipt = docs.receipt;
    baseTx.invoice = docs.invoice;
  }

  db.transactions.push(baseTx);
  saveDb(db);
  return enrichTransaction(db, baseTx);
}

export function updateTransactionDocument(token, txId, docType, updatedDoc) {
  const { db, orgId } = requireAuth(token);
  const tx = db.transactions.find(
    (t) => t.id === txId && t.organization_id === orgId
  );
  if (!tx) throw new Error('Transaksi tidak dijumpai.');
  tx[docType] = updatedDoc;
  tx.updated_at = new Date().toISOString();
  saveDb(db);
  return enrichTransaction(db, tx);
}

export function deleteTransaction(token, txId) {
  const { db, user, orgId } = requireAuth(token);
  if (!['admin', 'bendahari'].includes(user.role)) {
    throw new Error('Anda tiada kebenaran.');
  }
  db.transactions = db.transactions.filter(
    (t) => !(t.id === txId && t.organization_id === orgId)
  );
  saveDb(db);
}

export function getReportsSummary(token, { startDate, endDate, accountId, year } = {}) {
  const { db, orgId } = requireAuth(token);
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
  const sDate = startDate || `${y}-${m}-01`;
  const eDate = endDate || `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
  const chartYear = Number(year) || Number(sDate.slice(0, 4)) || y;
  const accFilter = accountId ? Number(accountId) : null;

  const orgAccounts = db.accounts.filter((a) => a.organization_id === orgId);
  const orgTxs = db.transactions.filter((t) => t.organization_id === orgId);

  const accountRows = orgAccounts.map((acc) => {
    let beforeIn = 0;
    let beforeOut = 0;
    let pInc = 0;
    let pExp = 0;
    let pTIn = 0;
    let pTOut = 0;

    for (const tx of orgTxs) {
      if (tx.transaction_date < sDate) {
        if (
          (tx.type === 'income' && tx.account_id === acc.id) ||
          (tx.type === 'transfer' && tx.to_account_id === acc.id)
        ) {
          beforeIn += tx.amount;
        }
        if (
          (tx.type === 'expense' && tx.account_id === acc.id) ||
          (tx.type === 'transfer' && tx.account_id === acc.id)
        ) {
          beforeOut += tx.amount;
        }
      } else if (tx.transaction_date <= eDate) {
        if (tx.type === 'income' && tx.account_id === acc.id) pInc += tx.amount;
        if (tx.type === 'expense' && tx.account_id === acc.id) pExp += tx.amount;
        if (tx.type === 'transfer' && tx.to_account_id === acc.id) pTIn += tx.amount;
        if (tx.type === 'transfer' && tx.account_id === acc.id) pTOut += tx.amount;
      }
    }

    const opening_balance_period = Number(
      ((Number(acc.opening_balance) || 0) + beforeIn - beforeOut).toFixed(2)
    );
    const period_in = Number((pInc + pTIn).toFixed(2));
    const period_out = Number((pExp + pTOut).toFixed(2));
    const closing_balance_period = Number(
      (opening_balance_period + period_in - period_out).toFixed(2)
    );

    return {
      ...acc,
      opening_balance_period,
      period_income: Number(pInc.toFixed(2)),
      period_expense: Number(pExp.toFixed(2)),
      period_transfer_in: Number(pTIn.toFixed(2)),
      period_transfer_out: Number(pTOut.toFixed(2)),
      period_in,
      period_out,
      closing_balance_period,
    };
  });

  const filteredAccRows = accFilter
    ? accountRows.filter((a) => a.id === accFilter)
    : accountRows;

  const openingBalance = Number(
    filteredAccRows.reduce((s, a) => s + a.opening_balance_period, 0).toFixed(2)
  );
  const closingBalance = Number(
    filteredAccRows.reduce((s, a) => s + a.closing_balance_period, 0).toFixed(2)
  );

  const periodTxs = orgTxs.filter(
    (t) =>
      t.transaction_date >= sDate &&
      t.transaction_date <= eDate &&
      (!accFilter || t.account_id === accFilter || t.to_account_id === accFilter)
  );

  const groupCat = (catType) => {
    const map = new Map();
    for (const tx of periodTxs) {
      if (tx.type !== catType) continue;
      if (accFilter && tx.account_id !== accFilter) continue;
      const cat = db.categories.find((c) => c.id === tx.category_id);
      if (!cat) continue;
      if (!map.has(cat.id)) {
        map.set(cat.id, {
          category_id: cat.id,
          name: cat.name,
          color: cat.color,
          count: 0,
          total: 0,
        });
      }
      const entry = map.get(cat.id);
      entry.count += 1;
      entry.total += tx.amount;
    }
    const rows = Array.from(map.values()).sort((a, b) => b.total - a.total);
    const grand = Number(rows.reduce((s, r) => s + r.total, 0).toFixed(2));
    return {
      grand,
      rows: rows.map((r) => ({
        ...r,
        total: Number(r.total.toFixed(2)),
        percentage: grand > 0 ? Number(((r.total / grand) * 100).toFixed(1)) : 0,
      })),
    };
  };

  const incomeByCategory = groupCat('income');
  const expenseByCategory = groupCat('expense');

  const monthly = [];
  for (let i = 1; i <= 12; i++) {
    const prefix = `${chartYear}-${String(i).padStart(2, '0')}`;
    let inc = 0;
    let exp = 0;
    for (const tx of orgTxs) {
      if (!tx.transaction_date.startsWith(prefix)) continue;
      if (accFilter && tx.account_id !== accFilter) continue;
      if (tx.type === 'income') inc += tx.amount;
      if (tx.type === 'expense') exp += tx.amount;
    }
    monthly.push({
      month: MONTHS_MY[i - 1],
      monthNum: i,
      income: Number(inc.toFixed(2)),
      expense: Number(exp.toFixed(2)),
      net: Number((inc - exp).toFixed(2)),
    });
  }

  return {
    period: { startDate: sDate, endDate: eDate, chartYear, accountId: accFilter },
    totals: {
      openingBalance,
      totalIncome: incomeByCategory.grand,
      totalExpense: expenseByCategory.grand,
      netSurplus: Number((incomeByCategory.grand - expenseByCategory.grand).toFixed(2)),
      closingBalance,
      txCount: periodTxs.length,
    },
    accounts: accountRows,
    incomeByCategory: incomeByCategory.rows,
    expenseByCategory: expenseByCategory.rows,
    monthly,
    recentTransactions: periodTxs
      .map((t) => enrichTransaction(db, t))
      .sort(
        (a, b) =>
          b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id
      )
      .slice(0, 8),
  };
}

export function updateOrganization(token, payload) {
  const { db, user, orgId } = requireAuth(token);
  if (user.role !== 'admin') throw new Error('Hanya Admin boleh mengubah profil.');
  const org = db.organizations.find((o) => o.id === orgId);
  if (!org) throw new Error('Organisasi tidak dijumpai.');
  if (!payload.name?.trim()) throw new Error('Nama masjid/surau tidak boleh kosong.');
  Object.assign(org, {
    name: payload.name.trim(),
    type: payload.type === 'Surau' ? 'Surau' : 'Masjid',
    registration_no: String(payload.registration_no || '').trim(),
    address: String(payload.address || '').trim(),
    phone: String(payload.phone || '').trim(),
    email: String(payload.email || '').trim(),
    bank_info: String(payload.bank_info || '').trim(),
    pengerusi_name: String(payload.pengerusi_name || '').trim(),
    bendahari_name: String(payload.bendahari_name || '').trim(),
    pemeriksa_name: String(payload.pemeriksa_name || '').trim(),
    logo_url: payload.logo_url !== undefined ? payload.logo_url : org.logo_url,
    default_issuer_signature:
      payload.default_issuer_signature !== undefined
        ? payload.default_issuer_signature
        : org.default_issuer_signature,
  });
  saveDb(db);
  return org;
}

export function getOrgUsers(token) {
  const { db, user, orgId } = requireAuth(token);
  if (user.role !== 'admin') throw new Error('Hanya Admin boleh melihat senarai AJK.');
  return db.users
    .filter((u) => u.organization_id === orgId)
    .map(sanitizeUser);
}

export function saveOrgUser(token, payload) {
  const { db, user, orgId } = requireAuth(token);
  if (user.role !== 'admin') throw new Error('Hanya Admin boleh mengurus AJK.');

  if (payload.id) {
    const target = db.users.find(
      (u) => u.id === payload.id && u.organization_id === orgId
    );
    if (!target) throw new Error('Pengguna tidak dijumpai.');
    target.name = payload.name?.trim() || target.name;
    if (['admin', 'bendahari', 'pemeriksa'].includes(payload.role)) {
      target.role = payload.role;
    }
    if (typeof payload.is_active === 'boolean') {
      target.is_active = payload.is_active ? 1 : 0;
    }
    if (payload.password) {
      if (payload.password.length < 6) {
        throw new Error('Kata laluan baru mestilah sekurang-kurangnya 6 aksara.');
      }
      target.password = payload.password;
    }
    saveDb(db);
    return sanitizeUser(target);
  }

  if (!payload.name?.trim() || !payload.email?.trim() || !payload.password) {
    throw new Error('Sila lengkapkan nama, emel dan kata laluan AJK.');
  }
  if (payload.password.length < 6) {
    throw new Error('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
  }
  const cleanEmail = payload.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('Emel ini sudah digunakan oleh akaun lain.');
  }
  const newUser = {
    id: db.seq.users++,
    organization_id: orgId,
    name: payload.name.trim(),
    email: cleanEmail,
    password: payload.password,
    role: ['admin', 'bendahari', 'pemeriksa'].includes(payload.role)
      ? payload.role
      : 'bendahari',
    is_active: 1,
    created_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  saveDb(db);
  return sanitizeUser(newUser);
}

export function deleteOrgUser(token, userId) {
  const { db, user, orgId } = requireAuth(token);
  if (user.role !== 'admin') throw new Error('Hanya Admin boleh memadam AJK.');
  if (user.id === userId) throw new Error('Anda tidak boleh memadam akaun anda sendiri.');
  db.users = db.users.filter(
    (u) => !(u.id === userId && u.organization_id === orgId)
  );
  saveDb(db);
}

export function changePassword(token, currentPassword, newPassword) {
  const { db, user } = requireAuth(token);
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new Error('Kata laluan baru mestilah sekurang-kurangnya 6 aksara.');
  }
  if (user.password !== currentPassword) {
    throw new Error('Kata laluan semasa tidak tepat.');
  }
  user.password = newPassword;
  saveDb(db);
}

export function exportFullBackup() {
  return JSON.stringify(loadDb(), null, 2);
}

export function importFullBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (
    !parsed ||
    !Array.isArray(parsed.organizations) ||
    !Array.isArray(parsed.users) ||
    !Array.isArray(parsed.accounts) ||
    !Array.isArray(parsed.categories) ||
    !Array.isArray(parsed.transactions)
  ) {
    throw new Error('Format fail sandaran tidak sah.');
  }
  saveDb(parsed);
  return true;
}
