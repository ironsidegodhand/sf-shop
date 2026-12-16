import Link from "next/link";
import { GlobalSearch } from "@/components/dashboard/global-search";
import { getAnalytics, getProducts, getSales } from "@/lib/dashboard-data";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function DashboardPage() {
  const [analytics, products, sales] = await Promise.all([
    getAnalytics(),
    getProducts(),
    getSales(),
  ]);

  const lowStockProducts = products.filter((product) => product.quantity <= 5).slice(0, 4);

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Showroom command centre</p>
          <h1>Run the showroom with clarity.</h1>
        </div>

        <div className="dashboard-topbar-tools">
          <GlobalSearch />
          <div className="topbar-actions">
            <Link className="topbar-button topbar-button-light" href="/dashboard/products">
              Manage stock
            </Link>
            <Link className="topbar-button topbar-button-dark" href="/dashboard/sales">
              Record counter sale
            </Link>
          </div>
        </div>
      </header>

      <section className="panel dashboard-search-hint">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Store search</p>
            <h3>Find products, sales, categories, and staff</h3>
          </div>
        </div>
        <p className="dashboard-search-hint-copy">
          Use the search bar above to find WC sets, pipe sizes, fittings, customer transactions, categories, and staff accounts.
        </p>
      </section>

      <section className="hero-panel">
        <div className="hero-panel-copy">
          <p className="hero-panel-label">Today at SF Plumbing Hub</p>
          <h2>Keep every product, sale, and reorder moving smoothly.</h2>
          <p>
            This workspace gives the SF Plumbing team a clean flow for organizing stock by bay,
            monitoring reorder needs, recording sales, and keeping staff access under control.
          </p>
        </div>

        <div className="hero-panel-map management-highlight">
          <div className="map-grid" />
          <div className="management-highlight-card">
            <span>Store revenue</span>
            <strong>{formatCurrency(analytics.totalRevenue)}</strong>
          </div>
          <div className="management-highlight-card secondary">
            <span>Plumbing units</span>
            <strong>{analytics.totalUnitsInStock}</strong>
          </div>
        </div>
      </section>

      <section className="metric-grid" aria-label="Business metrics">
        <article className="metric-card">
          <span>Stock catalog</span>
          <strong>{analytics.totalProducts}</strong>
          <p>Plumbing products across all aisles.</p>
        </article>
        <article className="metric-card">
          <span>Categories</span>
          <strong>{analytics.totalCategories}</strong>
          <p>Sanitary ware, pipes, fittings, valves, and more.</p>
        </article>
        <article className="metric-card">
          <span>Counter sales</span>
          <strong>{analytics.totalSalesCount}</strong>
          <p>Every recorded checkout is tracked here.</p>
        </article>
        <article className="metric-card">
          <span>Low stock</span>
          <strong>{analytics.lowStockCount}</strong>
          <p>Items that should be restocked soon.</p>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-management">
        <article className="panel panel-wide">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Fast movers</p>
              <h3>Best selling plumbing items</h3>
            </div>
            <Link href="/dashboard/analytics">View analytics</Link>
          </div>

          <div className="status-list">
            {analytics.topProducts.map((product) => (
              <div className="status-row" key={product.name}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.quantitySold} units sold</p>
                </div>
                <div className="status-pill tone-good">{formatCurrency(product.revenue)}</div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Reorder watch</p>
              <h3>Low stock alerts</h3>
            </div>
          </div>

          <div className="alert-list">
            {lowStockProducts.map((product) => (
              <div className="alert-item" key={product.id}>
                <div className="alert-level">Low</div>
                <div>
                  <strong>{product.name}</strong>
                  <p>
                    {product.quantity} left in {product.shopRow}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel panel-wide">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Counter activity</p>
              <h3>Latest plumbing sales</h3>
            </div>
            <Link href="/dashboard/sales">Open sales</Link>
          </div>

          <div className="delivery-list">
            {sales.slice(0, 6).map((sale) => (
              <div className="delivery-row" key={sale.id}>
                <div>
                  <strong>{sale.productName}</strong>
                  <p>{sale.customerName || "Walk-in customer"}</p>
                </div>
                <span>{sale.quantity} units</span>
                <span>{formatCurrency(sale.totalAmount)}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
