# TinyTrace Onyx release audit

Release: [onyx-demo-v1](https://github.com/AdityaKaushal17/TinyTrace/releases/tag/onyx-demo-v1). Mainnet is **not deployed**. All results below distinguish actual verification from remaining owner actions.

| Item | Status | Evidence |
| --- | --- | --- |
| Gno compilation, lint and format | **PASS** | Four Gno tests, stable v1.9.0; fresh Linux CI |
| Independent replay and strict first-failure acceptance | **PASS** | Realm tests; all 9,841 Gno/browser traces compared |
| Local ABAC, repeated ID, rejected ABA and ABACA | **PASS** | [Local transaction report](verification.json) |
| Actual exported regression | **PASS** | Original deliberately **FAILS**; fixed **PASSES** with identical test bytes; [output](regression.json) |
| Onyx account and deployment | **PASS** | Approved replacement address; deployment height 1928374 |
| GPAS and live source equality | **PASS** | [GPAS/source/receipt report](onyx-verification.json) |
| Onyx ABAC and public replay | **PASS** | Returned ID 1 at height 1928431; anonymous HTTP 200 and fresh Chromium |
| Native gnoweb Actions | **PASS** for form/command prefill | ABAC prefilled; Execute not clicked; browser wallet signing remains untested |
| Frontend and minimization | **PASS** | 13 JS/DOM tests; AAAAABAC and CCABAC reduce to ABAC |
| Desktop/mobile and actual production website | **PASS** | [Hosted browser report](hosted-browser-verification.json), 1440/1280/768/390/360 px, no overflow or console errors |
| Public GitHub source and Pages | **PASS** | [CI/Pages run](https://github.com/AdityaKaushal17/TinyTrace/actions/runs/50173534569), release source commit `4e79e0f4f8aa9f4907adf0779b1a2b75ab2ce99a`; production assets match byte for byte |
| FFmpeg and actual demo | **PASS** | Free local FFmpeg; H.264 MP4, captions, cover, screenshots, actual playback and seeking; [recording report](demo/recording.json) |
| Public demo downloads and watch page | **PASS** | Anonymous HTTP 200; release assets match local SHA-256; public Chromium playback at 1920×1080, **74.88 seconds**, and mobile layout; [publication report](publication.json) |
| Mainnet preparation | **PASS** | Reviewed source staged, same replacement identity, exact path and private command in [handoff](DEPLOYMENT.md) |
| Mainnet funding and exact cost | **BLOCKED** | Balance 0; projection 0.7377 GNOT, request 1 sponsored GNOT; exact cost requires approved private simulation |
| Mainnet signing, deployment, GPAS and replay | **PENDING** | No approval, signature, transaction or submission performed |
| DoraHacks materials | **PASS** | [Copy-paste draft](SUBMISSION.md), actual testnet evidence, video and truthful mainnet fields |
| DoraHacks final submission | **PENDING — owner action** | Never submitted by the assistant; mainnet requirement not yet met |

Deployment tx: `q7SgS65iBK543fXt7Nps9QCKwLb4SuuNvcGzxeSZvi0=`.

ABAC verification tx: `ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY=`.

Exact realm path: `gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace`.

[Play](https://adityakaushal17.github.io/TinyTrace/) · [Read Onyx replay](https://onyx.testnets.gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace:1) · [Watch](https://adityakaushal17.github.io/TinyTrace/demo.html) · [Source](https://github.com/AdityaKaushal17/TinyTrace).

The first Pages attempt failed to discover an uploaded artifact; retrying exposed duplicate artifact names. A unique name per attempt and a bounded visibility check fixed publication. Application checks passed throughout. No unresolved application test failures remain; the original queue's regression failure is intentional evidence of the bug.

Only `tinytrace-deployer-v2` is approved. ₹0 out of pocket; no purchases, mainnet signatures, secret access or organizer messages. The next required external action is sponsored funding to `g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7`, followed by explicit owner approval and private signing.
