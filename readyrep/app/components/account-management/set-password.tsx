"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import styles from "@/styles/set-password.module.css";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";
export default function SetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [apiError, setApiError] = useState("");
  useEffect(() => {
    if (!token) {
      setApiError("Invalid or expired invitation link.");
    } else {
      setApiError("");
    }
  }, [token]);
  const validateForm = () => {
    const validationErrors: {
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    if (!form.newPassword.trim()) {
      validationErrors.newPassword = "New password is required.";
    }

    if (!form.confirmPassword.trim()) {
      validationErrors.confirmPassword = "Confirm password is required.";
    }

    if (
      form.newPassword &&
      form.confirmPassword &&
      form.newPassword !== form.confirmPassword
    ) {
      validationErrors.confirmPassword = "Passwords do not match.";
    }

    if (form.newPassword && form.newPassword.length < 8) {
      validationErrors.newPassword = "Password must be at least 8 characters.";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!token) {
      setApiError("Invalid or expired invitation link.");
      return;
    }

    try {
      setIsSubmitting(true);
      setApiError("");

      const { data } = await axios.post(
        `${BASE_URL}/api/ResetPassword`,
        {
          Token: token,
          NewPassword: form.newPassword,
          ConfirmPassword: form.confirmPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      console.log(data);

      /*
      {
        "message":
        "Password has been reset successfully."
      }
    */

      setShowSuccess(true);
    } catch (error: any) {
      setApiError(
        error?.response?.data?.message || "Failed to reset password.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={styles.pageWrapper}>
        <div className={styles.card}>
          {/* // display the bp logo svg at public/Images/BPLogo.svg */}
          <img src="/images/BPLogo.svg" alt="BP Logo" className={styles.logo} />

          <h1 className={styles.title}>Set Password</h1>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>
                New Password
                <span>*</span>
              </label>

              <div className={styles.inputWrap}>
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={form.newPassword}
                  onChange={(e) => {
                    setErrors((prev) => ({
                      ...prev,
                      newPassword: undefined,
                    }));

                    setForm((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }));
                  }}
                  className={styles.input}
                />

                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              {errors.newPassword && (
                <span className={styles.error}>{errors.newPassword}</span>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>
                Confirm Password
                <span>*</span>
              </label>

              <div className={styles.inputWrap}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => {
                    setErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }));

                    setForm((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }));
                  }}
                  className={styles.input}
                />

                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <span className={styles.error}>{errors.confirmPassword}</span>
              )}
            </div>
            {apiError && <div className={styles.error}>{apiError}</div>}
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitButton}
            >
              {isSubmitting ? "Setting..." : "Set Password"}
            </button>
          </form>
        </div>
      </div>

      {showSuccess && (
        <div className={styles.successOverlay}>
          <div className={styles.successModal}>
            <div className={styles.successIcon}>✓</div>

            <h3>Password Set Successfully</h3>

            <p>Your password has been set successfully.</p>

            <button
              className={styles.successButton}
              onClick={() => router.push("/auth/login")}
            >
              Go To Login
            </button>
          </div>
        </div>
      )}
    </>
  );
}
