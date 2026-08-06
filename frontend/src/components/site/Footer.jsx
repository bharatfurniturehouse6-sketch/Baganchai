import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Instagram, Facebook, Youtube, Linkedin, Mail, Phone, MapPin, Send } from "lucide-react";
import api from "../../lib/api";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    if (!email) return;
    try { await api.post("/newsletter", { email }); toast.success("Welcome to the Bagan circle."); setEmail(""); }
    catch { toast.error("Please try again."); }
  };

  const cols = [
    { title: "Shop", links: [["All Teas", "/shop"], ["Best Sellers", "/shop?tag=best"], ["Gift Collection", "/gift-collection"], ["Subscription", "/subscription-plans"], ["Corporate Orders", "/corporate-orders"]] },
    { title: "Discover", links: [["Our Story", "/our-story"], ["Tea Gardens", "/tea-gardens"], ["Quality Promise", "/quality-promise"], ["Sustainability", "/sustainability"], ["Journal", "/blog"]] },
    { title: "Trade", links: [["Bulk Orders", "/bulk-orders"], ["Distributor", "/become-distributor"], ["Dealer", "/become-dealer"], ["Franchise", "/become-franchise-partner"], ["Careers", "/careers"]] },
    { title: "Help", links: [["Contact", "/contact"], ["Track Order", "/track-order"], ["Shipping", "/shipping-policy"], ["Refunds", "/refund-policy"], ["FAQ", "/faq"]] },
  ];

  return (
    <footer data-testid="site-footer" className="relative bg-forest text-cream overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-[0.06]" style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.7'/></svg>")` }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-3 mb-5">
              <span className="w-11 h-11 rounded-full grid place-items-center bg-cream">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[color:var(--forest)]" strokeWidth="1.6"><path d="M12 22c5-4 8-8 8-12a8 8 0 10-16 0c0 4 3 8 8 12z"/><path d="M12 3v19"/></svg>
              </span>
              <div>
                <div className="font-serif text-2xl text-cream">Bagan Chai</div>
                <div className="text-[9px] tracking-[0.35em] uppercase text-[color:var(--gold)] -mt-0.5">Pure in Every Sip</div>
              </div>
            </Link>
            <p className="text-cream/70 text-sm leading-relaxed max-w-sm">A luxury Assam tea house — 100% natural, single-estate leaves, sealed fresh from the garden.</p>
            <form onSubmit={submit} className="mt-6 flex bg-cream/10 rounded-full p-1 max-w-sm border border-cream/10" data-testid="newsletter-form">
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" type="email" required
                className="flex-1 bg-transparent px-4 text-sm text-cream placeholder:text-cream/40 outline-none" data-testid="newsletter-email" />
              <button className="bg-[color:var(--gold)] hover:bg-[color:var(--gold-hi)] text-forest rounded-full px-4 py-2 text-sm font-medium flex items-center gap-1 transition" data-testid="newsletter-submit">
                <Send className="w-3.5 h-3.5" /> Subscribe
              </button>
            </form>
          </div>

          {cols.map((c) => (
            <div key={c.title} className="lg:col-span-2">
              <h4 className="text-xs uppercase tracking-[0.25em] text-[color:var(--gold)] mb-4">{c.title}</h4>
              <ul className="space-y-2.5">
                {c.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="text-cream/70 hover:text-cream text-sm transition ink-underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-t border-b border-cream/10">
          <div className="flex items-start gap-3"><MapPin className="w-4 h-4 text-[color:var(--gold)] mt-1" />
            <div className="text-sm text-cream/70 leading-relaxed">0/06/11 Gaura Road, Civil Lines Market,<br />Chakghat, Teonthar, Rewa, MP - 486226</div></div>
          <div className="flex items-start gap-3"><Phone className="w-4 h-4 text-[color:var(--gold)] mt-1" />
            <a href="tel:+918687770854" className="text-sm text-cream/70 hover:text-cream">+91 86877 70854</a></div>
          <div className="flex items-start gap-3"><Mail className="w-4 h-4 text-[color:var(--gold)] mt-1" />
            <a href="mailto:assambaganchai@gmail.com" className="text-sm text-cream/70 hover:text-cream">assambaganchai@gmail.com</a></div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pt-8">
          <div className="text-xs text-cream/50 space-y-1">
            <div>FSSAI Lic. No. <span className="text-cream/80">21426390001562</span></div>
            <div>© {new Date().getFullYear()} Bagan Ventures. All rights reserved.</div>
            <div className="flex gap-4 pt-1">
              <Link to="/privacy-policy" className="hover:text-cream">Privacy</Link>
              <Link to="/terms-conditions" className="hover:text-cream">Terms</Link>
              <Link to="/refund-policy" className="hover:text-cream">Refunds</Link>
              <Link to="/shipping-policy" className="hover:text-cream">Shipping</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {[[Instagram, "https://instagram.com"], [Facebook, "https://facebook.com"], [Youtube, "https://youtube.com"], [Linkedin, "https://linkedin.com"]].map(([Icon, href], i) => (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full border border-cream/15 grid place-items-center text-cream/80 hover:text-[color:var(--gold)] hover:border-[color:var(--gold)]/40 transition" data-testid={`social-${i}`}>
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
