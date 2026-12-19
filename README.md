# SawerBintang ⭐

**Non-custodial Stellar payment and tip links for Indonesian creators.**

SawerBintang lets a creator turn a Stellar address into a shareable invoice page with a SEP-7 QR code. A supporter pays from their own Stellar wallet; funds go directly to the creator. The app then verifies the receipt from Horizon by matching destination, asset, amount, and invoice memo, and renders goal progress plus a supporter wall from on-chain payments.

Built for **Stellar Hacks: Full Orbit**. The included demo runs on **Stellar Testnet** and uses worthless test XLM.

- Live demo: https://akunt4500m-jpg.github.io/sawerbintang/
- Repository: https://github.com/akunt4500m-jpg/sawerbintang
- Demo video: https://youtu.be/gIPQI9OFMgc

## Why this exists

Small Indonesian creators—animation channels, musicians, livestreamers, teachers, and community builders—often have global supporters but no simple checkout. Existing tip pages can be custodial, region-limited, or disconnected from verifiable receipts.

SawerBintang is deliberately narrow:

- A creator needs only a Stellar address they control.
- A supporter signs in their own wallet through SEP-7.
- The app never asks for a seed phrase and never custodies funds.
- Receipts, goals, and supporter walls are derived from Horizon payment data, not manual database claims.
- The interface is Indonesian-first with an English toggle.

The demo persona is an Indonesian animation creator. It is a product demo, **not** a claim of existing traction, users, or real donations.

## What works

- Create an invoice/tip link with creator, purpose, destination, amount, XLM/USDC, optional goal, network, and supporter note.
- Validate Stellar G-addresses with `@stellar/stellar-sdk` `StrKey` checks.
- Validate positive amounts with at most 7 decimal places.
- Generate a unique text memo (`SB-...`) that fits Stellar’s 28-byte memo limit.
- Encode the invoice into a shareable URL fragment; no backend or database is required.
- Render a SEP-7 `web+stellar:pay` URI and QR code.
- Copy/share the public payment page.
- Check payment status through Horizon.
- Match receipts by destination, asset/issuer, minimum amount, and transaction memo.
- Show goal progress and a supporter wall with explorer receipt links.
- Refresh status manually or every 30 seconds while the payment page is open.
- Indonesian/English UI toggle.
- Mobile-first, accessible form labels, focus states, live status region, and empty/error states.
- Mainnet and USDC trustline warnings. Testnet is the default.

## Stellar integration

| Piece | Implementation |
| --- | --- |
| Payment request | SEP-7 `web+stellar:pay` URI with destination, amount, memo, memo type, message, and USDC asset code/issuer when selected |
| QR | Generated locally from the SEP-7 URI with `qrcode` |
| Address validation | `StrKey.isValidEd25519PublicKey` from `@stellar/stellar-sdk` v17 |
| Receipt verification | Horizon `/accounts/{id}/payments`, followed by transaction lookup for memo verification |
| Demo funding | Friendbot through Horizon SDK |
| Demo payment | Classic Stellar payment operation signed locally by a throwaway testnet supporter key |
| Explorer | StellarExpert testnet links |

Official references used:

- Stellar Ecosystem Proposals / SEP-7: https://developers.stellar.org/docs/learn/fundamentals/stellar-ecosystem-proposals
- JS SDK payment guide: https://stellar.github.io/js-stellar-sdk/guides/02-send-a-payment/
- JS SDK account/Friendbot guide: https://stellar.github.io/js-stellar-sdk/guides/01-connect-and-fund/
- Horizon endpoints: https://developers.stellar.org/docs/tools/lab/api-explorer/horizon-endpoint
- x402/USDC issuer reference: https://developers.stellar.org/docs/build/agentic-payments/x402

USDC issuers configured from Stellar documentation:

- Testnet: `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`
- Mainnet: `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`

Recipients must have a USDC trustline on the selected network.

## Verified testnet evidence

The demo invoice is `SB-DEMO2026` for **25 testnet XLM**.

