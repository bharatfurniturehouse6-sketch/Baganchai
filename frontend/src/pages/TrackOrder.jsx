import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Truck, Package, Home as HomeIcon, Search } from "lucide-react";
import api, { fmtINR } from "../lib/api";

const STAGES = [
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: HomeIcon },
];

export default function TrackOrder() {
  const [params, setParams] = useSearchParams();
  const [id, setId] = useState(params.get("id") || "");
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState("");

  const load = async (oid) => {
    setErr(""); setOrder(null);
    try { const r = await api.get(`/orders/track/${oid}`); setOrder(r.data); }
    catch { setErr("Order not found. Please check your order id."); }
  };
  useEffect(() => { if (params.get("id")) load(params.get("id")); }, []);

  const current = order ? STAGES.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-8">
        <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">Where's my tea?</div>
        <h1 className="font-serif text-4xl md:text-5xl">Track Your Order</h1>
      </div>
      <div className="glass rounded-2xl p-6 flex gap-2">
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter your order id (e.g. BCXXXXXXXX)" className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm outline-none" data-testid="track-input" />
        <button onClick={() => { setParams({ id }); load(id); }} className="bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full px-5 flex items-center gap-2 text-sm font-medium" data-testid="track-btn"><Search className="w-4 h-4" /> Track</button>
      </div>
      {err && <div className="text-red-400 text-sm mt-4">{err}</div>}
      {order && (
        <div className="glass rounded-2xl p-8 mt-6" data-testid="track-result">
          <div className="flex justify-between items-center mb-6">
            <div><div className="text-xs text-white/50">Order #{order.id}</div><div className="font-serif text-2xl">{fmtINR(order.total)}</div></div>
            <div className="text-xs uppercase tracking-widest text-[#D4AF37]">{order.status}</div>
          </div>
          <div className="flex justify-between items-center relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10" />
            <div className="absolute top-5 left-0 h-0.5 bg-[#D4AF37] transition-all" style={{ width: `${(Math.max(0, current) / (STAGES.length - 1)) * 100}%` }} />
            {STAGES.map((s, i) => (
              <div key={s.key} className="relative flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full grid place-items-center border ${i <= current ? "bg-[#D4AF37] text-black border-[#D4AF37]" : "bg-[#0A0F0C] text-white/50 border-white/20"}`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] uppercase tracking-widest">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
