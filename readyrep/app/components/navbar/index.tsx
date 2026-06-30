"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";
import { navigateToHome } from "@/services/navigation";
import styles from "@/styles/navbar.module.css";
import { SITE_CONFIG } from "@/utils/constants/constants";
import { Button } from "../ui/button";
import { getCustomerHelpline } from "../../../services/cutomerHelpline";
import { getItem, setItem } from "@/services/appStorage";
import { sessionStorageKeys } from "@/utils/app.contants";
import { ChevronDown } from "lucide-react";
import { X } from "lucide-react";

interface CustomerHelpline {
  serviceNumber: string;
  serviceEmail: string;
}

interface NavbarProps {
  onTabCallback: (callbackData : string) => void;  
}

function onLogoClick() {
  navigateToHome();
  sessionStorage.clear();
}

export const Navbar: React.FC<NavbarProps> = ({ onTabCallback }) => {
  const [loading, setLoading] = useState(true);
  const [helpline, setHelpLine] = useState<string | null>(null);
  const [windowWidth, setWindowWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 900);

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

  useEffect(() => {
    async function customerHelplineDetails() {
      const cached = getItem(sessionStorageKeys.helplineDetails);
      if (cached) {
        setLoading(false);
        setHelpLine((cached as CustomerHelpline).serviceNumber);
      } else {
        try {
          const response = await getCustomerHelpline();
          setLoading(false);
          if (!response || !Array.isArray(response) || response.length < 1) {
            setHelpLine(null);
          } else {
            sessionStorage.setItem("serviceNumber", response[0].serviceNumber);
            setHelpLine(response[0].serviceNumber);
            setItem(sessionStorageKeys.helplineDetails, {
              serviceNumber: response[0].serviceNumber,
              serviceEmail: response[0].serviceEmail,
            });
          }
        } catch {
          setLoading(false);
          setHelpLine(null);
        }
      }
    }
    setLoading(true);
    customerHelplineDetails();
  }, []);

  // Get logged in user info (from sessionStorage or NextAuth)
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = React.useRef<HTMLDivElement>(null);
  const [userInitials, setUserInitials] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  useEffect(() => {
    // Check if user is logged in (userId exists)
    const userId = sessionStorage.getItem("userId");
    const activeTab = sessionStorage.getItem("tab");
    if(!activeTab){
      sessionStorage.setItem("tab", "overview");
    }
    
    setIsLoggedIn(!!userId);
    // Try to get user name/email from sessionStorage
    let firstName = "";
    let lastName = "";
    let initials = "";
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
      initials = `${firstName[0].toUpperCase()}${lastName[0].toUpperCase()}`;
    } else if (firstName) {
      initials = firstName[0].toUpperCase();
    }
    setUserInitials(initials);

    // Add click outside handler for profile menu
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    }
    if (showProfileMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showProfileMenu]);

  const handleLogout = () => {
    sessionStorage.removeItem("userId");
    sessionStorage.removeItem("tablist");
    window.location.href = "/auth/login";
  };

  const openTablist = () => {
    if(sessionStorage.getItem("tablist")=="true"){
      sessionStorage.setItem("tablist", "false");
      onTabCallback("false");
      // window.location.reload();
    }
    else{
      sessionStorage.setItem("tablist", "true");
      onTabCallback("true");
      // window.location.reload();
    }
    onTabCallback("false");
  };

  const handleAccount = () => {
    window.location.href = "/auth/login";
  };

  return (
    <div className={styles.container}>
      <div className={styles.subcontainer}>
      <div className={styles.item}>
        <div className={styles.callButton} onClick={onLogoClick}>
          <Image
            src="/Images/CG Logo.svg"
            alt="Company Logo"
            width={191}
            height={39}
          />
        </div>
      </div>
      <div className={styles.item}>
        <div className={styles.navigationContainer}>
          { windowWidth > 900 && (
          <div className={styles.helpline}>
            <div className={styles.subtitle}> Happy to help </div>
            {loading ? (
              <div className={styles.loader}></div>
            ) : (
              <>
                <div className={styles.text}>{helpline || "--"}</div>
              </>
            )}
          </div>)}
          {/* Profile section: only show if logged in */}
          <div>
            {isLoggedIn && (
              <Image
                src="/Images/Bell.svg"
                alt=""
                height={32}
                width={32}
                />
            )}
          </div>
          {
            isLoggedIn && ((sessionStorage.getItem("tablist")=="false")?(
              <Button className={styles.tabMenu} onClick={() => openTablist()}>
              <Image
                src="/Images/bars-solid-full.svg"
                alt=""
                height={32}
                width={32}
                />
              </Button>
            ):(
              <Button className={styles.tabMenu} onClick={() => openTablist()}>
              <X className={styles.closeIcon} />
              </Button>
            ))
          }
          {!isLoggedIn && (
            <>
              {" "}
              {windowWidth > 900 && (
              <Button className={styles.navigationButton}>
                <Image src="/Images/Wallet.svg" alt="" height={10} width={20} />
                {SITE_CONFIG.navigation.payBill}
              </Button>)}
              <Button
                className={styles.navigationButton}
                onClick={handleAccount}
              >
                <Image
                  src="/Images/UserCircle.svg"
                  alt=""
                  height={10}
                  width={20}
                />
                {SITE_CONFIG.navigation.myAccount}
              </Button>{" "}
            </>
          )}
          <div>
            {isLoggedIn && windowWidth > 900 && (
              <div className={styles.profileSection} ref={profileMenuRef}>
                <div className={styles.profileInitials}>{sessionStorage.getItem("initials")}</div>
                <div className={styles.profileButton}>
                  <ChevronDown
                    className={styles.arrowIcon}
                    size={1}
                    onClick={() => setShowProfileMenu((v) => !v)}
                  />
                </div>
                {showProfileMenu && (
                  <div className={styles.profileMenu}>
                    <Button
                      className={styles.logoutButton}
                      onClick={handleLogout}
                    >
                      Log out
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
