import { CategoryManager } from "@/components/dashboard/category-manager";
import { getCategories, getProducts } from "@/lib/dashboard-data";

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <p className="kicker">Aisle structure</p>
          <h1>Plumbing product categories</h1>
        </div>
      </header>

      <CategoryManager initialCategories={categories} products={products} />
    </>
  );
}
