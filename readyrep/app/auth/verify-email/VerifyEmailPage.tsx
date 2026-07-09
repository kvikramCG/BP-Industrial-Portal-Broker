"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import logo from "../../forgotpassword/logo.png";
import styles from "../../../styles/verify-email.module.css";
import { verifyCode, findUserId } from "@/services/account-recovery-service";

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
  const [loading, setLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const maskedEmail = email ? maskEmail(email) : "alex******@company.com";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = code.trim();
    if (!trimmed) {
      setError("Code is required");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await verifyCode({ EmailId: email, Code: trimmed });
      const userId = data?.userId;
      if (userId) {
        router.push(`/auth/user-id-found?userId=${encodeURIComponent(userId)}`);
      } else {
        router.push("/auth/user-id-found");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message;
        if (err.response?.status === 400) {
          setError(msg ?? "Invalid or expired code. Please try again.");
        } else if (err.response?.status === 404) {
          setError("Code not found. Please request a new one.");
        } else {
          setError(msg ?? "Something went wrong. Please try again.");
        }
      } else {
        setError("Network error. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendStatus === "loading" || !email) return;
    setResendStatus("loading");
    try {
      await findUserId({ EmailId: email });
      setResendStatus("success");
    } catch {
      setResendStatus("error");
    }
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

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Verifying…" : "Verify"}
          </button>

          <Link href="/auth/login" className={styles.backLink}>
            Back to Sign In
          </Link>

          <p className={styles.resendRow}>
            Didn&apos;t receive the email?{" "}
            <button
              type="button"
              className={styles.resendBtn}
              onClick={handleResend}
              disabled={resendStatus === "loading"}
            >
              {resendStatus === "loading" ? "Resending…" : "Resend Email"}
            </button>
          </p>
          {resendStatus === "success" && (
            <p className={styles.resendSuccess}>Code resent. Please check your inbox.</p>
          )}
          {resendStatus === "error" && (
            <p className={styles.resendError}>Failed to resend. Please try again.</p>
          )}
        </form>
      </section>
    </main>
  );
}