- Creator account: `GD3YYMEJX576CCX2EKDLDAGB64SUC2JDYYIR7SKZQQHAELVFXHMWBC6Y`
- Supporter account: `GAATZYCZQMM2HJ5DJ45ZVYUK4HHYCABCRYKY6GQONILNL6HNRTTUT6TL`
- Transaction: `2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52`
- Ledger: `6339538`
- Memo: `SB-DEMO2026`
- Explorer: https://stellar.expert/explorer/testnet/tx/2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52
- Horizon: https://horizon-testnet.stellar.org/transactions/2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52

Machine-readable evidence lives in [`src/demo-evidence.json`](src/demo-evidence.json).

## How to run

Requirements: Node.js 22+ and npm.

```bash
npm ci && npm run dev
```

Open http://127.0.0.1:5173/ and choose **Pakai demo testnet / Use testnet demo**.

Production build:

```bash
npm run build
npm run preview
```

Checks:

```bash
npm run check
```

That runs syntax linting, unit tests, and the Vite production build.

## Reproduce the testnet demo

```bash
npm run demo:testnet
```

The script is idempotent for the demo invoice:

1. Loads throwaway testnet keys from `~/.sawerbintang-demo-testnet.json`, or creates them with mode `0600` outside the repository.
2. Funds creator/supporter accounts with Friendbot if needed.
3. Searches Horizon for an existing matching `SB-DEMO2026` payment.
4. If none exists, submits a 25 XLM testnet payment with the invoice memo.
5. Verifies the transaction through Horizon.
6. Writes only public evidence to `src/demo-evidence.json`.

Never use the demo keys on mainnet. No secret is committed, printed, or sent to the frontend.

## Architecture

```text
Creator browser
  └─ invoice form ──> URL-fragment invoice ──> public payment page
                                                    │
Supporter wallet <── SEP-7 QR / deep link ──────────┤
                                                    │
Stellar network <── signed payment ─────────────────┘
       │
       └─ Horizon payments + transaction memo ──> receipt / goal / supporter wall
```

The app is a Vite vanilla-JavaScript SPA. Invoice data is encoded in the URL fragment, so a static host can serve it without accounts or a database. Horizon is read directly from the browser.

Key files:

- `src/main.js` — UI, routing, QR rendering, Horizon status checks
- `src/lib.js` — validation, SEP-7 URI building, invoice encoding, receipt matching
- `src/demo-evidence.json` — public testnet evidence
- `scripts/demo-testnet.mjs` — Friendbot + real testnet payment + verification
- `test/lib.test.js` — unit tests
- `docs/SUBMISSION.md` — DoraHacks submission draft
- `docs/DEMO-SCRIPT.md` — 2–3 minute demo script

## Security model

- Non-custodial: SawerBintang cannot move creator or supporter funds.
- No seed phrase or private-key input exists in the frontend.
- SEP-7 delegates signing to the supporter’s wallet.
- Testnet is default; mainnet requires an explicit selection and shows a warning.
- Invoice links are public by design. Do not put private information in creator/title/note fields.
- Anyone who knows an invoice memo could send a matching payment; that is acceptable for public tips but not a private invoicing authorization system.
- A payment is shown as verified only after Horizon returns it and the memo/asset/destination/amount match.
- USDC payments can fail without recipient trustlines; the UI warns about this.

## Limitations

- No Soroban contract in this version. The working product uses classic Stellar payments, SEP-7, and Horizon verification.
- No user accounts, hosted short links, analytics, notifications, refunds, tax reporting, or fiat off-ramp.
- Supporter wall reads the latest 30 payments for the destination and verifies their transaction memos; very high-volume creators would need an indexer.
- Goal progress counts matching payments for the invoice memo. It is not an escrow or all-or-nothing crowdfunding contract.
- Split payments are not enforced on-chain in this version.
- Mainnet mode creates payment requests only; it does not sign or submit transactions.

## Roadmap

1. Soroban tip-jar contract with goals, collaborator splits, refund windows, and receipt events.
2. Freighter/Wallets Kit connect flow for creators and supporters.
3. Hosted creator profiles, short links, webhooks, and Telegram/Discord notifications.
4. SEP-24 anchor/off-ramp guidance for Indonesian creators where legally available.
5. Indexer-backed supporter walls and downloadable accounting receipts.

## License

MIT. See [LICENSE](LICENSE).
