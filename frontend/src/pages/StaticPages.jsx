import React from "react";
import InquiryForm from "../components/site/InquiryForm";

function Page({ eyebrow, title, subtitle, image, children }) {
  return (
    <div>
      {image && (
        <div className="relative h-[45vh] min-h-[300px] bg-beige">
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--cream)] via-[color:var(--cream)]/40 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-10">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">{eyebrow}</div>
            <h1 className="font-serif text-4xl md:text-6xl text-forest">{title}</h1>
            {subtitle && <p className="text-forest/70 mt-3 max-w-2xl">{subtitle}</p>}
          </div>
        </div>
      )}
      {!image && (
        <div className="bg-beige/60 border-b border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <div className="text-xs uppercase tracking-[0.28em] text-[color:var(--gold)] mb-3">{eyebrow}</div>
            <h1 className="font-serif text-4xl md:text-6xl text-forest">{title}</h1>
            {subtitle && <p className="text-forest/70 mt-3 max-w-2xl mx-auto">{subtitle}</p>}
          </div>
        </div>
      )}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 prose max-w-none prose-p:text-forest/80 prose-p:leading-relaxed prose-headings:font-serif prose-headings:text-forest prose-a:text-[color:var(--gold)] prose-strong:text-forest prose-li:text-forest/80">
        {children}
      </div>
    </div>
  );
}

export const About = () => <Page eyebrow="About" title="Bagan Chai — Est. Assam" image="https://images.unsplash.com/photo-1522747776116-64ee03be1dad?auto=format&fit=crop&w=2000&q=80" subtitle="A luxury tea house from the mists of the Brahmaputra valley.">
  <h2>The house of Bagan</h2>
  <p>Bagan Chai was founded on a single conviction — that Assam's tea deserves to be presented with the reverence it earns. From a family of tea growers to a modern luxury brand, our journey has been about honouring the leaf, the land, and the people who tend it.</p>
  <h3>Our promise</h3>
  <ul><li>100% Assam single-estate leaves</li><li>Fresh, seasonal & FSSAI certified</li><li>Ethically grown, sustainably packaged</li><li>Delivered nationwide with care</li></ul>
</Page>;

export const OurStory = () => <Page eyebrow="Our Story" title="Rooted in Assam" image="https://images.unsplash.com/photo-1491497895121-1334fc14d8c9?auto=format&fit=crop&w=2000&q=80" subtitle="Generations of craft, curated for the modern connoisseur.">
  <p>Every leaf in a Bagan Chai cup begins in a garden nestled in Assam's fertile plains — where morning mist rolls off the Brahmaputra and the two-leaf-and-a-bud is hand-plucked at dawn. Withered slowly. Rolled with rhythm. Fired to lock in the malty richness Assam is world-famous for.</p>
  <p>We work directly with a small, close-knit set of estates. We keep the batches small. We package minimally. And we ship swiftly — so every cup you brew is as fresh as the garden that grew it.</p>
</Page>;

export const TeaGardens = () => <Page eyebrow="Terroir" title="Our Tea Gardens" image="https://images.unsplash.com/photo-1591333252716-99d20e9dc0a5?auto=format&fit=crop&w=2000&q=80" subtitle="Mist, elevation, and heritage — the recipe for a distinguished cup.">
  <p>Our estates are cradled at 2,000 feet above sea level, where a humid subtropical climate, fertile alluvial soil and slow-moving mist create the ideal terroir for tea.</p>
  <p>The famous "flushes" each year — Spring's brightness and Autumn's depth — give us distinct expressions in a single garden. We pluck only during peak flush, and only when the leaf is at its finest.</p>
</Page>;

export const QualityPromise = () => <Page eyebrow="Quality" title="The Bagan Promise">
  <p>Quality is not a slogan. It is a rigorous, documented process at Bagan Chai.</p>
  <ul><li>FSSAI Licence: 21426390001562</li><li>Independent lab testing for every batch</li><li>No additives, no flavour extenders, no fillers</li><li>Freshness-sealed packaging</li></ul>
