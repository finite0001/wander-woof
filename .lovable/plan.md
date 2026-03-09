

## Final Pre-Launch Audit

After a thorough review of the entire codebase, here are the remaining issues to fix before launch:

### Issues Found

**1. Duplicate `og:image:height` meta tag in `index.html`**
Line 48 has `og:image:height` set to `"640"` and line 49 duplicates it with `"630"`. Only the correct value (`630` for a 1200x630 OG image) should remain.

**2. Placeholder Google Search Console verification code**
Line 33 of `index.html` contains `content="YOUR_VERIFICATION_CODE"`. This should be removed before launch -- it does nothing and looks unprofessional in view-source.

**3. `MySubmissions` uses `window.location.href` instead of router navigation**
Line 89 in `MySubmissions.tsx` uses `window.location.href = '/intake'` which triggers a full page reload. Should use the router's `navigate('/intake')` for a smooth SPA transition.

**4. `PrivacyPolicy` and `TermsOfService` content overlaps the fixed header**
Both pages use `py-16` on main which puts content behind the fixed header (which is `h-16`). Other pages correctly use `pt-24`. These pages are missing the `mt-16` or equivalent top padding to account for the fixed header.

**5. `SEO` component says "14+ countries" but site says "30+" and "33+"**
The `DEFAULT_DESCRIPTION` in `SEO.tsx` says "14+ countries" while `HeroSection` says "30+ Destination Countries" and the Services page says "33 countries." The SEO default should match the marketing copy.

**6. `CustomerResults` defaults to `"sub-001"` when no ID param**
Line 161: `const submissionId = searchParams.get("id") || "sub-001"`. This hardcoded fallback makes no sense -- it will always show "Results Not Found." It should just use an empty string or redirect.

**7. `ResetPassword` page has no `<Footer />` component**
Every other public page includes a Footer. The reset password page omits it, creating visual inconsistency.

**8. `extract-medical-records` edge function uses `Deno.serve` but may still have old import**
Need to verify the migration was completed correctly in the last round.

---

### Implementation Plan

| # | Task | File(s) |
|---|------|---------|
| 1 | Fix duplicate `og:image:height` and remove placeholder verification code | `index.html` |
| 2 | Replace `window.location.href` with router `navigate` | `src/pages/MySubmissions.tsx` |
| 3 | Fix header overlap on Privacy Policy and Terms of Service | `src/pages/PrivacyPolicy.tsx`, `src/pages/TermsOfService.tsx` |
| 4 | Update SEO default description to say "30+ countries" | `src/components/SEO.tsx` |
| 5 | Remove hardcoded `"sub-001"` fallback in CustomerResults | `src/pages/CustomerResults.tsx` |
| 6 | Add Footer to ResetPassword page | `src/pages/ResetPassword.tsx` |

All changes are small, targeted fixes. No architectural changes needed.

