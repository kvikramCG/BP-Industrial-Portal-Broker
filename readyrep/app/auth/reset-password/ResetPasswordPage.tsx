"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import logo from "../../forgotpassword/logo.png";
import styles from "../../../styles/reset-password.module.css";
import { resetPassword } from "@/services/account-recovery-service";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    /* Eye open — password is visible */
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  ) : (
    /* Eye slash — password is hidden (matches Figma) */
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="1"
        y1="1"
        x2="23"
        y2="23"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{ new?: string; confirm?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (): boolean => {
    const next: { new?: string; confirm?: string } = {};

    if (!newPassword) {
      next.new = "New password is required.";
    } else if (newPassword.length < 8) {
      next.new = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      next.confirm = "Please confirm your password.";
    } else if (newPassword && confirmPassword !== newPassword) {
      next.confirm = "Passwords do not match.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!validate()) return;

    if (!token) {
      setFormError(
        "Reset token is missing or invalid. Please request a new password reset link."
      );
      return;
    }

    setLoading(true);
    try {
      await resetPassword({
        Token: token,
        NewPassword: newPassword,
        ConfirmPassword: confirmPassword,
      });
      setSuccess(true);
      router.push("/auth/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message;
        if (err.response?.status === 400) {
          setFormError(
            msg ?? "Your reset link has expired or is invalid. Please request a new one."
          );
        } else if (err.response?.status === 404) {
          setFormError("Reset token not found. Please request a new password reset link.");
        } else {
          setFormError(msg ?? "Something went wrong. Please try again.");
        }
      } else {
        setFormError("Network error. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="reset-password-heading">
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

        <h1 id="reset-password-heading" className={styles.title}>
          Reset Password
        </h1>

        {success ? (
          /* ── Success state ── */
          <div className={styles.successCard} role="status">
            <p className={styles.successText}>
              Your password has been reset successfully.
            </p>
            <button
              type="button"
              className={styles.submitBtn}
              onClick={() => router.push("/auth/login")}
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          /* ── Form ── */
          <>
            {formError && (
              <p className={styles.formError} role="alert" aria-live="assertive">
                {formError}
              </p>
            )}

            <form
              className={styles.form}
              onSubmit={handleSubmit}
              noValidate
              aria-label="Reset password form"
            >
              {/* New Password */}
              <div className={styles.fieldGroup}>
                <label htmlFor="new-password" className={styles.label}>
                  New Password
                  <span className={styles.required} aria-hidden="true">*</span>
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="new-password"
                    name="newPassword"
                    type={showNew ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errors.new) setErrors((prev) => ({ ...prev, new: undefined }));
                    }}
                    className={`${styles.input} ${errors.new ? styles.inputError : ""}`}
                    aria-describedby={errors.new ? "new-password-error" : undefined}
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                  >
                    <EyeIcon visible={showNew} />
                  </button>
                </div>
                {errors.new && (
                  <p id="new-password-error" className={styles.error} role="alert">
                    {errors.new}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className={styles.fieldGroup}>
                <label htmlFor="confirm-password" className={styles.label}>
                  Confirm Password
                  <span className={styles.required} aria-hidden="true">*</span>
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirm)
                        setErrors((prev) => ({ ...prev, confirm: undefined }));
                    }}
                    className={`${styles.input} ${errors.confirm ? styles.inputError : ""}`}
                    aria-describedby={errors.confirm ? "confirm-password-error" : undefined}
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={
                      showConfirm ? "Hide confirm password" : "Show confirm password"
                    }
                  >
                    <EyeIcon visible={showConfirm} />
                  </button>
                </div>
                {errors.confirm && (
                  <p id="confirm-password-error" className={styles.error} role="alert">
                    {errors.confirm}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? "Resetting…" : "Reset Password"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
