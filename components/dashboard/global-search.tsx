"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { GlobalSearchResult } from "@/lib/dashboard-data";

const typeLabels: Record<GlobalSearchResult["type"], string> = {
  product: "Product",
  category: "Category",
  sale: "Sale",
  admin: "Admin",
};

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const normalized = query.trim();

    if (normalized.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);

      try {
        const response = await fetch(`/api/search?query=${encodeURIComponent(normalized)}`);
        const payload = await response.json();
        setResults(payload.results ?? []);
      } finally {
        setIsLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timeout);
  }, [query]);

  const groupedResults = useMemo(() => {
    return results.reduce<Record<string, GlobalSearchResult[]>>((groups, result) => {
      const key = result.type;
      groups[key] = groups[key] ? [...groups[key], result] : [result];
      return groups;
    }, {});
  }, [results]);

  return (
    <div className="dashboard-search">
      <label className="dashboard-search-field">
        <span className="dashboard-search-icon" aria-hidden="true">
          Search
        </span>
        <input
          aria-label="Search dashboard records"
          onBlur={() => window.setTimeout(() => setIsOpen(false), 120)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search products, categories, sales, admins..."
          value={query}
        />
      </label>

      {isOpen && (query.trim().length > 0 || isLoading) ? (
        <div className="dashboard-search-results">
          {isLoading ? <p className="dashboard-search-empty">Searching database...</p> : null}

          {!isLoading && results.length === 0 && query.trim().length >= 2 ? (
            <p className="dashboard-search-empty">No matching records found.</p>
          ) : null}

          {!isLoading &&
            Object.entries(groupedResults).map(([type, items]) => (
              <div className="dashboard-search-group" key={type}>
                <p className="dashboard-search-group-label">{typeLabels[type as GlobalSearchResult["type"]]}</p>
                <div className="dashboard-search-group-list">
                  {items.map((item) => (
                    <Link
                      className="dashboard-search-item"
                      href={item.href}
                      key={`${item.type}-${item.id}`}
                      onClick={() => setIsOpen(false)}
                    >
                      <strong>{item.title}</strong>
                      <span>{item.subtitle}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
        </div>
      ) : null}
    </div>
  );
}
