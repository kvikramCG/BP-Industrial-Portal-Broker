"use client";

import { useState } from "react";
import Modal from "../ui/modal-box";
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

        <form className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="meter" className={styles.label}>
              Meter <span className={styles.required}>*</span>
            </label>
            <select
              id="meter"
              name="meter"
              value={formData.meter}
              onChange={handleInputChange}
              className={styles.select}
            >
              <option value="00313867">00313867</option>
              <option value="00313868">00313868</option>
              <option value="00313869">00313869</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="requestType" className={styles.label}>
              Request type <span className={styles.required}>*</span>
            </label>
            <select
              id="requestType"
              name="requestType"
              value={formData.requestType}
              onChange={handleInputChange}
              className={styles.select}
            >
              <option value="">Select request type</option>
              <option value="Billing Dispute">Billing Dispute</option>
              <option value="Information Request">Information Request</option>
              <option value="Payment Issue">Payment Issue</option>
              <option value="Service Query">Service Query</option>
              <option value="Others">Others</option>
            </select>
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
              placeholder="Enter subject"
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
              placeholder="Enter your comment"
              className={styles.textarea}
              rows={4}
            />
          </div>

          <div className={styles.buttonGroup}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.submitButton}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
