import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { LogOut, Package, MapPin, User as UserIcon, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { fmtINR } from "../lib/api";

export default function Account() {
  const { user, logout, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  useEffect(() => { if (user) api.get("/orders").then((r) => setOrders(r.data)).catch(() => {}); }, [user]);
  if (loading) return <div className="text-center py-24 text-white/50">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-center justify-between mb-10 flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">Your account</div>
          <h1 className="font-serif text-4xl md:text-5xl">Namaste, {user.name}</h1>
        </div>
        <button onClick={logout} className="inline-flex items-center gap-2 border border-white/15 hover:border-red-400/50 rounded-full px-5 py-2 text-sm" data-testid="logout-btn"><LogOut className="w-4 h-4" /> Sign out</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><UserIcon className="w-5 h-5 text-[#D4AF37]" /><h3 className="font-serif text-xl">Profile</h3></div>
          <div className="text-sm text-white/80 space-y-1"><div>{user.name}</div><div>{user.email}</div><div>{user.phone || "—"}</div></div>
        </div>
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><Heart className="w-5 h-5 text-[#D4AF37]" /><h3 className="font-serif text-xl">Wishlist</h3></div>
          <p className="text-white/70 text-sm mb-3">Save favourites and revisit anytime.</p>
          <Link to="/wishlist" className="text-[#D4AF37] gold-underline text-sm">View wishlist →</Link>
        </div>
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><MapPin className="w-5 h-5 text-[#D4AF37]" /><h3 className="font-serif text-xl">Addresses</h3></div>
          <p className="text-white/70 text-sm">You can add addresses at checkout. Address book is coming soon.</p>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-center gap-3 mb-5"><Package className="w-5 h-5 text-[#D4AF37]" /><h2 className="font-serif text-2xl">Order History</h2></div>
        {orders.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-white/60">No orders yet. <Link to="/shop" className="text-[#D4AF37] underline">Start shopping →</Link></div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="glass rounded-2xl p-5 flex flex-wrap items-center gap-4 justify-between" data-testid={`order-${o.id}`}>
                <div>
                  <div className="text-xs text-white/50">Order #{o.id}</div>
                  <div className="font-serif text-lg">{o.items.map((i) => i.name).join(", ")}</div>
                  <div className="text-xs text-white/50 mt-1">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-[#D4AF37] font-medium">{fmtINR(o.total)}</div>
                  <div className="text-xs uppercase tracking-widest text-white/60 mt-1">{o.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
