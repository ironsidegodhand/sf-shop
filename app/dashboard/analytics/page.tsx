import { getAnalytics } from "@/lib/dashboard-data";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function AnalyticsPage() {
  const analytics = await getAnalytics();

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Store analytics</p>
          <h1>Plumbing sales and stock insights</h1>
        </div>
      </header>

      <section className="metric-grid metric-grid-analytics">
        <article className="metric-card">
          <span>Total revenue</span>
          <strong>{formatCurrency(analytics.totalRevenue)}</strong>
          <p>Revenue from all recorded counter and contractor sales.</p>
        </article>
        <article className="metric-card">
          <span>Total stock units</span>
          <strong>{analytics.totalUnitsInStock}</strong>
          <p>Units available across WC, pipe, fittings, and drainage stock.</p>
        </article>
        <article className="metric-card">
          <span>Total admins</span>
          <strong>{analytics.totalAdmins}</strong>
          <p>Store team members with dashboard access.</p>
        </article>
        <article className="metric-card">
          <span>Low stock count</span>
          <strong>{analytics.lowStockCount}</strong>
          <p>Plumbing items requiring restock soon.</p>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-management">
        <article className="panel panel-wide">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Revenue by aisle</p>
              <h3>Category performance</h3>
            </div>
          </div>

          <div className="analytics-list">
            {analytics.salesByCategory.map((entry) => (
              <div className="analytics-row" key={entry.category}>
                <div>
                  <strong>{entry.category}</strong>
                  <p>Sales contribution</p>
                </div>
                <strong>{formatCurrency(entry.revenue)}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel panel-wide">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Fast movers</p>
              <h3>Best selling plumbing items</h3>
            </div>
          </div>

          <div className="analytics-list">
            {analytics.topProducts.map((entry) => (
              <div className="analytics-row" key={entry.name}>
                <div>
                  <strong>{entry.name}</strong>
                  <p>{entry.quantitySold} units sold</p>
                </div>
                <strong>{formatCurrency(entry.revenue)}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
