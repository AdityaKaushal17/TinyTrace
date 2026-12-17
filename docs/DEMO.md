# TinyTrace — 75-second demo

The demo records real browser interactions, the **live Onyx replay**, and actual Gno output from the ZIP downloaded during recording. It has burned-in captions; the narration below is supplied separately. Mainnet remains pending sponsored funding and approval.

[Watch online](https://adityakaushal17.github.io/TinyTrace/demo.html) · [Download MP4](https://github.com/AdityaKaushal17/TinyTrace/releases/download/onyx-demo-v1/TinyTrace-demo.mp4) · [Public release](https://github.com/AdityaKaushal17/TinyTrace/releases/tag/onyx-demo-v1).

Anonymous downloads returned HTTP 200 with bytes identical to the reviewed files. The public watch page played in a fresh Chromium context and fit a 390-pixel viewport without overflow. Actual duration: **74.88 seconds**. [Public verification](publication.json).

[Recording and playback evidence](demo/recording.json) identifies the network, transaction, unchanged regression hash, actual duration and decoded frames. Chromium playback and seeking at 20, 46, 61 and 73 seconds passed. The delivery is approximately 75 seconds, 1920×1080 H.264/yuv420p MP4. The 16:9 [cover](demo/cover.png), [captions](demo/captions.vtt), [duplicate screenshot](screenshots/demo-duplicate.png), [Onyx screenshot](screenshots/demo-onyx.png) and [regression screenshot](screenshots/demo-regression.png) are included.

| Time | Screen | Narration |
| --- | --- | --- |
| 0–7s | Empty playground | “What if a bug report came with the smallest playable proof? This is TinyTrace.” |
| 7–23s | Asha, Ben, Asha, Cy; original and fixed queues | “Asha joins. Ben joins. Asha leaves. Cy joins. Ben and Cy both hold ticket two. The fixed queue gives Cy ticket three.” |
| 23–29s | Step backward and forward | “Step back to the last good state, then inspect the first failure.” |
| 29–42s | Eight-move example, minimization comparison | “This longer reproduction contains unnecessary moves. The minimizer checks subsequences, shortest first. Eight moves become four, preserving the failure.” |
| 42–53s | Actual public Onyx replay #1 | “Gno independently replayed ABAC. This is the live Onyx testnet record. GPAS passed. Anyone can read it without a wallet.” |
| 53–68s | ZIP download; actual original/fixed test output | “The downloaded package contains byte-identical regression tests. This real run fails on the original and passes on the fixed queue. The test never changes.” |
| 68–71s | Public GitHub repository | “The code and reproducible checks are public.” |
| 71–75s | Live public playground | “Find it. Replay it. Prove it. Play TinyTrace without a wallet.” |

The regression results panel displays captured output from `gno test -v .`; it does not imitate a terminal or fabricate results. The playground scenes use the current local site; the closing scene opens the public website. The Onyx scene always uses its real HTTPS replay URL. No wallet, password or recovery information is recorded.

To reproduce with free installed tooling:

```sh
source scripts/env.sh
# Install Chromium as documented in README; FFmpeg and ffprobe must be available.
FFMPEG=/opt/homebrew/bin/ffmpeg FFPROBE=/opt/homebrew/bin/ffprobe node scripts/record-demo.mjs
node scripts/verify-demo.mjs
```

FFmpeg was installed through Homebrew at no monetary cost. The output is H.264/yuv420p MP4 at 1920×1080, with fast-start metadata. WebM is an intermediate recording; the MP4 is the delivery format.

**Verified:** original/fixed ABAC result; Gno acceptance/rejection/idempotence locally; independent Gno/browser parity; live Onyx deployment, source equality, GPAS and anonymous replay; real downloads and unchanged regression fail/pass; responsive controls.

**Not verified:** mainnet deployment, mainnet GPAS, browser wallet signing/cancellation. The owner successfully signed Onyx using gnokey privately.
