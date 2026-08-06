import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingBag, Heart, User, Search, Leaf } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const primaryLinks = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/our-story", label: "Our Story" },
  { to: "/tea-gardens", label: "Tea Gardens" },
  { to: "/blog", label: "Journal" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) { nav(`/shop?q=${encodeURIComponent(q)}`); setShowSearch(false); setQ(""); }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10" data-testid="site-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <span className="w-9 h-9 rounded-full grid place-items-center bg-[#0C2314] border border-[#D4AF37]/40">
              <Leaf className="w-4 h-4 text-[#D4AF37]" />
            </span>
            <span className="font-serif text-2xl md:text-3xl tracking-wide text-white">
              Bagan <span className="text-[#D4AF37]">Chai</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {primaryLinks.map((l) => (
              <NavLink key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase().replace(/\s/g,'-')}`}
                className={({ isActive }) =>
                  `text-sm tracking-wider uppercase transition-colors gold-underline ${isActive ? "text-[#D4AF37]" : "text-white/80 hover:text-white"}`
                }>{l.label}</NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button onClick={() => setShowSearch(true)} className="p-2 text-white/80 hover:text-[#D4AF37] transition" data-testid="search-btn" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>
            <Link to="/wishlist" className="p-2 text-white/80 hover:text-[#D4AF37] transition" data-testid="wishlist-link" aria-label="Wishlist">
              <Heart className="w-5 h-5" />
            </Link>
            <Link to={user ? "/account" : "/login"} className="p-2 text-white/80 hover:text-[#D4AF37] transition hidden sm:inline-flex" data-testid="account-link" aria-label="Account">
              <User className="w-5 h-5" />
            </Link>
            <Link to="/cart" className="p-2 relative text-white/80 hover:text-[#D4AF37] transition" data-testid="cart-link" aria-label="Cart">
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#D4AF37] text-black text-[10px] rounded-full w-4 h-4 grid place-items-center font-semibold" data-testid="cart-count">{count}</span>
              )}
            </Link>
            <button onClick={() => setOpen(true)} className="lg:hidden p-2 text-white/90" data-testid="menu-open" aria-label="Menu">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="absolute top-full left-0 right-0 glass border-b border-white/10 p-4" data-testid="search-panel">
          <form onSubmit={submitSearch} className="max-w-3xl mx-auto flex items-center gap-3">
            <Search className="w-5 h-5 text-white/60" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teas, blends, gifts…"
              className="flex-1 bg-transparent border-0 outline-none text-white placeholder:text-white/40 text-lg" data-testid="search-input" />
            <button type="button" onClick={() => setShowSearch(false)} className="text-white/60" data-testid="search-close"><X className="w-5 h-5" /></button>
          </form>
        </div>
      )}

      {open && (
        <div className="lg:hidden fixed inset-0 bg-[#0A0F0C]/95 backdrop-blur-2xl z-[60]" data-testid="mobile-drawer">
          <div className="flex justify-between items-center p-4 border-b border-white/10">
            <span className="font-serif text-2xl">Menu</span>
            <button onClick={() => setOpen(false)} data-testid="menu-close"><X className="w-6 h-6 text-white" /></button>
          </div>
          <nav className="p-6 flex flex-col gap-5">
            {[...primaryLinks, { to: "/tea-benefits", label: "Tea Benefits" }, { to: "/brewing-guide", label: "Brewing Guide" }, { to: "/gift-collection", label: "Gifting" }, { to: "/corporate-orders", label: "Corporate" }, { to: "/become-distributor", label: "Distributor" }, { to: "/account", label: "My Account" }].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="font-serif text-2xl text-white/90 hover:text-[#D4AF37]" data-testid={`mnav-${l.label.toLowerCase().replace(/\s/g,'-')}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
