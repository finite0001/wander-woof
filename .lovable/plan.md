

# Round 4: AI & Web Scraping Improvements

## Issues Found

### 1. Medical record extraction doesn't actually read document content
The `extract-medical-records` edge function receives base64 file content but **never passes it to the AI model**. Line 157-168: it only sends filenames and pet info as text. The actual PDF/image content is uploaded to the edge function payload but discarded. The AI is told "if this is a demo/test scenario without actual document content, generate realistic mock data" -- so it always generates mock data.

**Fix:** Use `google/gemini-2.5-pro` (which supports multimodal/vision) and pass the base64 content as image parts in the API request so the model actually reads the documents.

### 2. `mockAIExtraction.ts` still exists but is unused
The file generates random fake data and is no longer imported anywhere. Dead code that should be removed.

### 3. Regulation monitor uses wrong AI gateway URL
`monitor-regulations/index.ts` line 100: uses `https://ai.lovable.dev/api/chat` which is incorrect. The correct endpoint (used in the extraction function) is `https://ai.gateway.lovable.dev/v1/chat/completions`. This means AI summarization of regulation changes silently fails or returns errors.

### 4. Regulation monitor hash function is weak
The `hashContent` function (line 9-16) uses a simple 32-bit hash that will produce collisions. Minor page changes (a single character) could produce the same hash, causing missed detections. Should use a proper hash.

### 5. No extraction result persistence feedback loop
Extracted data is saved to `submissions.extracted_data`, but there's no mechanism for the admin to re-trigger extraction (e.g., after uploading additional documents). The extraction only runs once at submission time.

### 6. Regulation monitor has no scheduled execution
`ScanScheduleSettings` lets the admin pick a schedule (hourly/daily/weekly), and `update-scan-schedule` saves it, but there's no actual cron job set up. The schedule is saved to `app_settings` but nothing triggers `monitor-regulations` on that schedule.

---

## Implementation Plan

### Step 1: Fix document extraction to actually read files
Update `extract-medical-records/index.ts` to:
- Switch to `google/gemini-2.5-pro` (vision-capable)
- Pass base64 file content as multimodal parts (inline_data with mime_type) in the API request
- Remove the "generate mock data" fallback instruction from the prompt
- Handle both PDF and image files properly

### Step 2: Fix regulation monitor AI URL
Change `https://ai.lovable.dev/api/chat` to `https://ai.gateway.lovable.dev/v1/chat/completions` in `monitor-regulations/index.ts`.

### Step 3: Replace weak hash with crypto hash
Use Deno's built-in `crypto.subtle.digest("SHA-256", ...)` for content hashing in the regulation monitor. This eliminates collision risk.

### Step 4: Add re-extraction button for admin
In `ExtractedDataTab.tsx`, add a "Re-extract" button that calls the extraction edge function again with the submission's stored files. Update `SubmissionContext` to expose a `reExtract` method.

### Step 5: Set up cron job for regulation scanning
Use `pg_cron` + `pg_net` to actually schedule the `monitor-regulations` edge function. Update `update-scan-schedule` to manage the cron job entry rather than just saving a setting.

### Step 6: Delete `mockAIExtraction.ts`
Remove the dead file.

### Technical Details
- **Edge functions modified:** `extract-medical-records/index.ts`, `monitor-regulations/index.ts`, `update-scan-schedule/index.ts`
- **Frontend modified:** `ExtractedDataTab.tsx`, `SubmissionContext.tsx`
- **Deleted:** `src/utils/mockAIExtraction.ts`
- **Database:** Enable `pg_cron` and `pg_net` extensions, create cron schedule entry
- No new dependencies

