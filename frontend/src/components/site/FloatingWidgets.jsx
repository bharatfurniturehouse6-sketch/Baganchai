import React, { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles } from "lucide-react";
import { API } from "../../lib/api";

export default function FloatingWidgets() {
  const [chatOpen, setChatOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "bot", text: "Namaste! I'm Bagan, your tea concierge. Ask me anything — brewing, blends, gifting, or orders." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const sessionId = useRef(`s-${Date.now()}`);
  const listRef = useRef(null);

  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [msgs]);

  const send = async () => {
    if (!input.trim() || busy) return;
    const q = input.trim();
    setMsgs((m) => [...m, { role: "user", text: q }, { role: "bot", text: "" }]);
    setInput(""); setBusy(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, session_id: sessionId.current }),
      });
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value);
        setMsgs((m) => { const copy = [...m]; copy[copy.length - 1] = { role: "bot", text: (copy[copy.length - 1].text || "") + chunk }; return copy; });
      }
    } catch {
      setMsgs((m) => { const copy = [...m]; copy[copy.length - 1] = { role: "bot", text: "I'm briefly unreachable. Please try again in a moment." }; return copy; });
    } finally { setBusy(false); }
  };

  return (
    <>
      <a href="https://wa.me/918687770854?text=Hello%20Bagan%20Chai" target="_blank" rel="noopener noreferrer"
        className="fixed bottom-24 right-5 md:bottom-6 md:right-24 z-40 w-14 h-14 rounded-full bg-[#25D366] grid place-items-center shadow-[0_10px_30px_rgba(31,58,46,0.25)] hover:scale-110 transition"
        data-testid="whatsapp-btn" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" className="w-7 h-7 fill-white"><path d="M19.11 17.24c-.29-.15-1.71-.85-1.98-.95-.27-.1-.46-.15-.66.15-.19.29-.75.95-.92 1.14-.17.19-.34.22-.63.07-.29-.15-1.22-.45-2.33-1.44-.86-.77-1.44-1.71-1.61-2-.17-.29-.02-.44.13-.59.13-.13.29-.34.44-.51.15-.17.19-.29.29-.49.1-.19.05-.37-.02-.51-.07-.15-.66-1.58-.9-2.16-.24-.58-.49-.5-.66-.51h-.56c-.19 0-.51.07-.78.37-.27.29-1.02.99-1.02 2.41 0 1.42 1.05 2.8 1.19 2.99.15.19 2.05 3.13 4.97 4.39.7.3 1.24.47 1.66.6.7.22 1.34.19 1.85.11.56-.08 1.71-.7 1.95-1.38.24-.68.24-1.27.17-1.38-.07-.11-.27-.19-.56-.34zM16 3C9.37 3 4 8.37 4 15c0 2.11.55 4.09 1.51 5.81L4 29l8.34-1.44A11.94 11.94 0 0 0 16 28.1c6.63 0 12-5.37 12-12S22.63 3 16 3z"/></svg>
      </a>

      <button onClick={() => setChatOpen(true)} className="fixed bottom-5 right-5 z-40 rounded-full bg-forest hover:bg-[color:var(--forest-2)] text-cream h-14 pl-4 pr-5 flex items-center gap-2 font-medium shadow-[0_10px_30px_rgba(31,58,46,0.25)] hover:scale-105 transition" data-testid="chat-open">
        <Sparkles className="w-5 h-5 text-[color:var(--gold)]" /> Ask Bagan
      </button>

      {chatOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-sm h-[70vh] max-h-[560px] bg-cream rounded-2xl border border-line flex flex-col overflow-hidden shadow-[0_20px_60px_rgba(31,58,46,0.25)]" data-testid="chat-panel">
          <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-forest text-cream">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[color:var(--gold)]/25 border border-[color:var(--gold)]/50 grid place-items-center"><Sparkles className="w-4 h-4 text-[color:var(--gold)]" /></div>
              <div><div className="font-serif text-lg leading-none">Bagan</div><div className="text-[10px] text-cream/60 uppercase tracking-widest">Tea Concierge</div></div>
            </div>
            <button onClick={() => setChatOpen(false)} data-testid="chat-close"><X className="w-5 h-5 text-cream/80" /></button>
          </div>
          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-cream">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-forest text-cream" : "bg-beige border border-line text-forest"}`}>
                  {m.text || (busy && i === msgs.length - 1 ? <span className="opacity-60">Thinking…</span> : null)}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-line flex gap-2 bg-cream">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about teas, brewing, orders…"
              className="flex-1 bg-beige/50 border border-line rounded-full px-4 py-2 text-sm outline-none focus:border-[color:var(--gold)] text-forest" data-testid="chat-input" />
            <button onClick={send} disabled={busy} className="w-10 h-10 rounded-full bg-forest hover:bg-[color:var(--forest-2)] text-[color:var(--gold)] grid place-items-center disabled:opacity-50" data-testid="chat-send"><Send className="w-4 h-4" /></button>
          </div>
        </div>
      )}
    </>
  );
}
