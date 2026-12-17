# TinyTrace

**Mainnet realm:** not deployed. **Mainnet verification transaction:** none.

**Find the smallest sequence that breaks the program.** Replay the failure and turn it into a runnable regression test. TinyTrace's **Double Ticket** challenge runs the same guest movements through an original queue and a fixed queue. A Gno realm independently verifies successful traces and publishes wallet-free replay pages.

**[Play TinyTrace](https://adityakaushal17.github.io/TinyTrace/)** · [Public repository](https://github.com/AdityaKaushal17/TinyTrace) · [CI](https://github.com/AdityaKaushal17/TinyTrace/actions)

No wallet or sign-up is needed. You can also open [site/index.html](site/index.html) or run the local server below.

**Website: published**, anonymous HTTP 200 on 17 December 2026. GitHub Actions verifies the realm, exports and local chain before Pages deploys only the static `site/` directory.

![Double Ticket debugger showing the original duplicate and fixed tickets](docs/screenshots/desktop-1280.png)

## Deployment status — 17 December 2026

| Target | Exact path / URL | Status |
| --- | --- | --- |
| Local realm | `gno.land/r/demo/tinytrace` | Verified on chain `dev`, Gno v1.9.0 |
| Local public replay | <http://127.0.0.1:8888/r/demo/tinytrace:1> | ABAC, replay #1, anonymous HTTP 200; requires the local node |
| Onyx realm | Not assigned; needs the deployer's public address | Not deployed |
| Onyx base URL | <https://onyx.testnets.gno.land/> | Live network `onyx-1`; observed v1.9.0-rc.2 |
| Onyx verification transaction | None | Blocked on wallet selection, faucet funding and signing |
| Onyx GPAS | <https://gpas.onyx.testnets.gno.land/> | Service in automatic mode; TinyTrace **not submitted** |
| Mainnet | `gnoland-1`, <https://gno.land/> | Live network observed v1.9.0; no signing or deployment attempted |
| Mainnet GPAS | <https://gpas.gno.land/> | TinyTrace not submitted |

The final address-based path will be `gno.land/r/<deployer-public-address>/tinytrace`. A placeholder is not a deployed realm. Reuse that dedicated deployer key for mainnet; never use the local integration identity. [Deployment instructions](docs/DEPLOYMENT.md) include the exact steps that require the owner.

**Local verification transaction:** `FI+LrQGgEHjnFlbXUjUoBfPy3o1BT2MdWUeYrOQRdKI=` at height **7**, chain **dev**. This is local evidence, not an Onyx or mainnet transaction. The node is disposable: recreate its records with the local check after restarting it. [Machine-readable evidence](docs/verification.json) records all receipts and the deployed source hash.

## Try Double Ticket

1. Click **Asha joins**, **Ben joins**, **Asha leaves**, **Cy joins** — `ABAC`.
2. The original gives Ben and Cy **#2**. The fixed queue gives Ben **#2**, Cy **#3**.
3. Scrub the timeline to inspect the first bad transition. Branch from an earlier state, undo, reset, or replay automatically. Keyboard shortcuts: **A**, **B**, **C**.
4. Choose **Try an 8-move trace**, then **Minimize trace**. `AAAAABAC → ABAC` removes moves 2–5, a 50% reduction. The before/after comparison shows each removed move. Exhaustive tests establish that four moves are globally shortest for Double Ticket.
5. Download the ZIP. Its original and fixed folders contain the **same regression test**. Run `gno test .` in each: original fails, fixed passes.
6. Open the verified local replay. When Onyx is deployed, **Verify in gnoweb Actions** will open the native form with your trace filled in. Only recording a trace requires signing.

Shared `?challenge=double-ticket-v1&trace=ABAC` links reconstruct a **local preview** under the GitHub Pages subpath. They do not claim blockchain verification. Invalid characters, oversized traces and moves after the first failure are rejected.

## Local setup

No frontend build or production dependencies are needed. Node is used only for development and tests; Gno runs the realm.

```sh
# From this repository's root, on macOS or Linux:
bash scripts/bootstrap.sh
source scripts/env.sh
npm ci --ignore-scripts
bash scripts/dev.sh
```

Open <http://127.0.0.1:4173/>. The local chain serves gnoweb at <http://127.0.0.1:8888/> and RPC at `127.0.0.1:26657`. In a second terminal:

```sh
source scripts/env.sh
node scripts/check-local.mjs
```

That command imports Gno's publicly documented integration fixture into **`.local/dev` only**, checks the chain is `dev`, submits ABAC twice, broadcasts invalid ABA to prove execution rejection, checks trailing-move rejection, compares storage, checks the deployed source, and reads the public replay. Never fund or use the development identity on shared networks. Its seed is read from the ignored toolchain installation and is not distributed in this repository.

The bootstrap pins **Gno v1.9.0** and **Node v24.24.0**, checks binary release checksums, and keeps downloads in ignored `.tools/`. The realm's `gno = "0.9"` is the language-version declaration, not the CLI release number. Windows users can run the commands in WSL.

## Checks actually executed

```sh
source scripts/env.sh
gno fmt -C realm -diff .
gno lint -C realm .
gno test -C realm -v .
npm test
node scripts/check-regression.mjs
PLAYWRIGHT_BROWSERS_PATH="$PWD/.tools/pw-browsers" npx playwright install chromium
npm run test:browser
# Requires the local chain:
node scripts/check-local.mjs
```

| Check | Result |
| --- | --- |
| Realm format, lint, 4 Gno tests | Passed on stable v1.9.0 |
| Same realm tests on Onyx's v1.9.0-rc.2 | Passed |
| 13 JavaScript / DOM tests | Passed |
| All 9,841 sequences of 0–8 moves | Fixed-ticket uniqueness and first-failure stopping checked |
| All 40 traces shorter than four moves | No duplicate; proves the four-move lower bound |
| Actual generated ZIP extracted and tested with Gno | Original fails for the intended invariant; fixed passes |
| Repeated ABAC and invalid submissions | Same replay ID / unchanged storage |
| Anonymous gnoweb replay and prefilled Actions link | HTTP 200 / correct ABAC argument |
| Actual Chromium controls, clipboard, download and screenshots | Passed at 1440 / 1280 / 768 / 390 CSS pixels; no horizontal overflow or unexpected console errors |
| Wallet signing/rejection in a real browser | **Not verified**: submission uses external native Actions; no custom wallet integration |
| Public website and GitHub-hosted CI | Published; realm, frontend, ZIP and local-chain jobs passed on a fresh Linux runner |
| Onyx deployment and GPAS activation | **Not completed**: owner account/funding/signing required |

[Regression evidence](docs/regression.json) includes the test’s SHA-256, identical-file check and real Gno output from an actual Chromium download. [Browser evidence](docs/browser-verification.json) records viewport measurements and interactions; [screenshots](docs/screenshots/) show the layouts and local wallet-free replay. DOM tests supplement these real browser checks. No actual wallet signing has been tested.

## Architecture

```mermaid
flowchart LR
    Player[Player / no wallet] --> UI[Static HTML + CSS + JS]
    UI --> Preview[Deterministic local replay / timeline]
    UI --> ZIP[Original + fixed regression ZIP]
    UI --> Actions[Native gnoweb Actions / owner signs]
    Actions --> Realm[Gno Verify / independent replay]
    Realm --> Store[Deduplicated trace + replay ID]
    Store --> Render[Public Render / no wallet]
```

Gno provides a shared, deterministic verifier and persistent public replay, so the browser's claimed result is never trusted. The realm stores only accepted trace strings and their IDs; it reconstructs both queues when rendering. Input is bounded to eight A/B/C moves. Verification stops at the first duplicate, only accepts it on the final move, and validates before writing state. At most 9,840 nonempty traces exist; the index renders only ten records and replay IDs are bounded before parsing.

## Deployment and spending

**₹0 out of pocket; no tokens purchased. No mainnet transaction signed or broadcast.** A local add-package simulation measured **8,952,322 gas**, **6,676 bytes** of storage and a **667,600 ugnot** storage deposit. With a 10,000 ugnot fee, that local total is **677,600 ugnot = 0.6776 GNOT**. Mainnet's read-only queries returned `1ugnot / 1000 gas` and `100ugnot / storage byte`. This is a local estimate, not an exact mainnet quote. The deployer's available mainnet balance and exact required amount remain unknown until the public address is selected and an approved account-specific simulation is run.

See [deployment details](docs/DEPLOYMENT.md), [75-second demo](docs/DEMO.md), [submission draft](docs/SUBMISSION.md) and [continuation status](docs/PROGRESS.md).

## Scope and credits

Double Ticket is the only shipped challenge. The optional Go CLI and Missing Penny remain deferred until deployment is secured. The frontend uses system fallbacks for Inter/Geist and IBM Plex Mono; it makes no font-service request. The branching-path logo is original SVG. [Gno](https://github.com/gnolang/gno) supplies the VM, development chain and native web interface. [LinkeDOM](https://github.com/WebReflection/linkedom) and [Playwright](https://playwright.dev/) are test-only dependencies. GitHub Pages and Actions host and verify the public demo; no paid backend is needed.

An open-source license has not been selected by the owner. Code published to Gno.land is subject to the network's applicable license and publishing terms. Toolchain binaries, local keys, caches and chain state are excluded from the public repository.
