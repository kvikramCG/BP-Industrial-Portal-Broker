"use client";

import Image from "next/image";
import { LoginForm } from "@/app/components/auth/login-form";
import styles from "@/styles/login.module.css";


export default function LoginPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoSection}>
            <Image
              src="/images/BPLogo.svg"
              alt="BP Logo"
              width={80}
              height={80}
              className={styles.logo}
              priority
            />
          </div>
          <img className={styles.title} alt="Billing Portal" src="/images/BillingPortal.svg" />
        </div>

        <div className={styles.content}>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
