

## Admin & Backend Improvement Pass

### Issues Found

**1. Remaining `forwardRef` warnings (console errors)**
`CountriesSection` and `TrustSection` still lack `forwardRef`. The console logs confirm these two components trigger the "Function components cannot be given refs" warning. Previous rounds fixed `CTASection`, `Footer`, `FAQSection`, and `TestimonialsSection` but missed these two.

**2. CORS headers incomplete on `update-scan-schedule` edge function**
The `update-scan-schedule` function uses a minimal CORS `Access-Control-Allow-Headers` that is missing the required Supabase client headers (`x-supabase-client-platform`, etc.). This can cause preflight failures from the browser. The `monitor-regulations` function has the same issue.

**3. Dead code in `update-scan-schedule` edge function**
Lines 75-83 contain a broken attempt to manage `pg_cron` via REST (`_exec_sql`, `_cron_unschedule`). This code does nothing and logs a misleading message. It should be removed, leaving only the settings update.

**4. `mockSubmissions.ts` is a dead re-export file**
It re-exports types already available from their canonical locations. No file imports from it anymore (confirmed in prior rounds). Safe to delete.

**5. Homepage sections not wrapped in `forwardRef`: `HeroSection`, `ProcessSection`, `DVMDifferentiatorSection`, `ComparisonTable`**
All homepage sections rendered inside `Index` are children of `PageWrapper` (a `motion.div`), which passes refs. Any that are plain function components will trigger warnings. Need to check which ones still need wrapping.

### Plan

| # | Task | Details |
|---|------|---------|
| 1 | Wrap `CountriesSection` in `forwardRef` | Add `forwardRef<HTMLElement>`, pass ref to `<section>`, add `displayName` |
| 2 | Wrap `TrustSection` in `forwardRef` | Same pattern |
| 3 | Wrap remaining homepage sections | `HeroSection`, `ProcessSection`, `DVMDifferentiatorSection`, `ComparisonTable` -- all need the same treatment |
| 4 | Fix CORS headers in `update-scan-schedule` | Add full Supabase client headers to `corsHeaders` |
| 5 | Fix CORS headers in `monitor-regulations` | Same fix |
| 6 | Remove dead `pg_cron` code from `update-scan-schedule` | Delete lines 75-83 (the try/catch that does nothing) |
| 7 | Delete `src/data/mockSubmissions.ts` | Dead re-export file with no remaining consumers |

### Technical Details

**forwardRef pattern** (applied to all 7 homepage section components):
```tsx
const CountriesSection = forwardRef<HTMLElement>((_, ref) => {
  return <section ref={ref} ...>...</section>;
});
CountriesSection.displayName = "CountriesSection";
export default CountriesSection;
```

**CORS fix** for both edge functions:
```ts
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
```