</Page>;

export const Sustainability = () => <Page eyebrow="Sustainability" title="Tea, respectfully">
  <p>Sustainability isn't a marketing checkbox — it's a way of doing business. We partner with estates that prioritise organic cultivation, worker welfare, and biodiversity. Our packaging avoids single-use plastic where possible and we invest in reforestation for every tonne shipped.</p>
</Page>;

export const TeaBenefits = () => <Page eyebrow="Wellness" title="Tea Benefits">
  <h3>Why tea, and why daily</h3>
  <ul>
    <li><strong>Antioxidants</strong> — Rich in polyphenols and catechins that support cellular health.</li>
    <li><strong>Mindful energy</strong> — Natural caffeine paired with L-theanine gives calm focus, no crash.</li>
    <li><strong>Heart & metabolism</strong> — Regular tea drinkers report improved cardiovascular and metabolic markers.</li>
    <li><strong>Ritual</strong> — Perhaps the most underrated benefit — the pause, the aroma, the moment.</li>
  </ul>
</Page>;

export const BrewingGuide = () => <Page eyebrow="Rituals" title="Brewing Guide" image="https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=2000&q=80">
  <h3>Classic Assam CTC</h3>
  <p>Boil 1 cup water. Add 1 tsp Bagan Chai Assam CTC + ½ cup milk. Simmer 3-4 minutes. Strain into cups. Add sugar to taste.</p>
  <h3>Masala Chai</h3>
  <p>Boil equal parts water and milk with 2 tsp of Masala Chai. Simmer 3 minutes. Strain into cups.</p>
  <h3>Green Tea</h3>
  <p>Water at 80°C. 1 tsp per cup. Steep 2-3 minutes. Never boil, never add milk.</p>
  <h3>Kashmiri Kahwa</h3>
  <p>Simmer green tea, saffron, cardamom, cinnamon and almond slivers for 5 minutes. Sweeten with honey.</p>
  <h3>Earl Grey</h3>
  <p>1 tsp per cup at 95°C. Steep 3-4 minutes. Milk optional. Best with a slice of lemon.</p>
</Page>;

export const Recipes = () => <Page eyebrow="Recipes" title="Signature Tea Recipes" image="https://images.unsplash.com/photo-1498604636225-6b87a314baa0?auto=format&fit=crop&w=2000&q=80">
  <h3>Iced Peach Assam</h3><p>Cold brew Bagan Chai Assam Premium Leaf 4 hours. Muddle fresh peach. Serve over ice with a mint sprig.</p>
  <h3>Bagan Latte</h3><p>Frothed milk poured over concentrated Assam CTC. A luxury alternative to espresso.</p>
  <h3>Winter Kahwa Punch</h3><p>Warm Kashmiri Kahwa with a splash of apple juice, orange peel, and honey. Serve steaming.</p>
</Page>;

