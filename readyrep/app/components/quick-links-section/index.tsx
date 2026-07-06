"use client";

import { useState } from "react";
import type React from "react";
import styles from "@/styles/quick-links.module.css";
import { FileText, Download, Headphones, ChevronDown, X, Zap } from "lucide-react";

const BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

const quickLinksData = [
  {
    id: 1,
    title: "View Contract",
    icon: FileText,
  },
  {
    id: 2,
    title: "View Usage",
    icon: Zap,
    href: "/usage",
  },
  {
    id: 3,
    title: "Download Invoice",
    icon: Download,
  },
  {
    id: 4,
    title: "Create Support Case",
    icon: Headphones,
  },
];

const initialForm = {
  contractId: "",
  meter: "",
  requestType: "",
  priority: "High",
  subject: "",
  comment: "",
};

type FormErrors = Partial<Record<keyof typeof initialForm, string>>;

export const QuickLinksSection = () => {
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [formValues, setFormValues] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleCardClick = (href?: string) => {
    if (!href) return;
    window.location.href = href;
  };

  const handleQuickLinkClick = (title: string, href?: string) => {
    if (title === "Create Support Case") {
      setIsSupportModalOpen(true);
      return;
    }
    handleCardClick(href);
  };

  const handleModalClose = () => {
    setIsSupportModalOpen(false);
    setFormValues(initialForm);
    setErrors({});
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formValues.contractId.trim()) newErrors.contractId = "Contract ID is required.";
    if (!formValues.meter.trim()) newErrors.meter = "Meter is required.";
    if (!formValues.requestType.trim()) newErrors.requestType = "Request type is required.";
    if (!formValues.comment.trim()) newErrors.comment = "Comment is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken") ?? "";
      const res = await fetch(`${BASE_URL}/api/AddSupportRequest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ContractId: formValues.contractId,
          meterId: formValues.meter,
          requestType: formValues.requestType,
          priority: formValues.priority,
          subject: formValues.subject,
          comment: formValues.comment,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      handleModalClose();
      setShowSuccess(true);
    } catch {
      // keep modal open on network error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={styles.quickLinksContainer}>
        <h2 className={styles.title}>QUICK LINKS</h2>
        <div className={styles.cardsGrid}>
          {quickLinksData.map((link) => {
            const IconComponent = link.icon;
            return (
              <div key={link.id} className={styles.card} onClick={() => handleQuickLinkClick(link.title, link.href)}>
                <div className={styles.iconBase}>
                  <IconComponent className={styles.icon} />
                </div>
                <span className={styles.cardTitle}>{link.title}</span>
              </div>
            );
          })}
        </div>

        {isSupportModalOpen && (
          <div className={styles.supportModalOverlay} onClick={handleModalClose}>
            <div className={styles.supportModal} onClick={(event) => event.stopPropagation()}>
              <div className={styles.supportModalHeader}>
                <h3 className={styles.supportModalTitle}>Submit Support Request</h3>
                <button
                  type="button"
                  className={styles.supportModalCloseButton}
                  onClick={handleModalClose}
                  aria-label="Close support request dialog"
                >
                  <X size={22} />
                </button>
              </div>

              <form className={styles.supportModalForm} onSubmit={handleSubmit} noValidate>
                {/* Contract ID */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Contract ID <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.selectWrapper}>
                    <select
                      name="contractId"
                      className={styles.formSelect}
                      value={formValues.contractId}
                      onChange={handleChange}
                    >
                      <option value="">Select Contract</option>
                      <option value="2453">2453</option>
                      <option value="2452">2452</option>
                      <option value="2451">2451</option>
                    </select>
                    <ChevronDown className={styles.selectIcon} size={18} />
                  </div>
                  {errors.contractId && (
                    <span className={styles.fieldError}>{errors.contractId}</span>
                  )}
                </div>

                {/* Meter */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Meter <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.selectWrapper}>
                    <select
                      name="meter"
                      className={styles.formSelect}
                      value={formValues.meter}
                      onChange={handleChange}
                    >
                      <option value="">Select Meter</option>
                      <option value="00313867">00313867</option>
                      <option value="00313868">00313868</option>
                      <option value="00313869">00313869</option>
                    </select>
                    <ChevronDown className={styles.selectIcon} size={18} />
                  </div>
                  {errors.meter && <span className={styles.fieldError}>{errors.meter}</span>}
                </div>

                {/* Request Type */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Request Type <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.selectWrapper}>
                    <select
                      name="requestType"
                      className={styles.formSelect}
                      value={formValues.requestType}
                      onChange={handleChange}
                    >
                      <option value="">Select Request Type</option>
                      <option value="Moving Service">Moving Service</option>
                      <option value="Billing Dispute">Billing Dispute</option>
                      <option value="Technical">Technical</option>
                      <option value="Meter">Meter</option>
                    </select>
                    <ChevronDown className={styles.selectIcon} size={18} />
                  </div>
                  {errors.requestType && (
                    <span className={styles.fieldError}>{errors.requestType}</span>
                  )}
                </div>

                {/* Priority */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Priority <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.priorityRow}>
                    {["High", "Medium", "Low"].map((p) => (
                      <label key={p} className={styles.priorityOption}>
                        <input
                          type="radio"
                          name="priority"
                          value={p}
                          checked={formValues.priority === p}
                          onChange={handleChange}
                        />
                        <span>{p}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Subject */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Subject</label>
                  <input
                    type="text"
                    name="subject"
                    className={styles.formInput}
                    value={formValues.subject}
                    onChange={handleChange}
                  />
                </div>

                {/* Comment */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Comment <span className={styles.required}>*</span>
                  </label>
                  <textarea
                    name="comment"
                    className={styles.formTextArea}
                    value={formValues.comment}
                    onChange={handleChange}
                  />
                  {errors.comment && (
                    <span className={styles.fieldError}>{errors.comment}</span>
                  )}
                </div>

                <div className={styles.modalButtonRow}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={handleModalClose}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting" : "Submit"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {showSuccess && (
        <div className={styles.successToast}>
          <p className={styles.successToastText}>Support request added successfully</p>
          <div className={styles.successToastFooter}>
            <button
              type="button"
              className={styles.successToastOk}
              onClick={() => setShowSuccess(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
};
