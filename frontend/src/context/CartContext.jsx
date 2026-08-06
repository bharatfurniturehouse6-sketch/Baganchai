import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("bc_cart") || "[]"));
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem("bc_wl") || "[]"));

  useEffect(() => { localStorage.setItem("bc_cart", JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem("bc_wl", JSON.stringify(wishlist)); }, [wishlist]);

  const addToCart = (p, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === p.id);
      if (found) return prev.map((i) => i.id === p.id ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { id: p.id, slug: p.slug, name: p.name, price: p.sale_price, image: p.images?.[0] || "", quantity: qty }];
    });
    toast.success(`${p.name} added to cart`);
  };
  const updateQty = (id, q) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, quantity: Math.max(1, q) } : i));
  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setItems([]);

  const toggleWishlist = (p) => {
    setWishlist((prev) => {
      if (prev.find((i) => i.id === p.id)) { toast.info(`Removed from wishlist`); return prev.filter((i) => i.id !== p.id); }
      toast.success(`Added to wishlist`);
      return [...prev, { id: p.id, slug: p.slug, name: p.name, price: p.sale_price, image: p.images?.[0] || "" }];
    });
  };

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartCtx.Provider value={{ items, wishlist, addToCart, updateQty, removeItem, clearCart, toggleWishlist, subtotal, count }}>
      {children}
    </CartCtx.Provider>
  );
}
