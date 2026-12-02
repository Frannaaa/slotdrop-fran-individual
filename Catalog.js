import { useCatalogViewModel } from "./CatalogViewModel.js";
import { useDetailViewModel } from "./DetailViewModel.js";

// View: hooks supply state and actions; components only draw them.
const pesos = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
const sessionTime = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila"
});

function SessionTiming({ product }) {
  if (!product.starts_at) return <p className="practice-note">Practice listing · No booking cutoff</p>;
  return <dl className="release-timing">
    <div><dt>Session · PHT</dt><dd><time dateTime={product.starts_at}>{sessionTime.format(new Date(product.starts_at))}</time></dd></div>
    <div><dt>Booking closes · PHT</dt><dd><time dateTime={product.booking_closes_at}>{sessionTime.format(new Date(product.booking_closes_at))}</time></dd></div>
  </dl>;
}

function ProductCard({ product }) {
  return <article className="workshop-card" data-availability={product.availability}>
    <img className="card-photo" src={product.image_url || "./assets/placeholder.svg"}
      alt={product.name} width="640" height="420" loading="lazy" />
    <div className="card-body">
      <p className="eyebrow">{product.category}</p>
      <h3>{product.name}</h3>
      <span className="availability" data-availability={product.availability}>{product.availability}</span>
      <SessionTiming product={product} />
      <p className="card-price"><strong>{pesos.format(product.price)}</strong><span>per person</span></p>
      <a className="button button-outline" href={`?screen=detail&id=${product.id}`}>View workshop <span aria-hidden="true">↗</span></a>
    </div>
  </article>;
}

function CatalogResult({ vm, featured = false, showCount = true, emptyTitle, emptyDescription }) {
  if (vm.status === "loading") return <div className="state-panel" role="status">
    <span className="loading-dot" aria-hidden="true"></span>
    <h3>Loading {featured ? "featured workshops" : "workshops"}...</h3>
    <p>Checking the catalog for you.</p>
  </div>;
  if (vm.status === "error") return <div className="state-panel error-panel" role="alert">
    <p className="eyebrow">Connection trouble</p>
    <h3>We couldn't load the workshops.</h3>
    <p>{vm.error}</p>
    <button className="button" onClick={vm.retry}>Retry</button>
  </div>;
  if (vm.status === "empty") return <div className="state-panel" role="status">
    <p className="eyebrow">Nothing here yet</p>
    <h3>{emptyTitle || (featured ? "No featured workshops right now." : "No workshops found.")}</h3>
    <p>{emptyDescription || (featured ? "There are no workshops with seats in the featured selection."
      : <>No matches for <strong>{vm.query ? `“${vm.query}”` : "all workshop names"}</strong> in <strong>{vm.category || "all activities"}</strong>.</>)}</p>
    {featured ? <a className="button" href="?screen=browse">Browse all workshops</a>
      : <button className="button" onClick={vm.clearFilters}>Clear filters</button>}
  </div>;
  return <>
    {!featured && showCount && <p className="result-count" role="status">{vm.products.length} workshops{vm.query && <> matching “{vm.query}”</>}{vm.category && <> in {vm.category}</>}</p>}
    <div className="workshop-grid">{vm.products.map(product => <ProductCard key={product.id} product={product} />)}</div>
  </>;
}

function Home() {
  const vm = useCatalogViewModel({ featured: true });
  return <>
    <section className="hero" aria-labelledby="home-heading">
      <div className="hero-copy">
        <p className="eyebrow">A little less scrolling. A little more making.</p>
        <h1 id="home-heading">Make room<br />for making<span>.</span></h1>
        <p className="lead">Find released workshop seats in Metro Manila. See the session date, price and booking deadline before the opportunity closes.</p>
        <a className="button" href="?screen=browse">Find your workshop <span aria-hidden="true">↗</span></a>
      </div>
      <figure className="hero-visual">
        <img src="./assets/laro-mug.webp" width="640" height="420"
          alt="Two people making their own ceramic mugs at Laro Ceramics" fetchPriority="high" />
        <figcaption>Something made by you.</figcaption>
      </figure>
    </section>
    <section className="catalog-section" aria-labelledby="featured-heading">
      <div className="section-heading"><div><p className="eyebrow">Released seats</p><h2 id="featured-heading">{vm.featuredHasPractice ? "Released seats and practice examples." : "Find a seat before booking closes."}</h2></div>
        <a className="text-link" href="?screen=browse">See all workshops <span aria-hidden="true">↗</span></a></div>
      <CatalogResult vm={vm} featured />
    </section>
  </>;
}

