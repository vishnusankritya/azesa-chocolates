"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SiteProduct } from "@/lib/site";
import ProductCard from "@/components/site/ProductCard";

const FILTERS: [string, string][] = [
  ["all", "All"],
  ["bundles", "Bundles & Hampers"],
  ["bars", "Bars ₹180"],
  ["pinatas", "Pinatas"],
  ["cookies", "Cookies"],
];

type SortKey = "featured" | "low" | "high" | "name";

export default function ShopClient({
  products,
  initialQuery = "",
  focusSearch = false,
}: {
  products: SiteProduct[];
  initialQuery?: string;
  focusSearch?: boolean;
}) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearch && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [focusSearch]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = products.filter((p) => {
      if (filter !== "all" && p.cat !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.meta.toLowerCase().includes(q) ||
        p.notes.some((n) => n.toLowerCase().includes(q))
      );
    });
    if (sort === "low") out = [...out].sort((a, b) => a.variants[0].price - b.variants[0].price);
    else if (sort === "high") out = [...out].sort((a, b) => b.variants[0].price - a.variants[0].price);
    else if (sort === "name") out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }, [products, filter, query, sort]);

  return (
    <section>
      <div className="wrap">
        <p
          style={{
            fontWeight: 900,
            letterSpacing: ".14em",
            textTransform: "uppercase",
            fontSize: ".78rem",
            margin: "0 0 .8rem",
          }}
        >
          Filter and sort
        </p>
        <div className="shop-bar" role="group" aria-label="Filter products">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              className="chip"
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              ref={inputRef}
              id="shopSearch"
              type="search"
              placeholder="Search flavours…"
              aria-label="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="sort">
            Sort{" "}
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>

        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <span className="serif">Nothing that sweet here… yet.</span>
            Try another search, or ask AZESAMAN below.
            <br />
            <br />
            <button
              className="btn btn-dark"
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
                setSort("featured");
              }}
            >
              Clear search &amp; filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
