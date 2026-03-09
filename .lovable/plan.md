

## UX, UI, and Backend Improvement Pass

After auditing the full codebase, here are the issues found and proposed fixes:

### 1. Type Safety -- Replace `any` types in admin pages

**TicketsPage.tsx**, **CampaignsPage.tsx**, and **TemplatesPage.tsx** all use `any` for form callback types and state setters. This reduces type safety and can mask bugs.

- Define proper interfaces for each form's data shape and replace `(data: any)` with typed parameters.

### 2. Missing `forwardRef` on `Header` component

The `Header` component is rendered as a direct child of pages that sit inside `PageWrapper` (a `motion.div`). It's not wrapped in `forwardRef`, which can cause the same ref warnings seen with the homepage sections. Same applies to the `Header` used across `Contact`, `CustomerIntake`, `MySubmissions`, `ProfilePage`, `Auth`, and other pages -- though since `Header` isn't a direct child of `motion.div` in those cases, the priority is lower. Still worth wrapping for consistency.

### 3. `SubmissionReceived` redirects too aggressively

When a user lands on `/submitted?id=...`, the page checks `getSubmission(id)` and if not found within 1 second, redirects to `/intake`. Since submissions are loaded from the database asynchronously, the 1-second timeout is a race condition. The fix is to wait until `isLoading` is false before redirecting.

### 4. `MySubmissions` doesn't handle the `useEffect` dependency properly

The `fetchSubmissions` function is called inside `useEffect` but isn't in the dependency array (only `user` is). This works but should use `useCallback` or inline the fetch. Also, it should show an error state if the query fails.

### 5. Contact form lacks loading spinner

The contact form submit button shows "Sending..." text but no spinner icon, unlike all other forms in the app. Add a `Loader2` spinner for consistency.

### 6. `extract-medical-records` edge function uses deprecated `serve` import

The function imports from `https://deno.land/std@0.168.0/http/server.ts` (deprecated). Should use `Deno.serve()` like the other edge functions for consistency and future-proofing.

### 7. `monitor-regulations` doesn't validate auth

Unlike `update-scan-schedule`, the `monitor-regulations` function has no authentication check. Anyone can trigger a scan. It should validate the caller is an admin, or at minimum check for a valid JWT.

### 8. Missing error boundary for admin pages

If any admin page component throws during render, the entire app crashes with a white screen. Adding a React error boundary around `AdminLayout` children would gracefully handle this.

---

### Implementation Plan

| # | Task | Files |
|---|------|-------|
| 1 | Fix `SubmissionReceived` race condition | `src/pages/SubmissionReceived.tsx` |
| 2 | Add auth check to `monitor-regulations` edge function | `supabase/functions/monitor-regulations/index.ts` |
| 3 | Update `extract-medical-records` to use `Deno.serve()` | `supabase/functions/extract-medical-records/index.ts` |
| 4 | Add `Loader2` spinner to Contact form submit button | `src/pages/Contact.tsx` |
| 5 | Replace `any` types in `TicketsPage`, `CampaignsPage`, `TemplatesPage` | 3 admin page files |
| 6 | Add error boundary wrapper for admin pages | `src/components/layout/AdminLayout.tsx` |

### Technical Details

**SubmissionReceived fix**: Use `isLoading` from `useSubmissions()` context. Only redirect when `!isLoading && !submission`.

**monitor-regulations auth**: Add JWT extraction and admin role check using the same pattern as `update-scan-schedule` (create user client, verify via `user_roles` table). Falls back to allowing cron invocations (no auth header = service role).

**extract-medical-records**: Replace `import { serve } from "https://deno.land/std@0.168.0/http/server.ts"` and `serve(async (req) => {` with `Deno.serve(async (req) => {`.

**Error boundary**: Add a class-based `ErrorBoundary` component inside `AdminLayout` that catches render errors and shows a recovery UI instead of a white screen.

