import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Instagram, Facebook, Youtube, Linkedin, Mail, Phone, MapPin, Leaf, Send } from "lucide-react";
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
    { title: "Shop", links: [["Shop All", "/shop"], ["Best Sellers", "/shop?tag=best"], ["Gift Collection", "/gift-collection"], ["Subscription", "/subscription-plans"], ["Corporate Pack", "/corporate-orders"]] },
    { title: "Discover", links: [["Our Story", "/our-story"], ["Tea Gardens", "/tea-gardens"], ["Quality Promise", "/quality-promise"], ["Sustainability", "/sustainability"], ["Journal", "/blog"]] },
    { title: "Trade", links: [["Bulk Orders", "/bulk-orders"], ["Distributor", "/become-distributor"], ["Dealer", "/become-dealer"], ["Franchise", "/become-franchise-partner"], ["Careers", "/careers"]] },
    { title: "Help", links: [["Contact", "/contact"], ["Track Order", "/track-order"], ["Shipping", "/shipping-policy"], ["Refunds", "/refund-policy"], ["FAQ", "/faq"]] },
  ];

  return (
    <footer className="relative bg-[#0A0F0C] border-t border-white/10 overflow-hidden noise" data-testid="site-footer">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0C2314]/60 to-transparent pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-2 mb-5">
              <span className="w-9 h-9 rounded-full grid place-items-center bg-[#0C2314] border border-[#D4AF37]/40">
                <Leaf className="w-4 h-4 text-[#D4AF37]" />
              </span>
              <span className="font-serif text-2xl">Bagan <span className="text-[#D4AF37]">Chai</span></span>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed max-w-sm">Pure Assam. Pure Taste. Pure Trust. A single-estate luxury tea house rooted in the mists of the Brahmaputra valley.</p>
            <form onSubmit={submit} className="mt-6 flex glass rounded-full p-1 max-w-sm" data-testid="newsletter-form">
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email for tea rituals" type="email" required
                className="flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/40 outline-none" data-testid="newsletter-email" />
              <button className="bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full px-4 py-2 text-sm font-medium flex items-center gap-1 transition" data-testid="newsletter-submit">
                <Send className="w-3.5 h-3.5" /> Join
              </button>
            </form>
          </div>

          {cols.map((c) => (
            <div key={c.title} className="lg:col-span-2">
              <h4 className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4">{c.title}</h4>
              <ul className="space-y-2.5">
                {c.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="text-white/70 hover:text-white text-sm transition">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-t border-b border-white/10">
          <div className="flex items-start gap-3"><MapPin className="w-4 h-4 text-[#D4AF37] mt-1" />
            <div className="text-sm text-white/70 leading-relaxed">0/06/11 Gaura Road, Civil Lines Market,<br />Chakghat, Teonthar, Rewa, MP - 486226, India</div></div>
          <div className="flex items-start gap-3"><Phone className="w-4 h-4 text-[#D4AF37] mt-1" />
            <a href="tel:+918687770854" className="text-sm text-white/70 hover:text-white">+91 86877 70854</a></div>
          <div className="flex items-start gap-3"><Mail className="w-4 h-4 text-[#D4AF37] mt-1" />
            <a href="mailto:assambaganchai@gmail.com" className="text-sm text-white/70 hover:text-white">assambaganchai@gmail.com</a></div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pt-8">
          <div className="text-xs text-white/50 space-y-1">
            <div>FSSAI Lic. No. <span className="text-white/80">21426390001562</span></div>
            <div>© {new Date().getFullYear()} Bagan Ventures. All rights reserved.</div>
            <div className="flex gap-4 pt-1">
              <Link to="/privacy-policy" className="hover:text-white">Privacy</Link>
              <Link to="/terms-conditions" className="hover:text-white">Terms</Link>
              <Link to="/refund-policy" className="hover:text-white">Refunds</Link>
              <Link to="/shipping-policy" className="hover:text-white">Shipping</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {[
              [Instagram, "https://instagram.com"],
              [Facebook, "https://facebook.com"],
              [Youtube, "https://youtube.com"],
              [Linkedin, "https://linkedin.com"],
            ].map(([Icon, href], i) => (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full glass-light grid place-items-center text-white/80 hover:text-[#D4AF37] hover:border-[#D4AF37]/40 transition" data-testid={`social-${i}`}>
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
