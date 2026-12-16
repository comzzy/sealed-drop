# Sealed Drop — deployment runbook

Owner and deployer: Ezinne Agwu (`comzzy`).
Signing rule: Ezinne signs every transaction herself, in Adena or gnokey.
Never share a seed phrase or private key with anyone or any AI agent, in chat,
in a file, or in a vault. No step in this runbook requires sharing a key.

## Mainnet deployment

Network values: chain ID `gnoland-1`, RPC `https://rpc.gno.land`,
gnoweb `https://gno.land`.

Sealed Drop is deployed on Gno.land mainnet from the deployer address
`g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql`:

- Package: `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`
- Realm: `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop`
- Gnoweb: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop

Both packages passed the GPAS check and are live. Transactions, demo objects,
and GPAS links are in [DEPLOYED.md](DEPLOYED.md).

Deploy order, if the packages ever need to be deployed again under a new path:

1. Rewrite the placeholder import `gno.land/p/kane/dropkit` in the realm source
   to the deployer-address namespace,
   `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`.
2. Deploy `dropkit`, then `sealeddrop`.
3. Mainnet keeps new packages inactive until GPAS enables them. Check with
   `gnokey query vm/qpkgmeta_json -data <path> -remote https://rpc.gno.land:443`.
4. Budget for gas plus storage deposit. Package paths are permanent.

The site uses Gno.land mainnet only.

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
- Do not edit the DoraHacks submission from an AI agent. Ezinne submits and
  edits DoraHacks herself.
