"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "./home.css";

type Product = {
  id: string;
  category: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  imageUrl: string;
};

const whatsappNumber = "2347079830457";
const fallbackImage = "/images/plumbing-materials.jpg";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function orderLink(product?: Product) {
  const message = product
    ? `Hello SF Plumbing Hub,\n\nI'm interested in this product:\n\nProduct Name: ${product.name}\nProduct Code: ${product.sku}\n\nPlease send me the price and availability.`
    : "Hello SF Plumbing Hub, I would like to make an enquiry.";

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function ProductCard({ product, onView }: { product: Product; onView: (product: Product) => void }) {
  return (
    <article className="product-card">
      <button className="product-image" onClick={() => onView(product)} aria-label={`View ${product.name}`}>
        <img src={product.imageUrl || fallbackImage} alt={product.name} />
      </button>
      <div className="product-body">
        <span className="tag">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="card-bottom">
          <span className="price">{formatPrice(product.price)}</span>
          <a className="whatsapp-order" href={orderLink(product)} target="_blank" rel="noreferrer">Order on WhatsApp</a>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [price, setPrice] = useState("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const categories = [...new Set(products.map((product) => product.category))];

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products/public");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Unable to load products.");
        setProducts(result.products);
        setFeaturedProducts(result.featuredProducts);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load products.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadProducts();
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === "all" || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesPrice = price === "all" ||
      (price === "under-50" && product.price < 50000) ||
      (price === "50-100" && product.price >= 50000 && product.price <= 100000) ||
      (price === "100-plus" && product.price > 100000);
    return matchesCategory && matchesSearch && matchesPrice;
  }), [category, price, products, search]);

  function chooseCollection(selectedCategory: string) {
    setCategory(selectedCategory);
    document.querySelector("#catalogue")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header className="site-header"><div className="shell nav"><a className="brand" href="#top">SF <b>Plumbing</b> Hub</a><nav><a href="#catalogue">Products</a><a href="#collections">Collections</a><a href="#contact">Contact</a></nav><a className="nav-whatsapp" href={orderLink()}>WhatsApp Us</a></div></header>
      <main id="top">
        <section className="hero"><div className="shell hero-grid"><div className="hero-copy"><p className="kicker">Niger State&apos;s plumbing showroom</p><h1>Premium Plumbing &amp; <em>Sanitary Ware</em> for Every Home.</h1><p>Explore quality bathroom, kitchen and water-system fittings selected to make every project look better and work reliably.</p><a className="button button-primary" href="#catalogue">Browse Collection <span>↓</span></a></div><div className="hero-image"><img src="/images/hero-showroom%20(2).jpg" alt="Premium bathroom showroom with modern sanitary ware" /><div className="hero-note"><span>Curated for lasting spaces</span><strong>Quality. Style. Confidence.</strong></div></div></div></section>
        <section className="trust"><div className="shell trust-grid"><p>Thoughtful advice before you buy</p><p>Selected quality materials</p><p>Quotation via WhatsApp</p><p>Jonathan Layout, Niger State</p></div></section>
        <section id="collections" className="section shell"><div className="section-heading"><div><p className="kicker">Featured collections</p><h2>Designed around the spaces you live in.</h2></div><p>From a practical kitchen upgrade to a complete building project, find a refined starting point here.</p></div><div className="collections"><button className="collection collection-bath" onClick={() => chooseCollection("WC & Sanitary Ware")}><span>Bathroom</span><b>Elevate every detail</b></button><button className="collection collection-kitchen" onClick={() => chooseCollection("all")}><span>Kitchen</span><b>Make daily life flow</b></button><button className="collection collection-build" onClick={() => chooseCollection("Pipes & Fittings")}><span>Build</span><b>Start with the essentials</b></button></div></section>
        <section className="featured section"><div className="shell"><div className="section-heading"><div><p className="kicker">Hand-picked now</p><h2>Featured products</h2></div><a className="text-link" href="#catalogue">View all products →</a></div><div className="products products-featured">{featuredProducts.map((product) => <ProductCard key={product.id} product={product} onView={setSelected} />)}</div></div></section>
        <section id="catalogue" className="catalogue section"><div className="shell"><div className="section-heading"><div><p className="kicker">The showroom catalogue</p><h2>Find what your project needs.</h2></div><p>Products are updated directly from our showroom inventory.</p></div><div className="filters"><label className="search"><span>Search catalogue</span><input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search sinks, taps, pipes…" /></label><label><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>Price</span><select value={price} onChange={(event) => setPrice(event.target.value)}><option value="all">Any price</option><option value="under-50">Under ₦50,000</option><option value="50-100">₦50,000 – ₦100,000</option><option value="100-plus">₦100,000+</option></select></label></div><p className="result-count">{isLoading ? "Loading products…" : `Showing ${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"}`}</p><div className="products">{isLoading ? <p className="empty">Loading the latest products…</p> : loadError ? <p className="empty">{loadError}</p> : filteredProducts.length ? filteredProducts.map((product) => <ProductCard key={product.id} product={product} onView={setSelected} />) : <p className="empty">No products match your search. Try another category or message us for help.</p>}</div></div></section>
        <section id="contact" className="contact"><div className="shell contact-inner"><div><p className="kicker">Need help deciding?</p><h2>Tell us what you are building.</h2><p>Our team will help you find suitable materials and send a quotation on WhatsApp.</p></div><a className="button button-light" href={orderLink()}>Chat with SF Plumbing Hub <span>↗</span></a></div></section>
      </main>
      <footer><div className="shell footer-grid"><div><a className="brand" href="#top">SF <b>Plumbing</b> Hub</a><p>Premium plumbing materials and sanitary ware for homes, businesses and construction projects.</p></div><div><b>Visit our showroom</b><p>Jonathan Layout, Building Materials Market<br />Niger State, Nigeria</p></div><div><b>Let&apos;s talk</b><p><a href={orderLink()}>WhatsApp us for availability</a><br /><a href="tel:+2340000000000">Add your business number</a></p></div></div><div className="shell copyright">© 2026 SF Plumbing Hub. <Link href="/dashboard">All rights reserved.</Link></div></footer>
      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-name" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close product details">×</button><div className="modal-grid"><div className="modal-image"><img src={selected.imageUrl || fallbackImage} alt={selected.name} /></div><div className="modal-info"><span className="tag">{selected.category} · {selected.sku}</span><h2 id="modal-name">{selected.name}</h2><p>{selected.description}</p><ul className="modal-features"><li>Selected for quality and dependable use</li><li>Suitable for residential and project applications</li><li>Ask our team about current availability</li></ul><b>{formatPrice(selected.price)}</b><a className="button modal-order" href={orderLink(selected)} target="_blank" rel="noreferrer">Order via WhatsApp</a></div></div></section></div>}
    </>
  );
}
