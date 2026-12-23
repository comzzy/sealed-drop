# Sealed Drop

**Encrypted whistleblower drops with on-chain receipts and bounties, built on Gno.land.**

Sealed Drop gives a whistleblower an encrypted drop box, a public receipt that cannot be quietly rewritten, and a way to collect a bounty from a different account than the one they submitted from.

| | |
|---|---|
| **Live site** | https://sealed-drop.vercel.app |
| **Demo video** | https://youtu.be/IZNzVF0rKts |
| **Realm (Gno.land mainnet)** | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop |
| **Package (Gno.land mainnet)** | `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit` |
| **Realm path** | `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop` |
| **Hackathon** | DoraHacks Gnome Tavern |
| **Licence** | MIT |

> **Status:** Live on Gno.land mainnet (`gnoland-1`). See [Deployment status](#deployment-status).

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

The live demo on mainnet is desk `lagos-labour`, which ran the full flow end to end:

- The desk `lagos-labour` was registered and posted bounty **#1** (1 GNOT), "Proof of unpaid wages at Lagos garment factories".
- A source locked a mock payroll file in the browser and filed it from a fresh throwaway account as drop **#1**, "Payroll records, Jan to Apr (demo)".
- The desk checked drop #1 and marked it **verified**, then awarded bounty #1 to it.
- The source revealed the secret from a separate payout account and claimed the bounty. Bounty #1 is **paid**, and the source is proven.
- Anyone can check the file against the receipt without a wallet. On the site, **Verify example file** does this for drop #1. Change one byte, and it no longer matches.

| Object | Page |
|---|---|
| Desk `lagos-labour` | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:desk/lagos-labour |
| Drop #1 (verified) | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:drop/1 |
| Bounty #1 (paid) | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:bounty/1 |
| How it works | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:how |

Watch the demo video: https://youtu.be/IZNzVF0rKts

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

> **Deployment note:** the local source in `gno/r/sealeddrop/` uses `gno.land/p/kane/dropkit` for local tests; the live mainnet realm imports `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`. If you deploy your own copy, rewrite that import to your deployer-address namespace as described in [DEPLOY.md](DEPLOY.md).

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
| Network | Gno.land mainnet, chain `gnoland-1` |
| Deployer | `g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql` |
| Package | `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit` (tx `ajEySBiUZKxLl9E1qDS1vcPglxY2vbTVKbwZJa6wORk=`) |
| Realm | `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop` (tx `jkT18OpQREzFaZPxLAH4vDTsRmZm1q3ettKXzGAZWjo=`) |
| Gnoweb | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop |
| RPC used by the site | `https://rpc.gno.land` |
| GPAS package check | Passed for [`dropkit`](https://gpas.gno.land/?path=gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit) (verdict 16 Dec 2026, 11:56:43 UTC) and [`sealeddrop`](https://gpas.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop) (verdict 16 Dec 2026, 12:56:52 UTC) |

Deployment notes, including namespace rules and package order, are in [DEPLOY.md](DEPLOY.md). The site uses Gno.land mainnet only. Live deployment details are recorded in [DEPLOYED.md](DEPLOYED.md).

## Project documents

| Document | What it covers |
|---|---|
| [DEMO.md](DEMO.md) | The demo story and recording script |
| [DEPLOY.md](DEPLOY.md) | Mainnet deployment notes and namespace rules |
| [DEPLOYED.md](DEPLOYED.md) | Live mainnet deployment addresses and transaction references |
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
