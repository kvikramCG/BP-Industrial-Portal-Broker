"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./homepage-footer";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Hide global navbar/footer on login and home, home renders its own single chrome.
  const isLoginPage = pathname?.includes("/auth/login") || pathname?.includes("/login");
  const isHomePage = pathname === "/home";
  const shouldShowGlobalChrome = !isLoginPage && !isHomePage;

  return (
    <>
      {shouldShowGlobalChrome && (
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
      )}
      {children}
      {shouldShowGlobalChrome && <Footer />}
    </>
  );
}
