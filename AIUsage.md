# AI usage

| Date | Tool | What I asked for | What I kept or changed | How I checked it |
| --- | --- | --- | --- | --- |
| Nov 25, 2026 | ChatGPT Codex | Read the individual brief and finish a separate SlotDrop storefront | New React CDN application, separate MVVM files and individual folder/repository history; shared business data only | Compared the implementation and deliverables with the individual rubric; no group JS, CSS, routes or server copied |
| Nov 25, 2026 | ChatGPT Codex | Prepare the three database tables and RLS | Rebuildable SQL, eight reference workshops, anonymous product SELECT only | SQL checks and live verification status are recorded in docs/submission-status.md |
| Nov 25, 2026 | ChatGPT Codex | Implement states, filtering, detail and stock badge | Four states, query parameters, working Retry, one ViewModel-derived availability field | tools/check.mjs and browser verification; distinguish fixtures from live Supabase evidence |
| Nov 25, 2026 | ChatGPT Codex | Prepare documentation, prediction exercise and reflection | AI-assisted technical reflection and predictions, with predictions committed before execution | Exact outputs and mismatches in docs/predict-then-run.md; word limits checked; Fran must review for understanding |
| Nov 25, 2026 | ChatGPT Codex and Supabase | Create the separate free personal database in Fran's selected organization | Three tables, eight products, product-only anonymous SELECT, RLS on all tables, two foreign-key indexes; browser-safe local config ignored by Git | Live SQL confirmed 8/0/0 row counts, RLS and grants. The no-policy notices on closed order tables match the brief. REST/browser evidence remains separate. |
| Nov 26, 2026 | ChatGPT Codex and GitHub Actions | Finish the genuine DevTools evidence and release preparation | Automated actual headful Chrome against the personal Supabase database; retained unedited Network and Console screenshots plus capture provenance | Verified 8 live products, the HTTP 200 Laro response, the rendered blocked-request error, successful Retry, and no uncaught application exceptions; inspected both actual screenshots. These are runner captures, not Fran's desktop or personal recording. |

The reflection is an AI-assisted explanation of this implementation, not a
claim that the assistant observed Fran's personal learning experience.
Fran should edit it if a technical explanation does not reflect her own
understanding. No voice, video, first-person test experience or human review
has been invented. The required unedited recording must be Fran's own,
without AI narration or an AI-written script.


## November 27, 2026: startup recovery and browser verification

Fran asked Codex to sweep the individual and group projects for bugs and execute useful fixes. The individual app's launcher, 20 maintainer checks and live REST reads passed. Supabase health and read permissions were verified: 8 products, empty orders/items, RLS on all three, and product-only anonymous SELECT. Informational notices on closed, empty order tables were retained rather than adding public access.

The test browser's network policy blocked all three pinned CDN scripts with ERR_NETWORK_ACCESS_DENIED. The page stayed indefinitely on Loading SlotDrop without a recovery action. Codex added StartupView.js in the View layer: script/bootstrap failures or a 20-second startup timeout show a readable message and Reload. It stops observing when the normal app mounts, leaving fetch states and the one ViewModel-derived availability field unchanged. Local failure/reload checks passed; normal browser navigation requires a separate verified run because this executor blocks the runtime downloads.

A GitHub Actions browser check uses the pinned app CDN scripts and controlled product responses, not a live database or Fran's personal recording. Playwright installs outside the application; no app package.json, node_modules, build step, new product field or hosted schema change is added. The 90-second recording remains Fran's own voice and explanation; no narration script or recording was created. Existing ia-b-v1.0 is preserved while its submission status is clarified.


## November 28, 2026: direct-link bounds and final sweep

Fran requested another bug sweep of both individual and group projects. Codex found that an oversized numeric Detail id passed the ViewModel's digit-only guard. The live read-only Supabase request for 9223372036854775808 returned HTTP 400 / PostgreSQL 22003. The actual Detail ViewModel reproduced an error state; retrying the same impossible id could not recover it.

Codex added a safe-integer check to the existing ViewModel validation so malformed/oversized direct links show the existing not-found screen without a database request. The single derived product field, Model boundary, schema, seed, runtime pins and required screenshots remain unchanged. A new hook-state regression failed on the previous code (20/21 checks), then passed after the fix (21/21). The browser runner now also checks that oversized direct links show not-found and issue no product API request; its fresh CI result must be verified before claiming it passed. Local Chromium was unavailable and its download was blocked, so browser verification uses the repository's normal GitHub Actions environment.

The personal recording remains Fran's own unedited voice, with no AI narration or AI-written script. Neither Canvas submission is claimed. The unsubmitted individual tag is updated only after the fixed main passes its checks.



## December 2, 2026: dated releases and reflection revision

| Date | Tool | What I asked for | What I kept or changed | How I checked it |
| --- | --- | --- | --- | --- |
| Dec 2, 2026 | ChatGPT Codex | Restore the individual catalog's missing dates and expiry, and improve the six-question reflection | Stored starts_at and booking_closes_at in the existing products table; dated, practice and closed sections; expiry remains part of the single availability field; reflection grounded in the implemented behavior | Boundary and grouping regressions, unchanged stock predictions, schema/seed and read-only permission checks, real browser CI, live anonymous REST reads and word limits; verification results are recorded separately |

December 2 release verification: Codex refreshed and visually inspected both genuine DevTools screenshots, retained the successful 23-code/8-database/10-browser results, and prepared the authorized main/tag publication. The release workflow advances the previously unsubmitted tag only after successful main checks and matching old-tag/main guards. No personal narration or Canvas submission is claimed.
