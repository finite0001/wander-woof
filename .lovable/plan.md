

# Round 5: Remaining Improvements

## Issues Found

### 1. Mock data still leaking into production views
Despite Round 3's goal to remove mock data, several components still fall back to `mockExtractedData` and `mockSubmissions`:
- **`CustomerResults.tsx` line 83:** Falls back to `mockSubmissions.find(s => s.id === id)` when no context submission found
- **`UnifiedDashboard.tsx` line 105:** Falls back to `mockExtractedData[submission.id]`
- **`ExtractedDataTab.tsx` line 555:** Falls back to `mockExtractedData[submissionId]`
- **`CertificatePreview.tsx` line 132:** Uses `mockExtractedData[submission.id]` directly
- **`CustomerResults.tsx` line 196:** Uses `mockExtractedData[submissionId]`

These should all use real `extractedData` from the submission only -- no mock fallbacks.

### 2. `MockSubmission` type used everywhere instead of `Submission`
9 files import `MockSubmission` from `mockSubmissions.ts`. The codebase has two parallel type systems: `Submission` (from context) and `MockSubmission` (from mock data). Every dashboard component converts between them with `toMockSubmission()` helper functions. This adds complexity and prevents clean removal of mock data.

**Fix:** Consolidate onto `Submission` type. Move the `getDaysUntilTravel`, `getUrgencyLevel`, and `TravelLogistics` utilities out of `mockSubmissions.ts` into a shared utils file. Update all components to accept `Submission` directly.

### 3. No database trigger for notifications/tickets exists
The migration created the functions `auto_create_ticket_on_submission` and `notify_on_submission_status_change`, but the `<db-triggers>` section shows **"There are no triggers in the database."** The trigger CREATE statements may have failed or were not included. These need to be re-created.

### 4. `/intake` page allows submission without auth but defers check to submit time
The intake form lets unauthenticated users fill out all 4 steps before telling them to log in at submit time (line 149-153). This wastes their time.

**Fix:** Show a banner at the top of the intake form for unauthenticated users: "You'll need to log in or create an account to submit." Keep the form accessible (some users want to explore first) but make the requirement visible upfront.

### 5. `/timeline` route is publicly accessible with no data
`TimelineResults` at `/timeline` tries to read from `location.state` or `localStorage`. If neither exists, it shows a blank page with no guidance. This is a dead-end route.

**Fix:** Show an empty state with a CTA to go to the intake form when no data is available.

### 6. Contact page stores to DB but admin has no UI to view messages
`Contact.tsx` inserts into `contact_messages` table, and the table has admin SELECT/DELETE policies, but there's no admin page to view contact form submissions.

**Fix:** Add a simple "Contact Messages" section accessible from the admin dropdown, showing a list of contact form submissions with date, name, subject, and message preview.

### 7. Signed URLs expire after 1 hour
`storageService.ts` creates signed URLs with `3600` seconds (1 hour). These URLs are stored in `uploaded_files` JSON on the submission row. After an hour, document links break in the admin dashboard. The `SubmissionDetail` component calls `getSignedUrls` but only for files that have a `path`.

**Fix:** Generate fresh signed URLs on-demand when viewing documents instead of storing stale URLs. The `getSignedUrls` call in `SubmissionDetail` already does this partially -- ensure it covers all files and that stale stored URLs are never used directly.

---

## Implementation Plan

### Step 1: Remove all mock data fallbacks
- Remove `mockExtractedData` fallback from `UnifiedDashboard`, `ExtractedDataTab`, `CertificatePreview`, `CustomerResults`
- Remove `mockSubmissions.find()` fallback from `CustomerResults`
- Use only `submission.extractedData` from the database
- Show appropriate empty/pending states when no extracted data exists

### Step 2: Consolidate types -- eliminate MockSubmission
- Move `getDaysUntilTravel`, `getUrgencyLevel`, `TravelLogistics` to `src/utils/submissionHelpers.ts`
- Update all imports in `SubmissionDetail`, `DashboardSidebar`, `CertificatePreview`, `UnifiedDashboard`, `ReviewDashboard`, `CustomerResults`, PDF generators to use `Submission` from context
- Delete the `mockSubmissions` array from `mockSubmissions.ts` (keep only the type temporarily or inline it)

### Step 3: Re-create database triggers
Create a migration to add the missing triggers:
- `on_submission_created` trigger on `submissions` table
- `on_submission_status_change` trigger on `submissions` table
- `on_new_message` trigger on `messages` table

### Step 4: Add auth awareness banner to intake form
Add a subtle info banner below the progress bar in `CustomerIntake.tsx` for unauthenticated users: "Sign in or create an account before submitting" with a link to `/auth`.

### Step 5: Fix `/timeline` empty state
Add an empty state to `TimelineResults.tsx` when no form data is available, with a CTA to start an application.

### Step 6: Add contact messages admin page
- Create `src/pages/ContactMessagesPage.tsx` with a table of contact form submissions
- Add route `/admin/contact-messages` (admin-protected)
- Add link in admin dropdown menu

### Step 7: Fix signed URL expiration
- Update `SubmissionDetail` to always regenerate signed URLs from `path` fields
- Never display the stored `url` field directly; treat it as a cache hint only
- Add a brief loading state while URLs are being refreshed

### Technical Details
- **Database migration:** 1 (triggers only)
- **New files:** `ContactMessagesPage.tsx`, `submissionHelpers.ts`
- **Modified files:** `UnifiedDashboard.tsx`, `ExtractedDataTab.tsx`, `CertificatePreview.tsx`, `CustomerResults.tsx`, `ReviewDashboard.tsx`, `SubmissionDetail.tsx`, `DashboardSidebar.tsx`, `CustomerIntake.tsx`, `TimelineResults.tsx`, `App.tsx`, `Header.tsx`, PDF generators
- **Files to clean up:** `mockSubmissions.ts` (remove mock array), `mockExtractedData.ts` (remove mock data object, keep types)

