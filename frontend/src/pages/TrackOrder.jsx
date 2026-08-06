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
        <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-2">Where's my tea?</div>
        <h1 className="font-serif text-4xl md:text-5xl text-forest">Track Your Order</h1>
      </div>
      <div className="bg-beige/60 border border-line rounded-2xl p-4 flex gap-2">
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter your order id (e.g. BCXXXXXXXX)" className="flex-1 bg-cream border border-line rounded-full px-4 py-3 text-sm outline-none text-forest" data-testid="track-input" />
        <button onClick={() => { setParams({ id }); load(id); }} className="bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full px-5 flex items-center gap-2 text-sm font-medium" data-testid="track-btn"><Search className="w-4 h-4" /> Track</button>
      </div>
      {err && <div className="text-red-500 text-sm mt-4">{err}</div>}
      {order && (
        <div className="bg-beige/60 border border-line rounded-2xl p-8 mt-6" data-testid="track-result">
          <div className="flex justify-between items-center mb-8">
            <div><div className="text-xs text-[color:var(--muted)]">Order #{order.id}</div><div className="font-serif text-2xl text-forest">{fmtINR(order.total)}</div></div>
            <div className="text-xs uppercase tracking-widest text-[color:var(--gold)]">{order.status}</div>
          </div>
          <div className="flex justify-between items-center relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-line" />
            <div className="absolute top-5 left-0 h-0.5 bg-[color:var(--gold)] transition-all" style={{ width: `${(Math.max(0, current) / (STAGES.length - 1)) * 100}%` }} />
            {STAGES.map((s, i) => (
              <div key={s.key} className="relative flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full grid place-items-center border ${i <= current ? "bg-forest text-[color:var(--gold)] border-forest" : "bg-cream text-forest/40 border-line"}`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] uppercase tracking-widest text-forest">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
