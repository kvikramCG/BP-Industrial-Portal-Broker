"use client";

import type React from "react";
import { useState } from "react";
import Modal from "../ui/modal-box";
import { CustomSelect } from "../ui/custom-select";
import styles from "../../../styles/submit-request-modal.module.css";

type Priority = "HIGH" | "MEDIUM" | "LOW";

interface SubmitRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubmitRequestModal({ isOpen, onClose }: SubmitRequestModalProps) {
  const [formData, setFormData] = useState({
    meter: "00313867",
    requestType: "",
    priority: "HIGH" as Priority,
    subject: "",
    comment: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePriorityChange = (priority: Priority) => {
    setFormData((prev) => ({
      ...prev,
      priority,
    }));
  };

  const handleSubmit = () => {
    console.log("Submitted:", formData);
    // Add your submit logic here
    onClose();
  };

  const handleCancel = () => {
    setFormData({
      meter: "00313867",
      requestType: "",
      priority: "HIGH",
      subject: "",
      comment: "",
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.container}>

        <div className={styles.header}>
          <h2 className={styles.title}>Submit Support Request</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleCancel}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <form className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="meter" className={styles.label}>
                Meter <span className={styles.required}>*</span>
              </label>
              <CustomSelect
                id="meter"
                value={formData.meter}
                searchable
                options={[
                  { label: "00313867", value: "00313867" },
                  { label: "00313868", value: "00313868" },
                  { label: "00313869", value: "00313869" }
                ]}
                onChange={(val) => setFormData((prev) => ({ ...prev, meter: val }))}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="requestType" className={styles.label}>
                Request type <span className={styles.required}>*</span>
              </label>
              <CustomSelect
                id="requestType"
                value={formData.requestType}
                placeholder=""
                options={[
                  { label: "Billing/Invoice Query", value: "Billing/Invoice Query" },
                  { label: "Missing Invoice", value: "Missing Invoice" },
                  { label: "Balance/Payment Inquiry", value: "Balance/Payment Inquiry" },
                  { label: "General Inquiry", value: "General Inquiry" },
                  { label: "Other", value: "Other" },
                ]}
                onChange={(val) => setFormData((prev) => ({ ...prev, requestType: val }))}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Priority <span className={styles.required}>*</span>
              </label>
              <div className={styles.priorityGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="priority"
                    value="HIGH"
                    checked={formData.priority === "HIGH"}
                    onChange={() => handlePriorityChange("HIGH")}
                    className={styles.radio}
                  />
                  <span className={styles.radioText}>High</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="priority"
                    value="MEDIUM"
                    checked={formData.priority === "MEDIUM"}
                    onChange={() => handlePriorityChange("MEDIUM")}
                    className={styles.radio}
                  />
                  <span className={styles.radioText}>Medium</span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="priority"
                    value="LOW"
                    checked={formData.priority === "LOW"}
                    onChange={() => handlePriorityChange("LOW")}
                    className={styles.radio}
                  />
                  <span className={styles.radioText}>Low</span>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="subject" className={styles.label}>
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleInputChange}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="comment" className={styles.label}>
                Comment <span className={styles.required}>*</span>
              </label>
              <textarea
                id="comment"
                name="comment"
                value={formData.comment}
                onChange={handleInputChange}
                className={styles.textarea}
              />
            </div>
          </form>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.cancelButton} onClick={handleCancel}>
            Cancel
          </button>
          <button type="button" className={styles.submitButton} onClick={handleSubmit}>
            Submit
          </button>
        </div>

      </div>
    </Modal>
  );
}
