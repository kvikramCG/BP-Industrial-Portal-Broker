"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { usePathname } from "next/navigation";
import { Bell, CircleHelp, CircleUserRound, FileText, LogOut, TriangleAlert, UserCircle2, X } from "lucide-react";
import styles from "@/styles/navbar.module.css";
import SkeletonCard from "../ui/skeleton-card";

interface NavbarProps {
  onTabCallback?: (callbackData: string) => void;
}

type NavItem = {
  label: string;
  href: string;
  tab?: string;
};

interface Notification {
  notificationId: number;
  type: string;
  meterId: string;
  message: string;
  time: string;
  date: string;
  actionLabel: string;
  actionType: string;
}

const navItems: NavItem[] = [
  { label: "Home", href: "/home" },
  { label: "Usage", href: "/usage", tab: "usage" },
  { label: "Bills & Payments", href: "/bills&payments", tab: "bills" },
  { label: "Contracts", href: "/contracts", tab: "services" },
  { label: "Support Requests", href: "/support-requests", tab: "support" },
  { label: "Account Management", href: "/account-management", tab: "profile" },
];

function onLogoClick() {
  window.location.href = "/home";
}

export const Navbar: React.FC<NavbarProps> = ({ onTabCallback }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [profileName, setProfileName] = useState("Alex Johnson");
  const [profileEmail, setProfileEmail] = useState("alex.johnson@example.com");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const fetchNotifications = async () => {
      setNotificationsLoading(true);
      setNotificationsError(null);
      try {
        const accessToken = sessionStorage.getItem("accessToken");
        const response = await axios.get(
          "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/GetNotifications",
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        setNotifications(response.data.notifications ?? []);
      } catch {
        setNotificationsError("Failed to load notifications.");
      } finally {
        setNotificationsLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  // useEffect(() => {
  //   const userId = sessionStorage.getItem("userId");
  //   const activeTab = sessionStorage.getItem("tab");

  //   if (!activeTab) {
  //     sessionStorage.setItem("tab", "overview");
  //   }

  //   const storedName = sessionStorage.getItem("userName") || sessionStorage.getItem("name");
  //   const storedEmail = sessionStorage.getItem("email") || sessionStorage.getItem("userEmail");

  //   if (storedName) {
  //     setProfileName(storedName);
  //   }

  //   if (storedEmail) {
  //     setProfileEmail(storedEmail);
  //   }

  //   setIsLoggedIn(Boolean(userId));
  // }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(`.${styles.profileContainer}`) && !target.closest(`.${styles.notificationContainer}`)) {
        setIsProfileOpen(false);
        setIsNotificationsOpen(false);
      }
    };

    if (isProfileOpen || isNotificationsOpen) {
      document.addEventListener("mousedown", closeOnOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
    };
  }, [isProfileOpen, isNotificationsOpen]);

  const currentTab =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("tab") || "overview"
      : "overview";

  const activeLabel = useMemo(() => {
    if (pathname === "/" || pathname === "/home") {
      return "Home";
    }

    const routeMatch = navItems.find((item) => item.href === pathname);
    if (routeMatch) {
      return routeMatch.label;
    }

    if (pathname === "/MyAccount") {
      return navItems.find((item) => item.tab === currentTab)?.label || "Account Management";
    }

    return "";
  }, [currentTab, pathname]);

  const handleNavClick = (item: NavItem) => {
    if (item.tab) {
      // sessionStorage.setItem("tab", item.tab);
      // sessionStorage.setItem("tablist", "false");
      onTabCallback?.("false");
    }

    if (item.href !== pathname) {
      window.location.href = item.href;
    }
  };

  const handleNotificationIconClick = () => {
    setIsNotificationsOpen((prev) => !prev);
    setIsProfileOpen(false);
  };

  const handleHelpClick = () => {
    window.location.href = "/faq";
  };

  const handleAccountClick = () => {
    setIsProfileOpen((prev) => !prev);
    setIsNotificationsOpen(false);
  };

  const handleUserInformationClick = () => {
    // sessionStorage.setItem("tab", "profile");
    setIsProfileOpen(false);
    window.location.href = "/user-information";
  };

  const handleLogoutClick = () => {
    // sessionStorage.removeItem("userId");
    // sessionStorage.removeItem("tab");
    // sessionStorage.removeItem("tablist");
    setIsLoggedIn(false);
    setIsProfileOpen(false);
    window.location.href = "/auth/login";
  };

  return (
    <header className={styles.container}>
      <div className={styles.subcontainer}>
        <button className={styles.logoButton} onClick={onLogoClick} aria-label="Go to home page">
          <Image
            src="/Images/home/bp-logo 1.svg"
            alt="Company Logo"
            width={38}
            height={38}
            className={styles.logoMark}
          />
        </button>

        <nav className={styles.navLinks} aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeLabel === item.label;

            return (
              <button
                key={item.label}
                type="button"
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`.trim()}
                onClick={() => handleNavClick(item)}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={handleHelpClick}
            aria-label="Open support requests"
          >
            <CircleHelp className={styles.icon} strokeWidth={2} />
          </button>
          <div className={styles.notificationContainer}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={handleNotificationIconClick}
              aria-label="Toggle notifications"
              aria-expanded={isNotificationsOpen}
              aria-haspopup="menu"
            >
              <Bell className={styles.icon} strokeWidth={2} />
              <span className={styles.statusDot} />
            </button>
            {isNotificationsOpen && (
              <div className={styles.notificationDropdown} role="menu" aria-label="Notifications">
                <div className={styles.notificationHeader}>
                  <h3 className={styles.notificationTitle}>Notifications</h3>
                  <button
                    type="button"
                    className={styles.closeButton}
                    onClick={() => setIsNotificationsOpen(false)}
                    aria-label="Close notifications"
                  >
                    <X className={styles.closeIcon} />
                  </button>
                </div>
                <div className={styles.notificationList}>
                  {notificationsLoading ? (
                    <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
                      {Array.from({ length: 3 }).map((_, i) => (
                        <SkeletonCard key={`notif-sk-${i}`} height={80} />
                      ))}
                    </div>
                  ) : notificationsError ? (
                    <p style={{ color: "red", padding: "12px 14px", fontSize: 13 }}>{notificationsError}</p>
                  ) : notifications.length === 0 ? (
                    <p style={{ color: "#999", padding: "12px 14px", fontSize: 13 }}>No notifications.</p>
                  ) : (
                    notifications.map((notification) => (
                      <div key={notification.notificationId} className={styles.notificationItem}>
                        <div className={`${styles.notificationIconBox} ${notification.actionType !== "bill" ? styles.notificationIconBoxWarning : ""}`.trim()}>
                          {notification.actionType === "bill"
                            ? <FileText size={18} color="#007F00" strokeWidth={2} />
                            : <TriangleAlert size={18} color="#b45309" strokeWidth={2} />}
                        </div>
                        <div className={styles.notificationContent}>
                          <div className={styles.notificationTitleRow}>
                            <h4 className={styles.notificationItemTitle}>{notification.type}</h4>
                            <span className={styles.notificationMeter}>Meter: {notification.meterId}</span>
                          </div>
                          <p className={styles.notificationMessage}>{notification.message}</p>
                          <div className={styles.notificationMeta}>
                            <span className={styles.notificationTime}>
                              {notification.time} • {notification.date}
                            </span>
                            <a href="#" className={styles.notificationLink}>View</a>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <div className={styles.profileContainer}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={handleAccountClick}
              aria-label="Toggle profile menu"
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
            >
              <CircleUserRound className={styles.icon} strokeWidth={2} />
            </button>
            {isProfileOpen && (
              <div className={styles.profileDropdown} role="menu" aria-label="Profile menu">
                <div className={styles.profileInfoBlock}>
                  <h3 className={styles.profileName}>{profileName}</h3>
                  <p className={styles.profileEmail}>{profileEmail}</p>
                </div>
                <button
                  type="button"
                  className={`${styles.profileMenuItem} ${styles.userInfoMenuItem}`.trim()}
                  onClick={handleUserInformationClick}
                  role="menuitem"
                >
                  <UserCircle2 className={styles.profileMenuIcon} strokeWidth={2.4} />
                  <span>User Information</span>
                </button>
                <button
                  type="button"
                  className={`${styles.profileMenuItem} ${styles.logoutMenuItem}`.trim()}
                  onClick={handleLogoutClick}
                  role="menuitem"
                >
                  <LogOut className={styles.profileMenuIcon} strokeWidth={2.4} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
