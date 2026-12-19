import QRCode from 'qrcode';
import './style.css';
import demoEvidence from './demo-evidence.json';
import {
  NETWORKS,
  buildSep7Uri,
  decodeInvoice,
  encodeInvoice,
  makeInvoiceId,
  normalizeAmount,
  shortAddress,
  summarizeSupporters,
  validateInvoice,
} from './lib.js';

const app = document.querySelector('#app');
let lang = localStorage.getItem('sawerbintang-lang') || 'id';
let currentInvoice = null;
let statusTimer = null;

const copy = {
  id: {
    network: 'Testnet demo · tanpa dana nyata',
    eyebrow: 'Payment link kreator Indonesia',
    titleA: 'Saweran masuk.',
    titleB: 'Bukti on-chain.',
    lead: 'Buat link invoice dan QR Stellar dalam hitungan detik. Pendukung membayar dari wallet mereka sendiri; SawerBintang tidak memegang dana atau private key, lalu memverifikasi receipt langsung dari Horizon.',
    noCustody: 'Non-custodial',
    noCustodyText: 'Dana langsung ke alamat kreator',
    verify: 'Receipt terverifikasi',
    verifyText: 'Memo, aset, dan nominal dicocokkan',
    fast: 'QR SEP-7',
    fastText: 'Kompatibel wallet Stellar',
    create: 'Buat payment link',
    creator: 'Nama kreator',
    title: 'Judul / tujuan',
    destination: 'Alamat Stellar kreator (G...)',
    amount: 'Nominal',
    asset: 'Aset',
    goal: 'Target goal (opsional)',
    networkLabel: 'Network',
    note: 'Catatan untuk pendukung',
    generate: 'Buat link + QR',
    useDemo: 'Pakai demo testnet',
    destinationHint: 'Gunakan alamat yang kamu kuasai. Jangan pakai alamat deposit exchange untuk memo invoice.',
    preview: 'Halaman pembayaran',
    requested: 'Diminta',
    scan: 'Scan dengan wallet Stellar',
    payWallet: 'Buka di wallet',
    copyLink: 'Copy link',
    share: 'Share',
    check: 'Cek status pembayaran',
    checking: 'Memeriksa Horizon…',
    waiting: 'Menunggu pembayaran yang cocok dengan memo invoice ini.',
    paid: 'Pembayaran terverifikasi di Stellar.',
    supporters: 'Supporter wall',
    noSupporters: 'Belum ada receipt yang cocok. Pembayaran pertama akan muncul di sini setelah terkonfirmasi.',
    goalProgress: 'Progress goal',
    receipt: 'Receipt',
    from: 'dari',
    evidence: 'Bukti demo testnet nyata',
    evidenceText: 'Transaksi demo dibuat dan diverifikasi di Stellar Testnet. Hash dan akun publiknya dapat diperiksa siapa pun.',
    how: 'Kenapa ini berguna?',
    f1: 'Untuk kreator kecil',
    f1t: 'Animasi, musik, live stream, dan komunitas dapat menerima dukungan global tanpa membangun checkout sendiri.',
    f2: 'Tanpa kustodi',
    f2t: 'SEP-7 meminta wallet pendukung menandatangani pembayaran. Aplikasi tidak pernah meminta seed phrase.',
    f3: 'Transparan',
    f3t: 'Goal dan supporter wall dibaca dari pembayaran on-chain, bukan klaim manual di database.',
    footer: 'Dibangun untuk Stellar Hacks: Full Orbit. Testnet demo — XLM testnet tidak bernilai.',
    invalidLink: 'Link pembayaran tidak valid atau rusak.',
    back: 'Buat link baru',
    copied: 'Link tersalin.',
    mainnetWarning: 'Mainnet dipilih. Periksa alamat dan nominal dengan sangat teliti sebelum membagikan link.',
    usdcWarning: 'Penerima harus memiliki trustline USDC pada network ini agar pembayaran berhasil.',
    demoTitle: 'Dukung episode animasi berikutnya',
    demoNote: 'Demo testnet untuk kreator animasi Indonesia. Ini bukan klaim traction atau donasi nyata.',
  },
  en: {
    network: 'Testnet demo · no real funds',
    eyebrow: 'Payment links for Indonesian creators',
    titleA: 'Tips arrive.',
    titleB: 'Proof on-chain.',
    lead: 'Create a Stellar invoice link and QR in seconds. Supporters pay from their own wallet; SawerBintang never holds funds or private keys, then verifies the receipt directly from Horizon.',
    noCustody: 'Non-custodial',
    noCustodyText: 'Funds go straight to the creator',
    verify: 'Verified receipts',
    verifyText: 'Memo, asset, and amount are matched',
    fast: 'SEP-7 QR',
    fastText: 'Stellar wallet compatible',
    create: 'Create a payment link',
    creator: 'Creator name',
    title: 'Title / purpose',
    destination: 'Creator Stellar address (G...)',
    amount: 'Amount',
    asset: 'Asset',
    goal: 'Goal target (optional)',
    networkLabel: 'Network',
    note: 'Note for supporters',
    generate: 'Create link + QR',
    useDemo: 'Use testnet demo',
    destinationHint: 'Use an address you control. Do not use an exchange deposit address for invoice memos.',
    preview: 'Payment page',
    requested: 'Requested',
    scan: 'Scan with a Stellar wallet',
    payWallet: 'Open in wallet',
    copyLink: 'Copy link',
    share: 'Share',
    check: 'Check payment status',
    checking: 'Checking Horizon…',
    waiting: 'Waiting for a payment matching this invoice memo.',
    paid: 'Payment verified on Stellar.',
    supporters: 'Supporter wall',
    noSupporters: 'No matching receipt yet. The first confirmed payment will appear here.',
    goalProgress: 'Goal progress',
    receipt: 'Receipt',
    from: 'from',
    evidence: 'Real testnet demo evidence',
    evidenceText: 'The demo transaction was created and verified on Stellar Testnet. Anyone can inspect its public hash and accounts.',
    how: 'Why it matters',
    f1: 'For small creators',
    f1t: 'Animation, music, livestream, and community creators can receive global support without building checkout infrastructure.',
    f2: 'No custody',
    f2t: 'SEP-7 asks the supporter wallet to sign. The app never asks for a seed phrase.',
    f3: 'Transparent',
    f3t: 'Goals and supporter walls are read from on-chain payments, not manual database claims.',
    footer: 'Built for Stellar Hacks: Full Orbit. Testnet demo — testnet XLM has no value.',
    invalidLink: 'This payment link is invalid or damaged.',
    back: 'Create a new link',
    copied: 'Link copied.',
    mainnetWarning: 'Mainnet selected. Double-check the address and amount before sharing.',
    usdcWarning: 'The recipient must have a USDC trustline on this network for payment to succeed.',
    demoTitle: 'Support the next animation episode',
    demoNote: 'A testnet demo for Indonesian animation creators. This is not a traction or real-donation claim.',
  },
};

