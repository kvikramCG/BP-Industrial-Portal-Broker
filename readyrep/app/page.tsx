// homepage

import Head from "next/head";
import { HeroSection } from "./components/homepage-hero-section";
import { Footer } from "./components/homepage-footer";

export default function Home() {
  return (
    <div style={{ background: "#28519e", minHeight: "100vh" }}>
      <Head>
        <title>Ready Rep</title>
        <meta name="description" content="Offers best Energy plan in market." />
        <link rel="icon" href="/Images/CG-Logomark.svg" />
      </Head>
      <div style={{ minHeight: "fit-content" }}>
        <HeroSection />
      </div>
      <div style={{ minHeight: "fit-content" }}>
        <Footer />
      </div>
    </div>
  );
}
