import { ProductManager } from "@/components/dashboard/product-manager";
import { getCategories, getProducts } from "@/lib/dashboard-data";

export default async function ProductsPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Plumbing inventory</p>
          <h1>Stockroom products</h1>
        </div>
      </header>

      <ProductManager categories={categories} initialProducts={products} />
    </>
  );
}
