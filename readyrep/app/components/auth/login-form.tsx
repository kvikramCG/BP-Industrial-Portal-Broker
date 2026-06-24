"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import styles from "@/styles/login.module.css";

export function LoginForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password: string) => {
    return password.trim().length > 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!validatePassword(formData.password)) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/login`,
        {
          email: formData.email,
          password: formData.password,
        }
      );

      const { accessToken, refreshToken, user } = response.data;

      sessionStorage.setItem("accessToken", accessToken);
      sessionStorage.setItem("refreshToken", refreshToken);

      if (user) {
        sessionStorage.setItem("userId", user.id ?? "");
        sessionStorage.setItem("customerName", `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
        sessionStorage.setItem("email", user.email ?? formData.email);
        sessionStorage.setItem(
          "initials",
          `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
        );
      }

      setFormData({ email: "", password: "" });
      router.push("/MyAccount");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          setError("Invalid email or password.");
        } else if (status === 404) {
          setError("Account not found.");
        } else {
          setError(err.response?.data?.message ?? "Login failed. Please try again.");
        }
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleLogin}>
      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="email">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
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
          value={formData.password}
          onChange={handleChange}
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
          Don't have an online account?{" "}
        </span>
        <Link href="/auth/signup" className={styles.signupLink}>
          Create Account
        </Link>
      </div>
    </form>
  );
}
