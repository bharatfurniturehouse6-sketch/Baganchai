import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

const cls = "w-full bg-cream border border-line focus:border-[color:var(--gold)] rounded-xl px-4 py-3 text-sm outline-none text-forest placeholder:text-[color:var(--muted)]";

export function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const [params] = useSearchParams();

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const u = await login(form.email, form.password); toast.success(`Welcome back, ${u.name}`); nav(params.get("next") || (u.role === "admin" ? "/admin/dashboard" : "/account")); }
    catch (err) { toast.error(err.response?.data?.detail || "Login failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-24">
      <div className="bg-beige/60 border border-line rounded-3xl p-8">
        <h1 className="font-serif text-3xl text-forest mb-2">Welcome back</h1>
        <p className="text-forest/60 text-sm mb-6">Sign in to your Bagan account.</p>
        <form onSubmit={submit} className="space-y-3">
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={cls} data-testid="login-email" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={cls} data-testid="login-password" />
          <button disabled={busy} className="w-full bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full py-3 font-medium disabled:opacity-60 transition" data-testid="login-submit">{busy ? "Signing in…" : "Sign In"}</button>
        </form>
        <p className="text-sm text-forest/60 mt-5 text-center">New here? <Link to="/signup" className="text-[color:var(--gold)] ink-underline">Create account</Link></p>
        <p className="text-xs text-forest/40 mt-4 text-center">Admin demo: admin@baganchai.com / admin@bagan2026</p>
      </div>
    </div>
  );
}

export function Signup() {
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await signup(form); toast.success("Welcome to Bagan Chai"); nav("/account"); }
    catch (err) { toast.error(err.response?.data?.detail || "Signup failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-24">
      <div className="bg-beige/60 border border-line rounded-3xl p-8">
        <h1 className="font-serif text-3xl text-forest mb-2">Join Bagan</h1>
        <p className="text-forest/60 text-sm mb-6">Get 10% off your first order.</p>
        <form onSubmit={submit} className="space-y-3">
          <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={cls} data-testid="signup-name" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={cls} data-testid="signup-email" />
          <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={cls} data-testid="signup-phone" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={cls} data-testid="signup-password" />
          <button disabled={busy} className="w-full bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full py-3 font-medium disabled:opacity-60 transition" data-testid="signup-submit">{busy ? "Creating…" : "Create Account"}</button>
        </form>
        <p className="text-sm text-forest/60 mt-5 text-center">Already registered? <Link to="/login" className="text-[color:var(--gold)] ink-underline">Sign in</Link></p>
      </div>
    </div>
  );
}
