import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Asset,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
} from '@stellar/stellar-sdk';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const secretPath = join(homedir(), '.sawerbintang-demo-testnet.json');
const evidencePath = join(root, 'src', 'demo-evidence.json');
const horizon = new Horizon.Server('https://horizon-testnet.stellar.org');
const invoiceId = 'SB-DEMO2026';
const amount = '25';

async function loadOrCreateSecrets() {
  try {
    const existing = JSON.parse(await readFile(secretPath, 'utf8'));
    if (existing.creatorSecret && existing.supporterSecret) return existing;
  } catch {}
  const secrets = {
    creatorSecret: Keypair.random().secret(),
    supporterSecret: Keypair.random().secret(),
    createdAt: new Date().toISOString(),
    warning: 'Stellar testnet only. Never use these keys on mainnet.',
  };
  await writeFile(secretPath, `${JSON.stringify(secrets, null, 2)}\n`, { mode: 0o600 });
  await chmod(secretPath, 0o600);
  return secrets;
}

async function ensureFunded(publicKey) {
  try {
    return await horizon.loadAccount(publicKey);
  } catch (error) {
    if (error?.response?.status !== 404) throw error;
  }
  await horizon.friendbot(publicKey).call();
  return horizon.loadAccount(publicKey);
}

async function findExistingPayment(creatorAccount) {
  const page = await horizon.payments().forAccount(creatorAccount).order('desc').limit(30).call();
  for (const record of page.records) {
    if (record.type !== 'payment' || record.to !== creatorAccount || record.asset_type !== 'native') continue;
    const tx = await horizon.transactions().transaction(record.transaction_hash).call();
    if (tx.memo === invoiceId && Number(record.amount) >= Number(amount)) return record;
  }
  return null;
}

const secrets = await loadOrCreateSecrets();
const creator = Keypair.fromSecret(secrets.creatorSecret);
const supporter = Keypair.fromSecret(secrets.supporterSecret);
await ensureFunded(creator.publicKey());
const supporterAccount = await ensureFunded(supporter.publicKey());

let payment = await findExistingPayment(creator.publicKey());
if (!payment) {
  const { fee_charged: feeCharged } = await horizon.feeStats();
  const fee = String(Math.min(Number(feeCharged.p90), 100000));
  const tx = new TransactionBuilder(supporterAccount, {
    fee,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(Operation.payment({
      destination: creator.publicKey(),
      asset: Asset.native(),
      amount,
    }))
    .addMemo(Memo.text(invoiceId))
    .setTimeout(60)
    .build();
  tx.sign(supporter);
  const result = await horizon.submitTransaction(tx);
  payment = {
    transaction_hash: result.hash,
    amount,
    from: supporter.publicKey(),
    to: creator.publicKey(),
    created_at: new Date().toISOString(),
  };
}

const verifiedTx = await horizon.transactions().transaction(payment.transaction_hash).call();
if (!verifiedTx.successful || verifiedTx.memo !== invoiceId) {
  throw new Error('Demo transaction verification failed.');
}

const evidence = {
  network: 'testnet',
  invoiceId,
  memo: invoiceId,
  amount,
  asset: 'XLM',
  creatorAccount: creator.publicKey(),
  supporterAccount: supporter.publicKey(),
  transactionHash: payment.transaction_hash,
  ledger: verifiedTx.ledger_attr,
  createdAt: payment.created_at || verifiedTx.created_at,
  status: 'verified-on-stellar-testnet',
};
await mkdir(dirname(evidencePath), { recursive: true });
await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`);
console.log(JSON.stringify(evidence, null, 2));
console.log(`Demo secrets remain outside the repo at ${secretPath} (mode 0600).`);
