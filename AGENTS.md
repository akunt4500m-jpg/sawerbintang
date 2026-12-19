# SawerBintang judge / agent guide

## Run

```bash
npm ci && npm run dev
```

Open http://127.0.0.1:5173/ and choose **Use testnet demo**.

## Verify

```bash
npm run check
npm run demo:testnet
```

`demo:testnet` is idempotent for invoice `SB-DEMO2026`. It stores throwaway testnet secrets only at `~/.sawerbintang-demo-testnet.json` with mode `0600`, outside this repository.

## Evidence

- Creator: `GD3YYMEJX576CCX2EKDLDAGB64SUC2JDYYIR7SKZQQHAELVFXHMWBC6Y`
- Transaction: `2a58ea8feb1013e13abe89e91aad5b2d7656854e6c52ed9388a1f29f13e3fa52`
- Ledger: `6339538`
- Memo: `SB-DEMO2026`

## Boundaries

- Testnet demo only; test XLM has no value.
- The frontend never accepts private keys or seed phrases.
- Mainnet mode only creates SEP-7 payment requests; it does not sign or submit.
- Do not commit `.env`, demo secrets, `node_modules`, or `dist`.
