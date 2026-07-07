"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import styles from "@/styles/create-account.module.css";

type CreateAccountFormData = {
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  password: string;
  confirmPassword: string;
};

const initialFormData: CreateAccountFormData = {
  name: "",
  emailId: "",
  contactNumber: "",
  primaryBusinessNumber: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  zipcode: "",
  country: "",
  password: "",
  confirmPassword: "",
};

export function CreateAccountForm() {
  const [formData, setFormData] = useState<CreateAccountFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
    setSuccess(null);
  };

  const validate = (): string | null => {
    if (!formData.name.trim()) return "Full name is required.";
    if (!formData.emailId.trim()) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailId))
      return "Please enter a valid email address.";
    if (!formData.contactNumber.trim()) return "Contact number is required.";
    if (!formData.primaryBusinessNumber.trim())
      return "Primary business number is required.";
    if (!formData.address1.trim()) return "Address line 1 is required.";
    if (!formData.city.trim()) return "City is required.";
    if (!formData.state.trim()) return "State is required.";
    if (!formData.zipcode.trim()) return "Zipcode is required.";
    if (!formData.country.trim()) return "Country is required.";
    if (!formData.password) return "Password is required.";
    if (formData.password.length < 6)
      return "Password must be at least 6 characters.";
    if (formData.password !== formData.confirmPassword)
      return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        name: formData.name,
        emailId: formData.emailId,
        contactNumber: formData.contactNumber,
        primaryBusinessNumber: formData.primaryBusinessNumber,
        address1: formData.address1,
        address2: formData.address2,
        city: formData.city,
        state: formData.state,
        zipcode: formData.zipcode,
        country: formData.country,
        password: formData.password,
      };

      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
      const response = await fetch(`${apiBase}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.message ?? "Account creation failed. Please try again.");
      }

      setSuccess("Account created successfully! You can now log in.");
      setFormData(initialFormData);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <p className={styles.pageTitle}>Create Your Account</p>

      {/* Personal Information */}
      <p className={styles.sectionDivider}>Personal Information</p>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="name">
          Full Name
        </Label>
        <Input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          disabled={loading}
          placeholder="John Doe"
          className={styles.input}
        />
      </div>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="emailId">
          Email Address
        </Label>
        <Input
          id="emailId"
          name="emailId"
          type="email"
          value={formData.emailId}
          onChange={handleChange}
          disabled={loading}
          placeholder="john.doe@bp.com"
          className={styles.input}
        />
      </div>

      <div className={styles.twoCol}>
        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="contactNumber">
            Contact Number
          </Label>
          <Input
            id="contactNumber"
            name="contactNumber"
            type="tel"
            value={formData.contactNumber}
            onChange={handleChange}
            disabled={loading}
            placeholder="9123456780"
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="primaryBusinessNumber">
            Business Number
          </Label>
          <Input
            id="primaryBusinessNumber"
            name="primaryBusinessNumber"
            type="tel"
            value={formData.primaryBusinessNumber}
            onChange={handleChange}
            disabled={loading}
            placeholder="1800654321"
            className={styles.input}
          />
        </div>
      </div>

      {/* Address */}
      <p className={styles.sectionDivider}>Address</p>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="address1">
          Address Line 1
        </Label>
        <Input
          id="address1"
          name="address1"
          type="text"
          value={formData.address1}
          onChange={handleChange}
          disabled={loading}
          placeholder="456 Refinery Road"
          className={styles.input}
        />
      </div>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="address2">
          Address Line 2{" "}
          <span style={{ fontWeight: 400, color: "#9ca3af", fontSize: "13px" }}>
            (optional)
          </span>
        </Label>
        <Input
          id="address2"
          name="address2"
          type="text"
          value={formData.address2}
          onChange={handleChange}
          disabled={loading}
          placeholder="Unit 5"
          className={styles.input}
        />
      </div>

      <div className={styles.threeCol}>
        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="city">
            City
          </Label>
          <Input
            id="city"
            name="city"
            type="text"
            value={formData.city}
            onChange={handleChange}
            disabled={loading}
            placeholder="Dallas"
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="state">
            State
          </Label>
          <Input
            id="state"
            name="state"
            type="text"
            value={formData.state}
            onChange={handleChange}
            disabled={loading}
            placeholder="Texas"
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="zipcode">
            Zipcode
          </Label>
          <Input
            id="zipcode"
            name="zipcode"
            type="text"
            value={formData.zipcode}
            onChange={handleChange}
            disabled={loading}
            placeholder="75201"
            className={styles.input}
          />
        </div>
      </div>

      <div className={styles.inputGroup}>
        <Label className={styles.label} htmlFor="country">
          Country
        </Label>
        <Input
          id="country"
          name="country"
          type="text"
          value={formData.country}
          onChange={handleChange}
          disabled={loading}
          placeholder="USA"
          className={styles.input}
        />
      </div>

      {/* Security */}
      {/* <p className={styles.sectionDivider}>Security</p> */}

      <div className={styles.twoCol}>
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

        <div className={styles.inputGroup}>
          <Label className={styles.label} htmlFor="confirmPassword">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            disabled={loading}
            className={styles.input}
          />
        </div>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}
      {success && <div className={styles.successMessage}>{success}</div>}

      <Button
        type="submit"
        disabled={loading}
        className={styles.submitButton}
        variant="default"
      >
        {loading ? "Creating Account..." : "Create Account"}
      </Button>

      <div className={styles.loginSection}>
        <span className={styles.loginText}>Already have an account? </span>
        <Link href="/auth/login" className={styles.loginLink}>
          Login
        </Link>
      </div>
    </form>
  );
}
