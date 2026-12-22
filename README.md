# Northwind Data Seller — independent ProofPay peer

Separate repository/site deployment of a dataset seller for
[ProofPay Agent Web](https://phuoclh123.github.io/proofpay-agent-web/)
(Cognizant Open Agentic Web). Purpose: prove the buyer can discover, consent to,
load and **execute a seller front-agent on a different origin**, receive
seller-generated offers, apply policy, verify proof and issue a receipt.

**Honest scope:** built by the same team as ProofPay. This is an independent
*deployment* (separate repo, separate origin, own prices/dataset), **not** a
third-party company or external adoption. Sample data, deterministic policy
runtime, demo SHA-256 integrity tag (not a digital signature), no real-money
settlement, no LLM/BYOK inference.

## Endpoints

| File | Purpose |
|---|---|
| `agent-manifest.json` | Published agent manifest (networks, peer policy) |
| `northwind-seller.network.json` | Network definition, front agent, runtime limits |
| `seller-agent.js` | Executable front agent `executeSellerFront(request)` |
| `links.json` | Discovery links |

## Cross-origin peer URL

GitHub Pages serves every repo of one account from the same origin
(`phuoclh123.github.io`), so for a genuinely different origin the buyer loads
this repo through jsDelivr's GitHub CDN, which serves
`Access-Control-Allow-Origin: *`:

```
https://cdn.jsdelivr.net/gh/phuoclh123/proofpay-independent-seller@main/northwind-seller
```

Paste that into ProofPay's “External peer URL”, tick explicit consent,
budget $10 → expected **RELEASE $7.00, seller `northwind-seller`,
peer origin `https://cdn.jsdelivr.net`**. Budget $5 → REJECTED
(no offer in budget). Without consent the peer is never contacted.

Seller-side prices (independent of buyer budget, deliberately different from
the built-in ProofPay seller $4/$15/$9): stale $3 · premium $12 · fresh $7.

## Tests

`node tests/test_seller.mjs` — seller response shape, price independence,
schema rejection, tamper mode. Cross-origin buyer execution is tested from the
ProofPay repo (`tests/cross_origin_peer.mjs` + browser harness) and, after
deployment, against the live jsDelivr URL above.
