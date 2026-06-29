"use client";

import { useState } from "react";
import styles from "@/styles/quick-links.module.css";
import { FileText, Download, Headphones, ChevronDown, X } from "lucide-react";

const quickLinksData = [
  {
    id: 1,
    title: "View Contract",
    icon: FileText,
  },
  {
    id: 2,
    title: "View Usage",
    icon: FileText,
    href: "/usage",
  },
  {
    id: 3,
    title: "Download Invoice",
    icon: Download,
    href: "/bills&payments",
  },
  {
    id: 4,
    title: "Create Support Case",
    icon: Headphones,
  },
];

export const QuickLinksSection = () => {
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    ContractId: "2453",
    meterId: "00313867",
    requestType: "billing-dispute",
    priority: "High",
    subject: "",
    comment: "",
  });

  const handleCardClick = (href?: string) => {
    if (!href) {
      return;
    }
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
    setFieldErrors({});
    // Reset form
    setFormData({
      ContractId: "2453",
      meterId: "00313867",
      requestType: "billing-dispute",
      priority: "High",
      subject: "",
      comment: "",
    });
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!formData.ContractId.trim()) {
      nextErrors.ContractId = "Contract ID is required";
    }
    if (!formData.meterId.trim()) {
      nextErrors.meterId = "Meter is required";
    }
    if (!formData.requestType.trim()) {
      nextErrors.requestType = "Request type is required";
    }
    if (!formData.priority.trim()) {
      nextErrors.priority = "Priority is required";
    }
    if (!formData.subject.trim()) {
      nextErrors.subject = "Subject is required";
    }
    if (!formData.comment.trim()) {
      nextErrors.comment = "Comment is required";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    setIsSubmitting(true);
    try {
      // Get token from sessionStorage (set during login)
      const bearerToken = typeof window !== "undefined" ? sessionStorage.getItem("accessToken") : null;
      
      if (!bearerToken) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (!baseUrl) {
        throw new Error("Backend URL not configured");
      }

      const apiUrl = `${baseUrl}/api/AddSupportRequest`;

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({
          ContractId: formData.ContractId,
          meterId: formData.meterId,
          requestType: formData.requestType,
          priority: formData.priority,
          subject: formData.subject,
          comment: formData.comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data?.error || data?.message || `Failed with status ${response.status}`;
        throw new Error(errorMessage);
      }

      console.log("Support request submitted successfully:", data);
      setIsSuccessModalOpen(true);
      setIsSupportModalOpen(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to submit support request";
      console.error("Error submitting support request:", error);
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.quickLinksContainer}>
      <h2 className={styles.title}>QUICK LINKS</h2>
      <div className={styles.cardsGrid}>
        {quickLinksData.map((link) => {
          const IconComponent = link.icon;
          return (
            <div key={link.id} className={styles.card} onClick={() => handleQuickLinkClick(link.title, link.href)}>
              <IconComponent className={styles.icon} />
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

            <form className={styles.supportModalForm} onSubmit={handleSubmitRequest}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Contract ID <span className={styles.required}>*</span>
                </label>
                <div className={styles.selectWrapper}>
                  <select
                    className={styles.formSelect}
                    value={formData.ContractId}
                    onChange={(e) => {
                      setFormData({ ...formData, ContractId: e.target.value });
                      if (fieldErrors.ContractId) {
                        setFieldErrors((prev) => ({ ...prev, ContractId: "" }));
                      }
                    }}
                  >
                    <option value="2453">2453</option>
                    <option value="2451">2451</option>
                    <option value="2452">2452</option>
                  </select>
                  <ChevronDown className={styles.selectIcon} size={18} />
                </div>
                {fieldErrors.ContractId && <p className={styles.fieldError}>{fieldErrors.ContractId}</p>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Meter <span className={styles.required}>*</span>
                </label>
                <div className={styles.selectWrapper}>
                  <select
                    className={styles.formSelect}
                    value={formData.meterId}
                    onChange={(e) => {
                      setFormData({ ...formData, meterId: e.target.value });
                      if (fieldErrors.meterId) {
                        setFieldErrors((prev) => ({ ...prev, meterId: "" }));
                      }
                    }}
                  >
                    <option value="00313867">00313867</option>
                    <option value="00313868">00313868</option>
                    <option value="00313869">00313869</option>
                  </select>
                  <ChevronDown className={styles.selectIcon} size={18} />
                </div>
                {fieldErrors.meterId && <p className={styles.fieldError}>{fieldErrors.meterId}</p>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Request Type <span className={styles.required}>*</span>
                </label>
                <div className={styles.selectWrapper}>
                  <select
                    className={styles.formSelect}
                    value={formData.requestType}
                    onChange={(e) => {
                      setFormData({ ...formData, requestType: e.target.value });
                      if (fieldErrors.requestType) {
                        setFieldErrors((prev) => ({ ...prev, requestType: "" }));
                      }
                    }}
                  >
                    <option value="billing-dispute">Billing Dispute</option>
                    <option value="technical">Technical</option>
                    <option value="meter">Meter</option>
                    <option value="moving-service">Moving Service</option>
                    <option value="others">Others</option>
                  </select>
                  <ChevronDown className={styles.selectIcon} size={18} />
                </div>
                {fieldErrors.requestType && <p className={styles.fieldError}>{fieldErrors.requestType}</p>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Priority <span className={styles.required}>*</span>
                </label>
                <div className={styles.priorityRow}>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="High"
                      checked={formData.priority === "High"}
                      onChange={() => {
                        setFormData({ ...formData, priority: "High" });
                        if (fieldErrors.priority) {
                          setFieldErrors((prev) => ({ ...prev, priority: "" }));
                        }
                      }}
                    />
                    <span>High</span>
                  </label>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="Medium"
                      checked={formData.priority === "Medium"}
                      onChange={() => {
                        setFormData({ ...formData, priority: "Medium" });
                        if (fieldErrors.priority) {
                          setFieldErrors((prev) => ({ ...prev, priority: "" }));
                        }
                      }}
                    />
                    <span>Medium</span>
                  </label>
                  <label className={styles.priorityOption}>
                    <input
                      type="radio"
                      name="priority"
                      value="Low"
                      checked={formData.priority === "Low"}
                      onChange={() => {
                        setFormData({ ...formData, priority: "Low" });
                        if (fieldErrors.priority) {
                          setFieldErrors((prev) => ({ ...prev, priority: "" }));
                        }
                      }}
                    />
                    <span>Low</span>
                  </label>
                </div>
                {fieldErrors.priority && <p className={styles.fieldError}>{fieldErrors.priority}</p>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Subject <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  className={styles.formInput}
                  value={formData.subject}
                  onChange={(e) => {
                    setFormData({ ...formData, subject: e.target.value });
                    if (fieldErrors.subject) {
                      setFieldErrors((prev) => ({ ...prev, subject: "" }));
                    }
                  }}
                  placeholder="Enter subject"
                />
                {fieldErrors.subject && <p className={styles.fieldError}>{fieldErrors.subject}</p>}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Comment <span className={styles.required}>*</span>
                </label>
                <textarea
                  className={styles.formTextArea}
                  value={formData.comment}
                  onChange={(e) => {
                    setFormData({ ...formData, comment: e.target.value });
                    if (fieldErrors.comment) {
                      setFieldErrors((prev) => ({ ...prev, comment: "" }));
                    }
                  }}
                  placeholder="Enter your comment"
                ></textarea>
                {fieldErrors.comment && <p className={styles.fieldError}>{fieldErrors.comment}</p>}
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

      {isSuccessModalOpen && (
        <div className={styles.successModalOverlay}>
          <div className={styles.successModal}>
            <div className={styles.successModalContent}>
              <h2 className={styles.successModalTitle}>Support Request Submitted Successfully</h2>
              <button
                type="button"
                className={styles.successModalButton}
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  handleModalClose();
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
