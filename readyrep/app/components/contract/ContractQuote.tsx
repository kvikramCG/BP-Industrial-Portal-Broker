"use client";

import type React from "react";
import { useState } from "react";
import axios from "axios";
import Modal from "../ui/modal-box";
import styles from "../../../styles/submit-request-modal.module.css";

interface QuoteProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ContractQuote({ isOpen, onClose, onSuccess }: QuoteProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    termLength: 0,
    description: "",
    estimatedannualUsage: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.termLength || formData.termLength <= 0)
      newErrors.termLength = "Term length is required and must be greater than 0.";
    if (!formData.description.trim())
      newErrors.description = "Description is required.";
    if (!formData.estimatedannualUsage || formData.estimatedannualUsage <= 0)
      newErrors.estimatedannualUsage = "Estimated annual usage is required and must be greater than 0.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  if(!isOpen) {
    return null;
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const token =
      sessionStorage.getItem("token") ??
      sessionStorage.getItem("accessToken") ??
      sessionStorage.getItem("bearerToken");

    setSubmitting(true);
    try {
      await axios.post(
        `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/SubmitFormalQuote`,
        {
          termLength: formData.termLength,
          description: formData.description,
          estimatedannualUsage: formData.estimatedannualUsage,
        },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      setSubmitted(true);
      onSuccess?.();
    } catch (err) {
      console.error("Failed to submit support request:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFormData({
        termLength: 0,
        description: "",
        estimatedannualUsage: 0,
    });
    setErrors({});
    setSubmitted(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.container}>
        {submitting && (
          <div className={styles.loadingOverlay}>
            <div className={styles.spinner} />
            <p className={styles.loadingText}>Submitting your request...</p>
          </div>
        )}

        <div className={styles.header}>
          <h2 className={styles.title}>{submitted ? "Request Submitted" : "Submit Support Request"}</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleCancel}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div className={styles.successBody}>
            <div className={styles.successIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#007f00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="9 12 11.5 14.5 15.5 9.5" />
              </svg>
            </div>
            <p className={styles.successTitle}>Quote request sent successfully!</p>
            <p className={styles.successSubtitle}>Our team will review your request and get back to you shortly.</p>
            <div className={styles.footer}>
              <button type="button" className={styles.submitButton} onClick={handleCancel}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className={styles.body}>
          <form className={styles.form}>
           
            <div className={styles.formGroup}>
              <label htmlFor="termLength" className={styles.label}>
                Term Length <span className={styles.required}>*</span>
              </label>
              <input
                id="termLength"
                name="termLength"
                type="number"
                value={formData.termLength}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.termLength ? styles.inputError : ""}`}
              />
              {errors.termLength && <span className={styles.errorText}>{errors.termLength}</span>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="description" className={styles.label}>
                Description <span className={styles.required}>*</span>
              </label>
              <input
                id="description"
                name="description"
                type="text"
                value={formData.description}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.description ? styles.inputError : ""}`}
              />
              {errors.description && <span className={styles.errorText}>{errors.description}</span>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="estimatedannualUsage" className={styles.label}>
                Estimated Annual Usage <span className={styles.required}>*</span>
              </label>
              <input
                id="estimatedannualUsage"
                name="estimatedannualUsage"
                type="number"
                value={formData.estimatedannualUsage}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.estimatedannualUsage ? styles.inputError : ""}`}
              />
              {errors.estimatedannualUsage && <span className={styles.errorText}>{errors.estimatedannualUsage}</span>}
            </div>
          </form>
          </div>

        <div className={styles.footer}>
          <button type="button" className={styles.cancelButton} onClick={handleCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="button" className={styles.submitButton} onClick={handleSubmit} disabled={submitting}>
            Submit
          </button>
        </div>
          </>
        )}
      </div>
    </Modal>
  );
}
