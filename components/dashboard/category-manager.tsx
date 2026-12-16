"use client";

import { useMemo, useState } from "react";
import type { SerializedCategory, SerializedProduct } from "@/lib/dashboard-data";

type CategoryManagerProps = {
  initialCategories: SerializedCategory[];
  products: SerializedProduct[];
};

export function CategoryManager({ initialCategories, products }: CategoryManagerProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  const categoryCards = useMemo(() => {
    return categories.map((category) => {
      const relatedProducts = products.filter((product) => product.categoryId === category.id);
      const stockCount = relatedProducts.reduce((sum, product) => sum + product.quantity, 0);

      return {
        ...category,
        productCount: relatedProducts.length,
        stockCount,
      };
    });
  }, [categories, products]);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setMessage("");

    const payload = {
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      displayOrder: Number(formData.get("displayOrder") ?? 0),
    };

    const response = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to create category.");
      return;
    }

    setCategories((current) =>
      [...current, result.category].sort((first, second) => first.displayOrder - second.displayOrder),
    );
    setMessage("Category created successfully.");
  }

  async function handleDeleteCategory(categoryId: string, categoryName: string) {
    const confirmed = window.confirm(
      `Delete "${categoryName}"? Any products in this category will be moved to Uncategorized.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingCategoryId(categoryId);
    setMessage("");

    const response = await fetch(`/api/categories/${categoryId}`, {
      method: "DELETE",
    });

    const result = await response.json();
    setDeletingCategoryId(null);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to delete category.");
      return;
    }

    setCategories((current) => current.filter((category) => category.id !== categoryId));
    setMessage(`Category deleted. Related products were moved to ${result.reassignedCategoryName}.`);
  }

  return (
    <div className="management-grid">
      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Category setup</p>
            <h3>Create and organize categories</h3>
          </div>
        </div>

        <form className="admin-form compact-form" action={handleSubmit}>
          <div className="form-grid">
            <label>
              Category name
              <input name="name" placeholder="WCs" required />
            </label>
            <label>
              Display order
              <input name="displayOrder" type="number" min="0" defaultValue="1" />
            </label>
          </div>
          <label>
            Description
            <textarea
              name="description"
              placeholder="How this category should be grouped in the business."
              rows={4}
            />
          </label>
          <button className="topbar-button topbar-button-dark" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Add category"}
          </button>
          {message ? <p className="form-feedback">{message}</p> : null}
        </form>
      </section>

      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Category library</p>
            <h3>Current categories</h3>
          </div>
        </div>

        <div className="inventory-grid">
          {categoryCards.map((category) => (
            <article className="inventory-card inventory-card-compact" key={category.id}>
              <div className="inventory-copy">
                <div className="inventory-meta">
                  <span>Order {category.displayOrder}</span>
                  <strong>{category.name}</strong>
                </div>
                <p>{category.description}</p>
                <div className="inventory-tags">
                  <span>{category.slug}</span>
                  <span>{category.productCount} products</span>
                  <span>{category.stockCount} units in stock</span>
                </div>
                <div className="card-actions">
                  <button
                    className="topbar-button button-danger"
                    disabled={deletingCategoryId === category.id || category.slug === "uncategorized"}
                    onClick={() => handleDeleteCategory(category.id, category.name)}
                    type="button"
                  >
                    {deletingCategoryId === category.id ? "Deleting..." : "Delete category"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
