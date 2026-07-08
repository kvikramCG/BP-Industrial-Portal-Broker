"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Copy } from "lucide-react";
import { useSearchParams } from "next/navigation";
import logo from "../../forgotpassword/logo.png";
import styles from "../../../styles/user-id-found.module.css";

export default function UserIdFoundPage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") ?? "";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!userId) return;
    try {
      await navigator.clipboard.writeText(userId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — silently ignore
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        {/* Logo */}
        <div className={styles.brandWrap}>
          <Image
            src={logo}
            alt="bp logo"
            width={56}
            height={74}
            className={styles.logo}
            priority
          />
        </div>

        {/* Title + description */}
        <div className={styles.textGroup}>
          <h1 className={styles.title}>User ID Found</h1>
          <p className={styles.subtitle}>
            Your User ID is shown below. You can now sign in{" "}
            or reset your password if needed.
          </p>
        </div>

        {/* User ID display card */}
        <div className={styles.userIdCard}>
          <span className={styles.userIdText}>{userId}</span>
          <button
            type="button"
            className={styles.copyBtn}
            onClick={handleCopy}
            aria-label="Copy User ID"
            title="Copy User ID"
          >
            {copied ? (
              <span className={styles.copiedHint}>Copied!</span>
            ) : (
              <Copy size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <Link href="/auth/login" className={styles.signInBtn}>
            Continue to Sign In
          </Link>
          <Link href="/auth/forgot-password" className={styles.resetLink}>
            Reset Password
          </Link>
        </div>
      </section>
    </main>
  );
}
