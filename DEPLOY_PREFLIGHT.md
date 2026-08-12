# MechaLab FINAL — deployment preflight

## Required
1. Run the COMPLETE `supabase/schema.sql` in Supabase SQL Editor.
2. Create `.env` locally only for local testing. Never commit secret/service-role keys.
3. Vercel variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. In Supabase Auth, set Site URL to the deployed Vercel/custom-domain URL.
5. Give your account Developer access using the SQL in README.

## Test with TWO accounts before sharing the link
Account A:
- registers;
- receives Founder;
- opens Referral page;
- copies `?ref=CODE`.

Account B:
- opens Account A's referral URL;
- registers;
- creates and SAVES the first project.

Back on Account A:
- qualified referrals should increase;
- pending MechaCoins should increase by 100.

Also test:
- save/load project;
- Project Test;
- simulation;
- publish to Community;
- like/comment from the second account;
- Feedback;
- Developer Console.

## Known demo limitations
- Physics is educational/demo-grade, not an engineering-certified solver.
- MechaAI uses demo/local engineering logic unless an external AI provider is configured separately.
- MechaCoins are internal virtual units, not money/crypto.
- Privacy/Terms files in this package are drafts and need legal review before a commercial launch.