const t = () => copy[lang];
const esc = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

function shell(content) {
  return `<main class="shell">
    <header class="topbar">
      <a class="brand" href="#/" style="color:inherit;text-decoration:none"><span class="brand-mark">★</span><span>SawerBintang</span></a>
      <div class="top-actions"><span class="pill">${t().network}</span><button class="lang" id="langToggle" type="button">${lang === 'id' ? 'EN' : 'ID'}</button></div>
    </header>
    ${content}
    <footer class="footer"><span>${t().footer}</span><span>SEP-7 · Horizon · Stellar Testnet</span></footer>
  </main>`;
}

function bindShell() {
  document.querySelector('#langToggle')?.addEventListener('click', () => {
    lang = lang === 'id' ? 'en' : 'id';
    localStorage.setItem('sawerbintang-lang', lang);
    render();
  });
}

function demoInvoice() {
  return {
    id: demoEvidence.invoiceId,
    creator: 'Dunianim Demo',
    title: t().demoTitle,
    destination: demoEvidence.creatorAccount,
    amount: demoEvidence.amount,
    asset: 'XLM',
    goal: '100',
    network: 'testnet',
    memo: demoEvidence.memo,
    note: t().demoNote,
    createdAt: demoEvidence.createdAt,
  };
}

function renderHome() {
  const demo = demoInvoice();
  app.innerHTML = shell(`
    <section class="hero">
      <div>
        <div class="eyebrow">${t().eyebrow}</div>
        <h1>${t().titleA}<br><span>${t().titleB}</span></h1>
        <p class="lead">${t().lead}</p>
        <div class="trust">
          <div><strong>${t().noCustody}</strong><span>${t().noCustodyText}</span></div>
          <div><strong>${t().verify}</strong><span>${t().verifyText}</span></div>
          <div><strong>${t().fast}</strong><span>${t().fastText}</span></div>
        </div>
        <div class="card">
          <h2>${t().evidence}</h2>
          <p class="muted">${t().evidenceText}</p>
          <p class="mono">${esc(demoEvidence.transactionHash)}</p>
          <div class="actions">
            <a class="btn ghost" target="_blank" rel="noreferrer" href="${NETWORKS.testnet.explorer}/tx/${demoEvidence.transactionHash}">StellarExpert ↗</a>
            <a class="btn secondary" href="#/pay/${encodeInvoice(demo)}">${t().useDemo}</a>
          </div>
        </div>
      </div>
      <section class="card" aria-labelledby="createTitle">
        <h2 id="createTitle">${t().create}</h2>
        <form id="invoiceForm" novalidate>
          <div class="form-grid">
            <div class="field"><label for="creator">${t().creator}</label><input id="creator" name="creator" value="Dunianim Demo" maxlength="48" required><span class="error" data-error="creator"></span></div>
            <div class="field"><label for="title">${t().title}</label><input id="title" name="title" value="${esc(t().demoTitle)}" maxlength="80" required><span class="error" data-error="title"></span></div>
            <div class="field full"><label for="destination">${t().destination}</label><input id="destination" name="destination" value="${demoEvidence.creatorAccount}" spellcheck="false" required><span class="hint">${t().destinationHint}</span><span class="error" data-error="destination"></span></div>
            <div class="field"><label for="amount">${t().amount}</label><input id="amount" name="amount" inputmode="decimal" value="25" required><span class="error" data-error="amount"></span></div>
            <div class="field"><label for="asset">${t().asset}</label><select id="asset" name="asset"><option>XLM</option><option>USDC</option></select><span class="error" data-error="asset"></span></div>
            <div class="field"><label for="goal">${t().goal}</label><input id="goal" name="goal" inputmode="decimal" value="100"><span class="error" data-error="goal"></span></div>
            <div class="field"><label for="network">${t().networkLabel}</label><select id="network" name="network"><option value="testnet">Testnet</option><option value="public">Mainnet</option></select><span class="error" data-error="network"></span></div>
            <div class="field full"><label for="note">${t().note}</label><textarea id="note" name="note" rows="3" maxlength="240">${esc(t().demoNote)}</textarea></div>
          </div>
          <div id="formNotice"></div>
          <div class="actions"><button class="btn primary" type="submit">★ ${t().generate}</button><button class="btn secondary" id="demoBtn" type="button">${t().useDemo}</button></div>
        </form>
      </section>
    </section>
    <section class="section"><h2>${t().how}</h2><div class="grid3">
      <article class="card feature"><div class="icon">🎬</div><h3>${t().f1}</h3><p class="muted">${t().f1t}</p></article>
      <article class="card feature"><div class="icon">🔐</div><h3>${t().f2}</h3><p class="muted">${t().f2t}</p></article>
      <article class="card feature"><div class="icon">🧾</div><h3>${t().f3}</h3><p class="muted">${t().f3t}</p></article>
    </div></section>
  `);
  bindShell();
  const form = document.querySelector('#invoiceForm');
  const notice = document.querySelector('#formNotice');
  const updateNotice = () => {
    const network = form.network.value;
    const asset = form.asset.value;
    notice.innerHTML = `${network === 'public' ? `<p class="notice">${t().mainnetWarning}</p>` : ''}${asset === 'USDC' ? `<p class="notice">${t().usdcWarning}</p>` : ''}`;
  };
  form.network.addEventListener('change', updateNotice);
  form.asset.addEventListener('change', updateNotice);
  document.querySelector('#demoBtn').addEventListener('click', () => { location.hash = `#/pay/${encodeInvoice(demoInvoice())}`; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = makeInvoiceId();
    const invoice = {
      id,
      creator: form.creator.value.trim(),
      title: form.title.value.trim(),
      destination: form.destination.value.trim(),
      amount: normalizeAmount(form.amount.value),
      asset: form.asset.value,
      goal: form.goal.value.trim() ? normalizeAmount(form.goal.value) : '',
      network: form.network.value,
      memo: id,
      note: form.note.value.trim(),
      createdAt: new Date().toISOString(),
    };
    const errors = validateInvoice(invoice);
    document.querySelectorAll('[data-error]').forEach((el) => { el.textContent = errors[el.dataset.error] || ''; });
    if (Object.keys(errors).length) return;
    location.hash = `#/pay/${encodeInvoice(invoice)}`;
  });
}

