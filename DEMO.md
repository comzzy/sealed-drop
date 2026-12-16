# Demo

Demo video: https://youtu.be/IZNzVF0rKts

## Story

Four months of work. No pay. Ada has the payroll file that proves it, but
sending it the normal way could get it called fake, or traced back to her.

1. **Journalist opens a desk.** Tunde, a Lagos labour reporter, makes his desk
   key in the browser — the private key never leaves his device — registers
   the desk, and posts a bounty. The realm holds the money, not Tunde.
2. **Source locks and files a drop.** Ada uses a fresh account, locks the
   payroll file in her browser so only Tunde's desk can open it, creates a
   secret tied to a separate payout account, uploads the encrypted file, and
   files the drop on-chain. The chain timestamps it and issues a receipt.
3. **Journalist unlocks, verifies, and awards.** Tunde unlocks the drop with
   his desk key, checks the file against the receipt, marks it verified in
   public, and awards the bounty.
4. **Source claims from a different account.** Ada switches to her payout
   account, reveals her secret, and claims. She got paid, and she was never
   exposed.

Anyone can then check the file against the receipt with no wallet. Change one
byte, and it no longer matches.

Honest limits: pseudonymous, not untraceable. A receipt proves the file is
unchanged, not that the leak is true — the journalist still confirms
authenticity.

## Try it on mainnet

The same flow is live on Gno.land mainnet as desk `lagos-labour`, drop #1
(verified) and bounty #1 (paid, 1 GNOT):

- Desk: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:desk/lagos-labour
- Drop #1: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:drop/1
- Bounty #1: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:bounty/1
- How it works: https://gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop:how

On the site, **Load example desk** loads `lagos-labour`, and **Verify example
file** checks the drop #1 file against its receipt.

Live site: https://sealed-drop.vercel.app
GitHub: https://github.com/comzzy/sealed-drop
