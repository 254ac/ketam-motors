# KETAM MOTORS — launch readiness

Last reviewed: 22 December 2026

## Changes applied in code

- Official contact number set to **+254 796 710 100** for WhatsApp enquiries and direct calls.
- Added HTTP Strict Transport Security (HSTS), alongside the existing anti-framing, MIME-sniffing, referrer and permissions headers.
- Mobile breakpoints are present in the shared stylesheet for the homepage and the admin/dealer experiences.
- Buyer contact details remain admin-only. Dealers use the limited `dealer_enquiry_summaries()` function and do not receive buyer names, phone numbers, email addresses or messages.
- Dealer verification is protected by a database trigger; dealer accounts cannot approve themselves.
- Commission, payment history and dealer agreement records have admin-only row-level policies.
- Public vehicle reads are limited to active listings from verified dealers. Public enquiry and car-request forms are insert-only from the visitor's perspective.

## Automated database backup

The repository includes `.github/workflows/nightly-db-backup.yml`. It exports the application's `public` schema nightly, encrypts the dump with GPG/AES-256, and stores the encrypted artifact for 30 days.

**One-time owner setup required before backups can run:**

1. In Supabase, open Project Settings → Database → Connection string. Choose the **Session pooler** connection string and include `sslmode=require`. Do not use the transaction pooler for `pg_dump`.
2. In GitHub, open this repository → Settings → Secrets and variables → Actions → New repository secret.
3. Add `KETAM_DATABASE_URL` with that connection string.
4. Add `KETAM_BACKUP_ENCRYPTION_PASSWORD` with a long, unique password. Keep a separate copy somewhere safe; without it, encrypted backups cannot be restored.
5. Open Actions → KETAM encrypted database backup → Run workflow. Confirm it completes and that the uploaded artifact ends in `.gpg`.

The workflow backs up database objects and data in the `public` schema. It does **not** back up the actual files inside Supabase Storage buckets. Keep a separate copy of important dealer compliance documents and vehicle media. Do not put database passwords, publishable keys or secret/service-role keys in this repository or in chat.

To decrypt a downloaded artifact on a trusted computer:
```bash
gpg --output ketam-public.dump --decrypt ketam-public.dump.gpg
``
GPG will prompt for the backup encryption password. Restore only into a separate test project first.

Supabase Free projects do not include automatic daily database backups; manual exports are required unless the project is upgraded. See the official [Free-plan backup guidance](https://supabase.com/kb/faqs/platform/free-plan-backups) and [backup documentation](https://supabase.com/docs/guides/platform/backups).

## Final owner acceptance tests

Run these with real test accounts and a test listing before advertising the marketplace:

- [ ] On Android, open the homepage and verify menu, filters, vehicle cards, photos and WhatsApp contact.
- [ ] Open a vehicle, submit a test enquiry, and confirm the admin receives it.
- [ ] Submit a request-a-car form and confirm it appears in Admin → Requests.
- [ ] Sign in as a dealer and verify that only that dealer's listings and safe enquiry summaries are visible. Confirm no buyer contact details are shown.
- [ ] Confirm a dealer cannot self-verify, approve a listing, read another dealer's data, or access admin pages.
- [ ] Sign in as admin and test dealer verification, listing approval, viewing/inspection updates, commission recording and partial payments.
- [ ] Confirm dealer agreements are recorded with the correct commission terms and a separately signed copy is retained securely.
- [ ] Test the WhatsApp reminder and confirm it opens a draft rather than sending automatically.
- [ ] Run the encrypted backup workflow and verify the artifact exists.
- [ ] Test one backup restore in a separate Supabase project before relying on the backup process.

## Business and legal launch conditions

- Obtain signed dealer agreements before accepting live inventory. The register in the admin dashboard records agreement metadata; it is not an e-signature service and does not itself store a signed agreement file.
- Have a Kenyan advocate review the dealer agreement, non-circumvention clause, commission trigger, referral protection period, cancellation terms and dispute process.
- Keep clear written buyer disclosures: KETAM introduces buyers to dealers; buyers pay dealers directly; independent inspection and official ownership/document checks remain important.
- Confirm the real vehicle, dealer authority to sell, location, photos and document readiness before approving each listing. Do not promise accident-free history, mileage accuracy or guaranteed ownership.
- Assign a named person to monitor new enquiries daily and maintain the referral/commission register.

## Review limitations

The repository and migration policies were reviewed, and the application changes were committed. A full live penetration test, actual phone-device acceptance test, Supabase backup restore, and legal review cannot be truthfully marked complete from code inspection alone. Vercel's runtime/security review endpoints were not available to this session, so no claim is made that those external scans passed.
