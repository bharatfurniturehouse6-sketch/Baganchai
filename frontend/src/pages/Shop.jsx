import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../lib/api";
import ProductCard from "../components/site/ProductCard";
import { SlidersHorizontal } from "lucide-react";
import Reveal from "../components/site/Reveal";

const CATEGORIES = [
  "all", "Assam CTC Tea", "Assam Premium Leaf Tea", "Assam Orthodox Tea", "Masala Chai", "Cardamom Tea",
  "Ginger Tea", "Elaichi Chai", "Green Tea", "Black Tea", "Darjeeling Tea", "English Breakfast Tea",
  "Earl Grey Tea", "Lemon Tea", "Tulsi Tea", "Herbal Tea", "Kashmiri Kahwa", "Chamomile Tea", "Hibiscus Tea",
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("featured");
  const category = params.get("category") || "all";
  const q = params.get("q") || "";

  useEffect(() => {
    api.get("/products", { params: { category: category === "all" ? undefined : category, q: q || undefined } })
      .then((r) => setProducts(r.data)).catch(() => {});
  }, [category, q]);

  const sorted = useMemo(() => {
    const arr = [...products];
    if (sort === "price-asc") arr.sort((a, b) => a.sale_price - b.sale_price);
    if (sort === "price-desc") arr.sort((a, b) => b.sale_price - a.sale_price);
    if (sort === "rating") arr.sort((a, b) => b.rating - a.rating);
    return arr;
  }, [products, sort]);

  const setCat = (c) => { const p = new URLSearchParams(params); if (c === "all") p.delete("category"); else p.set("category", c); setParams(p); };

  return (
    <div>
      {/* Shop hero */}
      <div className="bg-beige/60 border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">The Shop</div>
          <h1 className="font-serif text-5xl md:text-6xl text-forest">All Teas & Blends</h1>
          <p className="text-forest/60 mt-4 max-w-xl mx-auto">From single-estate Assam CTC to heirloom botanicals — explore our complete tea collection.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-3 justify-between items-center mb-10">
          <div className="flex flex-wrap gap-2 max-w-4xl" data-testid="filter-bar">
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-3.5 py-1.5 text-[11px] uppercase tracking-widest rounded-full border transition ${category === c ? "bg-forest text-cream border-forest" : "border-line text-forest hover:border-forest hover:bg-beige/50"}`}
                data-testid={`filter-${c}`}>{c === "all" ? "All Teas" : c}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <SlidersHorizontal className="w-4 h-4 text-[color:var(--muted)]" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-cream border border-line rounded-full px-4 py-2 text-forest outline-none" data-testid="sort-select">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="text-center text-[color:var(--muted)] py-20" data-testid="shop-empty">No teas match your criteria.</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {sorted.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}
