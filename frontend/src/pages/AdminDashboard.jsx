import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Package, ShoppingBag, Users, TrendingUp, Plus, Trash2, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { fmtINR } from "../lib/api";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [form, setForm] = useState({ slug: "", name: "", category: "Assam CTC Tea", description: "", mrp: 0, sale_price: 0, stock: 100, weight: "", images: "" });

  useEffect(() => {
    if (user?.role !== "admin") return;
    api.get("/admin/stats").then((r) => setStats(r.data));
    api.get("/products").then((r) => setProducts(r.data));
    api.get("/admin/orders").then((r) => setOrders(r.data));
    api.get("/admin/inquiries").then((r) => setInquiries(r.data));
  }, [user]);

  if (loading) return <div className="text-center py-24 text-[color:var(--muted)]">Loading…</div>;
  if (!user) return <Navigate to="/login?next=/admin/dashboard" replace />;
  if (user.role !== "admin") return <div className="text-center py-24 text-[color:var(--muted)]">Admins only.</div>;

  const addProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post("/products", { ...form, mrp: parseFloat(form.mrp), sale_price: parseFloat(form.sale_price), stock: parseInt(form.stock), images: form.images.split(",").map((s) => s.trim()).filter(Boolean) });
      toast.success("Product added");
      api.get("/products").then((r) => setProducts(r.data));
      setForm({ slug: "", name: "", category: "Assam CTC Tea", description: "", mrp: 0, sale_price: 0, stock: 100, weight: "", images: "" });
    } catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };

  const delProduct = async (id) => { if (!window.confirm("Delete this product?")) return; await api.delete(`/products/${id}`); setProducts((p) => p.filter((x) => x.id !== id)); };
  const setOrderStatus = async (id, status) => { await api.put(`/admin/orders/${id}/status`, { status }); setOrders((o) => o.map((x) => x.id === id ? { ...x, status } : x)); };

  const tabs = [["dashboard", "Overview"], ["products", "Products"], ["orders", "Orders"], ["inquiries", "Inquiries"]];
  const cls = "w-full bg-cream border border-line rounded-lg px-3 py-2 text-sm outline-none text-forest";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-2">Admin</div>
        <h1 className="font-serif text-4xl md:text-5xl text-forest">Bagan Console</h1>
      </div>
      <div className="flex gap-2 mb-8 overflow-x-auto">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-5 py-2 rounded-full text-xs uppercase tracking-widest border transition ${tab === k ? "bg-forest text-cream border-forest" : "border-line text-forest hover:border-forest"}`} data-testid={`admin-tab-${k}`}>{l}</button>
        ))}
      </div>

      {tab === "dashboard" && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: TrendingUp, l: "Revenue", v: fmtINR(stats.total_revenue) },
            { icon: ShoppingBag, l: "Orders", v: stats.total_orders },
            { icon: Users, l: "Customers", v: stats.total_customers },
            { icon: Package, l: "Products", v: stats.total_products },
          ].map((s) => (
            <div key={s.l} className="bg-beige/60 border border-line rounded-2xl p-6" data-testid={`stat-${s.l.toLowerCase()}`}>
              <s.icon className="w-5 h-5 text-[color:var(--gold)] mb-3" />
              <div className="text-2xl font-serif text-forest">{s.v}</div>
              <div className="text-xs uppercase tracking-widest text-forest/60 mt-1">{s.l}</div>
            </div>
          ))}
          <div className="col-span-2 md:col-span-4 bg-beige/60 border border-line rounded-2xl p-6 mt-4">
            <h3 className="font-serif text-xl mb-4 text-forest">Recent Orders</h3>
            {stats.recent_orders?.length ? stats.recent_orders.map((o) => (
              <div key={o.id} className="flex justify-between py-2 text-sm border-b border-line last:border-none text-forest">
                <span>#{o.id} · {o.user_name}</span><span className="text-[color:var(--gold)]">{fmtINR(o.total)}</span>
              </div>
            )) : <p className="text-forest/50 text-sm">No orders yet.</p>}
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={addProduct} className="bg-beige/60 border border-line rounded-2xl p-6 space-y-2" data-testid="admin-add-product">
            <h3 className="font-serif text-xl mb-3 flex items-center gap-2 text-forest"><Plus className="w-4 h-4 text-[color:var(--gold)]" /> Add Product</h3>
            {[["slug", "Slug (e.g. new-tea)"], ["name", "Name"], ["category", "Category"], ["description", "Description"], ["weight", "Weight (e.g. 250g)"], ["images", "Image URLs (comma-separated)"]].map(([k, l]) => (
              <input key={k} placeholder={l} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required className={cls} />
            ))}
            <div className="grid grid-cols-3 gap-2">
              {[["mrp", "MRP"], ["sale_price", "Sale"], ["stock", "Stock"]].map(([k, l]) => (
                <input key={k} type="number" placeholder={l} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required className={cls} />
              ))}
            </div>
            <button className="w-full bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full py-2 font-medium">Create</button>
          </form>
          <div className="lg:col-span-2 space-y-2">
            {products.map((p) => (
              <div key={p.id} className="bg-beige/60 border border-line rounded-xl p-4 flex items-center gap-4">
                <img src={p.images?.[0]} alt="" className="w-14 h-14 object-cover rounded-lg" />
                <div className="flex-1"><div className="font-medium text-forest">{p.name}</div><div className="text-xs text-[color:var(--muted)]">{p.category} · {fmtINR(p.sale_price)} · stock {p.stock}</div></div>
                <button onClick={() => delProduct(p.id)} className="text-red-500 hover:text-red-600" data-testid={`del-${p.slug}`}><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-2">
          {orders.length === 0 && <div className="text-forest/50">No orders yet.</div>}
          {orders.map((o) => (
            <div key={o.id} className="bg-beige/60 border border-line rounded-xl p-5 flex flex-wrap items-center gap-4 justify-between">
              <div>
                <div className="text-xs text-[color:var(--muted)]">#{o.id}</div>
                <div className="font-medium text-forest">{o.user_name} · <span className="text-forest/60 text-sm">{o.user_email}</span></div>
                <div className="text-xs text-[color:var(--muted)]">{new Date(o.created_at).toLocaleString()}</div>
              </div>
              <div className="text-[color:var(--gold)] font-medium">{fmtINR(o.total)}</div>
              <select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)} className="bg-cream border border-line rounded-lg px-3 py-1.5 text-sm outline-none text-forest">
                {["confirmed", "packed", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "inquiries" && (
        <div className="space-y-2">
          {inquiries.length === 0 && <div className="text-forest/50">No inquiries yet.</div>}
          {inquiries.map((i) => (
            <div key={i.id} className="bg-beige/60 border border-line rounded-xl p-5">
              <div className="flex justify-between text-xs text-[color:var(--muted)]"><span className="uppercase tracking-widest text-[color:var(--gold)]">{i.type}</span><span>{new Date(i.created_at).toLocaleString()}</span></div>
              <div className="font-medium mt-2 flex items-center gap-2 text-forest"><MessageSquare className="w-4 h-4 text-[color:var(--gold)]" /> {i.name} · {i.email} · {i.phone}</div>
              {i.company && <div className="text-sm text-forest/70">{i.company} {i.city && `— ${i.city}`}</div>}
              <p className="text-sm text-forest/80 mt-2">{i.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
