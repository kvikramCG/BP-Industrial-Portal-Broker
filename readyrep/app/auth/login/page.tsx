"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
// import { signIn } from "next-auth/react";
import { Button } from "@/app/components/ui/button";
// import axios from "axios";
import { Input } from "@/app/components/ui/input";
// import Alert from "@/app/components/ui/alerting";

import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

// import { Info } from "lucide-react";
import styles from "../../../styles/login.module.css";
import { Navbar } from "@/app/components/navbar";
import { login } from "@/utils/api-url";
import { getAsync } from "@/utils/api-request";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "", // User can enter password
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const validateEmail = (email: string) => {
    // Simple email regex
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password: string) => {
    // At least 6 characters, no spaces
    return password.length >= 6 && !/\s/.test(password);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    // Password is always 'password', but keep validation for completeness
    if (!validatePassword(formData.password)) {
      setError("Password must be at least 6 characters and contain no spaces.");
      return;
    }

    setLoading(true);
    try {
      const queryParams = `Email=${encodeURIComponent(
        formData.email
      )}&Password=${encodeURIComponent(formData.password)}`;
      const loginRes = await getAsync(`${login.user}?${queryParams}`);
      // If backend returns error, show error
      if (
        typeof loginRes.data === "object" &&
        loginRes.data !== null &&
        "status" in loginRes.data &&
        (loginRes.data as { status: string }).status === "Error"
      ) {
        setError(
          (loginRes.data as { error?: string }).error ||
            "Invalid email or password."
        );
        setLoading(false);
        return;
      }
      if (
        typeof loginRes.data === "object" &&
        loginRes.data !== null &&
        "isUserAuthenticated" in loginRes.data &&
        loginRes.data.isUserAuthenticated === false
      ) {
        setError(
          (loginRes.data as { error?: string }).error ||
            "Invalid email or password."
        );
        setLoading(false);
        return;
      }
      type LoginResponse = {
        status?: string;
        isUserAuthenticated?: boolean;
        error?: string;
        accountID?: string;
      };
      const loginData = loginRes.data as LoginResponse;
      if (
        !loginData ||
        !loginData.isUserAuthenticated ||
        !loginData.accountID
      ) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }
      // Store user ID for account info (sessionStorage or context)
      sessionStorage.setItem("userId", loginData.accountID);
      sessionStorage.setItem("email",formData.email);
      sessionStorage.setItem("tablist", "false");
      router.push("/MyAccount?customerId=" + loginData.accountID);
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      // setLoading(false);
    }
  };

  const handleTabCallback = (callbackData: string)=>{
  }

  return (
    <>
      <Navbar onTabCallback={handleTabCallback}/>
      <div className={styles.container}
        style={{
                    backgroundImage: "url('/Images/login_background.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center-bottom",
                    backgroundRepeat: "no-repeat",
                    // minHeight: "100vh",
                    // maxHeight: "90vh",
                }}
      >
        <Card className={styles.card}>
          <CardHeader>
            <CardTitle className={styles.title}>
              Login to your account
            </CardTitle>
          </CardHeader>
          <CardContent className={styles.content}>
            <form onSubmit={handleLogin} className={styles.form}>
              <div className={styles.inputGroup}>
                <Label htmlFor="email" className={styles.label}>
                  Email
                </Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className={styles.input}
                />
              </div>
              <div className={styles.inputGroup}>
                <Label htmlFor="password" className={styles.label}>
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  className={styles.input}
                />
              </div>
              {error && (
                <>
                  <div className={styles.error}>{error}</div>
                </>
              )}
              {/* <span className={styles.actions}> */}
              <Button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? <div className={styles.loader}></div> : "Login"}
              </Button>
              <a href="/auth/forgot-password" className={styles.forgotPassword}>Forgot Password?</a>
              {/* </span> */}
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
