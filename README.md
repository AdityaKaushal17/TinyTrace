# TinyTrace

**Find the smallest sequence that breaks the program.**

[Play now](https://adityakaushal17.github.io/TinyTrace/) · [Verified Onyx replay](https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1) · [Watch the demo](https://adityakaushal17.github.io/TinyTrace/demo.html) · [CI](https://github.com/AdityaKaushal17/TinyTrace/actions)

TinyTrace is a playable debugging puzzle for Gnome Tavern. Double Ticket sends the same moves through an original queue and a fixed queue. Find a failure, inspect its history, minimize the reproduction, and download a regression test. A Gno realm independently replays submitted moves and stores a public record on its network.

**Play and read replays without a wallet. Onyx is live and GPAS passed. Mainnet is not deployed: sponsored funding and owner approval are pending.**

![Original duplicate and fixed queue](docs/screenshots/desktop-1280.png)

## Try Double Ticket

1. Click **Asha joins → Ben joins → Asha leaves → Cy joins**: `ABAC`.
2. Original: Ben and Cy both hold **#2**. Fixed: Ben holds **#2**, Cy holds **#3**.
3. Inspect the timeline; step backward, replay, branch, undo or reset. Keyboard: **A**, **B**, **C**.
4. Try the eight-move example and minimize it: `AAAAABAC → ABAC`, removing four moves. `CCABAC → ABAC` also passes the minimization test. No trace shorter than four moves can fail.
5. Download the ZIP. Run `gno test .` in `original/` and `fixed/`: the **byte-identical test fails before the fix and passes after it**.
6. Read the [real public replay](https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1). To record a trace yourself, use **Verify in gnoweb Actions**; only submission requires signing.

Shared preview links reconstruct moves locally. They do not imply that a new trace has been recorded on chain. The playground remains usable if RPC or wallet access is unavailable.

## Deployment evidence

Verified on 17 December 2026 UTC. Full receipts, source comparison and anonymous Chromium read: [onyx-verification.json](docs/onyx-verification.json).

| Field | Verified value |
| --- | --- |
| Network | Onyx, `onyx-1` |
| Realm path | `gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace` |
| Public replay | [ABAC, replay #1](https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1) |
| Deployment transaction | `q7SgS65iBK543fXt7Nps9QCKwLb4SuuNvcGzxeSZvi0=` |
| Deployment height / gas used | **1928374** / **8,327,618** |
| ABAC verification transaction | `ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY=` |
| Verification height / gas used | **1928431** / **2,258,139** |
| Transaction return | `(1 int)` — replay ID **1** |
| GPAS | [Passed](https://gpas.onyx.testnets.gno.land/?path=gno.land%2Fr%2Fg1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7%2Ftinytrace), first observed **2026-12-17T16:41:15Z**; package status **live** |
| Source SHA-256 | `89471e136d6f4b8019978aa5bcce309fb7a388dab412299c1f9a579891bae26a` — deployed source matches |
| Mainnet deployment / transaction / GPAS | **Not deployed / none / not submitted** |

Both transaction hashes were independently recomputed from block transaction bytes and matched to successful execution results. [Deployment result](https://rpc.onyx.testnets.gno.land/block_results?height=1928374) · [ABAC result](https://rpc.onyx.testnets.gno.land/block_results?height=1928431).

The owner signed both Onyx transactions privately with **`tinytrace-deployer-v2`**. The original `tinytrace-deployer` is revoked and must never be used. Reuse only the approved replacement identity for eventual mainnet deployment.

## Run locally

The frontend is plain HTML, CSS and JavaScript. There is no production dependency or build step.

```sh
bash scripts/bootstrap.sh
source scripts/env.sh
npm ci --ignore-scripts
bash scripts/dev.sh
```

Play at <http://127.0.0.1:4173/>. The disposable local chain serves gnoweb at `127.0.0.1:8888` and RPC at `127.0.0.1:26657`. In a second terminal:

```sh
source scripts/env.sh
npm run test:local
```

The local check uses Gno's public development fixture **only in `.local/dev`**, rejects any chain other than `dev`, and never accesses the owner's wallet. Never fund or use that public fixture on shared networks. Local replay state is recreated after restarting the disposable node.

Bootstrap pins **Gno v1.9.0** and **Node v24.24.0**, validates release checksums, and keeps tooling in ignored `.tools/`. `gno = "0.9"` is the language version, not the tool release. Windows users can use WSL.

## Checks actually verified

```sh
source scripts/env.sh
gno fmt -C realm -diff .
gno lint -C realm .
gno test -C realm -v .
npm test
npm run test:parity
npm run test:regression
PLAYWRIGHT_BROWSERS_PATH="$PWD/.tools/pw-browsers" npx playwright install chromium
npm run test:browser
npm run test:local       # local node required
node scripts/check-onyx.mjs  # public reads only; Chromium required
```

| Check | Result / evidence |
| --- | --- |
| Realm format, lint, four Gno tests | **PASS**, stable v1.9.0; also tested with v1.9.0-rc.2 |
| Thirteen engine/DOM tests | **PASS** |
| Actual Gno/browser comparison of all 9,841 traces, lengths 0–8 | **PASS**: first duplicate and all original/fixed ticket values match; [parity](docs/parity.json) |
| All 40 traces shorter than four moves | **PASS**: no duplicate |
| Local ABAC, repeated ABAC, ABA and ABACA | **PASS**: acceptance, stable ID, rejection, unchanged storage; [local receipts](docs/verification.json) |
| Actual browser ZIP download executed with Gno | **PASS**: original intentionally fails, fixed passes unchanged; [regression](docs/regression.json) |
| Chromium controls, clipboard, shared links, download, RPC-error recovery | **PASS** at 1440, 1280, 768, 390 and 360 px; [browser evidence](docs/browser-verification.json) |
| Onyx deployment, GPAS, source equality, ABAC and anonymous public replay | **PASS**; [Onyx evidence](docs/onyx-verification.json) |
| GitHub Pages / fresh Linux CI | **Published**; [workflow runs](https://github.com/AdityaKaushal17/TinyTrace/actions), [production checks](docs/hosted-browser-verification.json) |
| Real browser wallet signing/cancellation | **Not tested**; native Actions delegates signing externally. Owner used gnokey successfully. |
| Mainnet deployment | **BLOCKED** on sponsored funds and owner approval |

The exported ABAC regression SHA-256 is `ea14286283970d7d7aba97164c8d5c9d210e8e1d56f1fa6012d572eb1d1d3791`. The test stays identical between original and fixed implementations. Screenshots are [here](docs/screenshots/).

## Why Gno

```mermaid
flowchart LR
    Player[Player / no wallet] --> UI[Static playground]
    UI --> Preview[Replay / timeline / minimization]
    UI --> ZIP[Regression ZIP]
    UI --> Actions[Native gnoweb Actions]
    Actions --> Realm[Independent Gno verification]
    Realm --> Store[Deduplicated trace and ID]
    Store --> Render[Public replay / no wallet]
```

The realm trusts only the submitted moves. It validates one to eight uppercase A/B/C characters, independently runs both queues, and accepts only when the final move creates the first duplicate. Invalid characters, empty or excessive input, non-failures and moves after the first duplicate are rejected before persistent state changes. Resubmitting an accepted trace returns its existing ID.

Rendering reconstructs both queues from stored moves. The index shows at most ten records and validates replay IDs before parsing. The bounded input space contains at most 9,840 nonempty traces. Minimization checks every subsequence, shortest first, with deterministic position ordering for ties.

## Deployment, cost and remaining work

**₹0 out of pocket. No tokens purchased. No mainnet transaction signed or broadcast.** The approved Onyx address received 200 free test GNOT and had **199.0823 test GNOT** after deployment and ABAC. Total balance reduction: **0.9177 test GNOT**, including gas and locked storage deposits. ABAC alone cost **0.1501 test GNOT**: 0.1 gas fee plus 0.0501 storage deposit.

Mainnet balance was **0 GNOT** and the intended address-based path was absent at the last [read-only preflight](docs/mainnet-preflight.json). Current rates are 1 ugnot per 1,000 gas and 100 ugnot per storage byte. Reusing observed Onyx storage with two 10M-gas transactions projects **737,700 ugnot = 0.7377 GNOT**. **This is not an exact mainnet quote.** A sponsored **1 GNOT** is requested as a buffer; the proposed combined fee/deposit cap is 0.82 GNOT. Exact cost requires an owner-approved private simulation after funding.

[Deployment handoff](docs/DEPLOYMENT.md) · [Funding request draft](docs/FUNDING-REQUEST.md) · [Demo script](docs/DEMO.md) · [DoraHacks materials](docs/SUBMISSION.md) · [Progress](docs/PROGRESS.md).

[Demo MP4 and captions](https://github.com/AdityaKaushal17/TinyTrace/releases/tag/onyx-demo-v1) are hosted free on GitHub Releases. [Release audit](docs/RELEASE.md) separates verified results from pending owner actions.

The [official event page](https://dorahacks.io/hackathon/gnome-tavern/detail), inspected in a real browser, requires mainnet by **18 December 2026, 01:00 UTC / 06:30 IST**. Scheduled GNOT funding batches have ended. No submission or organizer message has been sent.

## Scope and credits

Double Ticket is the only challenge. A second challenge, leaderboard and separate CLI remain deferred. The original branching-path logo is SVG; fonts use local system fallbacks with no font-service requests. [Gno](https://github.com/gnolang/gno) supplies the VM, local chain and native web UI. [LinkeDOM](https://github.com/WebReflection/linkedom) and [Playwright](https://playwright.dev/) are test-only dependencies. FFmpeg creates the demo; GitHub Pages, Actions and Releases provide free hosting and verification.

An open-source license has not been selected by the owner. Code deployed to Gno.land is subject to the network's applicable publishing terms. Keys, wallet databases, caches, browser profiles and chain state are excluded from the repository.
