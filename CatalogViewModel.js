import { listProducts } from "./CatalogModel.js";

// availability Label
export function availabilityLabel(stock, { closesAt = null, now = Date.now() } = {}) {
  if (closesAt && Date.parse(closesAt) <= now) return "Booking closed";
  if (stock === 0) return "Sold out";
  if (stock === 1) return "Only 1 seat left";
  if (stock <= 3) return `Only ${stock} seats left`;
  return "Seats available";
}

// Collection grouping adds no other computed field to a product.
export function releaseGroups(rows, now = Date.now()) {
  const products = rows.map(row => ({ ...row,
    availability: availabilityLabel(row.stock, { closesAt: row.booking_closes_at, now }) }));
  const upcoming = [], practice = [], closed = [];
  for (const product of products) {
    if (product.starts_at == null) practice.push(product);
    else if (product.availability === "Booking closed") closed.push(product);
    else upcoming.push(product);
  }
  upcoming.sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  closed.sort((a, b) => Date.parse(b.booking_closes_at) - Date.parse(a.booking_closes_at));
  return { products, upcoming, practice, closed };
}

// Keep an open page honest when its stored cutoff passes. No DOM or HTTP here.
export function useExpiryClock(rows) {
  const { useState, useEffect } = React;
  const [now, setNow] = useState(Date.now);
  const deadlines = rows.map(row => row.booking_closes_at || "").join("|");
  useEffect(() => {
    setNow(Date.now());
    if (!deadlines.replaceAll("|", "")) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [deadlines]);
  return now;
}

export function useCatalogViewModel({ featured = false } = {}) {
  const { useState, useEffect } = React;
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: "loading", products: [], error: "" });

  useEffect(() => {
    const controller = new AbortController();
    setResult({ status: "loading", products: [], error: "" });
    // Read in-stock candidates before selecting dated releases in this layer.
    const featuredOptions = featured ? { stockFilter: "gt.0" } : {};
    listProducts({ query, category, ...featuredOptions, signal: controller.signal })
      .then(rows => {
        if (controller.signal.aborted) return;
        setResult({ status: rows.length ? "ready" : "empty", products: rows, error: "" });
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        const message = error.name === "TimeoutError"
          ? "The catalog took too long to respond. Please try again."
          : error instanceof TypeError
            ? "We could not reach the catalog. Check your connection, then retry."
            : error.message;
        setResult({ status: "error", products: [], error: message });
      });
    return () => controller.abort();
  }, [query, category, featured, attempt]);

  function submitSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
    // Searching the same phrase deliberately runs a fresh request too.
    setAttempt(value => value + 1);
  }

  function clearFilters() {
    setSearch("");
    setQuery("");
    setCategory("");
    setAttempt(value => value + 1);
  }

  const now = useExpiryClock(result.products);
  const groups = releaseGroups(result.products, now);
  const products = featured
    ? [...groups.upcoming.filter(row => row.stock > 0), ...groups.practice.filter(row => row.stock > 0)].slice(0, 3)
    : groups.products;
  const actions = { search, query, category,
    setSearch, setCategory, submitSearch, clearFilters,
    retry: () => setAttempt(value => value + 1) };
  const section = items => ({ ...actions, error: result.error, products: items,
    status: result.status === "ready" || result.status === "empty"
      ? (items.length ? "ready" : "empty") : result.status });
  return {
    ...section(products),
    featuredHasPractice: featured && products.some(row => row.starts_at == null),
    sections: { upcoming: section(groups.upcoming), practice: section(groups.practice), closed: section(groups.closed) }
  };
}
