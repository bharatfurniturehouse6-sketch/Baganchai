import React from "react";
import { Link } from "react-router-dom";
import { Heart, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { fmtINR } from "../lib/api";

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useCart();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-2">Saved for later</div>
        <h1 className="font-serif text-4xl md:text-5xl text-forest">Your Wishlist</h1>
      </div>
      {wishlist.length === 0 ? (
        <div className="bg-beige/60 border border-line rounded-2xl p-16 text-center" data-testid="wl-empty">
          <Heart className="w-12 h-12 mx-auto text-[color:var(--gold)] mb-4" />
          <p className="text-forest/70">Nothing saved yet. Fall in love while you shop.</p>
          <Link to="/shop" className="inline-block mt-5 bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full px-6 py-2.5 font-medium">Explore Shop</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.map((w) => (
            <div key={w.id} className="bg-beige/60 border border-line rounded-2xl p-4 flex gap-4">
              <img src={w.image} alt={w.name} className="w-24 h-28 object-cover rounded-xl" />
              <div className="flex-1">
                <Link to={`/product/${w.slug}`} className="font-serif text-lg text-forest hover:text-[color:var(--gold)]">{w.name}</Link>
                <div className="text-[color:var(--gold)] text-sm mt-1 font-medium">{fmtINR(w.price)}</div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => addToCart({ id: w.id, slug: w.slug, name: w.name, sale_price: w.price, mrp: w.price, weight: "default", images: [w.image] })} className="text-xs bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full px-4 py-1.5 font-medium">Add to cart</button>
                  <button onClick={() => toggleWishlist({ id: w.id })} className="text-xs text-[color:var(--muted)] hover:text-red-500 flex items-center gap-1"><X className="w-3 h-3" /> Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
