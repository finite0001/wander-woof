

# Round 3: Site Evaluation -- Missing Functionality and Improvements

## Structural Gaps (Missing Features)

### 1. No client-facing messaging portal
Conversations exist in the admin panel, but clients have **no way to view or reply** to messages about their submission. The `conversations` table has RLS for clients (`client_id = auth.uid()`), and `messages` has a client INSERT policy, but there's no UI for it. Clients are told "we'll email you" but there's no inbox on their side.

**Recommendation:** Add a `/my-submissions/:id/messages` page (or embed a message panel in `CustomerResults`) where authenticated clients can see non-internal messages and reply. This completes the two-way communication loop.

### 2. No profile management page
The `profiles` table exists but there's no UI for users to view or update their profile (name, phone, email). Users can't even see what name is on file.

**Recommendation:** Add a `/profile` page linked from the user dropdown menu with a simple form to edit name, phone. Also fix: profiles table has no INSERT RLS policy -- new users can't create their own profile row. Add a trigger on `auth.users` insert or an INSERT policy.

### 3. No auto-ticket creation on submission
Tickets are fully manual -- admin must create them by hand in the Tickets page. When a new submission arrives, there's no automatic ticket generated for it.

**Recommendation:** Add a database trigger or hook that auto-creates a ticket when a new submission is inserted, pre-populating client_name, pet_name, destination_country, travel_date from the submission.

### 4. No notification system for clients
When an admin changes a submission status (new → in_review → completed) or sends a message, the client has no way of knowing unless they manually check. There are no email notifications, no in-app notification bell.

**Recommendation:** Add an in-app notification system: a `notifications` table, a bell icon in the header with unread count, and a dropdown showing recent activity. This is the foundation before wiring up actual email delivery later.

### 5. `/results` page is publicly accessible without auth
`CustomerResults` at `/results` is not wrapped in `ProtectedRoute`. Anyone with a submission ID can view compliance details, medical data, and action items. This leaks sensitive pet health and owner information.

**Recommendation:** Wrap `/results` in `ProtectedRoute` so only authenticated users can access it.

---

## Improvements to Existing Features

### 6. Mock data still mixed into production dashboards
`ReviewDashboard` and `UnifiedDashboard` both merge mock submissions with real database data (`mockSubmissions` array). This means admins always see fake demo data alongside real submissions, which is confusing and unprofessional.

**Recommendation:** Remove mock data merging from both dashboards. Show only real submissions from the database. If the database is empty, show an empty state instead.

### 7. Conversations don't link back to the submission detail
In `ConversationsPage`, clicking a conversation goes to `/comms/:id` but there's no link from the conversation detail back to the submission in `ReviewDashboard` or `UnifiedDashboard`. The admin has to manually navigate.

**Recommendation:** Add a "View Submission" link in `ConversationDetailPage` that links to `/unified?id={submission_id}`.

### 8. Ticket form doesn't auto-populate from submissions
When creating a ticket in `TicketsPage`, the admin manually types client_name, client_email, pet_name. There's a `submission_id` field but selecting a submission doesn't fill the other fields.

**Recommendation:** Add a submission selector dropdown that auto-fills client_name, email, pet_name, destination_country, and travel_date when a submission is selected.

### 9. Campaigns page has no recipient selection mechanism
`CampaignsPage` has the campaign form but the recipient selection is a basic list of submissions. There's no filtering by country, status, or travel date range as the plan specified.

**Recommendation:** Add filter controls (country dropdown, status filter, travel date range picker) to the recipient selection step of campaign creation.

### 10. Services page SEO description still says "30+ countries"
`Services.tsx` line 12 still has `"30+ countries"` in the SEO meta description, which was part of the plan but the body text may also need updating to be consistent with the actual count (~33).

**Recommendation:** Update the SEO description and body text references to use the accurate country count.

---

## Implementation Plan

### Step 1: Add client messaging portal
Create a message thread component embedded in `CustomerResults.tsx` (or a new `/my-messages/:submissionId` route). Show non-internal messages, allow client to reply. Uses existing `messages` RLS policies.

### Step 2: Add profile page and fix INSERT policy
- Create `/profile` page with name/phone/email edit form
- Add INSERT RLS policy: `auth.uid() = user_id`
- Add a database trigger on auth.users insert to auto-create a profile row
- Add "My Profile" link to user dropdown

### Step 3: Auto-create ticket on new submission
Add a database trigger `AFTER INSERT ON submissions` that creates a row in `tickets` with status OPEN, type HEALTH_CERT, and fields populated from the submission.

### Step 4: Add in-app notifications
- Create `notifications` table (user_id, title, body, link, is_read, created_at)
- Add RLS: users see their own notifications
- Add a bell icon with unread count badge in the Header
- Create notification entries via triggers when: submission status changes, new message sent to client

### Step 5: Protect `/results` route
Wrap the `/results` route in `<ProtectedRoute>` in `App.tsx`.

### Step 6: Remove mock data from production dashboards
Remove `mockSubmissions` imports and merging logic from `ReviewDashboard.tsx` and `UnifiedDashboard.tsx`. Add empty states when no submissions exist.

### Step 7: Add submission link in ConversationDetailPage
Add a "View Submission" button that links to `/unified?id={submission_id}` when `conversation.submission_id` exists.

### Step 8: Auto-populate ticket form from submission
Add a submission selector dropdown to `TicketForm` that fetches submissions and auto-fills related fields on selection.

### Step 9: Add campaign recipient filtering
Add country, status, and date range filters to the campaign recipient selection UI in `CampaignsPage`.

### Step 10: Fix Services page country references
Update "30+ countries" in Services.tsx SEO description and body text to match actual count.

### Technical Details
- **Database migrations:** 3 (notifications table + RLS, profiles INSERT policy + trigger, auto-ticket trigger)
- **New files:** Profile page, notification components, client message thread
- **Modified files:** `App.tsx`, `Header.tsx`, `ReviewDashboard.tsx`, `UnifiedDashboard.tsx`, `ConversationDetailPage.tsx`, `TicketsPage.tsx`, `CampaignsPage.tsx`, `Services.tsx`, `CustomerResults.tsx`
- No new dependencies needed

