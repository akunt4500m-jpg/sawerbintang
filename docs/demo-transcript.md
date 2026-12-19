# SawerBintang demo video transcript

Video: `demo-video.mp4` (2:40, 1920×1080). English TTS narration, burned-in captions,
embedded `mov_text` subtitle track, and `demo-captions.srt`. Background pad is
synthesized locally with ffmpeg sine tones (no third-party music).

## 0:00–0:21 — Problem

Indonesian creators can reach a global audience, but receiving support is still
fragmented. Custodial tip pages hold the money, region-limited rails exclude
supporters, and manual transfers leave no public receipt. SawerBintang gives a
creator one Stellar payment link, and proves every contribution on-chain.

## 0:21–0:46 — Create an invoice

Creating an invoice takes seconds. The creator enters a name, a purpose, their
own Stellar address, an amount in XLM or USDC, and an optional goal. Address and
amount are validated locally. There is no account, no database, and no seed
phrase. The invoice is encoded into the shareable link itself, with a unique memo
that fits Stellar's twenty-eight byte limit.

## 0:46–1:06 — Supporter view / SEP-7 QR

The public payment page shows a SEP-7 QR code and wallet deep link. A supporter
scans it and signs inside their own Stellar wallet. SawerBintang never custodies
funds and never asks for a private key. Payment goes directly from supporter to
creator, with the invoice memo attached.

## 1:06–1:32 — Horizon-verified receipt

Then the app verifies the receipt from Horizon. This is a real Stellar Testnet
transaction: twenty-five test XLM, memo SB-DEMO2026, ledger 6,339,538. The
invoice is only marked paid when destination, asset, amount, and memo all match.
Anyone can open the StellarExpert receipt and check the hash
`2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52`.

## 1:32–1:53 — Goal + supporter wall / market fit

Matching payments become a transparent goal progress bar and supporter wall, read
from on-chain data instead of manual claims. For animation, music, livestream,
and education creators in Indonesia, that means global support without building
checkout infrastructure, and public proof that support actually arrived.

## 1:53–2:14 — Security model

Security is deliberately narrow. Signing is delegated to the supporter's wallet
through SEP-7. Testnet is the default, mainnet shows explicit warnings, and USDC
recipients are warned about trustlines. Invoice links are public by design, so
they are built for public tips, not private authorization.

## 2:14–2:40 — Limitations / roadmap

Honestly, this version uses classic Stellar payments, not a Soroban contract yet.
There are no hosted profiles, notifications, refunds, or enforced collaborator
splits. Next is a Soroban tip jar with splits and refund windows, wallet-kit
connect, hosted creator profiles, and indexer-backed receipts. SawerBintang: one
link, direct payment, public proof.

## Production notes / limitations

- Visuals are rendered slide/UI-mock walkthrough frames (PIL + ffmpeg zoom/fade),
  not a live screen recording; no Chromium was available in the VM. The QR code
  shown is a real SEP-7 URI for the testnet demo invoice.
- No secret/private key appears anywhere. Testnet XLM has no value.
- Audio: loudnorm target −16 LUFS, measured integrated −17.3 LUFS, true peak
  −1.3 dBTP, max volume −1.3 dB (no clipping).
