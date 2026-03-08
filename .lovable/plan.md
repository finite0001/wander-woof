

# Import VET Connect Hub Communications into Wanderwoof

## Overview
Bring all four communication features from VET Connect Hub into Wanderwoof, adapted for the pet travel context. Messages will be logged to the database (not sent externally) as a foundation that can later be wired to real SMS/email delivery.

## Database Schema (6 new tables)

```text
conversations
├── id (uuid)
├── submission_id (text, FK → submissions.id)
├── client_id (uuid, FK → profiles.user_id)
├── assigned_to_id (uuid, nullable)
├── status (text: ACTIVE | ARCHIVED)
├── is_read (boolean)
├── priority (text: URGENT | NORMAL | LOW)
├── last_message_at (timestamptz)
└── created_at / updated_at

messages
├── id (uuid)
├── conversation_id (uuid, FK → conversations.id)
├── type (text: SMS | EMAIL | NOTE)
├── sender_type (text: STAFF | CLIENT)
├── content (text)
├── is_internal (boolean)
├── email_subject (text, nullable)
└── created_at

message_templates
├── id (uuid)
├── title (text)
├── content (text)
├── category (text)
├── channel (text: SMS | EMAIL)
├── created_by (uuid)
└── created_at / updated_at

tickets
├── id (uuid)
├── submission_id (text, nullable)
├── status (text: OPEN | IN_REVIEW | READY | CLOSED)
├── ticket_type (text: HEALTH_CERT | DOCUMENT_ISSUE | COMPLIANCE | GENERAL)
├── client_name (text)
├── client_email (text)
├── pet_name (text)
├── destination_country (text, nullable)
├── travel_date (timestamptz, nullable)
├── assigned_to_id (uuid, nullable)
├── priority (text: URGENT | NORMAL | LOW)
├── notes (text, nullable)
├── dvm_review_needed (boolean)
└── created_at / updated_at

campaigns
├── id (uuid)
├── name (text)
├── message_content (text)
├── channel (text: SMS | EMAIL)
├── status (text: DRAFT | SCHEDULED | SENDING | COMPLETED)
├── total_recipients (int)
├── sent_count (int)
├── failed_count (int)
├── created_by (uuid)
└── created_at / updated_at

campaign_recipients
├── id (uuid)
├── campaign_id (uuid, FK → campaigns.id)
├── submission_id (text, FK → submissions.id)
├── status (text: PENDING | SENT | FAILED)
└── sent_at (timestamptz, nullable)
```

All tables will have RLS policies: admin-only for management, client users can view their own conversations/messages.

Realtime will be enabled on `messages` and `conversations` for live updates.

## Pages & Routes (5 new pages, all admin-protected)

| Route | Page | Description |
|-------|------|-------------|
| `/comms` | ConversationsPage | List of all client conversations, filterable by channel/priority/status |
| `/comms/:id` | ConversationDetailPage | Message timeline, reply composer (SMS/Email/Note tabs), template selector |
| `/comms/templates` | TemplatesPage | CRUD for message templates with placeholders (`{{client_name}}`, `{{pet_name}}`, `{{country}}`) |
| `/comms/tickets` | TicketsPage | Task queue with status tabs (Open, In Review, Ready, Closed) |
| `/comms/campaigns` | CampaignsPage | Create/manage bulk message campaigns, select recipients by country/status |

## Components (adapted from VET Connect Hub)

**Conversations:**
- `ConversationListItem` -- submission-linked conversation cards with pet name, country, priority badge
- `MessageTimeline` -- chronological message display with channel indicators (SMS/Email/Note styling)
- `ReplyComposer` -- channel tabs (SMS/Email/Note), template selector integration, character count for SMS
- `NewConversationSheet` -- create conversation linked to a submission
- `SmartReplySuggestions` -- (placeholder for future AI integration)

**Templates:**
- `TemplateManager` -- grouped by category (Document Request, Status Update, Compliance, Follow-Up)
- `TemplateSelector` -- inline picker within ReplyComposer, inserts template with placeholder substitution

**Tickets:**
- `TicketForm` -- create tickets linked to submissions with type, priority, assignment
- `TicketListItem` -- cards with type icon, status badge, time since creation
- `TicketActionsPanel` -- status transitions, assignment, notes

**Campaigns:**
- `CampaignForm` -- name, message content, channel, recipient filtering
- `CampaignList` -- status, recipient count, sent/failed counts
- `RecipientSelector` -- filter submissions by country, status, travel date range

## Navigation Updates

Add a "Communications" section to the admin sidebar/header with sub-links:
- Inbox (conversations)
- Tickets
- Templates
- Campaigns

## Hooks (7 new hooks)

- `use-conversations.ts` -- CRUD + realtime subscriptions
- `use-messages.ts` -- fetch/send messages per conversation
- `use-templates.ts` -- CRUD for message templates
- `use-tickets.ts` -- CRUD with queue filtering
- `use-campaigns.ts` -- CRUD + recipient management
- `use-unread-count.ts` -- badge counts for nav
- `use-realtime-comms.ts` -- realtime channel subscriptions

## Key Adaptations from VET Connect

- **No Twilio/Resend** -- all messages logged to DB, marked as "LOGGED" delivery status
- **Submission-linked** -- conversations tied to submissions instead of generic clients
- **Pet travel context** -- ticket types are Health Cert, Document Issue, Compliance, General (not Wellness/Illness/Euthanasia)
- **Template placeholders** -- `{{client_name}}`, `{{pet_name}}`, `{{country}}`, `{{travel_date}}`, `{{submission_id}}`
- **Campaign audience** -- filter by destination country, submission status, travel date range
- **No phone/voicemail** -- SMS and Email channels only (logged), plus internal Notes

## Implementation Order

1. Database migration (all 6 tables + RLS + realtime)
2. Hooks layer (all 7 hooks)
3. ConversationsPage + ConversationDetailPage + MessageTimeline + ReplyComposer
4. TemplatesPage + TemplateSelector
5. TicketsPage + TicketForm
6. CampaignsPage + CampaignForm + RecipientSelector
7. Navigation updates (header, sidebar, mobile menu)