function Catalog() {
  const vm = useCatalogViewModel();
  return <section className="catalog-section" aria-labelledby="browse-heading">
    <p className="eyebrow">Your next small adventure</p>
    <h1 id="browse-heading" className="page-title">Released seats. A real deadline.</h1>
    <p className="lead">Dated releases appear first. Practice listings stay separate for grading. Session dates and seat allocations are fictional course examples.</p>
    <form className="filters" role="search" onSubmit={vm.submitSearch}>
      <div className="search-field"><label htmlFor="search">Workshop or studio name</label>
        <input id="search" type="search" maxLength="120" placeholder="Try mug, Laro or painting"
          value={vm.search} onChange={event => vm.setSearch(event.target.value)} />
      </div>
      <div className="category-field"><label htmlFor="category">Activity</label>
        <select id="category" value={vm.category} onChange={event => vm.setCategory(event.target.value)}>
          <option value="">All activities</option><option value="Pottery">Pottery</option><option value="Painting">Painting</option>
        </select>
      </div>
      <button className="button" type="submit">Search</button>
      <button className="text-button" type="button" onClick={vm.clearFilters}>Reset</button>
    </form>
    {vm.status !== "ready" ? <CatalogResult vm={vm} /> : <>
      <p className="result-count" role="status">{vm.products.length} matching listings{vm.query && <> for “{vm.query}”</>}</p>
      <section className="listing-section" id="upcoming-releases" aria-labelledby="upcoming-heading">
        <div className="section-heading"><div><p className="eyebrow">Time-limited releases</p><h2 id="upcoming-heading">Upcoming releases</h2></div></div>
        <p className="section-note">Each release has its own session date and booking cutoff. All times are PHT.</p>
        <CatalogResult vm={vm.sections.upcoming} showCount={false} emptyTitle="No dated releases are open."
          emptyDescription="Try another search or view the separate practice examples below." />
      </section>
      <section className="listing-section practice-section" id="practice-listings" aria-labelledby="practice-heading">
        <div className="section-heading"><div><p className="eyebrow">Separate grading examples</p><h2 id="practice-heading">Practice listings</h2></div></div>
        <p className="section-note">These undated examples have no booking cutoff. They are not current dated releases.</p>
        <CatalogResult vm={vm.sections.practice} showCount={false} emptyTitle="No practice listings match."
          emptyDescription="Clear the filters to see the undated grading examples." />
      </section>
      <details className="listing-section closed-releases" id="closed-releases">
        <summary>Closed releases ({vm.sections.closed.products.length})</summary>
        <p className="section-note">Expired booking windows remain visible for reference. They are not offered as available seats.</p>
        <CatalogResult vm={vm.sections.closed} showCount={false} emptyTitle="No closed releases match."
          emptyDescription="This section keeps dated releases whose booking deadline has passed." />
      </details>
    </>}
  </section>;
}

function Detail({ id }) {
  const vm = useDetailViewModel(id);
  return <section className="catalog-section" aria-labelledby="detail-heading">
    <a className="text-link back-link" href="?screen=browse">← All workshops</a>
    {vm.status === "loading" && <div className="state-panel" role="status"><h1 id="detail-heading">Loading workshop...</h1><p>Getting its price and seats.</p></div>}
    {vm.status === "error" && <div className="state-panel error-panel" role="alert"><h1 id="detail-heading">This workshop didn't load.</h1><p>{vm.error}</p><button className="button" onClick={vm.retry}>Retry</button></div>}
    {vm.status === "empty" && <div className="state-panel" role="status"><p className="eyebrow">Workshop not found</p><h1 id="detail-heading">We couldn't find that workshop.</h1><p>No workshop matches id “{vm.id || "(missing)"}”. Choose another from Browse.</p><a className="button" href="?screen=browse">Browse workshops</a></div>}
    {vm.status === "ready" && <article className="detail-layout">
      <img className="detail-photo" src={vm.product.image_url || "./assets/placeholder.svg"}
        alt={vm.product.name} width="640" height="420" />
      <div className="detail-copy"><p className="eyebrow">{vm.product.category}</p>
        <h1 id="detail-heading">{vm.product.name}</h1>
        <span className="availability" data-availability={vm.product.availability}>{vm.product.availability}</span>
        <SessionTiming product={vm.product} />
        <p className="detail-price">{pesos.format(vm.product.price)}<span>per person</span></p>
        <dl className="facts"><div><dt>Catalog seats</dt><dd>{vm.product.stock}</dd></div><div><dt>Workshop code</dt><dd>{vm.product.sku}</dd></div></dl>
        <p className="detail-note">Session dates and seats are fictional course inventory. This read-only catalog does not reserve seats or collect payment.</p>
        <a className="button" href="?screen=browse">Explore more workshops <span aria-hidden="true">↗</span></a>
      </div>
    </article>}
  </section>;
}

function Storefront({ screen, id }) {
  return <>
    <header className="site-header"><div className="header-inner">
      <a className="wordmark" href="./index.html" aria-label="SlotDrop home">slotdrop<span aria-hidden="true">✳</span></a>
      <nav aria-label="Main navigation"><a href="./index.html" aria-current={screen === "home" ? "page" : undefined}>Home</a><a href="?screen=browse" aria-current={screen === "browse" ? "page" : undefined}>Workshops</a></nav>
    </div></header>
    <main id="main" className="container">{screen === "home" ? <Home /> : screen === "detail" ? <Detail id={id} /> : <Catalog />}</main>
    <footer className="site-footer"><div className="container footer-inner"><p className="footer-brand">A small break. Something you made.</p>
      <p>Individual course catalog by Francine de Asis. Studio names and reference prices are real; catalog seats are classroom allocations. No reservation or payment is made.</p></div></footer>
  </>;
}

// Composition root: URL navigation and mounting belong to the View.
const parameters = new URLSearchParams(window.location.search);
const screen = ["browse", "detail"].includes(parameters.get("screen")) ? parameters.get("screen") : "home";
ReactDOM.createRoot(document.getElementById("root")).render(<Storefront screen={screen} id={parameters.get("id")} />);
