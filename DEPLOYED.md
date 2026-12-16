# Live deployment (Gno.land mainnet, chain gnoland-1)

Last checked: 16 Dec 2026.

Deployer: `g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql`

- Package: `gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit`
  (tx `ajEySBiUZKxLl9E1qDS1vcPglxY2vbTVKbwZJa6wORk=`, block 2325247)
- Realm: `gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop`
  (tx `jkT18OpQREzFaZPxLAH4vDTsRmZm1q3ettKXzGAZWjo=`, block 2325272)
- Gnoweb: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop
- Package page: https://gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit
- RPC: `https://rpc.gno.land`
- Live site: https://sealed-drop.vercel.app
- Demo video: https://youtu.be/IZNzVF0rKts
- GitHub: https://github.com/comzzy/sealed-drop

## GPAS package check

Both packages passed and are live, as shown by the GPAS mainnet checker:

- [`dropkit`](https://gpas.gno.land/?path=gno.land/p/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/dropkit) — passed, verdict 2026-12-16T11:56:43Z
- [`sealeddrop`](https://gpas.gno.land/?path=gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop) — passed, verdict 2026-12-16T12:56:52Z

## Demo objects on mainnet

| Object | State | Page |
|---|---|---|
| Desk `lagos-labour` | 1 drop, 1 verified | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:desk/lagos-labour |
| Drop #1 "Payroll records, Jan to Apr (demo)" | Verified; source proven by the payout account | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:drop/1 |
| Bounty #1 "Proof of unpaid wages at Lagos garment factories" | 1 GNOT, paid, winning drop #1 | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:bounty/1 |
| How it works | | https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:how |

Drop #1 receipt: content sha256 `19e9ef0bb718d0b4a04ffbbf0bc2348060b4dfc2d4389c3e05f841311fa5a722`, file https://sealed-drop.vercel.app/demo/demo-drop.sdrop. The site's "Verify example file" button checks this file against this receipt.

### Transactions (16 Dec 2026)

| Step | Transaction |
|---|---|
| Fund throwaway source account (1.5 GNOT) | `pNuowNN0uTT8c1BFKZlgNw3b/mL3NgtmABOcrYhdaQM=` |
| Fund payout account (0.2 GNOT) | `64ZRH67NcEsZ7KqHIPTpOJnpDci5ebsBglHj2548erc=` |
| RegisterDesk `lagos-labour` | `d/HHLe2eX5NrwgPRhe2VOIzjbig5LFjU/meqQ/dMIoU=` |
| PostBounty #1 (1 GNOT) | `t0KMsE1L6MPqNCemZWlOkmoRKqctORueNmjSsalnw4Q=` |
| SubmitDrop #1 (throwaway source account) | `Cgc3XpJ5e0XiPxOIbA37Kl1Y2JsDSfRPsY0/+3obUmY=` |
| VerifyDrop #1 | `OjlvWujqpsJW5u4OVfGQkyL79VpMiVM5wzbQWEr1vW0=` |
| AwardBounty #1 → drop #1 | `49SOx4FzlSGtcPRzPwGXu7M0XBBiOrQtnhYmmkzjdr4=` |
| ClaimReward #1 (payout account) | `gJbcei72bwGyqakZALsnqWyiorSiI6DiLwM7hLnc1YM=` |

## Live stats (16 Dec 2026)

**1 desk | 1 drop | 1 bounty | 0 GNOT escrowed | 1 GNOT paid to sources**
