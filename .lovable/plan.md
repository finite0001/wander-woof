

# Round 2: Site Evaluation -- Bugs, Inconsistencies, and Enhancements

## Bugs and Data Mismatches

### 1. Pricing page lists countries not in DESTINATION_COUNTRIES
`Pricing.tsx` Tier 1 includes Netherlands, Belgium, Austria, Greece, Sweden, Denmark, Switzerland. Tier 2 includes Thailand, South Korea, Taiwan, Hong Kong, Israel, UAE, South Africa. **None of these are selectable in the intake form.** Customers see a country on the pricing page, click "Submit a Case," and can't select it. Two options: add these countries to the system, or remove them from Pricing.

**Recommendation:** Add all missing countries to `DESTINATION_COUNTRIES`, `countryRequirements.ts`, `CountriesSection.tsx`, and `AddSourceDialog.tsx` so the pricing page is accurate. This brings the count to ~33 countries.

### 2. "30+ countries" claims still present in 3 files
`Services.tsx` SEO description, body text (lines 31, 119, 253), `TestimonialsSection.tsx` (line 44), and `StructuredData.tsx` (line 134) all say "30+ countries." After fix #1, this will be accurate. But `HeroSection.tsx` says "18" which will need updating too.

### 3. Contact page form doesn't persist to database
`Contact.tsx` line 68: `await new Promise(resolve => setTimeout(resolve, 1500))` -- the contact form is a fake submit with a `setTimeout`. Messages are lost. Should save to a `contact_messages` table.

### 4. Contact page email mismatch
`Contact.tsx` shows `hello@wanderwoof.com` but `SubmissionReceived.tsx` shows `susan@wanderwoof.com`. Pick one and be consistent.

### 5. CustomerResults "Download PDF" button is a no-op
`handleDownload` (line 318-320) just shows a toast saying "Generating PDF..." but never generates anything. The `pdfCertificateGenerator.ts` utility exists but isn't wired up.

### 6. Notes state not synced when switching submissions
In `SubmissionDetail.tsx`, `notes` state is initialized from `submission.notes` on first render but never re-synced when `submission` prop changes (selecting a different submission in sidebar). Old notes from the previous submission will show.

### 7. Footer missing copyright year
The footer has no copyright notice or year.

---

## Enhancements

### 8. Services page should link dynamically to actual country count
Replace hardcoded "30+" with a dynamic reference or at least keep it consistent.

### 9. Contact form should save to database
Create a `contact_messages` table and persist form submissions so they're not lost.

---

## Implementation Plan

### Step 1: Add missing countries to DESTINATION_COUNTRIES and supporting files
Add Netherlands, Belgium, Austria, Greece, Sweden, Denmark, Switzerland, Thailand, South Korea, Taiwan, Hong Kong, Israel, UAE, South Africa to:
- `src/types/intake.ts` (DESTINATION_COUNTRIES)
- `src/data/countryRequirements.ts` (compliance data)
- `src/components/home/CountriesSection.tsx` (homepage display)
- `src/components/monitor/AddSourceDialog.tsx` (monitor dropdown)

This brings total to ~32 countries.

### Step 2: Update all country count references
- `HeroSection.tsx`: "18" → dynamic or "30+"
- `Services.tsx`: Already says "30+" -- leave as-is or make exact
- `TestimonialsSection.tsx`: Already says "30+" -- fine
- `StructuredData.tsx`: Already says "30+" -- fine

### Step 3: Fix Contact page email consistency
Change `SubmissionReceived.tsx` email from `susan@wanderwoof.com` to `hello@wanderwoof.com` to match the Contact page.

### Step 4: Wire up PDF download on CustomerResults
Import `generateDashboardPdf` (or the certificate generator) in `CustomerResults.tsx` and call it in `handleDownload`.

### Step 5: Fix notes state sync in SubmissionDetail
Add a `useEffect` that resets `notes` state when `submission.id` changes.

### Step 6: Create contact_messages table and persist contact form
- Database migration: create `contact_messages` table (name, email, phone, practice, subject, message, created_at)
- Update `Contact.tsx` to insert into the table instead of faking a timeout

### Step 7: Add copyright year to Footer
Add `© {new Date().getFullYear()} Wanderwoof Pet Travel` to the footer.

### Step 8: Add regulation monitoring sources for new countries
Insert monitoring source rows for the ~14 newly added countries.

### Technical Details
- Files modified: `intake.ts`, `countryRequirements.ts`, `CountriesSection.tsx`, `AddSourceDialog.tsx`, `HeroSection.tsx`, `Services.tsx`, `SubmissionReceived.tsx`, `CustomerResults.tsx`, `SubmissionDetail.tsx`, `Contact.tsx`, `Footer.tsx`
- 1 database migration: `contact_messages` table + 1 migration for regulation sources
- No new dependencies

