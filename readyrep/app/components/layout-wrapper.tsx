"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./homepage-footer";

const PUBLIC_PATHS = [
  "/",
  "/auth/login",
  "/login",
  "/auth/forgot-password",
  "/forgotpassword",
];

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  const isPublicPath = PUBLIC_PATHS.some((p) => pathname === p);

  useEffect(() => {
    if (isPublicPath) {
      setAuthChecked(true);
      return;
    }
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.replace("/auth/login");
    } else {
      setAuthChecked(true);
    }
  }, [pathname, isPublicPath, router]);

  if (!authChecked && !isPublicPath) {
    return null;
  }

  const isAuthPage =
    pathname?.includes("/auth/login") ||
    pathname?.includes("/login") ||
    pathname === "/auth/forgot-password" ||
    pathname === "/forgotpassword";
  const isHomePage = pathname === "/home";
  const shouldShowGlobalChrome = !isAuthPage && !isHomePage;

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
