import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Wallet, Banknote, Smartphone, Building2, Check, Tag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api, { fmtINR } from "../lib/api";
import { toast } from "sonner";

const PAY = [
  { id: "cod", label: "Cash on Delivery", icon: Banknote },
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Credit / Debit Card", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", icon: Building2 },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [addr, setAddr] = useState({ line1: "", line2: "", city: "", state: "", pincode: "", country: "India", phone: user?.phone || "" });
  const [pay, setPay] = useState("cod");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const shipping = subtotal >= 999 ? 0 : 79;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = Math.max(0, subtotal - discount) + shipping + tax;

  const applyCoupon = async () => {
    if (!coupon) return;
    try { const r = await api.post("/coupons/validate", { code: coupon, subtotal }); setDiscount(r.data.discount); setCouponMsg(`Applied · saved ${fmtINR(r.data.discount)}`); }
    catch (e) { setDiscount(0); setCouponMsg(e.response?.data?.detail || "Invalid coupon"); }
  };

  const placeOrder = async () => {
    if (!user) { toast.info("Please sign in to place an order."); nav("/login?next=/checkout"); return; }
    if (!addr.line1 || !addr.city || !addr.state || !addr.pincode || !addr.phone) { toast.error("Please fill your delivery address."); return; }
    setBusy(true);
    try {
      const payload = { items: items.map((i) => ({ product_id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
        address: addr, payment_method: pay, coupon_code: coupon, subtotal, discount, shipping, tax, total };
      const r = await api.post("/orders", payload);
      clearCart();
      toast.success("Order placed successfully!");
      nav(`/track-order?id=${r.data.id}`);
    } catch (e) { toast.error(e.response?.data?.detail || "Could not place order"); }
    finally { setBusy(false); }
  };

  if (items.length === 0) return <div className="text-center py-32 text-white/50">Your cart is empty. <a className="text-[#D4AF37] underline" href="/shop">Shop teas →</a></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-serif text-4xl md:text-5xl mb-10">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="glass rounded-2xl p-6">
            <h3 className="font-serif text-xl mb-5">Delivery Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[["line1", "Address Line 1", true], ["line2", "Address Line 2", false], ["city", "City", true], ["state", "State", true], ["pincode", "Pincode", true], ["phone", "Phone", true]].map(([k, l, r]) => (
                <input key={k} required={r} placeholder={l} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                  className="bg-white/5 border border-white/10 focus:border-[#D4AF37]/60 rounded-xl px-4 py-3 text-sm outline-none" data-testid={`addr-${k}`} />
              ))}
            </div>
          </section>

          <section className="glass rounded-2xl p-6">
            <h3 className="font-serif text-xl mb-5">Payment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PAY.map((m) => (
                <button key={m.id} onClick={() => setPay(m.id)}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition ${pay === m.id ? "border-[#D4AF37] bg-[#D4AF37]/10" : "border-white/10 hover:border-white/30"}`}
                  data-testid={`pay-${m.id}`}>
                  <m.icon className="w-5 h-5 text-[#D4AF37]" />
                  <span className="text-sm">{m.label}</span>
                  {pay === m.id && <Check className="w-4 h-4 ml-auto text-[#D4AF37]" />}
                </button>
              ))}
            </div>
            <div className="text-xs text-white/50 mt-4">Secure demo checkout. Real payment gateway can be enabled anytime.</div>
          </section>
        </div>

        <div className="glass rounded-2xl p-6 h-fit sticky top-24" data-testid="checkout-summary">
          <h3 className="font-serif text-2xl mb-4">Summary</h3>
          <div className="space-y-1.5 text-sm text-white/80 mb-4">
            {items.map((i) => (<div key={i.id} className="flex justify-between"><span className="truncate pr-3">{i.name} × {i.quantity}</span><span>{fmtINR(i.price * i.quantity)}</span></div>))}
          </div>
          <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmtINR(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-[#D4AF37]"><span>Discount</span><span>−{fmtINR(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : fmtINR(shipping)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{fmtINR(tax)}</span></div>
          </div>

          <div className="mt-5 flex gap-2">
            <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code"
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm outline-none" data-testid="coupon-input" />
            <button onClick={applyCoupon} className="flex items-center gap-1 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/10 rounded-full px-4 text-sm" data-testid="coupon-apply"><Tag className="w-3.5 h-3.5" /> Apply</button>
          </div>
          {couponMsg && <div className="text-xs mt-2 text-white/60">{couponMsg}</div>}

          <div className="border-t border-white/10 mt-5 pt-5 flex justify-between font-serif text-xl"><span>Total</span><span className="text-[#D4AF37]">{fmtINR(total)}</span></div>
          <button onClick={placeOrder} disabled={busy} className="mt-5 w-full bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full py-3 font-medium transition disabled:opacity-60" data-testid="place-order-btn">
            {busy ? "Placing order…" : "Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
