import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf, ShieldCheck, Truck, Award, Star, Sparkles, Instagram, Coffee, ChevronDown } from "lucide-react";
import api from "../lib/api";
import ProductCard from "../components/site/ProductCard";
import Reveal from "../components/site/Reveal";

const HERO_MAIN = "https://customer-assets-wrfwihn1.emergentagent.net/job_bagan-chai-tea/artifacts/7nf7r6sj_IMG_5679.png";
const HERO_BG = "https://images.unsplash.com/photo-1522747776116-64ee03be1dad?auto=format&fit=crop&w=2400&q=80";

const CATS = [
  { label: "Assam CTC", slug: "Assam CTC Tea", img: "https://customer-assets-wrfwihn1.emergentagent.net/job_bagan-chai-tea/artifacts/qt7sk5y1_IMG_5678.png" },
  { label: "Masala Chai", slug: "Masala Chai", img: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80" },
  { label: "Green Tea", slug: "Green Tea", img: "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=900&q=80" },
  { label: "Darjeeling", slug: "Darjeeling Tea", img: "https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?auto=format&fit=crop&w=900&q=80" },
  { label: "Kashmiri Kahwa", slug: "Kashmiri Kahwa", img: "https://images.unsplash.com/photo-1587049016823-c90f1c3d0b0d?auto=format&fit=crop&w=900&q=80" },
  { label: "Herbal", slug: "Herbal Tea", img: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80" },
];

const WHY = [
  { icon: Leaf, title: "100% Natural", desc: "No additives. No flavour extenders. Just real leaves and real botanicals." },
  { icon: Award, title: "Single-Estate", desc: "Direct from Assam's finest tea gardens along the Brahmaputra." },
  { icon: ShieldCheck, title: "FSSAI Certified", desc: "Rigorously tested. Freshness-sealed pouches every time." },
  { icon: Truck, title: "Free Delivery ₹499+", desc: "Elegantly packed. Fast pan-India delivery in 3-6 days." },
];

const REVIEWS = [
  { name: "Kavya M.", city: "Bengaluru", text: "The Assam CTC is exactly the kadak cup I've been searching for. Aromatic, strong, and unmistakably fresh.", rating: 5 },
  { name: "Arjun R.", city: "Mumbai", text: "Ordered the Masala Chai — my morning ritual has never been better. That first sip is a hug.", rating: 5 },
  { name: "Ipsita B.", city: "Kolkata", text: "Kashmiri Kahwa is stunning. Aromatic saffron, slivered almonds — feels like a treat every evening.", rating: 5 },
];

const HERO_FAQS = [
  ["Is Bagan Chai 100% natural?", "Yes. No additives, no artificial flavours. Every pouch is real leaves and, where mentioned, real botanicals."],
  ["Do you ship pan-India?", "We deliver across all Indian pincodes with our reliable courier network — free shipping over ₹499."],
  ["What is the shelf life?", "Best within 12 months of manufacture. Store in a cool, dry place away from light."],
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  useEffect(() => { api.get("/products").then((r) => setProducts(r.data)).catch(() => {}); }, []);

  const featured = products.filter((p) => p.is_featured).slice(0, 4);
  const bestsellers = products.filter((p) => p.is_best_seller).slice(0, 4);

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center pt-6 pb-16" data-testid="hero">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-[color:var(--beige)] via-cream to-[color:var(--beige)]" />
          <div className="absolute right-0 top-0 w-1/2 h-full opacity-30 bg-cover bg-center hidden md:block" style={{ backgroundImage: `url(${HERO_BG})` }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[color:var(--cream)] via-[color:var(--cream)]/70 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-6">
            <Reveal>
              <div className="text-xs md:text-sm uppercase tracking-[0.35em] text-[color:var(--gold)] mb-6 flex items-center gap-3">
                <span className="w-10 h-px bg-[color:var(--gold)]" /> Est. Bagan Ventures · Assam
              </div>
              <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[0.98] text-forest">
                Pure Assam. <br /><em className="not-italic text-brown">Pure Taste.</em> <br />Pure Trust.
              </h1>
              <p className="mt-7 text-forest/75 text-lg max-w-lg leading-relaxed">Single-estate Assam CTC, hand-crafted masala blends and heirloom botanicals — sealed fresh from the garden.</p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link to="/shop" className="group inline-flex items-center gap-3 bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full pl-7 pr-3 py-3.5 font-medium transition" data-testid="hero-shop-btn">
                  Shop Now <span className="w-9 h-9 rounded-full bg-[color:var(--gold)] grid place-items-center group-hover:translate-x-1 transition"><ArrowRight className="w-4 h-4 text-forest" /></span>
                </Link>
                <Link to="/our-story" className="inline-flex items-center gap-2 border border-forest/25 hover:border-forest hover:bg-forest hover:text-cream rounded-full px-7 py-3 text-sm text-forest transition" data-testid="hero-story-btn">
                  Explore Our Story
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-6 text-xs text-[color:var(--muted)]">
                <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" /> <Star className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" /> <Star className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" /> <Star className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" /> <Star className="w-3.5 h-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" /></div>
                <span>Loved by 10,000+ tea drinkers</span>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-6 relative">
            <Reveal delay={200}>
              <div className="relative aspect-square max-w-[560px] mx-auto">
                <div className="absolute inset-8 rounded-full bg-[color:var(--beige)] blur-2xl opacity-70" />
                <img src={HERO_MAIN} alt="Bagan Chai Assam CTC lifestyle" className="relative w-full h-full object-cover rounded-3xl shadow-[0_30px_60px_-20px_rgba(31,58,46,0.35)]" />
                <div className="absolute -bottom-6 -left-6 bg-cream border border-line rounded-2xl px-5 py-4 shadow-[0_10px_30px_-10px_rgba(31,58,46,0.2)] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest grid place-items-center"><Coffee className="w-5 h-5 text-[color:var(--gold)]" /></div>
                  <div><div className="text-xs uppercase tracking-widest text-[color:var(--muted)]">Signature</div><div className="font-serif text-lg text-forest">Assam CTC · 150g</div></div>
                </div>
                <div className="absolute -top-4 -right-4 bg-forest text-cream rounded-2xl px-5 py-3 shadow-[0_10px_30px_-10px_rgba(31,58,46,0.35)]">
                  <div className="text-[10px] uppercase tracking-widest text-[color:var(--gold)]">Starting at</div>
                  <div className="font-serif text-2xl">₹129</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="bg-forest text-cream py-4 overflow-hidden border-y border-forest/40">
        <div className="whitespace-nowrap flex gap-16 animate-[marquee_30s_linear_infinite] text-xs md:text-sm uppercase tracking-[0.3em]">
          {Array(2).fill(null).map((_, k) => (
            <div key={k} className="flex gap-16 shrink-0">
              <span>· 100% Natural ·</span><span className="text-[color:var(--gold)]">Single-Estate Assam</span><span>· FSSAI Certified ·</span><span className="text-[color:var(--gold)]">Freshness Sealed</span><span>· Pan-India Free Shipping ·</span><span className="text-[color:var(--gold)]">Har Sip Pe Ek Kadak Pan</span>
            </div>
          ))}
        </div>
        <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Reveal>
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Loved by Connoisseurs</div>
              <h2 className="font-serif text-4xl md:text-5xl text-forest">Best Sellers</h2>
            </div>
            <Link to="/shop" className="text-sm text-forest hover:text-[color:var(--gold)] ink-underline">Shop all →</Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {bestsellers.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="bg-beige/50 relative paper">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <Reveal><div className="text-center mb-14">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Curated Collections</div>
            <h2 className="font-serif text-4xl md:text-5xl text-forest">Shop by Category</h2>
          </div></Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {CATS.map((c, i) => (
              <Reveal key={c.slug} delay={i * 60}>
                <Link to={`/shop?category=${encodeURIComponent(c.slug)}`} data-testid={`cat-${c.label}`}
                  className="group block relative rounded-2xl overflow-hidden border border-line hover:border-[color:var(--gold)]/60 transition">
                  <div className="aspect-[3/4] bg-cream overflow-hidden">
                    <img src={c.img} alt={c.label} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-[900ms]" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-forest/90 to-transparent">
                    <div className="font-serif text-lg text-cream">{c.label}</div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Reveal><div className="text-center mb-14">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Featured Collection</div>
          <h2 className="font-serif text-4xl md:text-5xl text-forest">Reserve Blends</h2>
          <p className="text-forest/60 mt-3 max-w-xl mx-auto">Rare, seasonal, and lovingly curated by our master tea sommeliers.</p>
        </div></Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {featured.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* WHY */}
      <section className="bg-forest text-cream py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.06]" style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.7'/></svg>")` }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal><div className="text-center mb-14">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">The Bagan Promise</div>
            <h2 className="font-serif text-4xl md:text-5xl">Why Choose Bagan Chai</h2>
          </div></Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 80}>
                <div className="border border-cream/10 rounded-2xl p-6 md:p-8 bg-cream/5 hover:bg-cream/10 hover:border-[color:var(--gold)]/40 transition h-full">
                  <div className="w-12 h-12 rounded-full bg-[color:var(--gold)]/15 border border-[color:var(--gold)]/40 grid place-items-center mb-5">
                    <w.icon className="w-5 h-5 text-[color:var(--gold)]" />
                  </div>
                  <h3 className="font-serif text-xl mb-2 text-cream">{w.title}</h3>
                  <p className="text-cream/70 text-sm leading-relaxed">{w.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TEA ESTATE STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal><div className="lg:col-span-6 relative aspect-[4/5] rounded-3xl overflow-hidden bg-beige">
            <img src="https://images.unsplash.com/photo-1491497895121-1334fc14d8c9?auto=format&fit=crop&w=1400&q=80" alt="Assam tea garden" className="w-full h-full object-cover" />
            <div className="absolute bottom-6 left-6 right-6 bg-cream/95 backdrop-blur rounded-2xl p-5 flex items-center gap-3 border border-line">
              <Sparkles className="w-5 h-5 text-[color:var(--gold)]" />
              <div><div className="font-serif text-xl text-forest">Since generations</div><div className="text-xs text-[color:var(--muted)]">Rooted in the mist of the Brahmaputra.</div></div>
            </div>
          </div></Reveal>
          <Reveal delay={150}><div className="lg:col-span-6">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">The Tea Estate</div>
            <h2 className="font-serif text-4xl md:text-5xl leading-tight text-forest">A story of <em className="not-italic text-brown">integrity, altitude, and time.</em></h2>
            <p className="text-forest/70 mt-6 leading-relaxed">Every leaf begins at 2,000 feet, where morning mist rolls off the Brahmaputra and the two-leaf-and-a-bud is hand-plucked at dawn. Withered slowly. Rolled with rhythm. Fired to lock in the malty character Assam is world-famous for — before it is sealed, labelled, and sent to you.</p>
            <div className="grid grid-cols-3 gap-6 mt-10">
              {[["01", "Hand-plucked"], ["02", "Withered slow"], ["03", "Sealed fresh"]].map(([n, t]) => (
                <div key={n}><div className="font-serif text-4xl text-[color:var(--gold)]">{n}</div><div className="text-xs uppercase tracking-widest text-forest/70 mt-2">{t}</div></div>
              ))}
            </div>
            <Link to="/our-story" className="inline-flex items-center gap-2 mt-10 text-forest hover:text-[color:var(--gold)] ink-underline">Read our story <ArrowRight className="w-4 h-4" /></Link>
          </div></Reveal>
        </div>
      </section>

      {/* BREWING GUIDE (quick) */}
      <section className="bg-beige/50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal><div className="text-center mb-14">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Ritual</div>
            <h2 className="font-serif text-4xl md:text-5xl text-forest">The Perfect Brew</h2>
            <p className="text-forest/60 mt-3 max-w-xl mx-auto">Small rituals, poured with care. Here is our step-by-step guide.</p>
          </div></Reveal>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { n: "01", t: "Boil", d: "Fresh water at 95°C for black teas, 80°C for greens." },
              { n: "02", t: "Measure", d: "One heaped teaspoon per cup — no more, no less." },
              { n: "03", t: "Steep", d: "3-4 minutes for black. 2-3 minutes for green." },
              { n: "04", t: "Pour", d: "Strain gently. Add milk & sugar to taste. Enjoy slowly." },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 80}>
                <div className="bg-cream border border-line rounded-2xl p-6 h-full">
                  <div className="font-serif text-5xl text-[color:var(--gold)]">{s.n}</div>
                  <h3 className="font-serif text-xl mt-3 text-forest">{s.t}</h3>
                  <p className="text-sm text-forest/70 mt-2 leading-relaxed">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="text-center mt-10"><Link to="/brewing-guide" className="inline-flex items-center gap-2 text-forest hover:text-[color:var(--gold)] ink-underline">Full brewing guide <ArrowRight className="w-4 h-4" /></Link></div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Reveal><div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Voices</div>
          <h2 className="font-serif text-4xl md:text-5xl text-forest">What our patrons say</h2>
        </div></Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {REVIEWS.map((r, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="bg-beige/60 border border-line rounded-2xl p-8 h-full" data-testid={`review-${i}`}>
                <div className="flex gap-0.5 mb-4">{Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="w-4 h-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />)}</div>
                <p className="font-serif text-xl leading-snug text-forest mb-6">"{r.text}"</p>
                <div className="text-sm"><span className="text-forest font-medium">{r.name}</span> <span className="text-[color:var(--muted)]">· {r.city}</span></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-beige/50 py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal><div className="text-center mb-10">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Questions</div>
            <h2 className="font-serif text-4xl md:text-5xl text-forest">Frequently Asked</h2>
          </div></Reveal>
          {HERO_FAQS.map(([q, a], i) => (
            <div key={i} className="border-b border-line py-5">
              <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex justify-between items-center text-left text-forest font-serif text-xl">
                {q} <ChevronDown className={`w-4 h-4 transition ${openFaq === i ? "rotate-180 text-[color:var(--gold)]" : ""}`} />
              </button>
              {openFaq === i && <p className="text-forest/70 text-sm mt-3 leading-relaxed">{a}</p>}
            </div>
          ))}
          <div className="text-center mt-10"><Link to="/faq" className="inline-flex items-center gap-2 text-forest hover:text-[color:var(--gold)] ink-underline">All FAQs <ArrowRight className="w-4 h-4" /></Link></div>
        </div>
      </section>

      {/* BLOG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <Reveal><div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div><div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">From the Journal</div>
          <h2 className="font-serif text-4xl md:text-5xl text-forest">Stories & Rituals</h2></div>
          <Link to="/blog" className="text-sm text-forest hover:text-[color:var(--gold)] ink-underline">All posts →</Link>
        </div></Reveal>
        <BlogTeasers />
      </section>

      {/* NEWSLETTER + CONTACT STRIP */}
      <section className="bg-forest text-cream py-20 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center px-4">
          <div className="text-xs uppercase tracking-[0.3em] text-[color:var(--gold)] mb-3">Join the Bagan Circle</div>
          <h2 className="font-serif text-4xl md:text-5xl mb-4">Subscribe for tea rituals & 10% off</h2>
          <p className="text-cream/70 max-w-xl mx-auto mb-8">Recipes, seasonal harvest updates, and first access to reserve teas — straight to your inbox.</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-cream text-forest hover:bg-[color:var(--gold)] rounded-full px-7 py-3 font-medium transition" data-testid="home-contact-btn">Contact Us <ArrowRight className="w-4 h-4" /></Link>
            <a href="mailto:assambaganchai@gmail.com" className="inline-flex items-center gap-2 border border-cream/25 hover:border-cream rounded-full px-7 py-3 font-medium text-cream transition">Email Us</a>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Reveal><div className="text-center mb-10">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3 flex items-center justify-center gap-2"><Instagram className="w-3.5 h-3.5" /> @baganchai</div>
          <h2 className="font-serif text-3xl md:text-4xl text-forest">From our journal</h2>
        </div></Reveal>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-1 md:gap-2">
          {[
            HERO_MAIN, "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1518881922778-bacb4debc3d7?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1587049016823-c90f1c3d0b0d?auto=format&fit=crop&w=600&q=80",
          ].map((src, i) => (
            <a key={i} href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden group" data-testid={`ig-${i}`}>
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
              <div className="absolute inset-0 bg-forest/60 opacity-0 group-hover:opacity-100 grid place-items-center transition"><Instagram className="w-6 h-6 text-cream" /></div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function BlogTeasers() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get("/blogs").then((r) => setPosts(r.data.slice(0, 3))).catch(() => {}); }, []);
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {posts.map((p, i) => (
        <Reveal key={p.slug} delay={i * 100}>
          <Link to={`/blog/${p.slug}`} className="group block border border-line rounded-2xl overflow-hidden hover:border-[color:var(--gold)]/60 transition bg-cream">
            <div className="aspect-[4/3] overflow-hidden"><img src={p.cover} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" /></div>
            <div className="p-6">
              <div className="text-xs uppercase tracking-widest text-[color:var(--gold)] mb-2">Journal</div>
              <h3 className="font-serif text-xl text-forest group-hover:text-[color:var(--gold)] transition">{p.title}</h3>
              <p className="text-sm text-forest/70 mt-2">{p.excerpt}</p>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
