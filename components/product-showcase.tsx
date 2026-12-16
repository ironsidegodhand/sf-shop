"use client";

import { useState } from "react";

type LandingProduct = {
  name: string;
  category: string;
  description: string;
  image: string;
};

type ProductShowcaseProps = {
  products: LandingProduct[];
};

const INITIAL_PRODUCT_COUNT = 10;

export function ProductShowcase({ products }: ProductShowcaseProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleProducts = showAll ? products : products.slice(0, INITIAL_PRODUCT_COUNT);
  const hasMoreProducts = products.length > INITIAL_PRODUCT_COUNT;

  return (
    <>
      <div className="product-grid">
        {visibleProducts.map((product) => (
          <article className="product-card" key={product.name}>
            <img src={product.image} alt={product.name} />
            <div className="product-body">
              <span>{product.category}</span>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
            </div>
          </article>
        ))}
      </div>

      {hasMoreProducts ? (
        <div className="product-actions">
          <button className="button button-dark" type="button" onClick={() => setShowAll((current) => !current)}>
            {showAll ? "Show less" : "Show more"}
          </button>
        </div>
      ) : null}
    </>
  );
}
