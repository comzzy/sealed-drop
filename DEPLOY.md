# Sealed Drop — deployment runbook

Owner and deployer: Ezinne Agwu (`comzzy`).
Signing rule: Ezinne signs every transaction herself, in Adena or gnokey.
Never share a seed phrase or private key with anyone or any AI agent, in chat,
in a file, or in a vault. No step in this runbook requires sharing a key.

## Official Gnome Tavern sequence

Source: official DoraHacks Gnome Tavern page, read 12 Dec 2026.
https://dorahacks.io/hackathon/gnome-tavern/detail

1. Deploy a working build on the Gno.land testnet and submit it on DoraHacks
   with the testnet deployment link. **Done: submitted by Ezinne on 12 Dec 2026.**
2. Organisers carry out initial internal screening using the judging criteria
   (technical 40%, user appeal 20%, creativity 20%, documentation/demo 20%).
3. Builds that pass screening receive mainnet GNOT to cover deployment. It is
   sent to the address that deployed the build on testnet, one payment per
   address. The amount is not stated on the DoraHacks page.
4. Deploy on Gno.land mainnet using the **same key** that deployed on testnet.
5. Edit the DoraHacks build under My BUIDLs → Gnome Tavern build → Edit →
   Details, and put these two lines at the very top of Details:

   ```text
   Mainnet: <link>
   Mainnet deployer: <address>
   ```

6. Save before submissions close.

### Dates

| Step | UTC | Lagos (WAT) |
|---|---|---|
| Cutoff for second/final GNOT batch | 16 Dec 2026, 01:00 | 16 Dec, 02:00 |
| Second/final GNOT batch sent by | 16 Dec 2026, 13:00 | 16 Dec, 14:00 |
| Submissions close; mainnet link saved by | 18 Dec 2026, 01:00 | 18 Dec, 02:00 |
| Judging | 18–21 Dec 2026 | 18–21 Dec |
| Winners / KYC contact | 21 Dec 2026 | 21 Dec |
| KYC deadline | 22 Dec 2026 | 22 Dec |
| Payout | 23–24 Dec 2026 | 23–24 Dec |

As of the 11 Dec update, every build must be deployed on mainnet to be judged,
and judges review the mainnet deployment as the final version. If no GNOT
arrives, the DoraHacks page says possible causes include screening score, a
failed deployment, a missing or invalid deployer address, or several builds
sharing one address.

## Current testnet deployment

- Network: Onyx testnet, chain `onyx-1`
- Deployer: `g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql`
- Package: `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`
- Realm: `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop`
- Gnoweb: https://onyx.testnets.gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop
- RPC used by the site: `https://onyx.rpc.onbloc.xyz` (the RPC Adena uses;
  the official Onyx RPC can serve stale data)
- Live site: https://sealed-drop.vercel.app
- Demo video: https://youtu.be/IZNzVF0rKts

See [DEPLOYED.md](DEPLOYED.md) for live stats and transaction identifiers.
Address namespaces need no registration; only the owner of the address can
deploy under it. Named namespaces are not needed for this hackathon.

## Mainnet submission (16 Dec 2026)

`dropkit` and `sealeddrop` were submitted to mainnet from the testnet deployer key and are awaiting GPAS approval. Transactions and status links are in [DEPLOYED.md](DEPLOYED.md). The checklist below is kept for reference.

## Mainnet deployment checklist

Network values: chain ID `gnoland-1`, RPC `https://rpc.gno.land/`,
gnoweb `https://gno.land`.

Before deploying:

- [ ] Confirm the screening GNOT has landed on the testnet deployer address.
- [ ] Freeze the canonical demo story and the helper site URL. Realm Render
      pages hard-code the helper URL, and mainnet package paths are permanent.
- [ ] Fix any realm Render copy before deploying. Mainnet realm code cannot
      be quietly edited afterwards, and judges review mainnet as final.
- [ ] Rewrite the placeholder import `gno.land/p/kane/dropkit` in the realm
      source to the deployer-address namespace:
      `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`.
- [ ] Budget for gas **plus storage deposit**. Deployment locks a storage
      deposit in addition to gas, and package paths are permanent.

Deploy order — package first, realm second:

1. Deploy `dropkit` to
   `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`.
2. Deploy `sealeddrop` to
   `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop`,
   with the import rewritten as above.
3. Open the mainnet realm on https://gno.land and verify home, how-it-works,
   desk, drop, and bounty Render pages.
4. Seed mainnet deliberately: one canonical demo desk, one demo drop, and the
   bounty flow exercised end to end, clearly labelled demo/mock where it is
   mock. Do not recreate QA desks on mainnet.
5. In `web/app.js`, set `deployed: true` for `gnoland-1` (it is listed as
   "coming soon" and cannot be selected until then), redeploy the site, then in
   Settings select Gno.land mainnet (`gnoland-1`) and enter the mainnet realm path. Verify desk lookup and a read-only receipt check before
   switching any default. Keep Onyx testnet selectable for transparency.
6. Ezinne edits the DoraHacks Details top with the Mainnet link and Mainnet
   deployer lines, and saves before 18 Dec 2026, 01:00 UTC.

## Site deployment (Vercel)

- Repository: `comzzy/sealed-drop`, production branch `main`
- Vercel project: `sealed-drop`, team `kane-08c1`
- Build command: `python3 scripts/build-site.py`
- Output directory: `site`
- Install command: none needed
- Preview deployments: enabled for branches and pull requests

Workflow: make site changes on a branch, verify the Vercel preview deployment,
then merge to `main` for production. Do not deploy production manually from an
unreviewed build.

## What not to do

- Do not share a seed phrase or private key with anyone or any AI agent.
- Do not deploy mainnet from a different key than the testnet deployer; the
  screening GNOT is sent to the testnet deployer address, one payment per
  address.
- Do not point the site at a mainnet realm that does not exist yet. Until
  mainnet deployment is live and verified, the site defaults to Onyx testnet
  and the mainnet option is shown as "coming soon" and cannot be selected.
- Do not edit the DoraHacks submission from an AI agent. Ezinne submits and
  edits DoraHacks herself.
