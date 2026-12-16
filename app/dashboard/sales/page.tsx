import { SalesManager } from "@/components/dashboard/sales-manager";
import { getProducts, getSales } from "@/lib/dashboard-data";

export default async function SalesPage() {
  const [products, sales] = await Promise.all([getProducts(), getSales()]);

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Sales management</p>
          <h1>Sales entry and tracking</h1>
        </div>
      </header>

      <SalesManager initialSales={sales} products={products} />
    </>
  );
}
