import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { login } from "@/services/auth-service";
import { saveSession } from "@/utils/session";
import type { PortalType } from "@/types/auth";

const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePassword = (password: string): boolean =>
  password.trim().length > 0;

export function useLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePortal, setActivePortal] = useState<PortalType>("billing");

  const clearError = () => {
    if (error) setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!validatePassword(password)) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const data = await login({ emailId: email, password, isBroker: activePortal === "broker" });
      saveSession(data, email);
      setEmail("");
      setPassword("");
      if(sessionStorage.getItem("role") === "Broker") {
        router.replace("/broker/home");
      } else {
        router.replace("/home");
      }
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

  return {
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
  };
}
