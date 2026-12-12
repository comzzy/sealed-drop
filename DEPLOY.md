# Deploying Sealed Drop

Hackathon rule (11 Dec 2026): builds must be live on **mainnet** (`gnoland-1`) to be judged. Free mainnet GNOT goes to the **address that deployed the build on testnet**, for builds that pass GPAS and screening by **16 Dec 2026 01:00 UTC** (02:00 Lagos). Deploy on mainnet with the **same key** as testnet. Final deadline: 18 Dec 2026 01:00 UTC (02:00 Lagos).

## Paths

Address namespaces need no registration; only the owner of the address can deploy under it:

```
gno.land/p/<your g1 address>/dropkit
gno.land/r/<your g1 address>/sealeddrop
```

Named namespaces (`gno.land/r/<name>/...`) need a name registered at `r/sys/namereg/v0` first, and v0 names must look like `nym-<5-13 letters><3 digits>` (e.g. `nym-sealedrop123`). Not worth it for the hackathon; address paths are fine.

Order: `dropkit` first, then `sealeddrop` (it imports `dropkit`). On Onyx, a new package is parked until GPAS approves it; check `https://gpas.latest.testnets.gno.land` by exact path before deploying the realm. Resubmitting identical content is silently dropped.

Cost: gas is 1 ugnot per 1000 gas, plus a storage deposit of about 100 ugnot per byte stored. The two packages are about 32 KB of source, so expect a few GNOT locked as deposit, plus fees.

## Option A: from Kane's phone with Adena (recommended, keeps the GNOT on Kane's key)

1. Open https://sealed-drop.vercel.app in the same mobile browser where Adena works. Tap **Deploy**.
2. Pick **Onyx testnet**, tap **Connect Adena**.
   - If the Adena **extension** is injected in that browser (`window.adena`), it connects directly.
   - Otherwise the page opens **Adena Mobile** through its deep link (`adena://request`, protocol v1), and Adena sends you back with your address.
3. Tap **1. Deploy dropkit**, approve. Wait for GPAS to enable it.
4. Tap **2. Deploy sealeddrop**, approve. The page rewrites `gno.land/p/kane/...` and `gno.land/r/kane/...` to your address before signing, and sets the realm path in Settings.
5. Repeat with **Mainnet** once the GNOT arrives.

Limits to know: the Adena Mobile deep link payload is capped at 64 KiB (base64url); the realm without tests is about 23 KB, so it fits. Test files are left out of the on-chain upload and stay in the repo.

## Option B: gnoweb / Playground

play.gno.land deploys through the Adena extension, but its network list (test12, staging, gnoland-1) does not include Onyx, and extensions do not run in Android Chrome. Not usable on Kane's phone for the testnet step.

## Option C: CLI (gnokey), from any computer

```sh
scripts/set-namespace.sh g1yourAddress
cd gno/p/dropkit
gnokey maketx addpkg -pkgpath gno.land/p/g1yourAddress/dropkit -pkgdir . \
  -gas-fee 60000ugnot -gas-wanted 40000000 -max-deposit 5000000ugnot \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 -broadcast yourkey
cd ../../r/sealeddrop
gnokey maketx addpkg -pkgpath gno.land/r/g1yourAddress/sealeddrop -pkgdir . \
  -gas-fee 60000ugnot -gas-wanted 40000000 -max-deposit 5000000ugnot \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 -broadcast yourkey
```

A box-held key would work too, but then the hackathon GNOT lands on the box key, not on Kane's Adena account, and the key lives on a server.