async function fetchPayments(invoice) {
  const network = NETWORKS[invoice.network];
  const url = `${network.horizon}/accounts/${encodeURIComponent(invoice.destination)}/payments?order=desc&limit=30`;
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`Horizon ${response.status}`);
  const data = await response.json();
  const records = (data._embedded?.records || []).filter((record) => record.type === 'payment' && record.to === invoice.destination);
  return Promise.all(records.map(async (record) => {
    try {
      const txResponse = await fetch(record._links.transaction.href, { headers: { Accept: 'application/json' } });
      if (!txResponse.ok) return record;
      const tx = await txResponse.json();
      return { ...record, transaction_memo: tx.memo || '', memo: tx.memo || '' };
    } catch {
      return record;
    }
  }));
}

async function refreshStatus(invoice) {
  const statusEl = document.querySelector('#statusBox');
  const wallEl = document.querySelector('#supporterWall');
  const progressEl = document.querySelector('#goalProgress');
  const button = document.querySelector('#checkBtn');
  if (!statusEl || !wallEl) return;
  button.disabled = true;
  statusEl.className = 'status';
  statusEl.textContent = t().checking;
  try {
    const payments = await fetchPayments(invoice);
    const summary = summarizeSupporters(payments, invoice);
    if (summary.count) {
      const latest = summary.payments[0];
      statusEl.className = 'status success';
      statusEl.innerHTML = `✅ <strong>${t().paid}</strong><br>${esc(latest.amount)} ${invoice.asset} · <a target="_blank" rel="noreferrer" href="${NETWORKS[invoice.network].explorer}/tx/${latest.transaction_hash}">${t().receipt} ↗</a>`;
    } else {
      statusEl.textContent = `⏳ ${t().waiting}`;
    }
    if (progressEl && invoice.goal) {
      const pct = Math.min(100, (summary.total / Number(invoice.goal)) * 100);
      progressEl.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px"><strong>${t().goalProgress}</strong><span>${summary.total.toLocaleString()} / ${esc(invoice.goal)} ${invoice.asset}</span></div><div class="progress" aria-label="${t().goalProgress} ${pct.toFixed(0)}%"><i style="width:${pct}%"></i></div>`;
    }
    wallEl.innerHTML = summary.count ? summary.payments.map((payment) => `
      <div class="supporter"><div><strong>${esc(payment.amount)} ${invoice.asset}</strong><div class="muted">${t().from} <span class="mono">${shortAddress(payment.from)}</span> · ${new Date(payment.created_at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}</div></div><a target="_blank" rel="noreferrer" href="${NETWORKS[invoice.network].explorer}/tx/${payment.transaction_hash}">${t().receipt} ↗</a></div>`).join('')
      : `<div class="empty">${t().noSupporters}</div>`;
  } catch (error) {
    statusEl.className = 'status error-box';
    statusEl.textContent = `Horizon check failed: ${error.message}. ${t().waiting}`;
    wallEl.innerHTML = `<div class="empty">${t().noSupporters}</div>`;
  } finally {
    button.disabled = false;
  }
}

