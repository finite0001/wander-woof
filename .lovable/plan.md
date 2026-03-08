

# Site Evaluation: Bugs, Issues, and Enhancements

## Bugs and Issues Found

### 1. CountriesSection is out of sync with DESTINATION_COUNTRIES
The homepage `CountriesSection.tsx` displays countries like Netherlands, Brazil, and South Korea that are **not** in `DESTINATION_COUNTRIES` (intake form). Conversely, countries that ARE supported (Ireland, China, Philippines, Portugal, Finland, Norway) are missing from the homepage display. This is misleading -- customers see countries they can't select, and don't see countries they can.

### 2. MySubmissions status types are mismatched
`MySubmissions.tsx` defines statuses `pending_info`, `approved`, `rejected` in its `statusConfig`, but the database enum `submission_status` only has `new`, `in_review`, `completed`. If a submission has status `completed`, it won't match any key and will crash with an undefined access on `status.label`.

### 3. Save Progress never restores
`CustomerIntake.tsx` saves draft to localStorage in `handleSaveProgress`, but there is no `useEffect` to restore it on mount. The feature is broken -- users click "Save Progress," return later, and find a blank form.

### 4. Intake form doesn't require auth, but submissions table requires `owner_user_id`
The `/intake` route is not wrapped in `ProtectedRoute`. A non-authenticated user can fill the form, but `addSubmission` sets `owner_user_id: currentUser?.id || null`. The RLS INSERT policy requires `auth.uid() = owner_user_id`, so unauthenticated submissions will fail silently at the database level.

### 5. Notes not persisted in SubmissionDetail
`handleAddNote` in `SubmissionDetail.tsx` (line 221-226) only updates local state (`setNotes`). It doesn't call `addNote` from the context, so notes are lost on page refresh.

### 6. Auth signup may auto-confirm without email verification
The `handleSignup` in `Auth.tsx` navigates to `/` immediately on success (line 143), but if email confirmation is required, the user won't have a session yet. There's no messaging about checking email.

### 7. HeroSection claims "30+ Destination Countries" but only 18 exist
The hero badge says "30+ Destination Countries" but `DESTINATION_COUNTRIES` has only 18 entries.

---

## Enhancements

### 8. Add password reset flow
The Auth page has no "Forgot Password" link. Users who forget their password have no recovery path.

### 9. Mobile Regulation Monitor link missing from mobile nav
The mobile hamburger menu shows "Admin Dashboard" for admins but not "Regulation Monitor."

---

## Implementation Plan

### Step 1: Fix CountriesSection to match supported countries
Update `CountriesSection.tsx` to display all 18 countries from `DESTINATION_COUNTRIES` with correct flags and complexity tiers. Remove unsupported countries (Netherlands, Brazil, South Korea) or add them to the system entirely. Update hero text from "30+" to "18" or a more accurate claim.

### Step 2: Fix MySubmissions status mapping
Update `statusConfig` in `MySubmissions.tsx` to match the actual database enum: `new`, `in_review`, `completed`. Remove `pending_info`, `approved`, `rejected`.

### Step 3: Restore saved draft on intake form mount
Add a `useEffect` in `CustomerIntake.tsx` that checks localStorage for `wanderwoof_intake_draft`, parses it, and calls `form.reset()` with restored values + sets `currentStep`. Show a toast: "Draft restored from [date]."

### Step 4: Require auth before intake submission
Either wrap `/intake` in `ProtectedRoute` or prompt login before form submission. The cleaner approach: keep the form accessible but require auth at submission time -- redirect to `/auth` with a return URL state if not logged in when they click Submit.

### Step 5: Wire up notes persistence in SubmissionDetail
Call the context's `addNote(submission.id, newNote)` instead of only updating local state.

### Step 6: Fix signup flow messaging
After signup, show a message about checking email for verification instead of navigating to `/`. Only navigate if session exists.

### Step 7: Update hero country count
Change "30+ Destination Countries" to "18 Destination Countries" or just "Multiple Destination Countries."

### Step 8: Add Forgot Password link and flow
Add a "Forgot Password?" link on the login tab that triggers `supabase.auth.resetPasswordForEmail()`.

### Step 9: Add Regulation Monitor to mobile nav
Add the Regulation Monitor link to the mobile menu for admin users, matching the desktop dropdown.

### Technical Details
- Files modified: `CountriesSection.tsx`, `MySubmissions.tsx`, `CustomerIntake.tsx`, `SubmissionDetail.tsx`, `Auth.tsx`, `HeroSection.tsx`, `Header.tsx`
- No database migrations needed
- No new dependencies

