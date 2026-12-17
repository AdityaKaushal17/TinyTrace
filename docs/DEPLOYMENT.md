# Deployment handoff

Status on 16 December 2026: local end-to-end verified; Onyx and mainnet **not deployed**. The default user keyring was empty. No public deployer address has been provided. No money has been spent and no mainnet transaction has been signed.

## Verified network facts

| Target | Chain | RPC | Version observed |
| --- | --- | --- | --- |
| Onyx | `onyx-1` | `https://rpc.onyx.testnets.gno.land:443` | v1.9.0-rc.2 |
| Mainnet | `gnoland-1` | `https://rpc.gno.land:443` | v1.9.0 |

Official references: [Getting started](https://docs.gno.land/builders/getting-started/), [networks](https://docs.gno.land/resources/gnoland-networks/), [gas fees](https://docs.gno.land/resources/gas-fees/), [storage deposits](https://docs.gno.land/resources/storage-deposit/). Live RPC status was read for both networks. The same realm tests passed with stable and Onyx-matching compilers. GPAS Onyx was reachable and in automatic mode.

## Owner action needed: select and fund the deployer

In your own terminal, from the repository root:

```sh
source scripts/env.sh
gnokey add tinytrace-deployer
```

Use an encrypted key and keep its recovery information privately. Do not put a seed, password or private key in chat, Git, an environment file, or a deployment script. If you already have a suitable wallet/key, reuse it instead. Share **only the public `g1…` address and local key name**. Reuse this dedicated key for mainnet later. Never reuse the local Gno integration identity.

Using that public address:

```sh
node scripts/prepare-onyx.mjs YOUR_PUBLIC_G1_ADDRESS
```

This validates the Bech32 checksum, rejects Gno's development fixture, writes a source-only deployment package under ignored `.local/onyx/realm`, sets its exact address-based module path, lints it and records its source hash. It never signs or broadcasts. It refuses to silently change an already staged deployer.

Go to <https://faucet.gno.land/>, select **Onyx**, and request free test tokens for the public address. Complete any faucet challenge yourself. There is no purchase step.

```sh
node scripts/onyx.mjs status tinytrace-deployer
node scripts/onyx.mjs unsigned tinytrace-deployer
node scripts/onyx.mjs simulate tinytrace-deployer
```

`unsigned` prints an unsigned transaction after checking that the local key's public address matches the reviewed path. `simulate` asks gnokey to sign **for Onyx only**, but broadcasts nothing. Inspect its gas and storage output before deploying. The helper caps storage at 10,000,000 ugnot, requests 10,000,000 gas and offers a 100,000 ugnot fee from faucet funds. These are conservative caps, not a quote. If the simulation needs more gas/storage or the live fee changes, review and adjust the helper; don't disable simulation.

## Deploy and verify Onyx

Run in your terminal so the key password stays there:

```sh
node scripts/onyx.mjs deploy tinytrace-deployer
```

Save the actual transaction hash, height and package path from the successful receipt. Then open the exact GPAS URL printed by the preparation script and wait until it **passes and is enabled**:

`https://gpas.onyx.testnets.gno.land/?path=gno.land/r/YOUR_PUBLIC_G1_ADDRESS/tinytrace`

A successful `addpkg` receipt alone is not proof of activation. A package may spend time in the review queue. Do not redeploy to a new path merely because activation is pending.

```sh
node scripts/onyx.mjs verify tinytrace-deployer
```

This calls `Verify("ABAC")`. Record its returned replay ID, transaction hash and height. Repeat to check the ID is stable. Use native gnoweb Actions for other traces; `ABA` must be rejected, and `ABACA` must be rejected for continuing past the first duplicate. The local suite already covers these cases without spending test tokens.

Read the result in a fresh session without a wallet:

```text
https://onyx.testnets.gno.land/r/YOUR_PUBLIC_G1_ADDRESS/tinytrace:RETURNED_REPLAY_ID
```

Also query read-only:

```sh
gnokey query vm/qrender \
  -data 'gno.land/r/YOUR_PUBLIC_G1_ADDRESS/tinytrace:RETURNED_REPLAY_ID' \
  -remote https://rpc.onyx.testnets.gno.land:443
```

The page must show ABAC, the four named moves, Ben #2 / Cy #2 in the original, and Ben #2 / Cy #3 in the fix. Compare `vm/qfile` for `.../tinytrace/tinytrace.gno` against the staged source. Only then put the actual Onyx metadata in [deployment.js](../site/deployment.js), promote the replay link, and update the README and submission fields. Populate `network`, `realmPath`, `webBase`, `rpcBase`, `replayId`, `trace`, `verificationTx`, `height` and `gpasStatus` with observed values. Never mark preparation as deployment.

## Mainnet: hard stop before signing

Reuse the same deployer key. The helper intentionally has **no mainnet mode** and rejects a changed chain or endpoint. Read-only balance queries are allowed once the public address is known:

```sh
gnokey query bank/balances/YOUR_PUBLIC_G1_ADDRESS -remote https://rpc.gno.land:443
gnokey query auth/gasprice -remote https://rpc.gno.land:443
gnokey query params/vm:p:storage_price -remote https://rpc.gno.land:443
```

Observed mainnet rates: `1ugnot / 1000 gas`, `100ugnot / byte`; default deposit cap `100000000ugnot`. The local v1.9.0 package simulation used 8,952,322 gas and 6,676 storage bytes. Its deposit was 667,600 ugnot, and a 10,000 ugnot gas fee made the local total 677,600 ugnot (0.6776 GNOT). Suggested local gas with 5% margin was 9,399,939. Mainnet execution and account overhead can differ.

**Unknown:** deployer balance and exact mainnet requirement. `gnokey -simulate only` signs before simulating, as verified in the v1.9.0 CLI source. Obtain the owner's explicit approval before even that mainnet simulation. Obtain separate explicit approval for the final path, source hash, cost cap and broadcast. Do not buy tokens. Use grants/funding supplied to the owner's address if needed; keep out-of-pocket cost ₹0. Check [mainnet GPAS](https://gpas.gno.land/) after any eventually approved deployment.

## Public GitHub repository and Pages

The GitHub connector is authenticated as `AdityaKaushal17`. Looking up `AdityaKaushal17/TinyTrace` returned 404. This folder initially had no `.git` directory. macOS's native Git fails because Command Line Tools are absent; a project-local Git library is available for preparing the local commit. No credentials or old Git history were present in this checkout.

The owner must approve public publication and create an **empty public repository named `TinyTrace`**, or provide an existing repository. Repository creation is not supported by the available GitHub connector. Do not initialize a conflicting README in GitHub. Use `main` for the prepared repository; if the eventual default branch differs, adjust [pages.yml](../.github/workflows/pages.yml) before publication.

The source is prepared for <https://adityakaushal17.github.io/TinyTrace/>. In GitHub, choose **Settings → Pages → Source: GitHub Actions**. The Pages workflow waits for verification and uploads **only `site/`**. All asset paths are relative, and share links retain `/TinyTrace/`. No wallet, backend, or paid hosting is required to play. Once the repository exists and publication is approved, push the reviewed commit, inspect the workflow result, and test the public website in a fresh browser before marking it live.

Native Actions signing and browser screenshots remain unverified in this environment: browser automation failed during startup because its runtime could not read the host OpenSSL configuration. DOM tests and HTTP checks passed; they do not replace those remaining browser checks.
