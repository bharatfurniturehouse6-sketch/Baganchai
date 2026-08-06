import React, { useState } from "react";
import { toast } from "sonner";
import api from "../../lib/api";

const FIELDS = { corporate: ["company"], bulk: ["company", "quantity"], distributor: ["company", "city"], dealer: ["company", "city"], franchise: ["company", "city"], contact: [], career: ["city"] };

export default function InquiryForm({ type, title, subtitle, cta = "Send Inquiry" }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", city: "", quantity: "", message: "" });
  const [busy, setBusy] = useState(false);
  const extra = FIELDS[type] || [];

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/inquiries", { type, ...form }); toast.success("Received. Our team will reach out shortly."); setForm({ name: "", email: "", phone: "", company: "", city: "", quantity: "", message: "" }); }
    catch { toast.error("Something went wrong."); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="glass rounded-3xl p-8 max-w-2xl mx-auto space-y-4" data-testid={`inquiry-${type}`}>
      <div className="mb-2">
        <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">{title}</div>
        <h2 className="font-serif text-3xl">{subtitle}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white/5 border border-white/10 focus:border-[#D4AF37]/60 rounded-xl px-4 py-3 text-sm outline-none" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-white/5 border border-white/10 focus:border-[#D4AF37]/60 rounded-xl px-4 py-3 text-sm outline-none" />
        <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="bg-white/5 border border-white/10 focus:border-[#D4AF37]/60 rounded-xl px-4 py-3 text-sm outline-none" />
        {extra.includes("company") && <input placeholder="Company / Brand" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />}
        {extra.includes("city") && <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />}
        {extra.includes("quantity") && <input placeholder="Estimated quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />}
      </div>
      <textarea required placeholder="Tell us more…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} className="w-full bg-white/5 border border-white/10 focus:border-[#D4AF37]/60 rounded-xl px-4 py-3 text-sm outline-none" />
      <button disabled={busy} className="w-full bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full py-3 font-medium disabled:opacity-60" data-testid={`inquiry-${type}-submit`}>{busy ? "Sending…" : cta}</button>
    </form>
  );
}
