# Direct Detail link bounds: November 28 sweep

The existing digit-only route guard accepted oversized numeric IDs. A read-only live REST call for `9223372036854775808` returned HTTP 400 / code 22003 because it exceeds PostgreSQL bigint range. The real Detail ViewModel was exercised with that failure response: it entered error rather than its existing not-found state. Retry repeats the same invalid request.

The ViewModel now also requires a safe JavaScript integer. The regression exercises the actual hook and Model boundary, asserts the terminal not-found state and checks zero fetch calls. It failed before the fix (20/21 total checks), then passed (21/21). Browser coverage separately navigates three oversized IDs and asserts the not-found UI with no invalid API read. Fresh CI supplies that browser result; local Chromium was unavailable and its download blocked.

No database write, schema/seed change, additional product-derived field or runtime dependency was introduced. Existing valid/unknown ID behavior and genuine DevTools screenshots are preserved. Fran's own reflection review, unedited personal recording and Canvas hand-in remain pending.

