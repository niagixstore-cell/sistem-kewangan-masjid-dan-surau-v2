const MONTHS_MY = [
  'Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'
];

export function formatMYR(amount) {
  const num = Number(amount) || 0;
  return 'RM ' + num.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDateMY(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_MY[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

export function formatDateTimeMY(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_MY[d.getMonth()];
  const year = d.getFullYear();
  const time = d.toLocaleTimeString('en-MY', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${mon} ${year}, ${time}`;
}

const ONES = [
  '', 'SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA',
  'ENAM', 'TUJUH', 'LAPAN', 'SEMBILAN', 'SEPULUH', 'SEBELAS'
];

function integerToMalay(n) {
  if (n === 0) return 'SIFAR';
  if (n < 12) return ONES[n];
  if (n < 20) return `${ONES[n - 10]} BELAS`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return `${ONES[tens]} PULUH${rem ? ' ' + integerToMalay(rem) : ''}`;
  }
  if (n < 200) {
    const rem = n % 100;
    return `SERATUS${rem ? ' ' + integerToMalay(rem) : ''}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    return `${ONES[hundreds]} RATUS${rem ? ' ' + integerToMalay(rem) : ''}`;
  }
  if (n < 2000) {
    const rem = n % 1000;
    return `SERIBU${rem ? ' ' + integerToMalay(rem) : ''}`;
  }
  if (n < 1000000) {
    const thousands = Math.floor(n / 1000);
    const rem = n % 1000;
    return `${integerToMalay(thousands)} RIBU${rem ? ' ' + integerToMalay(rem) : ''}`;
  }
  const millions = Math.floor(n / 1000000);
  const rem = n % 1000000;
  return `${integerToMalay(millions)} JUTA${rem ? ' ' + integerToMalay(rem) : ''}`;
}

export function numberToMalayWords(amount) {
  const num = Math.max(0, Number(amount) || 0);
  const ringgit = Math.floor(num);
  const sen = Math.round((num - ringgit) * 100);
  const ringgitWords = `${integerToMalay(ringgit)} RINGGIT`;
  if (sen > 0) {
    return `${ringgitWords} DAN ${integerToMalay(sen)} SEN SAHAJA`;
  }
  return `${ringgitWords} SAHAJA`;
}
