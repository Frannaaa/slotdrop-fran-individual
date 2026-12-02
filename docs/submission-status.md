# Individual Finals submission status

Updated December 2, 2026. This is the individual React catalog, separate from the group booking application.

## Current implementation

- Eight products in the personal Supabase project: six dated releases (one already closed) and two explicitly undated practice listings.
- Home prioritizes open dated seats. Browse separates upcoming releases, practice examples and closed releases. Detail shows the stored session date and booking cutoff in PHT.
- Only availability is a computed product field. Its ViewModel rule combines stock and cutoff; an open page updates after the cutoff passes.
- Exactly three tables remain. Orders and order_items are empty and closed to browser users. Only anonymous product SELECT is granted.
- Model owns HTTP; ViewModel hooks own rules/state/actions; View renders.
- README is below 600 words. Reflection answers all six questions below 400 words.
- Original stock predictions and their earlier commit are preserved. New cutoff-boundary and grouping regressions cover the restored timing behavior.
- config.js remains ignored; no secret/elevated key or narration material is committed.

## Verification

- Code, read contracts and architecture: 23/23 controlled checks, node tools/check.mjs.
- Disposable PostgreSQL rebuild, date constraints and permissions: 8/8 checks, tools/schema-check.mjs. This is separate from live Supabase evidence.
- Live anonymous REST: eight rows, real Laro narrowing, Detail, unknown ID and refused order-table reads. See live-checks.json for the current date segmentation and timestamp.
- Real browser CI: the normal workflow exercises actual pinned React/Babel runtimes against controlled responses, including automatic expiry, navigation, Retry and 375px layout. Its run/artifact records the outcome; it is not a personal voice recording.
- Required DevTools PNGs come from actual headful Chrome against the personal database. capture-devtools.json records their exact source commit, real filtered request and error/Retry result. These runner captures are not Fran's Windows desktop.

## Release and personal submission

Fran confirmed on December 2 that the individual assignment has not been submitted. The final main and ia-b-v1.0 must be aligned after the revised build passes checks. Keep the new commit date accurate; the original deadline was December 1 at 11:59 PM PHT.

Fran still needs the own-voice, unedited, at-most-90-second recording and Canvas submission. Neither is claimed here. No deployment is required.
