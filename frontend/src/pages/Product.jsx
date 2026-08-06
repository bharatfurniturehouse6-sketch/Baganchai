import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Star, Heart, ShoppingBag, Minus, Plus, Check, Truck, ShieldCheck, Leaf, ChevronDown } from "lucide-react";
import api, { fmtINR } from "../lib/api";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/site/ProductCard";

export default function Product() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const [variant, setVariant] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const nav = useNavigate();

  useEffect(() => {
    setP(null); setQty(1); setActiveImg(0);
    api.get(`/products/${slug}`).then((r) => { setP(r.data); setVariant(r.data.variants?.[0] || null); }).catch(() => {});
  }, [slug]);

  if (!p) return (
    <div className="max-w-7xl mx-auto px-6 py-32 text-center text-[color:var(--muted)]">
      <div className="tea-loader inline-block w-8 h-8 rounded-full border-2 border-[color:var(--gold)] border-t-transparent mb-4"></div>
      <div>Steeping the details…</div>
    </div>
  );
  const wished = wishlist.some((w) => w.id === p.id);
  const price = variant?.sale_price ?? p.sale_price;
  const mrp = variant?.mrp ?? p.mrp;
  const stock = variant?.stock ?? p.stock;
  const off = Math.round(((mrp - price) / mrp) * 100);

  const buyNow = () => { addToCart(p, qty, variant); nav("/checkout"); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="text-xs text-[color:var(--muted)] mb-8"><Link to="/" className="hover:text-forest">Home</Link> / <Link to="/shop" className="hover:text-forest">Shop</Link> / <span className="text-forest">{p.name}</span></nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <div className="relative aspect-square rounded-3xl overflow-hidden border border-line bg-beige">
            <img src={p.images?.[activeImg]} alt={p.name} className="w-full h-full object-cover" />
            {off > 0 && <span className="absolute top-4 left-4 text-[10px] uppercase tracking-widest bg-forest text-[color:var(--gold)] px-3 py-1.5 rounded-full font-semibold">{off}% Off</span>}
          </div>
          {p.images?.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {p.images.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`aspect-square rounded-xl overflow-hidden border transition ${activeImg === i ? "border-[color:var(--gold)] ring-2 ring-[color:var(--gold)]/30" : "border-line"}`} data-testid={`thumb-${i}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">{p.category}</div>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight text-forest" data-testid="product-name">{p.name}</h1>
          <div className="flex items-center gap-3 mt-4 text-sm">
            <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.floor(p.rating) ? "fill-[color:var(--gold)] text-[color:var(--gold)]" : "text-forest/20"}`} />)}</div>
            <span className="text-[color:var(--muted)]">{p.rating?.toFixed(1)} · {p.review_count} reviews</span>
          </div>
          <p className="text-forest/75 mt-6 leading-relaxed">{p.description}</p>

          <div className="mt-8 flex items-baseline gap-3">
            <span className="text-4xl font-serif text-forest">{fmtINR(price)}</span>
            {mrp > price && <span className="text-lg text-[color:var(--muted)] line-through">{fmtINR(mrp)}</span>}
            {off > 0 && <span className="text-[color:var(--gold)] text-sm font-medium">Save {fmtINR(mrp - price)}</span>}
          </div>
          <div className="mt-1 text-xs text-[color:var(--muted)]">Inclusive of all taxes · Free shipping over ₹499</div>

          {p.variants?.length > 0 && (
            <div className="mt-7">
              <div className="text-xs uppercase tracking-widest text-forest/70 mb-3">Weight</div>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((v) => (
                  <button key={v.weight} onClick={() => setVariant(v)}
                    className={`px-4 py-2 rounded-full text-sm border transition ${variant?.weight === v.weight ? "bg-forest text-cream border-forest" : "border-line text-forest hover:border-forest"}`}
                    data-testid={`variant-${v.weight}`}>
                    {v.weight} <span className="opacity-70">· {fmtINR(v.sale_price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center gap-4">
            <div className="flex items-center border border-line rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 grid place-items-center text-forest/70 hover:text-forest" data-testid="qty-minus"><Minus className="w-4 h-4" /></button>
              <span className="w-10 text-center text-forest" data-testid="qty-val">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-10 h-10 grid place-items-center text-forest/70 hover:text-forest" data-testid="qty-plus"><Plus className="w-4 h-4" /></button>
            </div>
            <span className="text-xs text-[color:var(--muted)]"><Check className="inline w-3 h-3 text-[color:var(--gold)]" /> {stock > 0 ? "In stock" : "Out of stock"}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => addToCart(p, qty, variant)} className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 border border-forest text-forest hover:bg-forest hover:text-cream rounded-full px-6 py-3.5 font-medium transition" data-testid="add-to-cart-btn">
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
            <button onClick={buyNow} className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full px-6 py-3.5 font-medium transition" data-testid="buy-now-btn">Buy Now</button>
            <button onClick={() => toggleWishlist(p)} className={`w-12 h-12 rounded-full grid place-items-center border border-line hover:border-[color:var(--gold)] ${wished ? "text-[color:var(--gold)]" : "text-forest hover:text-[color:var(--gold)]"}`} data-testid="wl-btn"><Heart className={`w-5 h-5 ${wished ? "fill-current" : ""}`} /></button>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-8 text-xs">
            {[[Truck, "Free shipping ₹499+"], [ShieldCheck, "FSSAI Certified"], [Leaf, "100% Natural"]].map(([Icon, t]) => (
              <div key={t} className="bg-beige/60 border border-line rounded-xl p-3 flex flex-col items-center gap-1 text-center text-forest/80">
                <Icon className="w-4 h-4 text-[color:var(--gold)]" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-20 border-t border-line pt-10">
        <div className="flex gap-6 mb-6 flex-wrap">
          {[["desc", "Description"], ["benefits", "Benefits"], ["ingredients", "Ingredients"], ["brewing", "Brewing"], ["reviews", `Reviews (${p.reviews?.length || 0})`], ["faq", "FAQ"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`text-sm uppercase tracking-widest pb-2 border-b-2 transition ${tab === k ? "border-[color:var(--gold)] text-[color:var(--gold)]" : "border-transparent text-forest/60 hover:text-forest"}`}
              data-testid={`tab-${k}`}>{l}</button>
          ))}
        </div>
        <div className="text-forest/80 leading-relaxed max-w-3xl">
          {tab === "desc" && <p>{p.long_description || p.description}</p>}
          {tab === "benefits" && <ul className="space-y-2">{p.benefits?.map((b, i) => <li key={i} className="flex gap-2"><Leaf className="w-4 h-4 text-[color:var(--gold)] mt-1 shrink-0" /> {b}</li>)}</ul>}
          {tab === "ingredients" && <ul className="space-y-2">{p.ingredients?.map((b, i) => <li key={i}>· {b}</li>)}</ul>}
          {tab === "brewing" && <p>{p.brewing_guide}</p>}
          {tab === "reviews" && (
            <div className="space-y-6">
              {p.reviews?.length ? p.reviews.map((r) => (
                <div key={r.id} className="bg-beige/60 border border-line rounded-xl p-5">
                  <div className="flex gap-1">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" />)}</div>
                  <div className="font-serif text-lg mt-2 text-forest">{r.title}</div>
                  <p className="text-forest/70 text-sm mt-1">{r.comment}</p>
                  <div className="text-xs text-[color:var(--muted)] mt-3">— {r.user_name}</div>
                </div>
              )) : <p>No reviews yet.</p>}
            </div>
          )}
          {tab === "faq" && (
            <div>
              {(p.faqs || []).map((f, i) => (
                <div key={i} className="border-b border-line py-4">
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex justify-between items-center text-left text-forest font-serif text-lg" data-testid={`p-faq-${i}`}>
                    {f.q} <ChevronDown className={`w-4 h-4 transition ${openFaq === i ? "rotate-180 text-[color:var(--gold)]" : ""}`} />
                  </button>
                  {openFaq === i && <p className="text-forest/70 text-sm mt-2 leading-relaxed">{f.a}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RELATED */}
      {p.related?.length > 0 && (
        <div className="mt-24">
          <h2 className="font-serif text-3xl md:text-4xl mb-8 text-forest">You may also love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {p.related.map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}
          </div>
        </div>
      )}
    </div>
  );
}
