# Sealed Drop

**Anonymous whistleblower drops with on-chain bounties, built on Gno.land.**

Sealed Drop gives a whistleblower an encrypted drop box, a public receipt that cannot be quietly rewritten, and a way to collect a bounty from a different account than the one they submitted from.

| | |
|---|---|
| **Live site** | https://sealed-drop.vercel.app |
| **Demo video** | https://youtu.be/IZNzVF0rKts |
| **Realm (mainnet, submitted)** | `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop` — submitted, awaiting GPAS approval ([status](https://gpas.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop)) |
| **Realm (Onyx testnet, live)** | https://onyx.testnets.gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop |
| **Package (Onyx testnet)** | `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit` |
| **Realm path** | `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop` |
| **Hackathon** | DoraHacks Gnome Tavern |
| **Licence** | MIT |

> **Status:** Live on the Onyx testnet (`onyx-1`). On Gno.land mainnet (`gnoland-1`), `dropkit` and `sealeddrop` were submitted on 16 Dec 2026 from the same deployer key and are awaiting GPAS approval. Mainnet uses an inert submission policy, so the packages stay inactive until GPAS enables them. See [Deployment status](#deployment-status).

---

## The problem

Leaked documents are easy to dismiss. A newsroom can be told the file is fake. A file can be altered after it was shared. A source can be ignored, or exposed by the act of claiming a reward.

Sealed Drop does not ask anyone to trust a screenshot. It creates three public facts that are hard to argue with:

1. **This exact file existed at a specific block.** The hash of the encrypted file is recorded on-chain, and anyone can re-hash the file to check it.
2. **The journalist desk received it and ruled on it in public.** Verified and rejected decisions are permanent, so every desk builds a visible track record.
3. **The source can prove it was them, later, from an unlinked account.** Nothing about the payout account is revealed until the source chooses to claim.

## How it works

The whole flow is four steps. The live site and the demo video walk through the same four steps.

### 1. Journalist opens a desk

The journalist generates an X25519 key pair in the browser. The private key stays on their device. They register the desk on-chain with a handle, the public key, and a one-line bio, and they can post a GNOT bounty. The bounty is held by the realm, not by the journalist.

### 2. Source locks and files a drop

The source encrypts a file in the browser to the desk's public key, using TweetNaCl `box` with a fresh one-time key. Only the desk can open the resulting `.sdrop` file.

The source also creates a secret tied to a separate payout account. The chain stores only a fingerprint of that secret and payout address, called a commitment:

```text
commitment = sha256("sealeddrop/v1|" + secret + "|" + payoutAddress)
```

The source uploads the encrypted file to any public host, then files the drop on-chain from a fresh account: desk, public title, file hash, link, commitment, and bounty number if there is one. The chain timestamps the drop and issues a receipt fingerprint.

### 3. Journalist unlocks, verifies, and awards

The journalist downloads the encrypted file, checks its hash against the receipt, and decrypts it off-chain with the desk private key. They then mark the drop **verified** or **rejected** in public, with a note. If there is a bounty, they award it to the winning verified drop.

### 4. Source claims from a different account

The source switches to the payout account and reveals the secret. The realm checks the secret against the commitment and pays the escrowed bounty to that account.

Because the payout address is hashed into the commitment, a front-runner who copies the secret from a pending claim cannot redirect the reward. The commitment only opens for the committed address.

## Demo

The demo follows one complete story:

- **Tunde**, a Lagos labour reporter, runs a desk and posts a **2 GNOT** bounty (bounty **#4** in the video).
- **Ada**, a source with payroll proof of four months of unpaid wages, locks the file in her browser and files it from a fresh throwaway account.
- Tunde unlocks drop **#4**, checks it, marks it verified, and awards bounty **#4**.
- Ada reveals her secret from her payout account. Her balance, read from the chain, moves from **0.30 GNOT to 2.27 GNOT**.
- Anyone can then check the file against the receipt without a wallet. Change one byte, and it no longer matches.

Watch it here: https://youtu.be/IZNzVF0rKts

The earlier `lagos-labour` drop #1 / bounty #1 flow is testnet history and a working demo-desk shortcut on the site; the headline demo story above is drop #4 / bounty #4.

## What is private, and what is public

Sealed Drop is honest about its limits. It provides integrity and accountability, not untraceability.

**Private**

- The contents of the file. Only the desk private key can decrypt it.
- The source's secret, until they reveal it to claim or prove authorship.
- The payout address, until a claim is made.

**Public**

- The account that files a drop. Use a fresh account that was never funded from an exchange or wallet in your name.
- The encrypted file's hash, its link, its public title, and the time it was filed.
- The desk's verified or rejected ruling, and the bounty award and payout.

**Not provided**

- Zero-knowledge anonymity. This is pseudonymous, not untraceable. IP address and device are not hidden by the chain.
- Proof that a leak is true. A receipt proves the file is unchanged since it was filed. The journalist still has to open it and confirm it is authentic.
- Permanent file hosting. The link host can delete the encrypted file. The hash still proves what the file was, and pinning to IPFS or Arweave improves durability.

## Architecture

Sealed Drop is split into three parts, so the reusable logic is separate from the stateful realm and from the browser helper.

```text
gno/
  p/dropkit/          Pure, stateless package. No coins, no storage.
    validate.gno      Handle, hex, public key, and link checks; Markdown-safe text
    commit.gno        Payout-bound commitment and reveal check
    escrow.gno        Bounty escrow state machine: open, awarded, paid, refunded
    receipt.gno       Canonical receipt and sha256 fingerprint
  r/sealeddrop/       The realm
    sealeddrop.gno    Desks, drops, reviews, bounties, and banker payouts
    render.gno        Gnoweb pages: home, desk, drop, bounty, receipt, and how-it-works
web/                  Static helper site. No server.
scripts/              Site build and package embedding helpers
demo/                 Demo assets
brand/                Logo and brand assets
screens/              Screenshots
```

> **Namespace warning:** the realm source imports `gno.land/p/kane/dropkit` as a placeholder. Before deploying, rewrite that import to the deployer-address namespace, for example `gno.land/p/<deployer-address>/dropkit`, on testnet and again on mainnet. See [DEPLOY.md](DEPLOY.md).

The design rule is simple: `dropkit` decides whether a state change is valid, and the realm only moves coins through the banker after `dropkit` approves it. Anyone can import `dropkit` to build their own commit-and-reveal bounty flow.

### Encryption format

Files are encrypted in the browser with TweetNaCl `box` (X25519 with XSalsa20-Poly1305) from a fresh ephemeral key. The `.sdrop` file format is:

```text
SDROP1 | ephemeral public key (32 bytes) | nonce (24 bytes) | ciphertext
```

The hash recorded on-chain is the sha256 of that whole file.

## Realm API

| Function | Caller | Purpose |
|---|---|---|
| `RegisterDesk(handle, pubkey, bio)` | Anyone | Open a journalist desk. One desk per address. |
| `RotateDeskKey(pubkey)` | Desk owner | Replace the desk public key. |
| `UpdateDeskBio(bio)` | Desk owner | Update the desk bio. |
| `SubmitDrop(desk, title, contentHash, link, commitment, bountyID)` | Anyone | File an encrypted drop and receive a drop ID and receipt. |
| `VerifyDrop(id, note)` | Desk owner | Mark a drop verified, once, in public. |
| `RejectDrop(id, reason)` | Desk owner | Mark a drop rejected, once, in public. |
| `PostBounty(title, brief, days)` | Desk owner | Escrow a GNOT bounty in the realm. |
| `AwardBounty(bountyID, dropID)` | Bounty funder | Award a bounty to a verified drop filed for that bounty. |
| `ClaimReward(bountyID, secret)` | Payout address | Reveal the secret and collect the escrowed bounty. |
| `ProveSource(id, secret)` | Payout address | Prove authorship of a drop without a bounty. |
| `RefundBounty(bountyID)` | Bounty funder | Recover an unawarded bounty after the deadline and grace window. |
| `GetDeskKey(handle)` | Read-only | Look up a desk public key. |
| `DropStatus(id)` | Read-only | Read the status of a drop. |
| `FindByFingerprint(fp)` | Read-only | Find a drop by its receipt fingerprint. |

## Deployment status

| Item | Detail |
|---|---|
| Network | Onyx testnet, chain `onyx-1` |
| Deployer | `g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql` |
| Package | `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit` |
| Realm | `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop` |
| Gnoweb | https://onyx.testnets.gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop |
| RPC used by the site | `https://onyx.rpc.onbloc.xyz`, the RPC Adena uses |
| GPAS package check | Passed for [`dropkit`](https://gpas.onyx.testnets.gno.land/?path=gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit) (verdict 12 Dec 2026, 03:31:32 UTC) and [`sealeddrop`](https://gpas.onyx.testnets.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop) (verdict 12 Dec 2026, 03:32:32 UTC) |
| Mainnet | Submitted 16 Dec 2026, awaiting GPAS approval. `dropkit` tx `ajEySBiUZKxLl9E1qDS1vcPglxY2vbTVKbwZJa6wORk=`; `sealeddrop` tx `jkT18OpQREzFaZPxLAH4vDTsRmZm1q3ettKXzGAZWjo=`. Status: [`dropkit`](https://gpas.gno.land/?path=gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit), [`sealeddrop`](https://gpas.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop). |

Deployment notes, including namespace rules, package order, screening, and cost expectations, are in [DEPLOY.md](DEPLOY.md). The site defaults to Onyx testnet; Settings lists Gno.land mainnet as "coming soon" and it cannot be selected while the mainnet realm is awaiting approval. The switch to a mainnet default is prepared on the `mainnet-default` branch and is applied only after the realm is live. Live deployment details are recorded in [DEPLOYED.md](DEPLOYED.md).

## Tests

The repository includes 17 tests covering:

- Input validation for handles, hashes, public keys, and links
- Commitment binding, including that a thief cannot claim with a copied secret
- The full escrow lifecycle, including the award grace window and refunds
- Desk ownership checks and double-review protection
- Banker payouts
- Every Render page, including Markdown injection attempts

Tests live beside the code they cover, in `gno/p/dropkit/` and `gno/r/sealeddrop/`, and are run with the Gno test tooling from the `gno/` directory.

## Project documents

| Document | What it covers |
|---|---|
| [DEMO.md](DEMO.md) | The demo story and recording script |
| [DEPLOY.md](DEPLOY.md) | Deployment routes, namespace rules, and mainnet notes |
| [DEPLOYED.md](DEPLOYED.md) | Live Onyx deployment addresses and transaction references |
| [DESIGN.md](DESIGN.md) | Visual design notes for the helper site |

## Roadmap

- Zero-knowledge desk-membership proofs, so a source can prove they belong to a group, such as verified employees, without an address link.
- Multi-desk drops, encrypted once per desk with one receipt.
- GRC20 bounties.
- Desk reputation scores computed from verify and reject history and source proofs.

## Inspiration

Sealed Drop was built for the DoraHacks Gnome Tavern hackathon. It was inspired by the verifiable-leaks problem tackled by ZeroLeaks on Sui, and redesigned from scratch for what Gno does well: readable realm code, Markdown `Render()` pages, and native escrow.

## Licence

MIT. See [LICENSE](LICENSE).
