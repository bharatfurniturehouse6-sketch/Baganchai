import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Award, Truck, ShieldCheck, Heart, Star, Sparkles, Instagram } from "lucide-react";
import api from "../lib/api";
import ProductCard from "../components/site/ProductCard";

const HERO_IMG = "https://images.unsplash.com/photo-1522747776116-64ee03be1dad?auto=format&fit=crop&w=2000&q=80";
const STORY_IMG = "https://images.unsplash.com/photo-1491497895121-1334fc14d8c9?auto=format&fit=crop&w=1600&q=80";

const CATS = [
  { name: "CTC Tea", img: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=800&q=80", slug: "CTC Tea" },
  { name: "Flavoured", img: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80", slug: "Flavoured" },
  { name: "Green Tea", img: "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=800&q=80", slug: "Green Tea" },
  { name: "Premium Reserve", img: "https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?auto=format&fit=crop&w=800&q=80", slug: "Premium" },
  { name: "Gifting", img: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80", slug: "Gift" },
];

const WHY = [
  { icon: Leaf, title: "Single-Estate Assam", desc: "Sourced directly from mist-clad Brahmaputra gardens." },
  { icon: Award, title: "Craft-Grade Quality", desc: "Hand-plucked and gently processed for a signature cup." },
  { icon: ShieldCheck, title: "FSSAI Certified", desc: "Rigorous quality checks. Freshness sealed." },
  { icon: Truck, title: "Pan-India Delivery", desc: "Elegantly packed. Delivered swiftly to your door." },
];

const REVIEWS = [
  { name: "Kavya M.", city: "Bengaluru", text: "The Royal Gold reserve is genuinely world-class. The kind of tea you slow down for.", rating: 5 },
  { name: "Arjun R.", city: "Mumbai", text: "Our office switched to their Corporate Pack. Employees adore it. Beautifully branded too.", rating: 5 },
  { name: "Ipsita B.", city: "Kolkata", text: "That first sip of the CTC morning cup — malty, brisk, exactly like grandma's kitchen.", rating: 5 },
];

const IG = [
  "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1518881922778-bacb4debc3d7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1498604636225-6b87a314baa0?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=600&q=80",
];

export default function Home() {
  const [products, setProducts] = useState([]);
  useEffect(() => { api.get("/products").then((r) => setProducts(r.data)).catch(() => {}); }, []);

  const featured = products.filter((p) => p.is_featured).slice(0, 4);
  const bestsellers = products.filter((p) => p.is_best_seller).slice(0, 4);

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section className="relative h-[92vh] min-h-[600px] flex items-end" data-testid="hero">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Assam tea gardens" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0C] via-[#0A0F0C]/40 to-transparent" />
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-28 w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="max-w-3xl">
            <div className="text-xs md:text-sm uppercase tracking-[0.3em] text-[#D4AF37] mb-5 flex items-center gap-3">
              <span className="w-8 h-px bg-[#D4AF37]" /> Est. Bagan Ventures · Assam
            </div>
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] font-light text-white" style={{ textShadow: "0 4px 30px rgba(0,0,0,0.7)" }}>
              Pure Assam.<br /><em className="text-[#D4AF37] not-italic font-normal">Pure Taste.</em><br />Pure Trust.
            </h1>
            <p className="mt-6 text-white/85 text-base md:text-lg max-w-xl leading-relaxed">A single-estate luxury tea house crafting Assam's finest cups — from the mist of the Brahmaputra to your morning ritual.</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/shop" className="group inline-flex items-center gap-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black rounded-full pl-7 pr-3 py-3 font-medium transition" data-testid="hero-shop-btn">
                Shop Now <span className="w-9 h-9 rounded-full bg-black/90 grid place-items-center group-hover:translate-x-1 transition"><ArrowRight className="w-4 h-4 text-[#D4AF37]" /></span>
              </Link>
              <Link to="/our-story" className="inline-flex items-center gap-2 border border-white/25 hover:border-white/60 rounded-full px-7 py-3 text-sm text-white transition" data-testid="hero-story-btn">
                Explore Our Story
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex items-end justify-between mb-10 gap-4 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Categories</div>
            <h2 className="font-serif text-3xl md:text-5xl">Curated by ritual</h2>
          </div>
          <Link to="/shop" className="text-sm text-white/70 hover:text-[#D4AF37] gold-underline" data-testid="cats-viewall">View all →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          {CATS.map((c, i) => (
            <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.slug)}`}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden group border border-white/10 hover:border-[#D4AF37]/40 transition"
              data-testid={`cat-${c.name}`}>
              <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="font-serif text-lg md:text-xl text-white">{c.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-14">
          <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Featured Reserve</div>
          <h2 className="font-serif text-3xl md:text-5xl">The Bagan collection</h2>
          <p className="text-white/60 mt-3 max-w-xl mx-auto">Cellared blends and single-estate rarities, chosen for their character.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {featured.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* WHY */}
      <section className="relative py-24 border-y border-white/10 noise overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C2314]/50 to-transparent pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">The Bagan promise</div>
            <h2 className="font-serif text-3xl md:text-5xl">Why choose Bagan Chai</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {WHY.map((w, i) => (
              <motion.div key={w.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-6 md:p-8" data-testid={`why-${i}`}>
                <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 grid place-items-center mb-5">
                  <w.icon className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <h3 className="font-serif text-xl mb-2">{w.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{w.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STORY / GARDEN TO CUP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative aspect-[4/5] rounded-3xl overflow-hidden">
            <img src={STORY_IMG} alt="Tea gardens" className="w-full h-full object-cover" />
            <div className="absolute bottom-6 left-6 right-6 glass rounded-2xl p-5 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              <div><div className="font-serif text-xl">Since generations</div><div className="text-xs text-white/60">Rooted in the mist of Brahmaputra.</div></div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Garden to cup</div>
            <h2 className="font-serif text-3xl md:text-5xl leading-tight">A journey of<br /><em className="text-[#D4AF37] not-italic">integrity, altitude, and time.</em></h2>
            <p className="text-white/70 mt-6 leading-relaxed">Every batch begins at 2,000 feet, where the two-leaf-and-a-bud is hand-plucked at dawn. Withered slowly. Rolled with rhythm. Fired to lock in the malty character Assam is known for — before it is sealed, gilded, and sent to you.</p>
            <div className="grid grid-cols-3 gap-6 mt-10">
              {[["01", "Hand-plucked"], ["02", "Withered slow"], ["03", "Sealed fresh"]].map(([n, t]) => (
                <div key={n}><div className="font-serif text-4xl text-[#D4AF37]">{n}</div><div className="text-xs uppercase tracking-widest text-white/70 mt-2">{t}</div></div>
              ))}
            </div>
            <Link to="/our-story" className="inline-flex items-center gap-2 mt-10 text-[#D4AF37] hover:text-[#E5C158] gold-underline" data-testid="story-link">Read our story <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Loved by connoisseurs</div>
            <h2 className="font-serif text-3xl md:text-5xl">Best Sellers</h2>
          </div>
          <Link to="/shop" className="text-sm text-white/70 hover:text-[#D4AF37] gold-underline">Shop all →</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {bestsellers.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Voices</div>
          <h2 className="font-serif text-3xl md:text-5xl">What our patrons say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {REVIEWS.map((r, i) => (
            <div key={i} className="glass rounded-2xl p-8" data-testid={`review-${i}`}>
              <div className="flex gap-0.5 mb-4">{Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />)}</div>
              <p className="font-serif text-xl leading-snug text-white/90 mb-6">"{r.text}"</p>
              <div className="text-sm"><span className="text-white">{r.name}</span> <span className="text-white/50">· {r.city}</span></div>
            </div>
          ))}
        </div>
      </section>

      {/* CORPORATE + DISTRIBUTOR STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { t: "Corporate Gifting", d: "Bespoke luxury tea gifting for clients, employees, festivals. Custom branding available.", href: "/corporate-orders", cta: "Enquire" },
            { t: "Distributor Program", d: "Partner with a pan-India premium tea brand. Attractive margins & marketing support.", href: "/become-distributor", cta: "Apply" },
          ].map((b) => (
            <div key={b.t} className="relative rounded-3xl overflow-hidden group border border-white/10 hover:border-[#D4AF37]/40 transition">
              <div className="absolute inset-0 bg-gradient-to-br from-[#0C2314] to-[#111B14]" />
              <div className="relative p-10 md:p-14 flex flex-col justify-between min-h-[300px]">
                <div>
                  <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">For business</div>
                  <h3 className="font-serif text-3xl md:text-4xl mb-3">{b.t}</h3>
                  <p className="text-white/70 max-w-md">{b.d}</p>
                </div>
                <Link to={b.href} className="mt-6 inline-flex items-center gap-2 text-[#D4AF37] hover:text-[#E5C158] gold-underline" data-testid={`biz-${b.t}`}>{b.cta} <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3 flex items-center justify-center gap-2"><Instagram className="w-3.5 h-3.5" /> @baganchai</div>
          <h2 className="font-serif text-3xl md:text-5xl">From our journal</h2>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-1 md:gap-2">
          {IG.map((src, i) => (
            <a key={i} href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden group" data-testid={`ig-${i}`}>
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 grid place-items-center transition"><Instagram className="w-6 h-6 text-white" /></div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
