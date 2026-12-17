# 75-second demo — verified local version

Use the running site, a terminal at the repository root, and gnoweb replay #1. Run `node scripts/check-local.mjs` before recording to recreate the verified record after a node restart. No wallet is needed for the demonstration below.

| Time | Show | Say |
| --- | --- | --- |
| 0–8s | Playground, both empty queues | “I can reproduce a programming bug in four moves, verify it on-chain, and turn it into a regression test. This is TinyTrace.” |
| 8–23s | Click Asha, Ben, Asha, Cy | “Asha joins. Ben joins. Asha leaves. Cy joins. Ben and Cy now both hold ticket two. The fixed implementation gives Cy ticket three.” |
| 23–34s | Scrub to move 3, then move 4; show the code difference | “The timeline isolates the first incorrect transition. Counting active guests reuses a live number; counting every issued ticket fixes it.” |
| 34–43s | Click Minimize trace | “ABAC is already minimal. The minimizer checks subsequences, and our exhaustive tests independently prove that no shorter trace fails.” |
| 43–55s | Open Read verified local replay | “This record is verified on the local Gno chain. The realm independently replays the moves, rejects incomplete or extra moves, and publishes this page without a wallet.” |
| 55–70s | Download ZIP; run `node scripts/check-regression.mjs` in the terminal | “The downloaded package contains original and fixed queues with byte-identical tests. Here the original fails on the duplicate. The fixed queue passes the same test.” |
| 70–75s | Return to the two queues | “A small trace becomes a reproducible, independently checked explanation of the bug.” |

**Actually verified:** four-move failure, fixed tickets, timeline DOM interactions, minimization, local Gno transactions, anonymous replay HTTP read, and the generated ZIP's real fail/pass tests.

**Not verified:** hosted site, Onyx/mainnet transactions, actual browser wallet signing, mobile/desktop screenshots. Do not call the current record a testnet or mainnet record. After Onyx deployment and anonymous replay verification succeed, replace the 43–55s wording with “This record is verified on Onyx testnet” and use its actual public URL. Only use “mainnet” after a separately approved and verified mainnet deployment.
