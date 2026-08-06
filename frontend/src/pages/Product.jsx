import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, Heart, ShoppingBag, Minus, Plus, Check, Truck, ShieldCheck, Leaf } from "lucide-react";
import api, { fmtINR } from "../lib/api";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/site/ProductCard";
import { useNavigate } from "react-router-dom";

export default function Product() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const nav = useNavigate();

  useEffect(() => { setP(null); setQty(1); api.get(`/products/${slug}`).then((r) => setP(r.data)).catch(() => {}); }, [slug]);

  if (!p) return <div className="max-w-7xl mx-auto px-6 py-32 text-center text-white/50">Loading…</div>;
  const wished = wishlist.some((w) => w.id === p.id);
  const off = Math.round(((p.mrp - p.sale_price) / p.mrp) * 100);

  const buyNow = () => { addToCart(p, qty); nav("/checkout"); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="text-xs text-white/50 mb-8"><Link to="/" className="hover:text-white">Home</Link> / <Link to="/shop" className="hover:text-white">Shop</Link> / <span className="text-white/80">{p.name}</span></nav>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <div className="relative aspect-square rounded-3xl overflow-hidden border border-white/10 bg-[#0C2314]/40">
            <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
            {off > 0 && <span className="absolute top-4 left-4 text-[10px] uppercase tracking-widest bg-[#D4AF37] text-black px-3 py-1.5 rounded-full font-semibold">{off}% Off</span>}
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">{p.category} · {p.weight}</div>
          <h1 className="font-serif text-3xl md:text-5xl leading-tight" data-testid="product-name">{p.name}</h1>
          <div className="flex items-center gap-3 mt-4 text-sm">
            <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.floor(p.rating) ? "fill-[#D4AF37] text-[#D4AF37]" : "text-white/30"}`} />)}</div>
            <span className="text-white/60">{p.rating?.toFixed(1)} · {p.review_count} reviews</span>
          </div>
          <p className="text-white/70 mt-6 leading-relaxed">{p.description}</p>
          <div className="mt-8 flex items-baseline gap-3">
            <span className="text-3xl font-serif text-white">{fmtINR(p.sale_price)}</span>
            {p.mrp > p.sale_price && <span className="text-white/40 line-through">{fmtINR(p.mrp)}</span>}
            {off > 0 && <span className="text-[#D4AF37] text-sm">Save {fmtINR(p.mrp - p.sale_price)}</span>}
          </div>
          <div className="mt-2 text-xs text-white/50">Inclusive of all taxes</div>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-white/15 rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 grid place-items-center text-white/70 hover:text-white" data-testid="qty-minus"><Minus className="w-4 h-4" /></button>
              <span className="w-10 text-center" data-testid="qty-val">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-10 h-10 grid place-items-center text-white/70 hover:text-white" data-testid="qty-plus"><Plus className="w-4 h-4" /></button>
            </div>
            <span className="text-xs text-white/60"><Check className="inline w-3 h-3 text-[#D4AF37]" /> {p.stock > 0 ? "In stock" : "Out of stock"}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => addToCart(p, qty)} className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#D4AF37]/60 rounded-full px-6 py-3 text-white transition" data-testid="add-to-cart-btn">
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
            <button onClick={buyNow} className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full px-6 py-3 font-medium transition" data-testid="buy-now-btn">Buy Now</button>
            <button onClick={() => toggleWishlist(p)} className={`w-12 h-12 rounded-full grid place-items-center border border-white/15 ${wished ? "text-[#D4AF37]" : "text-white/70 hover:text-white"}`} data-testid="wl-btn"><Heart className={`w-5 h-5 ${wished ? "fill-current" : ""}`} /></button>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-8 text-xs">
            {[[Truck, "Free shipping ₹999+"], [ShieldCheck, "FSSAI Certified"], [Leaf, "100% Assam"]].map(([Icon, t]) => (
              <div key={t} className="glass-light rounded-xl p-3 flex flex-col items-center gap-1 text-center text-white/70">
                <Icon className="w-4 h-4 text-[#D4AF37]" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-16 border-t border-white/10 pt-10">
        <div className="flex gap-6 mb-6 flex-wrap">
          {[["desc", "Description"], ["benefits", "Benefits"], ["ingredients", "Ingredients"], ["brewing", "Brewing"], ["reviews", `Reviews (${p.reviews?.length || 0})`]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`text-sm uppercase tracking-widest pb-2 border-b-2 transition ${tab === k ? "border-[#D4AF37] text-[#D4AF37]" : "border-transparent text-white/60 hover:text-white"}`}
              data-testid={`tab-${k}`}>{l}</button>
          ))}
        </div>
        <div className="text-white/75 leading-relaxed max-w-3xl">
          {tab === "desc" && <p>{p.long_description || p.description}</p>}
          {tab === "benefits" && <ul className="space-y-2">{p.benefits?.map((b, i) => <li key={i} className="flex gap-2"><Leaf className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0" /> {b}</li>)}</ul>}
          {tab === "ingredients" && <ul className="space-y-2">{p.ingredients?.map((b, i) => <li key={i}>· {b}</li>)}</ul>}
          {tab === "brewing" && <p>{p.brewing_guide}</p>}
          {tab === "reviews" && (
            <div className="space-y-6">
              {p.reviews?.length ? p.reviews.map((r) => (
                <div key={r.id} className="glass-light rounded-xl p-5">
                  <div className="flex gap-1">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />)}</div>
                  <div className="font-serif text-lg mt-2">{r.title}</div>
                  <p className="text-white/70 text-sm mt-1">{r.comment}</p>
                  <div className="text-xs text-white/50 mt-3">— {r.user_name}</div>
                </div>
              )) : <p>No reviews yet.</p>}
            </div>
          )}
        </div>
      </div>

      {/* RELATED */}
      {p.related?.length > 0 && (
        <div className="mt-24">
          <h2 className="font-serif text-3xl md:text-4xl mb-8">You may also love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {p.related.map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}
          </div>
        </div>
      )}
    </div>
  );
}
