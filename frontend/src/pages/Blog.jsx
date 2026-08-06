import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../lib/api";

export function BlogList() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get("/blogs").then((r) => setPosts(r.data)).catch(() => {}); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">Journal</div>
        <h1 className="font-serif text-4xl md:text-6xl">The Bagan Journal</h1>
        <p className="text-white/60 mt-3 max-w-2xl mx-auto">Stories from the gardens, brewing rituals, and reflections on the leaf.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((p) => (
          <Link to={`/blog/${p.slug}`} key={p.slug} className="group border border-white/10 rounded-2xl overflow-hidden hover:border-[#D4AF37]/40 transition" data-testid={`blog-${p.slug}`}>
            <div className="aspect-[4/3] overflow-hidden"><img src={p.cover} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" /></div>
            <div className="p-6">
              <div className="text-xs uppercase tracking-widest text-[#D4AF37] mb-2">Journal</div>
              <h3 className="font-serif text-xl group-hover:text-[#D4AF37] transition">{p.title}</h3>
              <p className="text-sm text-white/60 mt-2">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BlogDetail() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  useEffect(() => { api.get(`/blogs/${slug}`).then((r) => setP(r.data)).catch(() => {}); }, [slug]);
  if (!p) return <div className="text-center py-24 text-white/50">Loading…</div>;
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Journal · by {p.author}</div>
      <h1 className="font-serif text-4xl md:text-5xl leading-tight mb-6">{p.title}</h1>
      <img src={p.cover} alt="" className="w-full aspect-[16/9] object-cover rounded-2xl mb-8" />
      <div className="prose prose-invert prose-p:text-white/80 whitespace-pre-wrap">{p.content}</div>
    </article>
  );
}
