import { StrKey } from '@stellar/stellar-sdk';

export const NETWORKS = {
  testnet: {
    id: 'testnet',
    label: 'Stellar Testnet',
    horizon: 'https://horizon-testnet.stellar.org',
    explorer: 'https://stellar.expert/explorer/testnet',
    usdcIssuer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
  },
  public: {
    id: 'public',
    label: 'Stellar Mainnet',
    horizon: 'https://horizon.stellar.org',
    explorer: 'https://stellar.expert/explorer/public',
    usdcIssuer: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
  },
};

export function isValidAddress(address) {
  return typeof address === 'string' && StrKey.isValidEd25519PublicKey(address.trim());
}

export function validateAmount(amount, { required = true } = {}) {
  const value = String(amount ?? '').trim();
  if (!value) return required ? 'Amount is required.' : '';
  if (!/^(0|[1-9]\d*)(\.\d{1,7})?$/.test(value)) return 'Use a positive amount with at most 7 decimal places.';
  if (Number(value) <= 0) return 'Amount must be greater than zero.';
  if (Number(value) > 922337203685.4775807) return 'Amount exceeds Stellar precision limits.';
  return '';
}

export function normalizeAmount(amount) {
  const value = String(amount).trim();
  if (!value.includes('.')) return value;
  return value.replace(/0+$/, '').replace(/\.$/, '');
}

export function makeInvoiceId(now = Date.now()) {
  return `SB-${now.toString(36).toUpperCase().slice(-8)}`;
}

export function validateInvoice(input) {
  const errors = {};
  if (!String(input.creator || '').trim()) errors.creator = 'Creator name is required.';
  if (String(input.creator || '').trim().length > 48) errors.creator = 'Creator name must be 48 characters or fewer.';
  if (!String(input.title || '').trim()) errors.title = 'Title is required.';
  if (String(input.title || '').trim().length > 80) errors.title = 'Title must be 80 characters or fewer.';
  if (!isValidAddress(input.destination || '')) errors.destination = 'Enter a valid Stellar G-address.';
  const amountError = validateAmount(input.amount);
  if (amountError) errors.amount = amountError;
  if (input.goal) {
    const goalError = validateAmount(input.goal);
    if (goalError) errors.goal = goalError;
    else if (Number(input.goal) < Number(input.amount)) errors.goal = 'Goal should be at least the requested amount.';
  }
  if (!['XLM', 'USDC'].includes(input.asset)) errors.asset = 'Choose XLM or USDC.';
  if (!NETWORKS[input.network]) errors.network = 'Choose a network.';
  if (new TextEncoder().encode(input.memo || '').length > 28) errors.memo = 'Memo must fit Stellar’s 28-byte text memo limit.';
  return errors;
}

export function buildSep7Uri(invoice) {
  const network = NETWORKS[invoice.network];
  const params = new URLSearchParams({
    destination: invoice.destination.trim(),
    amount: normalizeAmount(invoice.amount),
    memo: invoice.memo,
    memo_type: 'MEMO_TEXT',
    msg: `${invoice.creator}: ${invoice.title}`.slice(0, 300),
  });
  if (invoice.asset === 'USDC') {
    params.set('asset_code', 'USDC');
    params.set('asset_issuer', network.usdcIssuer);
  }
  return `web+stellar:pay?${params.toString()}`;
}

export function encodeInvoice(invoice) {
  const bytes = new TextEncoder().encode(JSON.stringify(invoice));
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeInvoice(encoded) {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(encoded.length / 4) * 4, '=');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function paymentMatchesInvoice(payment, invoice) {
  if (!payment || payment.type !== 'payment') return false;
  if (payment.to !== invoice.destination) return false;
  const assetMatches = invoice.asset === 'XLM'
    ? payment.asset_type === 'native'
    : payment.asset_code === 'USDC' && payment.asset_issuer === NETWORKS[invoice.network].usdcIssuer;
  if (!assetMatches) return false;
  if (Number(payment.amount) < Number(invoice.amount)) return false;
  return payment.memo === invoice.memo || payment.transaction_memo === invoice.memo;
}

export function summarizeSupporters(payments, invoice) {
  const relevant = payments.filter((payment) => paymentMatchesInvoice(payment, invoice));
  const total = relevant.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  return { payments: relevant, total, count: relevant.length };
}

export function shortAddress(address) {
  if (!address || address.length < 14) return address || '';
  return `${address.slice(0, 6)}…${address.slice(-6)}`;
}
