"use client";

import type React from "react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardFooter,
  CardTitle,
} from "../ui/card";

import SkeletonCard from "../ui/skeleton-card";

import { useState, useEffect } from "react";

import styles from "../../../styles/account-service.module.css";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  actionText: string;
  actionLink: string;
  icon: string;
}

interface ContactInfo {
  centerName: string;
  phone: string;
  email: string;
}

interface ServicesData {
  helpText: string;
  contactInfo: ContactInfo;
  mainServices: ServiceItem[];
}

interface AccountServicesProps {
  servicesData: ServicesData;
  onTabClick?: (tabId: string) => void;
  onServiceAction?: (serviceId: string) => void;
}

const accountSummaryItems = [
  { label: "Total Users", value: "4" },
  { label: "Active Users", value: "4" },
  { label: "Admin Users", value: "2" },
  { label: "Pending Invitations", value: "1" },
];

const Account: React.FC<AccountServicesProps> = ({
  servicesData,

  onServiceAction,
}) => {
  const handleServiceClick = (serviceId: string, actionLink: string) => {
    if (onServiceAction) {
      onServiceAction(serviceId);
    } else if (actionLink.startsWith("tel:")) {
      window.location.href = actionLink;
    } else if (actionLink !== "#") {
      window.location.href = actionLink;
    }
  };

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <>
        <div className={styles.container}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.card}>
          <SkeletonCard />
        </div> */}
        <div className={styles.mainContent}>
          <SkeletonCard />
        </div>
        {/* <div className={styles.helpSection}>
          <SkeletonCard />
        </div> */}
        <div className={styles.servicesGrid}>
          <SkeletonCard />
        </div>
      </>
    );
  }

  return (
    <div className={styles.container}>
      <section className={styles.accountHeroSection}>
        <h1 className={styles.accountHeroTitle}>Account Management</h1>
        <div className={styles.accountHeroStats}>
          {accountSummaryItems.map((item) => (
            <div key={item.label} className={styles.accountHeroStatItem}>
              <p className={styles.accountHeroStatLabel}>{item.label}</p>
              <p className={styles.accountHeroStatValue}>{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Help Section */}
        <section className={styles.helpSection}>
          <h1 className={styles.helpTitle}>How can we help?</h1>
          <p className={styles.helpText}>
            {servicesData.helpText}{" "}
            <a
              href={`tel:${servicesData.contactInfo.phone}`}
              className={styles.contactLink}
            >
              {servicesData.contactInfo.centerName}
            </a>{" "}
            {/* at{" "} */}
            <br/>
            <span className={styles.contactDetails}>
            <img
              src="/Images/email-accoun-services.svg"/>
            <span>
            Email Us:{" "}
            <a
              href={`mailto:${servicesData.contactInfo.email}`}
              className={styles.emailLink}
            >
              {servicesData.contactInfo.email}
            </a>
            {" "}
            </span>
            <img
              src="/Images/phone-new.svg"/>
            <span>
            Call Us:{" "}
            <a
              href={`tel:${servicesData.contactInfo.phone}`}
              className={styles.phoneLink}
            >
              {servicesData.contactInfo.phone}
            </a>{" "}
            </span>
            </span>
          </p>
        </section>

        {/* Main Services Grid */}
        <section className={styles.servicesGrid}>
          {servicesData.mainServices.map((service) => (
            <Card key={service.id} className={styles.serviceCard}>
              <img src={service.icon} alt={`${service.title} icon`} className={styles.serviceIcon}/>
              <div>
              <CardHeader className={styles.serviceHeader}>
                <CardTitle className={styles.serviceTitle}>
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent className={styles.serviceContent}>
                <CardDescription className={styles.serviceDescription}>
                  {service.description}
                </CardDescription>
              </CardContent>
              <CardFooter className={styles.serviceFooter}>
                <Button
                  size="sm"
                  variant="default"
                  className={styles.serviceButton}
                  onClick={() =>
                    handleServiceClick(service.id, service.actionLink)
                  }
                >
                  {service.actionText} <span aria-hidden="true">→</span>
                </Button>
              </CardFooter>
              </div>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
};

export default Account;
