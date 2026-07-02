"use client";

import styles from "../../../styles/user-information.module.css";

type PersonalInfo = {
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

type UserInfoProps = {
  data: PersonalInfo;
  isEditing: boolean;
  isSaving?: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onChange: (field: keyof PersonalInfo, value: string) => void;
};

export default function UserInfo({
  data,
  isEditing,
  isSaving = false,
  onEdit,
  onCancel,
  onSave,
  onChange,
}: UserInfoProps) {
  return (
    <section className={styles.sectionBlock}>
      <h2 className={`${styles.sectionHeading} ${styles.userInfoHeading}`}>User Information</h2>

      <div className={styles.sectionCard}>
        {isEditing ? (
          <>
            <div className={styles.formGridFour}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-info-name">
                  Name <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-info-name"
                  className={styles.textInput}
                  value={data.name}
                  disabled={isSaving}
                  onChange={(event) => onChange("name", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-info-email">
                  Email ID <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-info-email"
                  className={styles.textInput}
                  value={data.emailId}
                  disabled={isSaving}
                  onChange={(event) => onChange("emailId", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-info-contact-number">
                  Contact number <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-info-contact-number"
                  className={styles.textInput}
                  value={data.contactNumber}
                  disabled={isSaving}
                  onChange={(event) => onChange("contactNumber", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-info-primary-business-number">Primary business number</label>
                <input
                  id="user-info-primary-business-number"
                  className={styles.textInput}
                  value={data.primaryBusinessNumber}
                  disabled={isSaving}
                  onChange={(event) => onChange("primaryBusinessNumber", event.target.value)}
                />
              </div>
            </div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={onCancel} disabled={isSaving}>
                Cancel
              </button>
              <button type="button" className={styles.primaryButton} onClick={onSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.infoGridFour}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Name</span>
                <span className={styles.infoValue}>{data.name}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Email ID</span>
                <span className={styles.infoValue}>{data.emailId}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Contact number</span>
                <span className={styles.infoValue}>{data.contactNumber}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Primary business number</span>
                <span className={styles.infoValue}>{data.primaryBusinessNumber}</span>
              </div>
            </div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={onEdit}>
                Edit
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}