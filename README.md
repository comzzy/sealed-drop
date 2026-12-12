# Sealed Drop

**Sealed Drop: anonymous whistleblower drops with on-chain bounties.**

Live helper page: https://sealed-drop.vercel.app

A whistleblower (the "source") encrypts a document on their phone to a journalist's key, uploads the unreadable file anywhere, and files a *drop* on-chain: the sha256 of the ciphertext, the link, and a commitment to a secret. The chain timestamps it and issues a receipt fingerprint. The journalist decrypts off-chain and publicly marks the drop **verified** or **rejected**, so every desk builds a public track record. Desks can escrow GNOT bounties; the winning source collects from a *different* account than the one they submitted from, by revealing the secret.

Built for the DoraHacks Gnome Tavern hackathon. Inspired by the problem ZeroLeaks tackled on Sui (verifiable leaks), redesigned from scratch for what Gno does well: readable realm code, Markdown `Render()` pages, and native escrow.

## Why

Leaked documents get dismissed as fake, quietly altered, or ignored. Sealed Drop gives three public facts that are hard to argue with:

1. **This exact file existed at block N.** The ciphertext hash is on-chain; anyone can re-hash the file.
2. **The desk received it and said what it thought.** Verify/reject decisions are public and permanent.
3. **The source can prove it was them, later, from an unlinked account**, without revealing anything up front.

## How it works

| Step | Who | Where | What |
|---|---|---|---|
| 1 | Desk | helper page | Generate an X25519 keypair. Private key stays on the phone. |
| 2 | Desk | chain | `RegisterDesk(handle, pubkey, bio)` |
| 3 | Source | helper page | Encrypt file to desk key (TweetNaCl box, fresh ephemeral key), get sha256. Generate a random secret and `commitment = sha256("sealeddrop/v1|" + secret + "|" + payoutAddress)`. |
| 4 | Source | anywhere | Upload the `.sdrop` file (IPFS, Arweave, any https host). |
| 5 | Source | chain | `SubmitDrop(desk, title, contentHash, link, commitment, bountyID)` from a throwaway account. Receipt issued. |
| 6 | Desk | helper page + chain | Download, check hash, decrypt, then `VerifyDrop(id, note)` or `RejectDrop(id, reason)`. |
| 7 | Desk | chain | Optional: `PostBounty(title, brief, days)` with `-send` ugnot, later `AwardBounty(bountyID, dropID)`. |
| 8 | Source | chain | `ClaimReward(bountyID, secret)` or `ProveSource(dropID, secret)` **from the payout address**. |

Because the payout address is hashed into the commitment, a front-runner who copies the secret out of a pending claim cannot redirect the reward: the hash only opens for the committed address.

## Code

```
gno/p/dropkit/        pure package (stateless, reusable)
  validate.gno        hex/handle/pubkey/link checks, Markdown-safe text
  commit.gno          payout-bound commitment + reveal check
  escrow.gno          bounty escrow state machine (open -> awarded -> paid | refunded)
  receipt.gno         canonical receipt + sha256 fingerprint
gno/r/sealeddrop/     the realm
  sealeddrop.gno      desks, drops, reviews, bounties, banker payouts
  render.gno          gnoweb pages: home, desk/<h>, drop/<id>, bounty/<id>, receipt/<fp>, how
web/                  static helper page (no build step, no server)
scripts/              embed-packages.py, set-namespace.sh
```

`dropkit` never touches coins or storage; the realm calls the banker only after `dropkit` approves a state change. Anyone can import `dropkit` for their own commit-reveal bounties.

### Realm API

| Function | Caller | Notes |
|---|---|---|
| `RegisterDesk(handle, pubkey, bio)` | anyone | one desk per address |
| `RotateDeskKey(pubkey)`, `UpdateDeskBio(bio)` | desk owner | |
| `SubmitDrop(desk, title, contentHash, link, commitment, bountyID)` | anyone | returns drop id |
| `VerifyDrop(id, note)`, `RejectDrop(id, reason)` | desk owner | once per drop |
| `ProveSource(id, secret)` | payout address | public credit without a bounty |
| `PostBounty(title, brief, days)` + `-send Nugnot` | desk owner | direct user call only |
| `AwardBounty(bountyID, dropID)` | bounty funder | drop must be verified and filed for that bounty; up to 72h after deadline |
| `ClaimReward(bountyID, secret)` | payout address | pays the escrow |
| `RefundBounty(bountyID)` | bounty funder | after deadline + 72h with no award |
| `GetDeskKey(handle)`, `DropStatus(id)`, `FindByFingerprint(fp)` | read-only | `vm/qeval` |

## Threat model: how anonymous is it? (honest)

- **Private:** file contents (only the desk key decrypts), the secret, the payout address until a claim.
- **"Anonymous" here means pseudonymous on-chain:** nothing ties a drop to a real identity unless the source links it themselves.
- **Public:** the submitting address, the hash, the link, the time. Gno shows every transaction signer, so **submit from a fresh account** not funded from an exchange account in your name.
- **Not provided:** zero-knowledge anonymity. Gno has a BN254 / Groth16 toolbox, and ZK membership proofs are a natural v2 (see Roadmap), but this version is about integrity and accountability, not mixing.
- The desk can still be wrong or dishonest; the point is that its decisions are on the record.
- The link host can delete the file; the hash still proves what it was. Pin to IPFS/Arweave for durability.

## Run the tests

```sh
cd gno
gno test -v ./p/dropkit/ ./r/sealeddrop/
```

17 tests: validation, commitment binding (thief cannot claim with a copied secret), escrow lifecycle including the award grace window and refunds, desk ownership checks, double-review protection, banker payouts, and every Render page including Markdown injection attempts.

## Run locally

```sh
cd gno
gnodev local -extra-root .
# open http://127.0.0.1:8888/r/kane/sealeddrop
```

## Deploy

See [DEPLOY.md](DEPLOY.md). Short version: packages go under your address namespace, `gno.land/p/<g1addr>/dropkit` and `gno.land/r/<g1addr>/sealeddrop`. Deploy `dropkit` first. The helper page's **Deploy** tab builds both `addpkg` transactions for Adena (extension or Adena Mobile deep link) and rewrites the paths to your address automatically. With the CLI: `scripts/set-namespace.sh g1yourAddress` then `gnokey maketx addpkg`.

## Roadmap (post-hackathon)

- ZK desk-membership proofs so sources can prove "I am a verified employee of X" without an address link (Groth16 over BN254, verifier in Gno).
- Multi-desk drops (encrypt once per desk, one receipt).
- GRC20 bounties.
- Reputation scores per desk computed from verify/reject history and source proofs.

## License

MIT
