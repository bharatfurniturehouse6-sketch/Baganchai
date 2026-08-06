import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingBag, Heart, User, Search } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/our-story", label: "Our Story" },
  { to: "/tea-gardens", label: "Tea Gardens" },
  { to: "/brewing-guide", label: "Brewing" },
  { to: "/blog", label: "Journal" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on(); window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) { nav(`/shop?q=${encodeURIComponent(q)}`); setShowSearch(false); setQ(""); }
  };

  return (
    <header data-testid="site-header" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[color:var(--cream)]/95 backdrop-blur-md shadow-[0_4px_24px_rgba(31,58,46,0.06)] border-b border-line" : "bg-[color:var(--cream)]/70 backdrop-blur-sm"}`}>
      {/* Announcement bar */}
      <div className="hidden md:block bg-forest text-cream text-[11px] tracking-[0.22em] uppercase text-center py-2">
        Free Shipping on orders above ₹499 · Pan-India delivery · FSSAI Certified
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-3 group" data-testid="logo-link">
            <span className="w-10 h-10 rounded-full grid place-items-center bg-forest border border-forest">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[color:var(--gold)]" strokeWidth="1.6"><path d="M12 22c5-4 8-8 8-12a8 8 0 10-16 0c0 4 3 8 8 12z"/><path d="M12 3v19"/></svg>
            </span>
            <div className="leading-tight">
              <div className="font-serif text-[1.55rem] md:text-[1.75rem] text-forest tracking-tight">Bagan Chai</div>
              <div className="text-[9px] tracking-[0.35em] uppercase text-brown -mt-1">Pure in Every Sip</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `text-[12px] tracking-[0.22em] uppercase transition-colors ink-underline ${isActive ? "text-gold" : "text-forest hover:text-[color:var(--gold)]"}`
                }>{l.label}</NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 md:gap-2">
            <button onClick={() => setShowSearch(true)} className="p-2 text-forest hover:text-[color:var(--gold)] transition" data-testid="search-btn" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>
            <Link to="/wishlist" className="p-2 text-forest hover:text-[color:var(--gold)] transition" data-testid="wishlist-link" aria-label="Wishlist">
              <Heart className="w-5 h-5" />
            </Link>
            <Link to={user ? "/account" : "/login"} className="p-2 text-forest hover:text-[color:var(--gold)] transition hidden sm:inline-flex" data-testid="account-link" aria-label="Account">
              <User className="w-5 h-5" />
            </Link>
            <Link to="/cart" className="p-2 relative text-forest hover:text-[color:var(--gold)] transition" data-testid="cart-link" aria-label="Cart">
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-forest text-[color:var(--gold)] text-[10px] rounded-full w-4 h-4 grid place-items-center font-semibold" data-testid="cart-count">{count}</span>
              )}
            </Link>
            <button onClick={() => setOpen(true)} className="lg:hidden p-2 text-forest" data-testid="menu-open" aria-label="Menu">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="absolute top-full left-0 right-0 bg-cream border-b border-line p-4" data-testid="search-panel">
          <form onSubmit={submitSearch} className="max-w-3xl mx-auto flex items-center gap-3">
            <Search className="w-5 h-5 text-[color:var(--muted)]" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teas, categories…"
              className="flex-1 bg-transparent border-0 outline-none text-forest placeholder:text-[color:var(--muted)] text-lg" data-testid="search-input" />
            <button type="button" onClick={() => setShowSearch(false)} className="text-[color:var(--muted)]" data-testid="search-close"><X className="w-5 h-5" /></button>
          </form>
        </div>
      )}

      {open && (
        <div className="lg:hidden fixed inset-0 bg-cream z-[60]" data-testid="mobile-drawer">
          <div className="flex justify-between items-center p-4 border-b border-line">
            <span className="font-serif text-2xl text-forest">Menu</span>
            <button onClick={() => setOpen(false)} data-testid="menu-close"><X className="w-6 h-6 text-forest" /></button>
          </div>
          <nav className="p-6 flex flex-col gap-5">
            {[...links, { to: "/tea-benefits", label: "Tea Benefits" }, { to: "/gift-collection", label: "Gifting" }, { to: "/corporate-orders", label: "Corporate" }, { to: "/become-distributor", label: "Distributor" }, { to: "/account", label: "My Account" }].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="font-serif text-2xl text-forest hover:text-[color:var(--gold)]" data-testid={`mnav-${l.label.toLowerCase().replace(/\s/g,'-')}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
