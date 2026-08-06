import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../lib/api";
import Reveal from "../components/site/Reveal";

export function BlogList() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get("/blogs").then((r) => setPosts(r.data)).catch(() => {}); }, []);
  return (
    <div>
      <div className="bg-beige/60 border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Journal</div>
          <h1 className="font-serif text-5xl md:text-6xl text-forest">The Bagan Journal</h1>
          <p className="text-forest/60 mt-4 max-w-2xl mx-auto">Stories from the gardens, brewing rituals, and reflections on the leaf.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 80}>
              <Link to={`/blog/${p.slug}`} className="group border border-line rounded-2xl overflow-hidden hover:border-[color:var(--gold)]/60 transition block bg-cream" data-testid={`blog-${p.slug}`}>
                <div className="aspect-[4/3] overflow-hidden bg-beige"><img src={p.cover} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" /></div>
                <div className="p-6">
                  <div className="text-xs uppercase tracking-widest text-[color:var(--gold)] mb-2">Journal</div>
                  <h3 className="font-serif text-xl text-forest group-hover:text-[color:var(--gold)] transition">{p.title}</h3>
                  <p className="text-sm text-forest/60 mt-2">{p.excerpt}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BlogDetail() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  useEffect(() => { api.get(`/blogs/${slug}`).then((r) => setP(r.data)).catch(() => {}); }, [slug]);
  if (!p) return <div className="text-center py-24 text-[color:var(--muted)]">Loading…</div>;
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">Journal · by {p.author}</div>
      <h1 className="font-serif text-4xl md:text-5xl leading-tight text-forest mb-6">{p.title}</h1>
      <img src={p.cover} alt="" className="w-full aspect-[16/9] object-cover rounded-2xl mb-8" />
      <div className="text-forest/80 whitespace-pre-wrap leading-relaxed text-lg">{p.content}</div>
    </article>
  );
}
