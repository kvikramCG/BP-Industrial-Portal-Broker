"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createAccount } from "@/services/auth-service";
import { saveSession } from "@/utils/session";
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

function PersonIcon({ active }: { active?: boolean }) {
  const c = active ? "white" : "#9ca3af";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke={c} strokeWidth="2" />
      <path d="M4 20c0-3.866 3.582-7 8-7s8 3.134 8 7" stroke={c} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function LocationIcon({ active }: { active?: boolean }) {
  const c = active ? "white" : "#9ca3af";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C8.686 2 6 4.686 6 8c0 5.25 6 13 6 13s6-7.75 6-13c0-3.314-2.686-6-6-6z" stroke={c} strokeWidth="2" />
      <circle cx="12" cy="8" r="2" stroke={c} strokeWidth="2" />
    </svg>
  );
}

function ShieldIcon({ active }: { active?: boolean }) {
  const c = active ? "white" : "#9ca3af";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 6v5c0 5.25 3.333 10.167 8 12 4.667-1.833 8-6.75 8-12V6l-8-4z" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="11" width="18" height="11" rx="2" stroke="#9ca3af" strokeWidth="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function EyeOpenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#9ca3af" strokeWidth="2" />
      <circle cx="12" cy="12" r="3" stroke="#9ca3af" strokeWidth="2" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
      <line x1="1" y1="1" x2="23" y2="23" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const STEPS = [
  { id: 1, label: "Personal Info", Icon: PersonIcon },
  { id: 2, label: "Address", Icon: LocationIcon },
  { id: 3, label: "Security", Icon: ShieldIcon },
];

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className={styles.stepIndicator}>
      {STEPS.map((step, idx) => {
        const isDone = currentStep > step.id;
        const isActive = currentStep === step.id;
        return (
          <React.Fragment key={step.id}>
            <div className={styles.stepItem}>
              <div
                className={`${styles.stepCircle} ${
                  isDone ? styles.stepDone : isActive ? styles.stepActive : styles.stepPending
                }`}
              >
                {isDone ? <CheckIcon /> : <step.Icon active={isActive} />}
              </div>
              <span
                className={`${styles.stepLabel} ${
                  isActive ? styles.stepLabelActive : styles.stepLabelInactive
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`${styles.stepConnector} ${
                  currentStep > step.id ? styles.stepConnectorDone : ""
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function CreateAccountForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CreateAccountFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const validateStep1 = (): string | null => {
    if (!formData.name.trim()) return "Full name is required.";
    if (!formData.emailId.trim()) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailId))
      return "Please enter a valid email address.";
    if (!formData.contactNumber.trim()) return "Contact number is required.";
    if (!formData.primaryBusinessNumber.trim())
      return "Primary business number is required.";
    return null;
  };

  const validateStep2 = (): string | null => {
    if (!formData.address1.trim()) return "Address line 1 is required.";
    if (!formData.city.trim()) return "City is required.";
    if (!formData.state.trim()) return "State is required.";
    if (!formData.zipcode.trim()) return "Zip code is required.";
    if (!formData.country.trim()) return "Country is required.";
    return null;
  };

  const validateStep3 = (): string | null => {
    if (!formData.password) return "Password is required.";
    if (formData.password.length < 8)
      return "Password must be at least 8 characters.";
    if (!/[A-Z]/.test(formData.password))
      return "Password must contain at least one uppercase letter.";
    if (!/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(formData.password))
      return "Password must contain at least one number or special character.";
    if (formData.password !== formData.confirmPassword)
      return "Passwords do not match.";
    return null;
  };

  const handleContinue = () => {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => s - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep3();
    if (err) {
      setError(err);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await createAccount({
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
        isBroker: false,
      });
      saveSession(data, formData.emailId);
      router.push("/home");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  };

  const cardTop = (
    <div className={styles.msCardTop}>
      <Image src="/Images/BPLogo.svg" alt="BP Logo" width={58} height={58} priority />
      <h1 className={styles.msTitle}>Create Your Account</h1>
      <p className={styles.msSubtitle}>Fill in the details below to get started.</p>
      <StepIndicator currentStep={step} />
    </div>
  );

  const loginLink = (
    <p className={styles.msLoginText}>
      Already have an account?{" "}
      <Link href="/auth/login" className={styles.msLoginLink}>
        Login
      </Link>
    </p>
  );

  /* ── Step 1: Personal Info ────────────────────────────────────────── */
  if (step === 1) {
    return (
      <div className={styles.msPageWrapper}>
        <div className={styles.msCard}>
          {cardTop}
          <div className={styles.msFields}>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="name">Full Name</label>
              <input id="name" name="name" type="text" value={formData.name} onChange={handleChange} className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="emailId">Email Address</label>
              <input id="emailId" name="emailId" type="email" value={formData.emailId} onChange={handleChange} className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="contactNumber">Contact Number</label>
              <input id="contactNumber" name="contactNumber" type="tel" value={formData.contactNumber} onChange={handleChange} className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="primaryBusinessNumber">Business Number</label>
              <input id="primaryBusinessNumber" name="primaryBusinessNumber" type="tel" value={formData.primaryBusinessNumber} onChange={handleChange} className={styles.input} />
            </div>
            {error && <div className={styles.errorMessage}>{error}</div>}
            <div className={styles.msButtonRow}>
              <button type="button" className={styles.msBackBtn} disabled>Back</button>
              <button type="button" className={styles.msContinueBtn} onClick={handleContinue}>Continue</button>
            </div>
            {loginLink}
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 2: Address ──────────────────────────────────────────────── */
  if (step === 2) {
    return (
      <div className={styles.msPageWrapper}>
        <div className={styles.msCard}>
          {cardTop}
          <div className={styles.msFields}>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="address1">Address Line 1</label>
              <input id="address1" name="address1" type="text" value={formData.address1} onChange={handleChange} className={styles.input} />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="address2">Address Line 2</label>
              <input id="address2" name="address2" type="text" value={formData.address2} onChange={handleChange} className={styles.input} />
            </div>
            <div className={styles.twoCol}>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="city">City</label>
                <input id="city" name="city" type="text" value={formData.city} onChange={handleChange} className={styles.input} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="state">State</label>
                <input id="state" name="state" type="text" value={formData.state} onChange={handleChange} className={styles.input} />
              </div>
            </div>
            <div className={styles.twoCol}>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="zipcode">Zip code</label>
                <input id="zipcode" name="zipcode" type="text" value={formData.zipcode} onChange={handleChange} className={styles.input} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="country">Country</label>
                <input id="country" name="country" type="text" value={formData.country} onChange={handleChange} className={styles.input} />
              </div>
            </div>
            {error && <div className={styles.errorMessage}>{error}</div>}
            <div className={styles.msButtonRow}>
              <button type="button" className={styles.msBackBtn} onClick={handleBack}>Back</button>
              <button type="button" className={styles.msContinueBtn} onClick={handleContinue}>Continue</button>
            </div>
            {loginLink}
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 3: Security (split layout) ─────────────────────────────── */
  return (
    <div className={styles.msSplitPage}>
      {/* Left green panel */}
      <div className={styles.msGreenPanel}>
        <div className={styles.msGreenContent}>
          <div>
            <h2 className={styles.msPortalTitle}>Billing Portal</h2>
            <div className={styles.msPortalUnderline} />
            <p className={styles.msPortalDesc}>
              Your all-in-one platform for energy billing management and market intelligence.
            </p>
          </div>
          <div className={styles.msFeatureList}>
            <div className={styles.msFeatureItem}>
              <div className={styles.msFeatureIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className={styles.msFeatureText}>Real-time billing insights</span>
            </div>
            <div className={styles.msFeatureItem}>
              <div className={styles.msFeatureIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L4 6v5c0 5.25 3.333 10.167 8 12 4.667-1.833 8-6.75 8-12V6l-8-4z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className={styles.msFeatureText}>Bank-grade security</span>
            </div>
            <div className={styles.msFeatureItem}>
              <div className={styles.msFeatureIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <line x1="18" y1="20" x2="18" y2="10" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  <line x1="12" y1="20" x2="12" y2="4" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  <line x1="6" y1="20" x2="6" y2="14" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <span className={styles.msFeatureText}>Usage analytics &amp; reporting</span>
            </div>
          </div>
          <p className={styles.msQuote}>
            &quot;Streamline your energy procurement with intelligent billing tools and real-time pricing data.&quot;
          </p>
        </div>
      </div>

      {/* Right white panel */}
      <div className={styles.msWhitePanel}>
        <div className={styles.msWhiteInner}>
          {cardTop}
          <form className={styles.msFields} onSubmit={handleSubmit} noValidate>
            <div className={styles.msSecurityHeading}>
              <h3 className={styles.msSecurityTitle}>Set Your Password</h3>
              <p className={styles.msSecuritySubtitle}>Choose a strong password to secure your account.</p>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="password">Password</label>
              <div className={styles.msPasswordWrapper}>
                <span className={styles.msPasswordIconLeft}><LockIcon /></span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.msPasswordInput}`}
                />
                <button
                  type="button"
                  className={styles.msEyeBtn}
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOpenIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="confirmPassword">Confirm Password</label>
              <div className={styles.msPasswordWrapper}>
                <span className={styles.msPasswordIconLeft}><LockIcon /></span>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.msPasswordInput}`}
                />
                <button
                  type="button"
                  className={styles.msEyeBtn}
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOpenIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
            <div className={styles.msRequirements}>
              <p className={styles.msReqTitle}>PASSWORD REQUIREMENTS</p>
              <ul className={styles.msReqList}>
                <li>At least 8 characters</li>
                <li>One uppercase letter</li>
                <li>One number or special character</li>
              </ul>
            </div>
            {error && <div className={styles.errorMessage}>{error}</div>}
            <div className={styles.msButtonRow}>
              <button type="button" className={styles.msBackBtn} onClick={handleBack}>Back</button>
              <button type="submit" className={styles.msContinueBtn} disabled={loading}>
                {loading ? "Creating..." : "Create Account"}
              </button>
            </div>
            {loginLink}
          </form>
        </div>
      </div>
    </div>
  );
}
