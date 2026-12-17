# TinyTrace — submission draft

**Mainnet realm / package path:** PENDING — not deployed.

**Mainnet verification transaction:** PENDING — no transaction signed or broadcast.

**Website:** planned `https://adityakaushal17.github.io/TinyTrace/`, not published.

**Repository:** intended `https://github.com/AdityaKaushal17/TinyTrace`, not created.

**Onyx replay:** PENDING — requires the owner's deployer and free faucet tokens.

## Project description

TinyTrace turns debugging into a small, playable experiment. In Double Ticket, players send the same moves to two queue implementations and discover a duplicate ticket in four moves. The time-travel debugger reveals the first incorrect transition; bounded subsequence minimization reduces a reproduction; a downloadable package turns it into a real Gno regression test that fails before the fix and passes afterward.

The blockchain contribution is independently checkable computation. TinyTrace's Gno realm replays the submitted moves instead of trusting browser state. It accepts only traces ending exactly at their first failure, deduplicates repeat submissions, and renders a public replay with the moves and both final queues. Playing, sharing previews and reading records need no wallet. Signing is limited to recording a trace through native gnoweb Actions.

The application is plain HTML, CSS and JavaScript, with no paid backend. Its dark workspace supports keyboard moves, mobile layouts and reduced motion. Verification includes actual Gno tests, exhaustive bounded JavaScript traces, frontend DOM interactions, anonymous local gnoweb reads and executing the exported ZIP with unchanged regression tests.

## Evidence currently available

- Four Gno tests pass with v1.9.0 and Onyx's v1.9.0-rc.2 compiler.
- Thirteen frontend/engine tests pass; 9,841 bounded sequences are explored.
- ABAC accepted on the local chain; repeated ABAC returns the same ID without new storage; ABA and trailing actions rejected.
- Local replay read without authentication: HTTP 200.
- The actual exported ZIP was extracted; the original failed the invariant, and the fixed implementation passed the identical test.
- [Receipts and source hash](verification.json), [regression output](regression.json), [75-second demo](DEMO.md).

## Before submitting

Complete the real Onyx deployment/activation and public website. Mainnet still requires funding and explicit approval. Fill the two mainnet fields above only from successful receipts and working public pages. Confirm public repository visibility, Pages deployment, actual wallet cancellation/signing and mobile/desktop browser behavior.

The deadline supplied in the brief is **18 December 2026, 01:00 UTC** (**06:30 IST**). The official [DoraHacks event page](https://dorahacks.io/hackathon/gnome-tavern/detail) returned HTTP 405 to automated reads, so its current competition requirements and required submission fields were **not independently confirmed**. Review that page in a normal browser before submitting. The two mainnet fields above reflect the owner's brief, not a fabricated confirmation from the competition page.
