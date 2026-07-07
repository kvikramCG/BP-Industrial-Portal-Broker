"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import logo from "../../forgotpassword/logo.png";
import styles from "../../../styles/find-user-id.module.css";

export default function FindUserIdPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Email is required");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setError("Please enter a valid email address");
      return;
    }

    setError("");
    router.push(`/auth/verify-email?email=${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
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

        <div className={styles.textGroup}>
          <h1 className={styles.title}>Find Registered User ID</h1>
          <p className={styles.subtitle}>
            Enter your Email to find the User ID
            <br />
            associated with your account.
          </p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.fieldGroup}>
            <label htmlFor="find-user-email" className={styles.label}>
              Email
            </label>
            <input
              id="find-user-email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) {
                  setError("");
                }
              }}
              className={`${styles.input} ${error ? styles.inputError : ""}`}
            />
            {error ? <p className={styles.error}>{error}</p> : null}
          </div>

          <button type="submit" className={styles.submitBtn}>
            Find User ID
          </button>

          <Link href="/auth/login" className={styles.backLink}>
            Back to Sign In
          </Link>
        </form>
      </section>
    </main>
  );
}
