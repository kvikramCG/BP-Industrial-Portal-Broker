import { Suspense } from "react";
import type { Metadata } from "next";
import { HeroSection } from "../components/homepage-hero-section";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/homepage-footer";

export const metadata: Metadata = {
  title: "BP",
  description: "Offers best Energy plan in market.",
  icons: {
    icon: "/BPLogo.svg",
  },
};

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>
      <div style={{ background: "#28519e", minHeight: "100vh" }}>
        <div style={{ minHeight: "fit-content" }}>
          <HeroSection />
        </div>
      </div>
      <Footer />
    </>
  );
}