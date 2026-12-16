"use client";

import { useMemo, useState } from "react";
import type { SerializedCategory, SerializedProduct } from "@/lib/dashboard-data";

type ProductManagerProps = {
  categories: SerializedCategory[];
  initialProducts: SerializedProduct[];
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function ProductManager({ categories, initialProducts }: ProductManagerProps) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return products;
    }

    return products.filter((product) =>
      [product.name, product.description, product.sku, product.shopRow, product.categoryName]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [products, query]);

  async function handleProductSubmit(formData: FormData) {
    setIsSubmittingProduct(true);
    setFeedback("");

    const response = await fetch("/api/products", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();
    setIsSubmittingProduct(false);

    if (!response.ok) {
      setFeedback(result.error ?? "Unable to create product.");
      return;
    }

    setProducts((current) => [result.product, ...current]);
    setFeedback("Product added successfully.");
  }

  async function handleDeleteProduct(productId: string, productName: string) {
    const confirmed = window.confirm(`Delete "${productName}" from the product catalog?`);

    if (!confirmed) {
      return;
    }

    setDeletingProductId(productId);
    setFeedback("");

    const response = await fetch(`/api/products/${productId}`, {
      method: "DELETE",
    });

    const result = await response.json();
    setDeletingProductId(null);

    if (!response.ok) {
      setFeedback(result.error ?? "Unable to delete product.");
      return;
    }

    setProducts((current) => current.filter((product) => product.id !== productId));
    setFeedback("Product deleted successfully.");
  }

  return (
    <div className="management-grid">
      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Product setup</p>
            <h3>Add and manage products</h3>
          </div>
        </div>

        <div className="form-stack">
          <form className="admin-form" action={handleProductSubmit}>
            <div className="form-section-title">Add product</div>
            <div className="form-grid">
              <label>
                Category
                <select name="categoryId" required defaultValue="">
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Shop row
                <input name="shopRow" placeholder="Row A1" required />
              </label>
              <label>
                Product name
                <input name="name" placeholder="2020 BMW X3" required />
              </label>
              <label>
                Quantity available
                <input name="quantity" type="number" min="0" placeholder="4" required />
              </label>
              <label>
                Price
                <input name="price" type="number" min="0" placeholder="41200000" required />
              </label>
              <label>
                Product image
                <input name="image" type="file" accept="image/*" />
              </label>
            </div>
            <label>
              Description
              <textarea
                name="description"
                placeholder="Add key details customers and staff should know."
                rows={4}
              />
            </label>
            <button className="topbar-button topbar-button-dark" disabled={isSubmittingProduct} type="submit">
              {isSubmittingProduct ? "Saving..." : "Add product"}
            </button>
          </form>

          {feedback ? <p className="form-feedback">{feedback}</p> : null}
        </div>
      </section>

      <section className="panel panel-wide">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Inventory</p>
            <h3>Search and track stock</h3>
          </div>
          <div className="search-field">
            <input
              aria-label="Search products"
              placeholder="Search by name, row, SKU, or category"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>

        <div className="inventory-grid">
          {filteredProducts.map((product) => (
            <article className="inventory-card" key={product.id}>
              <div className="inventory-image">
                {product.imageUrl ? (
                  <img alt={product.name} src={product.imageUrl} />
                ) : (
                  <div className="inventory-image-fallback">No image</div>
                )}
              </div>
              <div className="inventory-copy">
                <div className="inventory-meta">
                  <span>{product.categoryName}</span>
                  <strong>{product.name}</strong>
                </div>
                <p>{product.description}</p>
                <div className="inventory-tags">
                  <span>{product.sku}</span>
                  <span>{product.shopRow}</span>
                  <span className={`inventory-status status-${product.status}`}>{product.status.replaceAll("_", " ")}</span>
                </div>
                <div className="inventory-stats">
                  <strong>{formatCurrency(product.price)}</strong>
                  <span>{product.quantity} available</span>
                </div>
                <div className="card-actions">
                  <button
                    className="topbar-button button-danger"
                    disabled={deletingProductId === product.id}
                    onClick={() => handleDeleteProduct(product.id, product.name)}
                    type="button"
                  >
                    {deletingProductId === product.id ? "Deleting..." : "Delete product"}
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
