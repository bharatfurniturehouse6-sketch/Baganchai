import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, X, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { fmtINR } from "../lib/api";

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const nav = useNavigate();
  if (items.length === 0) return (
    <div className="max-w-3xl mx-auto text-center py-32 px-6" data-testid="empty-cart">
      <ShoppingBag className="w-14 h-14 text-[#D4AF37] mx-auto mb-6" />
      <h1 className="font-serif text-4xl mb-3">Your cart awaits</h1>
      <p className="text-white/60 mb-8">Nothing steeping yet. Explore our teas and treat yourself.</p>
      <Link to="/shop" className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full px-7 py-3 font-medium">Browse Shop <ArrowRight className="w-4 h-4" /></Link>
    </div>
  );
  const shipping = subtotal >= 999 ? 0 : 79;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-serif text-4xl md:text-5xl mb-10">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map((i) => (
            <div key={i.id} className="glass rounded-2xl p-4 flex gap-4 items-center" data-testid={`cart-item-${i.id}`}>
              <img src={i.image} alt={i.name} className="w-20 h-24 object-cover rounded-xl" />
              <div className="flex-1">
                <div className="font-serif text-lg">{i.name}</div>
                <div className="text-sm text-[#D4AF37] mt-1">{fmtINR(i.price)}</div>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-white/15 rounded-full">
                    <button onClick={() => updateQty(i.id, i.quantity - 1)} className="w-8 h-8 grid place-items-center"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="w-8 text-center text-sm">{i.quantity}</span>
                    <button onClick={() => updateQty(i.id, i.quantity + 1)} className="w-8 h-8 grid place-items-center"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                  <button onClick={() => removeItem(i.id)} className="text-white/50 hover:text-red-400 text-xs flex items-center gap-1"><X className="w-3.5 h-3.5" /> Remove</button>
                </div>
              </div>
              <div className="text-right font-medium">{fmtINR(i.price * i.quantity)}</div>
            </div>
          ))}
        </div>
        <div className="glass rounded-2xl p-6 h-fit sticky top-24" data-testid="cart-summary">
          <h3 className="font-serif text-2xl mb-5">Order Summary</h3>
          <div className="space-y-2 text-sm text-white/80">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmtINR(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : fmtINR(shipping)}</span></div>
            <div className="flex justify-between"><span>Tax (5% GST)</span><span>{fmtINR(tax)}</span></div>
          </div>
          <div className="border-t border-white/10 mt-5 pt-5 flex justify-between font-serif text-xl"><span>Total</span><span className="text-[#D4AF37]">{fmtINR(total)}</span></div>
          <button onClick={() => nav("/checkout")} className="mt-6 w-full bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full py-3 font-medium transition flex items-center justify-center gap-2" data-testid="checkout-btn">Proceed to Checkout <ArrowRight className="w-4 h-4" /></button>
          <div className="text-xs text-white/50 text-center mt-4">Coupons applied at checkout.</div>
        </div>
      </div>
    </div>
  );
}