async function renderPayment(encoded) {
  let invoice;
  try {
    invoice = decodeInvoice(encoded);
    const errors = validateInvoice(invoice);
    if (Object.keys(errors).length) throw new Error('invalid invoice');
  } catch {
    app.innerHTML = shell(`<section class="card public-wrap"><h1 style="font-size:2.5rem">${t().invalidLink}</h1><a class="btn primary" href="#/">${t().back}</a></section>`);
    bindShell();
    return;
  }
  currentInvoice = invoice;
  const sep7 = buildSep7Uri(invoice);
  const qr = await QRCode.toDataURL(sep7, { width: 440, margin: 1, errorCorrectionLevel: 'M' });
  const initials = invoice.creator.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  app.innerHTML = shell(`
    <section class="public-wrap">
      <div class="creator-head"><div class="avatar" aria-hidden="true">${esc(initials || '★')}</div><div class="eyebrow" style="margin-top:16px">${NETWORKS[invoice.network].label}</div><h1 style="font-size:clamp(2.4rem,7vw,4.4rem)">${esc(invoice.creator)}</h1><p class="lead" style="margin:auto">${esc(invoice.title)}</p>${invoice.note ? `<p class="muted">${esc(invoice.note)}</p>` : ''}</div>
      <article class="card">
        <div class="qr-wrap">
          <div class="qr"><img src="${qr}" alt="SEP-7 QR code for ${esc(invoice.amount)} ${invoice.asset}"></div>
          <div>
            <div class="muted">${t().requested}</div>
            <div class="amount">${esc(invoice.amount)} ${invoice.asset}</div>
            <p><strong>${t().scan}</strong></p>
            <p class="muted">Memo <span class="mono">${esc(invoice.memo)}</span><br>${t().destination}: <span class="mono">${shortAddress(invoice.destination)}</span></p>
            ${invoice.network === 'public' ? `<p class="notice">${t().mainnetWarning}</p>` : ''}
            ${invoice.asset === 'USDC' ? `<p class="notice">${t().usdcWarning}</p>` : ''}
            <div class="actions">
              <a class="btn primary" href="${esc(sep7)}">${t().payWallet}</a>
              <button class="btn secondary" id="copyBtn" type="button">${t().copyLink}</button>
              <button class="btn ghost" id="shareBtn" type="button">${t().share}</button>
            </div>
            <p class="hint mono" style="margin-top:14px">${esc(sep7)}</p>
          </div>
        </div>
        <div id="goalProgress" style="margin-top:22px"></div>
        <div id="statusBox" class="status" role="status" aria-live="polite">${t().checking}</div>
        <div class="actions"><button class="btn secondary" id="checkBtn" type="button">↻ ${t().check}</button><a class="btn ghost" href="#/">${t().back}</a></div>
      </article>
      <section class="card section"><h2>${t().supporters}</h2><div id="supporterWall" class="supporters"><div class="empty">${t().checking}</div></div></section>
    </section>
  `);
  bindShell();
  document.querySelector('#copyBtn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(location.href);
    document.querySelector('#statusBox').textContent = t().copied;
  });
  document.querySelector('#shareBtn').addEventListener('click', async () => {
    const shareData = { title: `SawerBintang — ${invoice.creator}`, text: `${invoice.title}: ${invoice.amount} ${invoice.asset}`, url: location.href };
    if (navigator.share) await navigator.share(shareData);
    else {
      await navigator.clipboard.writeText(location.href);
      document.querySelector('#statusBox').textContent = t().copied;
    }
  });
  document.querySelector('#checkBtn').addEventListener('click', () => refreshStatus(invoice));
  await refreshStatus(invoice);
  clearInterval(statusTimer);
  statusTimer = setInterval(() => {
    if (currentInvoice?.id === invoice.id && location.hash.startsWith('#/pay/')) refreshStatus(invoice);
  }, 30000);
}

function render() {
  clearInterval(statusTimer);
  const hash = location.hash || '#/';
  if (hash.startsWith('#/pay/')) renderPayment(hash.slice('#/pay/'.length));
  else renderHome();
}

window.addEventListener('hashchange', render);
render();
