"use client";

import React, { Suspense } from "react";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@radix-ui/react-tabs";
import { OverviewTab } from "../components/overview";
import styles from "../../styles/account.module.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "../components/navbar";
import { UsageTab } from "../components/usage";
import RebatesAndProgramsPage from "../components/rebates-and-programs";
import AccountServices from "../components/account-service";
import InteractionHistory from "../components/interaction-history";
import BillsAndPayments from "../components/bills-and-payments";
import { Support } from "../components/support";
import Profile from "../components/profile";
import { MyAccountFooter } from "../components/my-account-footer";
import { Button } from "../components/ui/button";
import { sessionStorageKeys } from "@/utils/app.contants";

const routeTabMap: Record<string, string> = {
  "/usage": "usage",
  "/bills&payments": "bills",
  "/contracts": "services",
  "/support-requests": "support",
  "/account-management": "profile",
};

function MyAccountContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const routeTab = routeTabMap[pathname] || null;
  const resolvedTab = tabParam || routeTab || "overview";
  const [tab, setTab] = useState(resolvedTab);
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);
  const [showTabsList, setShowTabsList] = useState(false);
  const [rerenderKey, setRerenderKey] = useState(0); 
  const [userInitials, setUserInitials] = useState("AA");
  const [collapse, setCollapse] = useState(true);

  useEffect(() => {
    // Set initial window width
    setWindowWidth(window.innerWidth);

    // Handle resize event
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Listen for tablist changes from sessionStorage
  useEffect(() => {
    let firstName = "";
        let lastName = "";
        // let initials = "";
        try {
          const customerInfo = JSON.parse(
            sessionStorage.getItem("customerInfo") || "{}"
          );
          firstName = customerInfo.FirstName || "";
          lastName = customerInfo.LastName || "";
        } catch {}
        // Fallback to customerName key if present
        if (!firstName && !lastName) {
          const customerName = sessionStorage.getItem("customerName") || "";
          if (customerName) {
            const parts = customerName.trim().split(" ");
            if (parts.length >= 2) {
              firstName = parts[0];
              lastName = parts[1];
            } else if (parts.length === 1) {
              firstName = parts[0];
            }
          }
        }
        if (firstName && lastName) {
          setUserInitials(`${firstName[0].toUpperCase()}${lastName[0].toUpperCase()}`);
        } else if (firstName) {
          setUserInitials(firstName[0].toUpperCase());
        }
        console.log("initials",userInitials);
    
    const handleStorageChange = () => {
      const tablistValue = sessionStorage.getItem("tablist");
      setShowTabsList(tablistValue === "true");
      // Trigger rerender when tablist changes
      setRerenderKey(prev => prev + 1);
    };

    // Check initial value
    handleStorageChange();

    // Listen for storage changes
    window.addEventListener("storage", handleStorageChange);
    
    // Custom event listener for same-tab changes
    window.addEventListener("tablistChanged", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("tablistChanged", handleStorageChange);
    };
  }, []);

  // const [loading, setLoading] = useState(true);

  // Update tab state when URL changes
  useEffect(() => {
    if (resolvedTab !== tab) {
      setTab(resolvedTab);
    }
    sessionStorage.setItem("tab", resolvedTab);
  }, [resolvedTab, tab]);

  // Update URL when tab changes
  const handleTabChange = React.useCallback(
    (value: string) => {
      setTab(value);
      sessionStorage.setItem("tab", value);
      sessionStorage.setItem("tablist", "false");
      window.dispatchEvent(new Event("tablistChanged"));
      const params = new URLSearchParams(Array.from(searchParams.entries()));
      params.set("tab", value);
      router.replace(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  // Close tabs list on click outside
  const handleClickOutside = (e: React.MouseEvent<HTMLDivElement>) => {
    const tabsElement = e.currentTarget;
    if (tabsElement && !tabsElement.contains(e.target as Node)) {
      sessionStorage.setItem("tablist", "false");
      setShowTabsList(false);
      window.dispatchEvent(new Event("tablistChanged"));
    }
  };
  
  const handleTabCallback = (callbackData: string)=>{
      const newState = sessionStorage.getItem("tablist") !== "true";
      sessionStorage.setItem("tablist", newState.toString());
      setShowTabsList(newState);
      // Trigger rerender when tablist changes
      setRerenderKey(prev => prev + 1);
    }

  const handleLogout = () => {
    sessionStorage.removeItem("userId");
    window.location.href = "/auth/login";
  };

  return (
    <>
      <Navbar onTabCallback={handleTabCallback} />

      <div className={styles.container}
        style={{
                    backgroundImage: "url('/Images/login_background.png')",
                    // backgroundSize: "cover",
                    backgroundPosition: "bottom",
                    backgroundRepeat: "repeat-x",
                    // backgroundSize: "auto 50%",
                    backgroundAttachment : "fixed",
                    // padding: (windowWidth < 900 && showTabsList) ? "0px" : "16px",
                }}
      >
        <div className={styles.innerContainer}>
          <div className={styles.contentWrapper} onClick={handleClickOutside}>
            <Tabs
              key={rerenderKey}
              value={tab}
              onValueChange={handleTabChange}
              className={styles.tabs}
            >
              {(windowWidth > 900 || showTabsList) && (
                <TabsList className={styles.tabsList}>
                {windowWidth <= 900 && (
                  <>
                  <div className={styles.customerInfoMobile}>
                  <div className={styles.customerInitials}>
                  {sessionStorage.getItem("initials")}
                  </div>
                  <div>
                  <div className={styles.customerName}>
                  {sessionStorage.getItem("customerName")}
                  </div>
                  <div className={styles.customerEmail}>
                  {sessionStorage.getItem("email")}
                  </div>
                  </div>
                  </div>
                  </>
                  )
                }
                <TabsTrigger value="overview" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Overview.svg" alt="Overview" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Overview</div>}
                </TabsTrigger>
                <TabsTrigger value="usage" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Usage.svg" alt="Usage" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Usage</div>}
                </TabsTrigger>
                <TabsTrigger value="bills" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/BillsPayments.svg" alt="Bills" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Bills & Payments</div>}
                </TabsTrigger>
                <TabsTrigger value="rebates" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/RebatePrograms.svg" alt="Rebates" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Rebates & Programs</div>}
                </TabsTrigger>
                <TabsTrigger value="services" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Account Service.svg" alt="Services" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Account Services</div>}
                </TabsTrigger>
                <TabsTrigger value="history" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Interaction.svg" alt="Interaction" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Interaction History</div>}
                </TabsTrigger>
                <TabsTrigger value="profile" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Profile.svg" alt="Profile" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Profile</div>}
                </TabsTrigger>
                <TabsTrigger value="support" className={styles.tabsTrigger}>
                  {windowWidth>900 &&(
                  <Image src="/Images/Support.svg" alt="Support" height={24} width={24}/>)}
                  {(!collapse || windowWidth<=900) && <div>Support</div>}
                </TabsTrigger>
                {windowWidth>900 &&(
                <Button
                 className={styles.collapse}
                 onClick={()=> setCollapse((v)=>!v)}>
                  <Image src="/Images/Collapse.svg" alt="Collapse" height={24} width={24}/>
                  {!collapse && <div>Collapse</div>}
                </Button>
                )}
                {windowWidth <= 900 && (
                  <>
                  <div className={styles.helplineGrid}>
                  <Image src="../Images/Help Icon Container.svg" alt="helpline" width={40} height={40} />
                  <div>
                    <div className={styles.helplineText}>
                    Happy to help
                    </div>
                    <div className={styles.helplineNumber}>
                    {sessionStorage.getItem("serviceNumber")}
                    </div>
                  </div>
                  </div>
                  <Button
                    className={styles.logoutButton}
                    onClick={handleLogout}
                  >
                    <Image src="../Images/SignOut.svg" alt="logout" width={24} height={24} />
                    Logout
                  </Button>
                  </>
                  )
                }
                </TabsList>
              )}  
              {(windowWidth > 900 || !showTabsList) && (
              <>
              <TabsContent value="overview" className={styles.tabsContent}>
                <OverviewTab />
              </TabsContent>

              <TabsContent value="usage" className={styles.tabsContent}>
                <UsageTab />
              </TabsContent>

              <TabsContent value="bills" className={styles.tabsContent}>
                <BillsAndPayments />
              </TabsContent>

              <TabsContent value="rebates" className={styles.tabsContent}>
                <RebatesAndProgramsPage />
              </TabsContent>

              <TabsContent value="services" className={styles.tabsContent}>
                <AccountServices />
              </TabsContent>

              <TabsContent value="history" className={styles.tabsContent}>
                <InteractionHistory />
              </TabsContent>

              <TabsContent value="profile" className={styles.tabsContent}>
                <Profile />
              </TabsContent>

              <TabsContent value="support" className={styles.tabsContent}>
                <Support />
              </TabsContent>
              </>
              )}
            </Tabs>
          </div>
        </div>
      </div>
      {(windowWidth > 900 || !showTabsList) && (
      <MyAccountFooter />)}
    </>
  );
}

export default function MyAccount() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MyAccountContent />
    </Suspense>
  );
}
