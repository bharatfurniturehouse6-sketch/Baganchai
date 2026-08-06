import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";

/**
 * CinematicHero — a luxury, cinematic tea-garden hero for Bagan Chai.
 * - Lazy-loaded HD tea-plantation background video (Pexels, aerial 1920x1080 @60fps)
 * - Mobile-friendly poster fallback + reduced-motion respect
 * - Framer Motion staggered fade + parallax on scroll
 * - CSS mist, drifting birds, and steam layered over a warm sunrise gradient
 */

const VIDEO_HD = "https://videos.pexels.com/video-files/30762625/13158951_1920_1080_60fps.mp4";
const POSTER_JPG = "https://images.unsplash.com/photo-1522747776116-64ee03be1dad?auto=format&fit=crop&w=1920&q=75";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show:   { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] } },
};
const fadeIn = {
  hidden: { opacity: 0, scale: 0.98 },
  show:   { opacity: 1, scale: 1, transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] } },
};

export default function CinematicHero() {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollY } = useScroll();
  const videoY = useTransform(scrollY, [0, 800], ["0%", "18%"]);
  const contentY = useTransform(scrollY, [0, 800], ["0%", "-8%"]);
  const overlayOpacity = useTransform(scrollY, [0, 600], [0.55, 0.85]);

  // Lazy-load video only when hero is in view + user has any motion preference
  useEffect(() => {
    if (prefersReducedMotion) return;
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && videoRef.current) {
          if (!videoRef.current.src) videoRef.current.src = VIDEO_HD;
          videoRef.current.play().catch(() => {});
        }
      });
    }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section ref={wrapRef} data-testid="cinematic-hero"
      className="relative w-full min-h-[92vh] md:min-h-[100vh] overflow-hidden isolate">
      {/* Video / Poster layer with parallax */}
      <motion.div style={{ y: videoY }} className="absolute inset-0 z-0">
        <img src={POSTER_JPG} alt="Assam tea gardens at sunrise" aria-hidden loading="eager" fetchpriority="high"
          className="absolute inset-0 w-full h-full object-cover" />
        <video ref={videoRef} muted playsInline autoPlay loop preload="metadata" poster={POSTER_JPG}
          onCanPlay={() => setVideoReady(true)} onLoadedData={() => setVideoReady(true)} onError={() => setVideoReady(false)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"}`}
          aria-hidden />
      </motion.div>

      {/* Warm sunrise gradient wash */}
      <div className="absolute inset-0 z-[1] pointer-events-none"
           style={{ background: "linear-gradient(180deg, rgba(255,196,120,0.18) 0%, rgba(20,39,32,0.0) 30%, rgba(20,39,32,0.55) 70%, rgba(20,39,32,0.90) 100%)" }} />

      {/* Cinematic dark grade overlay (readability) — opacity animates with scroll */}
      <motion.div style={{ opacity: overlayOpacity }}
        className="absolute inset-0 z-[2] pointer-events-none"
        aria-hidden
      >
        <div className="w-full h-full" style={{
          background:
            "radial-gradient(120% 80% at 50% 100%, rgba(20,39,32,0.75) 0%, rgba(20,39,32,0.45) 40%, rgba(20,39,32,0.15) 70%, rgba(20,39,32,0.05) 100%)",
        }} />
      </motion.div>

      {/* Soft floating mist */}
      <div className="absolute inset-0 z-[3] pointer-events-none opacity-70 mix-blend-screen" aria-hidden>
        <div className="absolute -left-1/3 bottom-0 w-[160%] h-1/2"
             style={{
               background: "radial-gradient(60% 40% at 30% 100%, rgba(255,255,255,0.35) 0%, transparent 60%)",
               animation: "mistDrift 22s ease-in-out infinite alternate",
             }} />
        <div className="absolute -right-1/3 top-1/3 w-[160%] h-1/2"
             style={{
               background: "radial-gradient(50% 30% at 70% 50%, rgba(255,235,200,0.18) 0%, transparent 65%)",
               animation: "mistDrift2 26s ease-in-out infinite alternate",
             }} />
      </div>

      {/* Silhouetted birds */}
      <div className="absolute inset-0 z-[4] pointer-events-none" aria-hidden>
        {[0, 1, 2].map((i) => (
          <svg key={i} className="absolute" viewBox="0 0 40 20" width="42" height="22"
               style={{
                 top: `${18 + i * 6}%`,
                 left: "-8%",
                 opacity: 0.55,
                 filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))",
                 animation: `birdFly ${28 + i * 5}s linear ${i * 3.5}s infinite`,
               }}>
            <path d="M2 12 C 8 4, 14 4, 20 12 C 26 4, 32 4, 38 12" fill="none" stroke="#F7EAD1" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ))}
      </div>

      {/* Rising steam wisps */}
      <div className="absolute inset-x-0 bottom-0 h-40 md:h-56 z-[5] pointer-events-none" aria-hidden>
        {[...Array(6)].map((_, i) => (
          <span key={i} className="absolute bottom-0 rounded-full"
                style={{
                  left: `${8 + i * 15}%`,
                  width: 90 + (i % 3) * 30,
                  height: 90 + (i % 3) * 30,
                  background: "radial-gradient(circle, rgba(255,255,255,0.14) 0%, transparent 65%)",
                  filter: "blur(6px)",
                  animation: `steamRise ${9 + i * 1.5}s ease-in ${i * 1.2}s infinite`,
                  opacity: 0,
                }} />
        ))}
      </div>

      {/* CONTENT */}
      <motion.div style={{ y: contentY }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full min-h-[92vh] md:min-h-screen flex flex-col justify-center pt-24 pb-24">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-3xl">
          {/* Logo mark */}
          <motion.div variants={fadeIn} className="flex items-center gap-3 mb-8" data-testid="hero-logo">
            <span className="w-11 h-11 rounded-full grid place-items-center bg-cream border border-[color:var(--gold)]/50 shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[color:var(--forest)]" strokeWidth="1.6">
                <path d="M12 22c5-4 8-8 8-12a8 8 0 10-16 0c0 4 3 8 8 12z" />
                <path d="M12 3v19" />
              </svg>
            </span>
            <div>
              <div className="font-serif text-2xl md:text-3xl text-cream tracking-tight">Bagan Chai</div>
              <div className="text-[10px] md:text-[11px] tracking-[0.4em] uppercase text-[color:var(--gold)] -mt-0.5">Pure in Every Sip</div>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="text-[11px] md:text-xs uppercase tracking-[0.42em] text-[color:var(--gold)] mb-6 flex items-center gap-3">
            <span className="w-10 h-px bg-[color:var(--gold)]" /> Est. Assam · A Bagan Ventures House
          </motion.div>

          <motion.h1 variants={fadeUp}
            className="font-serif text-white leading-[0.98] text-[2.6rem] sm:text-6xl md:text-7xl lg:text-[5.4rem] max-w-4xl"
            style={{ textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}
            data-testid="hero-headline">
            From India's Finest <br />
            <em className="not-italic text-[color:var(--gold)]">Tea Gardens</em>&nbsp;to Your Cup
          </motion.h1>

          <motion.p variants={fadeUp}
            className="mt-7 text-cream/85 text-base md:text-xl max-w-xl leading-relaxed"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
            data-testid="hero-subheadline">
            Experience premium tea crafted with care, freshness, and authenticity — from mist-clad estates to your morning ritual.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
            <Link to="/shop" data-testid="hero-shop-btn"
              className="group inline-flex items-center gap-3 bg-[color:var(--gold)] hover:bg-[color:var(--gold-hi)] text-[color:var(--forest-ink)] rounded-full pl-7 pr-3 py-3.5 font-medium transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.35)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] hover:-translate-y-0.5">
              Shop Now
              <span className="w-9 h-9 rounded-full bg-[color:var(--forest-ink)] grid place-items-center group-hover:translate-x-1 transition">
                <ArrowRight className="w-4 h-4 text-[color:var(--gold)]" />
              </span>
            </Link>
            <Link to="/our-story" data-testid="hero-story-btn"
              className="inline-flex items-center gap-2 border border-cream/40 hover:border-cream text-cream hover:bg-cream/10 backdrop-blur-md rounded-full px-7 py-3.5 text-sm transition-all duration-300 hover:-translate-y-0.5">
              Explore Our Story
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-14 flex items-center gap-6 text-xs text-cream/70">
            <div className="flex -space-x-2">
              {[
                "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&h=80&q=80",
                "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=80&h=80&q=80",
                "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?auto=format&fit=crop&w=80&h=80&q=80",
              ].map((src, i) => (
                <img key={i} src={src} alt="" className="w-8 h-8 rounded-full border-2 border-[color:var(--forest-ink)] object-cover" />
              ))}
            </div>
            <span className="hidden sm:inline">Loved by 10,000+ tea patrons across India</span>
            <span className="sm:hidden">10,000+ patrons</span>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.8 }}
          className="absolute left-1/2 -translate-x-1/2 bottom-6 md:bottom-10 flex flex-col items-center gap-2 text-cream/70">
          <span className="text-[10px] uppercase tracking-[0.42em]">Scroll</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* keyframes for mist, birds, steam */}
      <style>{`
        @keyframes mistDrift {
          0% { transform: translate3d(0, 0, 0); opacity: 0.55; }
          50% { transform: translate3d(4%, -2%, 0); opacity: 0.75; }
          100% { transform: translate3d(-3%, 1%, 0); opacity: 0.55; }
        }
        @keyframes mistDrift2 {
          0% { transform: translate3d(0, 0, 0); opacity: 0.45; }
          100% { transform: translate3d(-8%, 3%, 0); opacity: 0.7; }
        }
        @keyframes birdFly {
          0%   { transform: translate3d(0vw, 0, 0) scale(0.9); opacity: 0; }
          8%   { opacity: 0.55; }
          50%  { transform: translate3d(60vw, -6vh, 0) scale(1); }
          90%  { opacity: 0.55; }
          100% { transform: translate3d(120vw, -12vh, 0) scale(0.9); opacity: 0; }
        }
        @keyframes steamRise {
          0%   { transform: translate3d(0, 0, 0) scale(0.7); opacity: 0; }
          25%  { opacity: 0.55; }
          80%  { opacity: 0.15; }
          100% { transform: translate3d(0, -110px, 0) scale(1.25); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="animation"] { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
