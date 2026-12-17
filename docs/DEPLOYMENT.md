# Deployment handoff

Onyx is **deployed, live, GPAS passed, ABAC replay #1 verified**. Mainnet is **not deployed or authorized**. All wallet signing is performed privately by the owner.

## Approved identity

- Public address: `g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7`
- Key alias: **`tinytrace-deployer-v2`**
- Realm path on either network: `gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace`
- Source SHA-256: `89471e136d6f4b8019978aa5bcce309fb7a388dab412299c1f9a579891bae26a`

The original `tinytrace-deployer` is compromised and revoked. Never use it. Never put passwords, recovery information or private keys into chat, Git or scripts. The deploy helper rejects the revoked alias and verifies the selected key's public address. Reuse the approved replacement identity on mainnet.

## Verified Onyx receipts

| Operation | Transaction | Height | Gas used |
| --- | --- | --- | --- |
| Deploy | `q7SgS65iBK543fXt7Nps9QCKwLb4SuuNvcGzxeSZvi0=` | 1928374 | 8,327,618 |
| Verify ABAC → ID 1 | `ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY=` | 1928431 | 2,258,139 |

Both used chain `onyx-1`, 10,000,000 gas wanted, 100,000 ugnot gas fee. GPAS [passed at 16:41:15 UTC on 17 December](https://gpas.onyx.testnets.gno.land/?path=gno.land%2Fr%2Fg1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7%2Ftinytrace); package metadata reports `live`. [Replay #1](https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1) is HTTP 200 in a fresh browser with no wallet. Its four moves and Ben/Cy ticket table match ABAC. Deployed source equals the reviewed file byte for byte.

[Complete machine-readable evidence](onyx-verification.json) contains block URLs, transaction indices, recomputed hashes, execution returns, public account data and source hash. Recheck without signing:

```sh
source scripts/env.sh
node scripts/check-onyx.mjs
```

The commands already signed privately by the owner were:

```sh
node scripts/prepare-onyx.mjs g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7 tinytrace-deployer-v2
node scripts/onyx.mjs deploy tinytrace-deployer-v2
node scripts/onyx.mjs verify tinytrace-deployer-v2
```

**Do not redeploy.** The helper now checks `vm/qpkgmeta_json` and rejects both parked and live packages. Repeating Verify returns the same ID but still pays a network transaction fee; idempotence and rejection were already verified locally. Additional Onyx signatures are not needed for the demo.

## Mainnet preparation and funding

The [read-only preflight](mainnet-preflight.json) confirms `gnoland-1`, zero balance, no account, and an absent package at the same approved path. Source is staged under ignored `.local/mainnet/realm`. Refresh without wallet access:

```sh
source scripts/env.sh
node scripts/prepare-mainnet.mjs
```

At the recorded rates, 7,177 observed Onyx storage bytes × 100 ugnot = **717,700 ugnot**. Two gas fees at 10M gas × 1 ugnot / 1,000 gas add **20,000 ugnot**. Projected total: **737,700 ugnot (0.7377 GNOT)**. Onyx's initial storage is inferred from the 200 GNOT faucet balance, final balance, two known fees and ABAC's 501-byte receipt; it agrees with the local package storage measurement. Mainnet execution may differ.

Request **1 sponsored GNOT**; buy nothing. Proposed caps: 700,000 ugnot deployment deposit, 100,000 ugnot verification deposit, 10,000 ugnot fee each, combined maximum **820,000 ugnot**. These caps are not an exact cost or permission to spend. [Funding request draft](FUNDING-REQUEST.md).

## Owner-only commands — not yet authorized

First obtain sponsored funding and explicit approval for a **signature-only mainnet simulation**. The CLI signs even with `-simulate only`. Only after that approval, the owner can run privately:

```sh
cd ~/Desktop/TinyTrace
source scripts/env.sh
node scripts/prepare-mainnet.mjs
gnokey maketx addpkg \
  -pkgpath gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace \
  -pkgdir "$PWD/.local/mainnet/realm" \
  -gas-wanted 10000000 -gas-fee 10000ugnot -max-deposit 700000ugnot \
  -chainid gnoland-1 -remote https://rpc.gno.land:443 \
  -simulate only tinytrace-deployer-v2
```

Share only the public simulation result: gas, storage and estimated cost. Review it against balance and caps; obtain explicit broadcast approval for the exact path and source hash. Only then run the same command **without `-simulate only`**. This handoff does not authorize that broadcast.

After successful deployment, verify its block receipt, exact deployed source and [mainnet GPAS](https://gpas.gno.land/). When live, obtain approval for ABAC and privately run:

```sh
gnokey maketx call \
  -pkgpath gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace \
  -func Verify -args ABAC \
  -gas-wanted 10000000 -gas-fee 10000ugnot -max-deposit 100000ugnot \
  -chainid gnoland-1 -remote https://rpc.gno.land:443 tinytrace-deployer-v2
```

Record the real returned ID and transaction, read that replay anonymously, then update site/docs. No mainnet simulation, signature, transaction or GPAS submission has occurred so far.

Official references: [deploying packages](https://docs.gno.land/builders/deploy-packages), [networks](https://docs.gno.land/resources/gnoland-networks/), [gas fees](https://docs.gno.land/resources/gas-fees/), [storage deposits](https://docs.gno.land/resources/storage-deposit/).

## GitHub and production

[Public repository](https://github.com/AdityaKaushal17/TinyTrace) · [GitHub Pages](https://adityakaushal17.github.io/TinyTrace/) · [workflow](../.github/workflows/pages.yml).

Pages uploads only `site/` after Gno, parity, frontend, actual ZIP, browser and local-chain checks. No paid service is used. Commits use the owner's public GitHub noreply address and are unsigned because the personal signing key was locked; global Git signing settings were not changed. Browser wallet signing/cancellation is untested; owner gnokey signing is verified on Onyx.
