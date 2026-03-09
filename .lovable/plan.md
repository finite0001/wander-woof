

## Final Polish Pass #3

### Issues Found

**1. Console error: `StatusIcon` in `ComparisonTable` cannot be given refs**
The `StatusIcon` component is a plain function component rendered inside table cells. The table component is trying to pass refs to it, causing a React warning in the console. Fix: wrap `StatusIcon` with `forwardRef`.

**2. Branding mismatch: "PetCertify" in ComparisonTable**
Line 124 of `ComparisonTable.tsx` says `<span className="text-primary">PetCertify</span>`. The brand is "Wanderwoof" -- this is likely leftover from a template or rename. Should say "Wanderwoof".

**3. Duplicate FAQ structured data**
The `FAQSection` component injects its own FAQ schema via `<Helmet>`, but `StructuredData` on the home page already injects a `faqSchema`. This means the homepage has two duplicate `FAQPage` JSON-LD blocks, which can confuse search engines.
Fix: Remove the inline FAQ schema from `FAQSection.tsx` since `StructuredData` already handles it.

**4. Auth page missing Footer**
The `Auth.tsx` page has no `<Footer />` component, unlike other public pages (Contact, About, Pricing, ResetPassword). Should add it for consistency.

**5. "Terms of Service and Privacy Policy" text in Auth not linked**
Line 473: `By signing up, you agree to our Terms of Service and Privacy Policy.` -- these are plain text, not links. They should link to `/terms` and `/privacy`.

**6. NotFound page missing Footer**
The `NotFound.tsx` page has no Footer component for consistency with the rest of the site.

---

### Implementation Plan

| # | Task | File(s) |
|---|------|-------|
| 1 | Fix `StatusIcon` forwardRef warning | `src/components/home/ComparisonTable.tsx` |
| 2 | Fix "PetCertify" → "Wanderwoof" | `src/components/home/ComparisonTable.tsx` |
| 3 | Remove duplicate FAQ schema from `FAQSection` | `src/components/home/FAQSection.tsx` |
| 4 | Add Footer to Auth page | `src/pages/Auth.tsx` |
| 5 | Link "Terms of Service" and "Privacy Policy" text in Auth | `src/pages/Auth.tsx` |
| 6 | Add Footer to NotFound page | `src/pages/NotFound.tsx` |

All are small, targeted fixes.

