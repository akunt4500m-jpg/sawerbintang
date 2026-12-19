# DoraHacks submission draft — SawerBintang

## Project name

SawerBintang

## One-liner

Non-custodial Stellar payment and tip links for Indonesian creators, with SEP-7 QR codes and Horizon-verified receipts.

## Problem

Small Indonesian creators can reach global audiences, but receiving support still depends on custodial tip platforms, region-limited payment rails, or manual transfer confirmation. A creator should be able to share one link, let supporters pay from their own wallet, and show transparent proof that support arrived.

## Solution

SawerBintang turns a creator’s Stellar address into a shareable invoice page. The creator sets a purpose, amount, XLM/USDC, and optional goal. The app generates a unique memo, a SEP-7 payment URI, and a QR code. Supporters sign in their own Stellar wallet. SawerBintang then reads Horizon payments, verifies destination/asset/amount/memo, and displays the receipt, goal progress, and supporter wall.

No backend, database, custody, or seed-phrase handling is required.

## What is working

- Indonesian-first mobile UI with English toggle
- Invoice creation and validation
- Shareable public payment pages encoded in the URL fragment
- SEP-7 QR and wallet deep link
- XLM and USDC payment requests
- Horizon receipt verification
- Goal progress and supporter wall from on-chain payments
- Real Stellar Testnet demo payment with public transaction evidence

## Stellar evidence

- Network: Stellar Testnet
- Creator: `GD3YYMEJX576CCX2EKDLDAGB64SUC2JDYYIR7SKZQQHAELVFXHMWBC6Y`
- Supporter: `GAATZYCZQMM2HJ5DJ45ZVYUK4HHYCABCRYKY6GQONILNL6HNRTTUT6TL`
- Transaction: `2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52`
- Ledger: `6339538`
- Memo: `SB-DEMO2026`
- Explorer: https://stellar.expert/explorer/testnet/tx/2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52

## How judges can run it

```bash
npm ci && npm run dev
```

Open http://127.0.0.1:5173/ and select **Use testnet demo**. The demo page checks Horizon and shows the verified 25 XLM testnet receipt.

Checks:

```bash
npm run check
```

## Innovation

The twist is not another custodial checkout. SawerBintang combines three existing Stellar primitives into a creator-native workflow:

1. SEP-7 delegated signing for QR/deep-link payments.
2. Invoice memos as lightweight receipt identifiers.
3. Horizon payment + transaction reads as a public supporter wall and goal ledger.

The result is a static, non-custodial product that can be hosted anywhere and localized for Indonesian creators.

## Market fit

Initial users are Indonesian animation, music, livestream, education, and community creators with audiences outside local payment rails. The demo persona is an Indonesian animation creator; no existing traction is claimed.

## Limitations and next steps

This version uses classic Stellar payments rather than a Soroban contract. Next steps are a Soroban tip-jar with enforced collaborator splits and refund windows, wallet-kit integration, hosted creator profiles, notifications, and indexer-backed receipts.

## Links to fill before submission

- Public repository: https://github.com/akunt4500m-jpg/sawerbintang
- Live demo: https://akunt4500m-jpg.github.io/sawerbintang/
- Demo video: https://youtu.be/gIPQI9OFMgc
