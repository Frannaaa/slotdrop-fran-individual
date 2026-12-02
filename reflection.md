# Reflection

## 1. What does RLS do that hiding the key does not?

Anyone can copy the publishable key from Network. That should not give them permission to change stock or inspect orders. In this build, the SELECT grant permits product reads; RLS determines which rows are visible. Orders and order_items remain inaccessible even when someone bypasses my interface.

## 2. Why is the computed field in the ViewModel?

Stock and booking deadlines are stored facts. “Only 2 seats left” and “Booking closed” are interpretations of those facts. The ViewModel computes the single availability field, including when a cutoff passes. Storing the label separately would risk advertising seats after booking had closed. JSX only displays the result.

## 3. Why is an empty search still 200?

The request succeeded; the answer was zero matches. Treating that as a connection failure would tell the customer to retry a search that already worked. The empty state names their search and offers Clear filters. A missing Detail record similarly becomes a readable not-found screen.

## 4. Which state needed the most care?

Error needed more than a red message. Blocked CDN scripts originally left the page loading before React could render anything. StartupView now supplies a fallback and Reload. Within the catalog, Retry sends a fresh request, while cancelled older requests cannot overwrite newer searches. The lesson is that recovery should let the customer continue their task.

## 5. Where are the layers?

- Model: CatalogModel.js constructs REST queries and handles HTTP responses.
- ViewModel: CatalogViewModel.js owns filters, states, availability and release grouping; DetailViewModel.js owns one listing’s state.
- View: Catalog.js renders the screens; StartupView.js handles startup failure.

## 6. What is specifically worse than GC2?

GC2 could reserve seats, validate the checkout price and recover the same saved receipt after a retry. This build can only describe availability. “Only 2 seats left” does not secure two places.

Restoring session dates and cutoffs mattered: without them, SlotDrop had become a generic workshop catalog. Dated releases now come first, with practice examples clearly separate. That restores the business context, but an actual booking still requires the transaction guarantees of GC2.
