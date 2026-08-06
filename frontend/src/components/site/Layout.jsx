import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import FloatingWidgets from "./FloatingWidgets";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#0A0F0C] text-white flex flex-col">
      <Header />
      <main className="flex-1 pt-16 md:pt-20">{children}</main>
      <Footer />
      <FloatingWidgets />
    </div>
  );
}
