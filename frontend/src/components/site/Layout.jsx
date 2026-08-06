import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import FloatingWidgets from "./FloatingWidgets";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-cream text-forest flex flex-col">
      <Header />
      <main className="flex-1 pt-[104px] md:pt-[112px]">{children}</main>
      <Footer />
      <FloatingWidgets />
    </div>
  );
}
