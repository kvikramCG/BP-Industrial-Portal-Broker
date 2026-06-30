"use client";

import { useState } from "react";
import styles from "../../../styles/user-information.module.css";

type PasswordInfo = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type UserPasswordProps = {
  data: PasswordInfo;
  isEditing: boolean;
  isSaving?: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onChange: (field: keyof PasswordInfo, value: string) => void;
};

export default function UserPassword({
  data,
  isEditing,
  isSaving = false,
  onEdit,
  onCancel,
  onSave,
  onChange,
}: UserPasswordProps) {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const renderPasswordField = (
    label: string,
    value: string,
    field: keyof PasswordInfo,
    isVisible: boolean,
    setVisible: (value: boolean) => void,
  ) => (
    <div className={styles.fieldGroup}>
      <label className={styles.fieldLabel} htmlFor={`password-${field}`}>
        {label} <span className={styles.requiredMark}>*</span>
      </label>
      <div className={styles.passwordFieldWrap}>
        <input
          id={`password-${field}`}
          className={styles.textInput}
          type={isVisible ? "text" : "password"}
          value={value}
          disabled={isSaving}
          onChange={(event) => onChange(field, event.target.value)}
        />
        <button
          type="button"
          className={styles.passwordToggle}
          disabled={isSaving}
          onClick={() => setVisible(!isVisible)}
          aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    <section className={styles.sectionBlock}>
      <h2 className={styles.sectionHeading}>Password</h2>

      <div className={styles.sectionCard}>
        {isEditing ? (
          <>
            <div className={styles.formGridThree}>
              {renderPasswordField(
                "Current password",
                data.currentPassword,
                "currentPassword",
                showCurrentPassword,
                setShowCurrentPassword,
              )}
              {renderPasswordField(
                "New password",
                data.newPassword,
                "newPassword",
                showNewPassword,
                setShowNewPassword,
              )}
              {renderPasswordField(
                "Confirm password",
                data.confirmPassword,
                "confirmPassword",
                showConfirmPassword,
                setShowConfirmPassword,
              )}
            </div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={onCancel} disabled={isSaving}>
                Cancel
              </button>
              <button type="button" className={styles.primaryButton} onClick={onSave} disabled={isSaving}>
                {isSaving ? "Updating..." : "Update Password"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.passwordDisplay}>**************</div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={onEdit}>
                Change Password
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}