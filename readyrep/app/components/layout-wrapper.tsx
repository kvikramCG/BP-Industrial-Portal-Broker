"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./homepage-footer";

const PUBLIC_PATHS = [
  "/",
  "/auth/login",
  "/auth/forgot-password",
  "/auth/check-email",
  "/auth/reset-password",
  "/forgotpassword/check-email",
  "/auth/signup",
  "/auth/find-user-id",
  "/auth/verify-email",
  "/auth/user-id-found",
];

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  const isPublicPath = PUBLIC_PATHS.some((p) => pathname === p);

  const isTokenExpired = (): boolean => {
    const expiry = sessionStorage.getItem("tokenExpiry");
    if (!expiry) return false;
    return Date.now() >= new Date(expiry).getTime();
  };

  useEffect(() => {
    if (isPublicPath) {
      setAuthChecked(true);
      return;
    }
    const token = sessionStorage.getItem("accessToken");
    if (!token || isTokenExpired()) {
      sessionStorage.clear();
      router.replace("/auth/login");
    } else {
      setAuthChecked(true);
    }
  }, [pathname, isPublicPath, router]);

  useEffect(() => {
    if (isPublicPath) return;

    const interval = setInterval(() => {
      if (isTokenExpired()) {
        sessionStorage.clear();
        router.replace("/auth/login");
      }
    }, 120_000); 

    return () => clearInterval(interval);
  }, [isPublicPath, router]);

  if (!authChecked && !isPublicPath) {
    return null;
  }

  const isAuthPage =
    pathname?.includes("/auth/login") ||
    pathname?.includes("/login") ||
    pathname === "/auth/forgot-password" ||
    pathname === "/forgotpassword" ||
    pathname === "/auth/check-email" ||
    pathname === "/auth/reset-password" ||
    pathname === "/auth/set-password" ||
    pathname?.startsWith("/forgotpassword/check-email") ||
    pathname === "/auth/signup" ||
    pathname === "/auth/find-user-id" ||
    pathname === "/auth/verify-email" ||
    pathname === "/auth/user-id-found";
  const isHomePage = pathname === "/home";
  const shouldShowGlobalChrome = !isAuthPage && !isHomePage;

  return (
    <>
      {shouldShowGlobalChrome && (
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
      )}
      <div style={{ flex: 1 }}>
        {children}
      </div>
      {shouldShowGlobalChrome && <Footer />}
    </>
  );
}
