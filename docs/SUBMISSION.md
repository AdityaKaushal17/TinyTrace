Mainnet deployment link: **PENDING — not deployed; sponsored funding and owner approval required.**

Mainnet realm or package path: **PENDING — reserved intention only: `gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace`. No mainnet package exists at the last check.**

# TinyTrace

**Tagline:** Find the smallest sequence that breaks the program.

**Short description:** TinyTrace turns a bug report into a playable proof. In Double Ticket, discover a duplicate ticket, compare the fix, minimize the trace, read an independently verified Gno replay, and download an unchanged regression test that fails before the fix and passes afterward. Play immediately without a wallet.

## Problem

A bug report often describes a symptom without a small, reproducible sequence. Developers need to identify the first incorrect transition and preserve it as a test. Static explanations make this harder to see.

## Solution

Send the same guest movements to two queues. `ABAC` makes Ben and Cy both hold ticket #2 in the original; the fixed queue gives Cy #3. Scrub the history, branch, undo, restart, minimize a longer trace, and export a self-contained regression ZIP. The public replay shows the exact moves and both results.

## Technical implementation and why Gno

The frontend uses plain HTML, CSS and JavaScript. Gno provides an independent deterministic verifier and persistent replay IDs. The realm accepts one to eight uppercase A/B/C moves only when the final move creates the first duplicate. It rejects malformed inputs, non-failures and extra moves; repeated accepted traces return the same ID. No browser-supplied result is trusted. `Render` exposes public wallet-free replays, and native gnoweb Actions handles submission.

## Innovation

A puzzle, a time-travel debugger, bounded exhaustive minimization and a runnable regression form one short workflow. The output includes independently checkable blockchain evidence and a test whose bytes do not change between buggy and fixed implementations. `AAAAABAC → ABAC` removes 50% of the moves; `CCABAC → ABAC` also works.

## Challenges overcome

Adapted the realm and tests to the current Gno toolchain, validated crossing-realm panic handling, separated local previews from chain evidence, verified parked/live package status and GPAS, tested the actual exported ZIP, and added desktop/mobile browser checks. Owner-controlled private signing deployed the replacement wallet safely. FFmpeg was installed free to produce the actual demo MP4.

## Testing evidence

- Four Gno tests; format and lint pass with v1.9.0. Tests also passed with v1.9.0-rc.2.
- Thirteen frontend/engine tests pass.
- Actual Gno and browser ticket states match for all 9,841 traces of length 0–8; all 40 traces shorter than four moves are non-failing.
- Local ABAC accepted; duplicate submission returns the same ID; ABA and ABACA rejected without new state.
- Onyx transaction and source verified independently; GPAS passed; anonymous fresh Chromium reads replay #1.
- Real browser controls, sharing, download, RPC-error recovery and 1440/1280/768/390/360-pixel layouts pass.
- Actual downloaded regression: original fails, fixed passes with byte-identical test files.
- Public CI and GitHub Pages; evidence and screenshots in the repository.

## Links

- **GitHub:** https://github.com/AdityaKaushal17/TinyTrace
- **Live app:** https://adityakaushal17.github.io/TinyTrace/
- **Video:** https://adityakaushal17.github.io/TinyTrace/demo.html — [MP4 download](https://github.com/AdityaKaushal17/TinyTrace/releases/download/onyx-demo-v1/TinyTrace-demo.mp4), [narration/captions/evidence](DEMO.md).
- **Testnet deployment:** https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace
- **Verified replay:** https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1
- **Realm path:** `gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace`
- **Verification tx:** `ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY=`, Onyx height **1928431**, returned ID **1**.
- **GPAS:** [passed](https://gpas.onyx.testnets.gno.land/?path=gno.land%2Fr%2Fg1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7%2Ftinytrace).
- **Mainnet:** not deployed, no transaction, no GPAS submission. [Funding handoff](DEPLOYMENT.md).

## Future development

Secure sponsored mainnet funding and approval, deploy the reviewed source, then consider additional debugging challenges. No second challenge, leaderboard or separate CLI is claimed as shipped.

## Submission check

The [official event page](https://dorahacks.io/hackathon/gnome-tavern/detail) was successfully inspected in a real browser on 17 December 2026. It requires both testnet and mainnet deployment, public source, a genuine Gno component, README and demo video. The exact two mainnet fields above must appear at the top of Details. Replace them only after real deployment; the current pending fields do not satisfy the mainnet requirement.

Deadline: **18 December 2026, 01:00 UTC / 06:30 IST**. The second/final scheduled funding cutoff was 16 December, 01:00 UTC; no further scheduled batches are promised. Later builds must arrange their own funding. Judging weights confirmed: technical quality 40%, user appeal 20%, creativity 20%, docs/demo 20%.

No hackathon form has been submitted and no message has been sent on the owner's behalf. The owner must review the current rules, eligibility and final materials and submit personally. No prize eligibility is claimed while mainnet is missing.
