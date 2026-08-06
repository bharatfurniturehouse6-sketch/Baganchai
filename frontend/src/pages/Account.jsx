import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { LogOut, Package, MapPin, User as UserIcon, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { fmtINR } from "../lib/api";

export default function Account() {
  const { user, logout, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  useEffect(() => { if (user) api.get("/orders").then((r) => setOrders(r.data)).catch(() => {}); }, [user]);
  if (loading) return <div className="text-center py-24 text-[color:var(--muted)]">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-center justify-between mb-10 flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-2">Your account</div>
          <h1 className="font-serif text-4xl md:text-5xl text-forest">Namaste, {user.name}</h1>
        </div>
        <button onClick={logout} className="inline-flex items-center gap-2 border border-line hover:border-red-400 hover:text-red-500 rounded-full px-5 py-2 text-sm text-forest transition" data-testid="logout-btn"><LogOut className="w-4 h-4" /> Sign out</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-beige/60 border border-line rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><UserIcon className="w-5 h-5 text-[color:var(--gold)]" /><h3 className="font-serif text-xl text-forest">Profile</h3></div>
          <div className="text-sm text-forest/80 space-y-1"><div>{user.name}</div><div>{user.email}</div><div>{user.phone || "—"}</div></div>
        </div>
        <div className="bg-beige/60 border border-line rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><Heart className="w-5 h-5 text-[color:var(--gold)]" /><h3 className="font-serif text-xl text-forest">Wishlist</h3></div>
          <p className="text-forest/70 text-sm mb-3">Save favourites and revisit anytime.</p>
          <Link to="/wishlist" className="text-[color:var(--gold)] ink-underline text-sm">View wishlist →</Link>
        </div>
        <div className="bg-beige/60 border border-line rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><MapPin className="w-5 h-5 text-[color:var(--gold)]" /><h3 className="font-serif text-xl text-forest">Addresses</h3></div>
          <p className="text-forest/70 text-sm">You can add addresses at checkout. Address book is coming soon.</p>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-center gap-3 mb-5"><Package className="w-5 h-5 text-[color:var(--gold)]" /><h2 className="font-serif text-2xl text-forest">Order History</h2></div>
        {orders.length === 0 ? (
          <div className="bg-beige/60 border border-line rounded-2xl p-8 text-center text-forest/60">No orders yet. <Link to="/shop" className="text-[color:var(--gold)] underline">Start shopping →</Link></div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="bg-beige/60 border border-line rounded-2xl p-5 flex flex-wrap items-center gap-4 justify-between" data-testid={`order-${o.id}`}>
                <div>
                  <div className="text-xs text-[color:var(--muted)]">Order #{o.id}</div>
                  <div className="font-serif text-lg text-forest">{o.items.map((i) => i.name).join(", ")}</div>
                  <div className="text-xs text-[color:var(--muted)] mt-1">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-[color:var(--gold)] font-medium">{fmtINR(o.total)}</div>
                  <div className="text-xs uppercase tracking-widest text-forest/60 mt-1">{o.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
