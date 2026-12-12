# Live deployment (Onyx testnet, chain onyx-1)

Last checked: 12 Dec 2026.

Deployer: `g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql`

- Package: `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`
  (tx `rxbn1s2kWTKK9rLMjApz+tQrp7lAqtPozjFOy0dJ/Wo=`)
- Realm: `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop`
  (tx `wjiznbSdeWU3ylhmpJqLguoLZb9iR/1KmtHXbxsJI7c=`)
- Gnoweb: https://onyx.testnets.gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop
- Package page: https://onyx.testnets.gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit
- RPC that works for Onyx (the one Adena uses): `https://onyx.rpc.onbloc.xyz`
- Live site: https://sealed-drop.vercel.app
- Demo video: https://youtu.be/IZNzVF0rKts
- GitHub: https://github.com/comzzy/sealed-drop

## GPAS package check

Passed for both deployed packages, as shown by the GPAS Onyx checker on
12 Dec 2026:

- [`dropkit`](https://gpas.onyx.testnets.gno.land/?path=gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit) — passed, verdict 2026-12-12T03:31:32Z
- [`sealeddrop`](https://gpas.onyx.testnets.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop) — passed, verdict 2026-12-12T03:32:32Z

## Live stats (12 Dec 2026, after the end-to-end recheck)

**5 desks | 5 drops | 5 bounties | 1 GNOT escrowed | 7 GNOT paid to sources**

The site's home page reads these figures live from the realm.

### Desks

| Desk | State |
|---|---|
| `lagos-labour` | Earlier demo desk; drop #1 verified, bounty #1 paid, bounty #2 open |
| `tunde-labour` | Canonical demo desk in the video; drop #4 verified, bounty #4 paid |
| `qa-desk-1212` | QA desk; one verified drop, one rejected drop |
| `lagos-wages` | Empty desk, no drops yet |
| `e2e-check-1212` | End-to-end recheck desk (throwaway); drop #5 verified, bounty #5 paid |

### Drops

| Drop | Desk | State |
|---|---|---|
| #1 Payroll records, Jan to Apr (demo) | `lagos-labour` | Verified — earlier demo history |
| #2 QA: payroll records Jan-Apr | `qa-desk-1212` | Verified — QA |
| #3 QA: second drop (rejection test) | `qa-desk-1212` | Rejected — public reason on-chain |
| #4 Payroll records, Jan to Apr | `tunde-labour` | Verified — canonical demo climax |
| #5 E2E check drop | `e2e-check-1212` | Verified — end-to-end recheck |

### Bounties

| Bounty | State |
|---|---|
| #1 | 2 GNOT, paid |
| #2 | 1 GNOT, open until 2027-01-11 — accounts for the 1 GNOT escrowed stat |
| #3 | 2 GNOT, paid — QA |
| #4 | 2 GNOT, paid to the source payout account; demo balance 0.30 → 2.27 GNOT |
| #5 | 1 GNOT, paid — end-to-end recheck |

## Mainnet status

Not deployed yet. Sealed Drop was submitted on DoraHacks on 12 Dec 2026 for
screening. If it passes, mainnet GNOT is sent to the testnet deployer address
above, and mainnet deployment uses the same key. See [DEPLOY.md](DEPLOY.md)
for the sequence, dates, and checklist. The site defaults to Onyx testnet
until the mainnet realm is live and verified.
