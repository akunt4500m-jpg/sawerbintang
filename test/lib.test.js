import assert from 'node:assert/strict';
import test from 'node:test';
import { Keypair } from '@stellar/stellar-sdk';
import {
  buildSep7Uri,
  decodeInvoice,
  encodeInvoice,
  paymentMatchesInvoice,
  summarizeSupporters,
  validateAmount,
  validateInvoice,
} from '../src/lib.js';

const destination = Keypair.random().publicKey();
const invoice = {
  id: 'SB-TEST123',
  creator: 'Dunianim Demo',
  title: 'Next episode',
  destination,
  amount: '25.5000000',
  asset: 'XLM',
  goal: '100',
  network: 'testnet',
  memo: 'SB-TEST123',
  note: 'Demo',
  createdAt: '2026-12-20T00:00:00.000Z',
};

test('validates Stellar addresses and amounts', () => {
  assert.deepEqual(validateInvoice(invoice), {});
  assert.ok(validateInvoice({ ...invoice, destination: 'not-an-address' }).destination);
  assert.ok(validateAmount('0'));
  assert.ok(validateAmount('1.12345678'));
  assert.equal(validateAmount('0.0000001'), '');
});

test('builds SEP-7 XLM and USDC payment URIs', () => {
  const xlm = new URL(buildSep7Uri(invoice));
  assert.equal(xlm.protocol, 'web+stellar:');
  assert.equal(xlm.pathname, 'pay');
  assert.equal(xlm.searchParams.get('destination'), destination);
  assert.equal(xlm.searchParams.get('amount'), '25.5');
  assert.equal(xlm.searchParams.get('memo'), 'SB-TEST123');
  assert.equal(xlm.searchParams.get('asset_code'), null);

  const usdc = new URL(buildSep7Uri({ ...invoice, asset: 'USDC' }));
  assert.equal(usdc.searchParams.get('asset_code'), 'USDC');
  assert.match(usdc.searchParams.get('asset_issuer'), /^G[A-Z2-7]{55}$/);
});

test('invoice links round-trip Unicode safely', () => {
  const value = { ...invoice, creator: 'Kreator Bintang ⭐', title: 'Episode baru — gas!' };
  assert.deepEqual(decodeInvoice(encodeInvoice(value)), value);
});

test('matches only payments with destination, asset, amount, and memo', () => {
  const payment = {
    type: 'payment',
    to: destination,
    from: Keypair.random().publicKey(),
    amount: '25.5000000',
    asset_type: 'native',
    transaction_memo: 'SB-TEST123',
    transaction_hash: 'abc',
    created_at: '2026-12-20T00:00:00Z',
  };
  assert.equal(paymentMatchesInvoice(payment, invoice), true);
  assert.equal(paymentMatchesInvoice({ ...payment, transaction_memo: 'SB-OTHER' }, invoice), false);
  assert.equal(paymentMatchesInvoice({ ...payment, amount: '1.0000000' }, invoice), false);
  assert.equal(summarizeSupporters([payment, { ...payment, amount: '74.5000000' }], invoice).total, 100);
});
