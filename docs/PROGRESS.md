# Continuation status

Updated 16 December 2026. Double Ticket only; optional Go CLI and Missing Penny deferred until deployment is secured.

## Completed and verified

- Gno v1.9.0 binaries installed and checksum-verified locally; same realm tests pass on v1.9.0-rc.2 matching Onyx.
- Strict independent realm replay, idempotent IDs, unchanged storage on rejection, bounded public rendering; four Gno tests pass.
- Local end-to-end receipts and source comparison: see verification.json. Local replay #1 is ABAC. Local state is disposable.
- Dark plain HTML/CSS/JS workspace, keyboard moves, timeline, playback, branching, undo/reset, preview URLs, minimization, native Actions link and network error handling.
- Thirteen JavaScript/DOM tests pass, including exhaustive traces. Downloaded ZIP is extracted and tested using real Gno; see regression.json.
- Onyx preparation/signing helpers, GitHub Pages/verification workflows and submission materials prepared.
- Mainnet rates read without signing. Local deployment simulation total 677,600 ugnot; not an exact mainnet quote. ₹0 spent.

## Exact blockers / next actions

1. Owner: create/select a dedicated encrypted deployer locally (`source scripts/env.sh`, then `gnokey add tinytrace-deployer`). Keep secrets private; share only the public address and key name. Default user keyring was empty.
2. Stage the exact address-based path with `node scripts/prepare-onyx.mjs PUBLIC_ADDRESS`, fund that address from the free Onyx faucet, then run the owner-terminal simulate/deploy commands in DEPLOYMENT.md.
3. Confirm GPAS enabled; call Verify(ABAC); capture real hash/height/ID; read public replay without authentication; populate site/deployment.js and README with observed evidence.
4. Owner: approve publication and create empty public `AdityaKaushal17/TinyTrace` (the connected API cannot create repositories). Enable Pages → GitHub Actions. Push the reviewed source and verify the public URL. The repo lookup currently returns 404.
5. Browser QA still required. The available browser runtime crashes at startup on host OpenSSL read permissions. DOM and HTTP checks are not screenshot verification. DoraHacks page also returns HTTP 405; confirm the event requirements manually.
6. Before mainnet: reuse the deployer, query its balance, obtain approval before the signing simulation, report exact gas/deposit, then obtain approval before broadcast. Never buy tokens automatically.

No Onyx/mainnet transaction or public website deployment has been performed. No credentials belong in these notes. Local keys, the toolchain and caches remain in ignored directories. Native macOS Git is unavailable because Command Line Tools are missing; a local Git library was installed under ignored tooling for the clean commit.
