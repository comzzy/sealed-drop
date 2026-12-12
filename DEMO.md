# Demo script (about 3 minutes)

**Sealed Drop: anonymous whistleblower drops with on-chain bounties.**

Scenario: **Ada** works at a Lagos garment factory that has not paid wages for four months. She has payroll screenshots proving it. **Tunde** is a labour reporter who runs the `lagos-labour` desk and has posted a bounty for evidence of unpaid wages. Ada wants the story out, wants the reward, and does not want her name anywhere.

Record on a phone (screen recorder), Adena Mobile installed, two Adena accounts: Tunde's, and Ada's fresh *throwaway*. A third fresh account is Ada's *payout* address.

| # | Time | Screen | Say |
|---|---|---|---|
| 1 | 0:00 | gnoweb realm home | "Whistleblowers get ignored, or told their evidence is fake. Sealed Drop gives them an encrypted drop box with a public receipt and a bounty." |
| 2 | 0:15 | Helper page, Desk tab: Generate keypair, Save on this phone | "Tunde, a labour reporter, creates a desk key. The private key never leaves his phone." |
| 3 | 0:30 | Desk tab: handle `lagos-labour`, Sign with Adena, approve | "He registers the desk on Gno.land. Now anyone can encrypt to him." |
| 4 | 0:45 | gnoweb `$help` PostBounty, send 5 GNOT, title "Proof of unpaid wages at Lagos garment factories", 14 days | "He escrows a 5 GNOT bounty in the realm. The realm holds the money, not Tunde." |
| 5 | 1:00 | Switch Adena to Ada's throwaway. Helper page Send tab: desk `lagos-labour`, Fetch key, pick `payroll-jan-apr.pdf`, Encrypt | "Ada picks the desk and encrypts her payroll screenshots right here in the browser. What downloads is unreadable to everyone except Tunde." |
| 6 | 1:20 | Paste payout address, Generate secret + commitment, Download backup | "She commits to a secret tied to a separate payout account. Only that account can ever collect." |
| 7 | 1:35 | Upload `.sdrop` to an IPFS pinning app, paste link, title "Payroll records, Jan to Apr", bounty 1, Sign with Adena | "She uploads the encrypted file and files the drop from her throwaway account." |
| 8 | 1:50 | gnoweb drop page with the receipt block | "The chain timestamps the hash. This receipt proves this exact file existed at this block. Nobody can swap it later." |
| 9 | 2:05 | Switch to Tunde. Desk tab: Decrypt (shows the PDF), Verify tab: MATCH | "Tunde decrypts on his phone and checks the hash matches the receipt." |
| 10 | 2:20 | `VerifyDrop` with note "Payroll matches 3 worker interviews", then `AwardBounty(1, 1)` | "He marks it verified, publicly, and awards the bounty. His track record is on the desk page for everyone to see." |
| 11 | 2:35 | Switch to Ada's payout account. Claim tab: secret, bounty 1, Claim reward. Show balance | "Ada collects from a different account than she submitted from. Anyone who copies the secret can't steal it; the commitment only opens for her payout address." |
| 12 | 2:50 | gnoweb `:how` page, "What is and is not private" | "Honest limits: the submitting account is public on-chain, so use a fresh one. File contents, the secret and the payout account stay private until she chooses." |

Closing line: "Sealed Drop. Encrypted evidence, public receipts, bounties that pay the whistleblower. Live on Gno.land."

## Pre-flight

- Realm deployed, helper page Settings tab set to the realm path and network.
- Tunde's account funded (bounty + fees). Ada's throwaway funded with a little GNOT for fees only, ideally from a faucet, not from an account in her name.
- Have `payroll-jan-apr.pdf` (a mock) ready. Never use real personal data in the demo.
- Timings are for a single take; cut waits for wallet confirmations.
