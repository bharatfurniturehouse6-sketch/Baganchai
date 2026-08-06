import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { fmtINR } from "../../lib/api";
import Reveal from "./Reveal";

export default function ProductCard({ p, i = 0 }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const wished = wishlist.some((w) => w.id === p.id);
  const off = Math.round(((p.mrp - p.sale_price) / p.mrp) * 100);
  const defaultWeight = p.variants?.[0]?.weight || p.weight;

  return (
    <Reveal delay={(i % 4) * 80}>
      <article className="group relative bg-cream rounded-2xl overflow-hidden border border-line hover:border-[color:var(--gold)]/60 hover:shadow-[0_20px_40px_-16px_rgba(31,58,46,0.20)] transition-all duration-500" data-testid={`product-card-${p.slug}`}>
        <Link to={`/product/${p.slug}`} className="block relative aspect-[4/5] overflow-hidden bg-beige">
          <img src={p.images?.[0]} alt={p.name} loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition duration-[900ms] ease-out" />
          {off > 0 && <span className="absolute top-3 left-3 text-[10px] uppercase tracking-widest bg-forest text-[color:var(--gold)] px-2.5 py-1 rounded-full font-semibold">{off}% Off</span>}
          {p.is_best_seller && <span className="absolute top-3 right-3 text-[10px] uppercase tracking-widest bg-[color:var(--gold)] text-forest px-2.5 py-1 rounded-full font-semibold">Best Seller</span>}
          <button onClick={(e) => { e.preventDefault(); toggleWishlist(p); }}
            className={`absolute bottom-3 right-3 w-9 h-9 rounded-full grid place-items-center bg-cream/90 border border-line backdrop-blur transition ${wished ? "text-[color:var(--gold)]" : "text-forest hover:text-[color:var(--gold)]"}`}
            data-testid={`wishlist-toggle-${p.slug}`} aria-label="Toggle wishlist">
            <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
          </button>
        </Link>
        <div className="p-5">
          <div className="text-[10px] uppercase tracking-widest text-brown/80 mb-1.5">{p.category}</div>
          <Link to={`/product/${p.slug}`}><h3 className="font-serif text-xl leading-tight text-forest group-hover:text-[color:var(--gold)] transition">{p.name}</h3></Link>
          <div className="flex items-center gap-1 mt-2 text-xs text-[color:var(--muted)]">
            <Star className="w-3 h-3 fill-[color:var(--gold)] text-[color:var(--gold)]" /> {p.rating?.toFixed(1)} · {p.review_count} reviews
          </div>
          <div className="flex items-end justify-between mt-4">
            <div>
              <div className="text-[10px] text-[color:var(--muted)] uppercase tracking-widest">{defaultWeight}</div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-lg text-forest font-medium">{fmtINR(p.sale_price)}</span>
                {p.mrp > p.sale_price && <span className="text-xs text-[color:var(--muted)] line-through">{fmtINR(p.mrp)}</span>}
              </div>
            </div>
            <button onClick={() => addToCart(p, 1)} className="w-9 h-9 rounded-full bg-forest hover:bg-[color:var(--forest-2)] text-[color:var(--gold)] grid place-items-center transition" data-testid={`add-cart-${p.slug}`} aria-label="Add to cart">
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
