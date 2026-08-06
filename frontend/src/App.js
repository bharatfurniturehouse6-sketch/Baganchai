import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import "./App.css";
import Layout from "./components/site/Layout";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import TrackOrder from "./pages/TrackOrder";
import Account from "./pages/Account";
import AdminDashboard from "./pages/AdminDashboard";
import { Login, Signup } from "./pages/Auth";
import { BlogList, BlogDetail } from "./pages/Blog";
import {
  About, OurStory, TeaGardens, QualityPromise, Sustainability, TeaBenefits, BrewingGuide,
  Recipes, Gallery, Media, Contact, CorporateOrders, BulkOrders, BecomeDistributor,
  BecomeDealer, BecomeFranchise, Careers, GiftCollection, SubscriptionPlans, FAQ,
  PrivacyPolicy, RefundPolicy, ShippingPolicy, Terms,
} from "./pages/StaticPages";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ScrollTop />
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:slug" element={<Product />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/account" element={<Account />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />

                <Route path="/about" element={<About />} />
                <Route path="/our-story" element={<OurStory />} />
                <Route path="/tea-gardens" element={<TeaGardens />} />
                <Route path="/quality-promise" element={<QualityPromise />} />
                <Route path="/sustainability" element={<Sustainability />} />
                <Route path="/tea-benefits" element={<TeaBenefits />} />
                <Route path="/brewing-guide" element={<BrewingGuide />} />
                <Route path="/recipes" element={<Recipes />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/media" element={<Media />} />
                <Route path="/contact" element={<Contact />} />

                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />

                <Route path="/corporate-orders" element={<CorporateOrders />} />
                <Route path="/bulk-orders" element={<BulkOrders />} />
                <Route path="/become-distributor" element={<BecomeDistributor />} />
                <Route path="/become-dealer" element={<BecomeDealer />} />
                <Route path="/become-franchise-partner" element={<BecomeFranchise />} />
                <Route path="/careers" element={<Careers />} />

                <Route path="/gift-collection" element={<GiftCollection />} />
                <Route path="/subscription-plans" element={<SubscriptionPlans />} />

                <Route path="/faq" element={<FAQ />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/refund-policy" element={<RefundPolicy />} />
                <Route path="/shipping-policy" element={<ShippingPolicy />} />
                <Route path="/terms-conditions" element={<Terms />} />

                <Route path="*" element={<div className="max-w-3xl mx-auto py-32 text-center"><h1 className="font-serif text-5xl">Page not found</h1><a href="/" className="text-[#D4AF37] gold-underline">Return home →</a></div>} />
              </Routes>
            </Layout>
            <Toaster theme="light" position="bottom-center" toastOptions={{ style: { background: "#1F3A2E", border: "1px solid rgba(201,162,76,0.4)", color: "#FBF7EE" } }} />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
