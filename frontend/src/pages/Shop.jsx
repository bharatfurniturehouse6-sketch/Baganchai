import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../lib/api";
import ProductCard from "../components/site/ProductCard";
import { SlidersHorizontal } from "lucide-react";

const CATEGORIES = ["all", "CTC Tea", "Flavoured", "Green Tea", "Premium", "Blends", "Gift", "Corporate", "Bulk"];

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">The Shop</div>
        <h1 className="font-serif text-4xl md:text-6xl">All teas & blends</h1>
        <p className="text-white/60 mt-3">Explore our full collection — from morning CTC to reserve rarities.</p>
      </div>

      <div className="flex flex-wrap gap-3 justify-between items-center mb-10">
        <div className="flex flex-wrap gap-2" data-testid="filter-bar">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-4 py-2 text-xs uppercase tracking-widest rounded-full border transition ${category === c ? "bg-[#D4AF37] text-black border-[#D4AF37]" : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"}`}
              data-testid={`filter-${c}`}>{c}</button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <SlidersHorizontal className="w-4 h-4 text-white/60" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent border border-white/15 rounded-full px-4 py-2 text-white outline-none" data-testid="sort-select">
            <option className="bg-[#0A0F0C]" value="featured">Featured</option>
            <option className="bg-[#0A0F0C]" value="price-asc">Price: Low to High</option>
            <option className="bg-[#0A0F0C]" value="price-desc">Price: High to Low</option>
            <option className="bg-[#0A0F0C]" value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center text-white/50 py-20" data-testid="shop-empty">No teas match your criteria.</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {sorted.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      )}
    </div>
  );
}
