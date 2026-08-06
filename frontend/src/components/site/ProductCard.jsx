import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "../../context/CartContext";
import { fmtINR } from "../../lib/api";

export default function ProductCard({ p, i = 0 }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const wished = wishlist.some((w) => w.id === p.id);
  const off = Math.round(((p.mrp - p.sale_price) / p.mrp) * 100);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (i % 6) * 0.06 }}
      className="group relative bg-[#0C2314]/40 border border-white/10 rounded-2xl overflow-hidden hover:border-[#D4AF37]/40 transition"
      data-testid={`product-card-${p.slug}`}>
      <Link to={`/product/${p.slug}`} className="block relative aspect-[4/5] overflow-hidden">
        <img src={p.images?.[0]} alt={p.name} loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
        {off > 0 && <span className="absolute top-3 left-3 text-[10px] uppercase tracking-widest bg-[#D4AF37] text-black px-2.5 py-1 rounded-full font-semibold">{off}% Off</span>}
        {p.is_best_seller && <span className="absolute top-3 right-3 text-[10px] uppercase tracking-widest bg-black/50 backdrop-blur px-2.5 py-1 rounded-full text-[#D4AF37] border border-[#D4AF37]/40">Best Seller</span>}
        <button onClick={(e) => { e.preventDefault(); toggleWishlist(p); }}
          className={`absolute bottom-3 right-3 w-9 h-9 rounded-full grid place-items-center glass-light transition ${wished ? "text-[#D4AF37]" : "text-white/80 hover:text-[#D4AF37]"}`}
          data-testid={`wishlist-toggle-${p.slug}`} aria-label="Toggle wishlist">
          <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
        </button>
      </Link>
      <div className="p-5">
        <div className="text-[10px] uppercase tracking-widest text-[#D4AF37]/90 mb-2">{p.category}</div>
        <Link to={`/product/${p.slug}`}><h3 className="font-serif text-xl leading-tight text-white group-hover:text-[#D4AF37] transition">{p.name}</h3></Link>
        <div className="flex items-center gap-1 mt-2 text-xs text-white/60"><Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" /> {p.rating?.toFixed(1)} · {p.review_count} reviews</div>
        <div className="flex items-end justify-between mt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg text-white font-medium">{fmtINR(p.sale_price)}</span>
            {p.mrp > p.sale_price && <span className="text-xs text-white/40 line-through">{fmtINR(p.mrp)}</span>}
          </div>
          <button onClick={() => addToCart(p, 1)} className="w-9 h-9 rounded-full bg-[#D4AF37] hover:bg-[#E5C158] text-black grid place-items-center transition" data-testid={`add-cart-${p.slug}`} aria-label="Add to cart">
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
