"use client";

import type React from "react";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { useLogin } from "@/hooks/use-login";
import styles from "@/styles/login.module.css";

export function LoginForm() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    activePortal,
    setActivePortal,
    clearError,
    handleLogin,
  } = useLogin();

  return (
    <form className={styles.form} onSubmit={handleLogin}>
      <div className={styles.portalToggle}>
        <button
          type="button"
          className={`${styles.toggleBtn} ${activePortal === "billing" ? styles.toggleBtnActive : styles.toggleBtnInactive}`}
          onClick={() => setActivePortal("billing")}
        >
          Billing Portal
        </button>
        <button
          type="button"
          className={`${styles.toggleBtn} ${activePortal === "broker" ? styles.toggleBtnActive : styles.toggleBtnInactive}`}
          onClick={() => setActivePortal("broker")}
        >
          Broker Portal
        </button>
      </div>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="email">
          Email or User ID
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); clearError(); }}
          disabled={loading}
          className={styles.input}
        />
      </div>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="password">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); clearError(); }}
          disabled={loading}
          className={styles.input}
        />
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <Button
        type="submit"
        disabled={loading}
        className={styles.loginButton}
        variant="default"
      >
        {loading ? "Logging in..." : "Login"}
      </Button>

      <div className={styles.links}>
        <Link href="/auth/forgot-password" className={styles.link}>
          Forgot Email or Password?
        </Link>
      </div>

      <div className={styles.signupSection}>
        <span className={styles.signupText}>
          Do not have an online account?{" "}
        </span>
        <Link href="/auth/signup" className={styles.signupLink}>
          Create Account
        </Link>
      </div>
    </form>
  );
}