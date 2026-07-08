"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import logo from "../../forgotpassword/logo.png";
import styles from "../../../styles/verify-email.module.css";

function maskEmail(email: string): string {
  const atIndex = email.indexOf("@");
  if (atIndex <= 0) return email;
  const visible = email.slice(0, Math.min(4, atIndex));
  const stars = "*".repeat(Math.max(atIndex - visible.length, 1));
  const domain = email.slice(atIndex);
  return `${visible}${stars}${domain}`;
}

export default function VerifyEmailPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const maskedEmail = email ? maskEmail(email) : "alex******@company.com";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = code.trim();
    if (!trimmed) {
      setError("Code is required");
      return;
    }

    setError("");
    // TODO: verify code via API — on success, userId returned from response
    router.push("/auth/user-id-found?userId=CUSTID-458921");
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
          <h1 className={styles.title}>Verify Your Email</h1>
          <p className={styles.subtitle}>
            We&apos;ve sent a verification code to your registered
            <br />
            email address {maskedEmail}.
            <br />
            Enter the code below to continue.
          </p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.fieldGroup}>
            <label htmlFor="verify-code" className={styles.label}>
              Enter Code
            </label>
            <input
              id="verify-code"
              name="code"
              type="text"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError("");
              }}
              className={`${styles.input} ${error ? styles.inputError : ""}`}
            />
            {error ? <p className={styles.error}>{error}</p> : null}
          </div>

          <button type="submit" className={styles.submitBtn}>
            Verify
          </button>

          <Link href="/auth/login" className={styles.backLink}>
            Back to Sign In
          </Link>

          <p className={styles.resendRow}>
            Didn&apos;t receive the email?{" "}
            <button type="button" className={styles.resendBtn}>
              Resend Email
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