export const Gallery = () => <Page eyebrow="Gallery" title="Moments in Amber">
  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 not-prose">
    {["1522747776116-64ee03be1dad", "1491497895121-1334fc14d8c9", "1518881922778-bacb4debc3d7", "1498604636225-6b87a314baa0", "1571934811356-5cc061b6821f", "1547825407-2d060104b7f8", "1627435601361-ec25f5b1d0e5", "1567922045116-2a00fae2ed03", "1587049016823-c90f1c3d0b0d"].map((id) => (
      <div key={id} className="aspect-square rounded-xl overflow-hidden bg-beige"><img src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`} alt="" loading="lazy" className="w-full h-full object-cover hover:scale-105 transition duration-700" /></div>
    ))}
  </div>
</Page>;

export const Media = () => <Page eyebrow="Media" title="Press & Recognition">
  <p>Bagan Chai has been featured in publications and food festivals across India. For press inquiries, brand collaborations, or media assets, please reach out to <a href="mailto:assambaganchai@gmail.com">assambaganchai@gmail.com</a>.</p>
</Page>;

export const Contact = () => <Page eyebrow="We're here" title="Say Hello" subtitle="Questions, feedback, or a warm cup of chatter — we love hearing from you.">
  <div className="not-prose grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
    <div className="bg-beige/60 border border-line rounded-2xl p-6"><div className="text-xs text-[color:var(--gold)] uppercase tracking-widest mb-2">Call</div><div className="text-forest">+91 86877 70854</div></div>
    <div className="bg-beige/60 border border-line rounded-2xl p-6"><div className="text-xs text-[color:var(--gold)] uppercase tracking-widest mb-2">Email</div><div className="text-forest">assambaganchai@gmail.com</div></div>
    <div className="bg-beige/60 border border-line rounded-2xl p-6"><div className="text-xs text-[color:var(--gold)] uppercase tracking-widest mb-2">Address</div><div className="text-sm text-forest">0/06/11 Gaura Road, Civil Lines Market, Chakghat, Teonthar, Rewa, MP - 486226</div></div>
  </div>
  <div className="not-prose"><InquiryForm type="contact" title="Contact" subtitle="Drop us a note" /></div>
</Page>;

export const CorporateOrders = () => <Page eyebrow="For business" title="Corporate Gifting" subtitle="Elevate every gesture with premium tea gifting — customised, curated, and delivered.">
  <div className="not-prose"><InquiryForm type="corporate" title="Corporate inquiry" subtitle="Tell us about your gifting need" /></div>
</Page>;
export const BulkOrders = () => <Page eyebrow="For business" title="Bulk Orders">
  <div className="not-prose"><InquiryForm type="bulk" title="Bulk inquiry" subtitle="Volume, timeline, delivery" /></div>
</Page>;
export const BecomeDistributor = () => <Page eyebrow="Partnership" title="Become a Distributor">
  <div className="not-prose"><InquiryForm type="distributor" title="Distributor" subtitle="Grow with Bagan" cta="Apply" /></div>
</Page>;
export const BecomeDealer = () => <Page eyebrow="Partnership" title="Become a Dealer">
  <div className="not-prose"><InquiryForm type="dealer" title="Dealer" subtitle="Retail with us" cta="Apply" /></div>
</Page>;
export const BecomeFranchise = () => <Page eyebrow="Partnership" title="Franchise Partner">
  <div className="not-prose"><InquiryForm type="franchise" title="Franchise" subtitle="Bring Bagan to your city" cta="Apply" /></div>
</Page>;
export const Careers = () => <Page eyebrow="Team Bagan" title="Careers">
  <p>We're always looking for people who love craft, tea, and thoughtful hospitality. If that's you, tell us more.</p>
  <div className="not-prose"><InquiryForm type="career" title="Careers" subtitle="Join our team" cta="Apply" /></div>
</Page>;

export const GiftCollection = () => <Page eyebrow="Gifting" title="Gift Collection" subtitle="Curated boxes and reserve blends that make every occasion feel considered.">
  <p>Presented in handcrafted wooden boxes with your personal note, the Bagan gift collection is designed for weddings, festivals, corporate gestures and everyday luxury.</p>
  <p><a href="/shop">Browse our teas →</a></p>
</Page>;

export const SubscriptionPlans = () => <Page eyebrow="Subscription" title="Never run out of your ritual" subtitle="Set your rhythm — weekly, fortnightly, or monthly deliveries at member-only prices.">
  <div className="not-prose grid grid-cols-1 md:grid-cols-3 gap-4">
    {[
      { name: "Ritualist", price: 599, freq: "Every 2 weeks", perks: ["10% off", "Free shipping", "Priority support"] },
      { name: "Connoisseur", price: 999, freq: "Monthly", perks: ["15% off", "Free shipping", "Free gifting samples"] },
      { name: "Reserve", price: 1999, freq: "Monthly Curated", perks: ["20% off", "Reserve-only teas", "Concierge access"] },
    ].map((p) => (
      <div key={p.name} className="bg-beige/60 rounded-3xl p-8 hover:border-[color:var(--gold)] border border-line transition">
        <div className="text-xs uppercase tracking-widest text-[color:var(--gold)]">{p.freq}</div>
        <h3 className="font-serif text-3xl mt-2 text-forest">{p.name}</h3>
        <div className="font-serif text-4xl mt-4 text-forest">₹{p.price}<span className="text-sm text-[color:var(--muted)]">/box</span></div>
        <ul className="mt-6 space-y-2 text-sm text-forest/75">{p.perks.map((k) => <li key={k}>· {k}</li>)}</ul>
        <button className="mt-8 w-full bg-forest hover:bg-[color:var(--forest-2)] text-cream rounded-full py-3 font-medium">Coming soon</button>
      </div>
    ))}
  </div>
</Page>;

export const FAQ = () => <Page eyebrow="Support" title="Frequently Asked Questions">
  {[
    ["Is Bagan Chai 100% natural?", "Yes — no additives, no artificial flavours, no fillers. Every pouch contains only real tea leaves and, where mentioned, real botanicals."],
    ["Where is Bagan Chai from?", "Our estates are located in Assam, India — the world's finest tea-growing region."],
    ["What is your FSSAI number?", "21426390001562."],
    ["How long does shipping take?", "Typically 3-6 business days across India. Metros are usually faster."],
    ["Do you offer Cash on Delivery?", "Yes, available across India for orders under ₹5000."],
    ["Can I return the tea?", "For hygiene reasons, unopened teas are returnable within 7 days. See our Refund Policy."],
    ["Do you ship internationally?", "Not yet — but we're working on it. Sign up to our newsletter to be first to know."],
    ["How should I store the tea?", "In an airtight container, away from sunlight, moisture and strong odours. Always reseal the pouch."],
  ].map(([q, a]) => (
    <details key={q} className="bg-beige/60 border border-line rounded-2xl p-5 my-3 group not-prose">
      <summary className="cursor-pointer font-serif text-lg text-forest flex justify-between items-center">{q}<span className="text-[color:var(--gold)] group-open:rotate-45 transition">+</span></summary>
      <p className="text-forest/70 text-sm mt-3">{a}</p>
    </details>
  ))}
</Page>;

const policy = (title, body) => <Page eyebrow="Policy" title={title}>{body.map((p, i) => <p key={i}>{p}</p>)}</Page>;

export const PrivacyPolicy = () => policy("Privacy Policy", [
  "We collect only the information needed to serve you well — name, address, contact and order history. We never sell personal data.",
  "Cookies are used to remember your preferences and to improve site performance. You can opt out via your browser.",
  "For any data requests, contact assambaganchai@gmail.com.",
]);
export const RefundPolicy = () => policy("Refund Policy", [
  "Unopened teas may be returned within 7 days of delivery for a full refund minus shipping.",
  "Damaged products will be replaced free of charge — please share photos within 48 hours of delivery.",
  "Refunds are processed within 5-7 business days to the original payment method.",
]);
export const ShippingPolicy = () => policy("Shipping Policy", [
  "We ship pan-India via reputed courier partners. Metros in 3-5 days, other locations in 5-8 days.",
  "Free shipping on orders above ₹499. Below that, a flat ₹79 shipping fee applies.",
  "Tracking details are shared via SMS and email once dispatched.",
]);
export const Terms = () => policy("Terms & Conditions", [
  "Placing an order on assambaganchai.com constitutes acceptance of these terms.",
  "All prices are in INR and inclusive of GST unless otherwise stated.",
  "Bagan Chai reserves the right to refuse or cancel any order at its discretion.",
]);
