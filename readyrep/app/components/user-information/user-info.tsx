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
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onChange: (field: keyof PersonalInfo, value: string) => void;
};

export default function UserInfo({
  data,
  isEditing,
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
                <label className={styles.fieldLabel}>
                  Name <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.name}
                  onChange={(event) => onChange("name", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Email ID <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.emailId}
                  onChange={(event) => onChange("emailId", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Contact number <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.contactNumber}
                  onChange={(event) => onChange("contactNumber", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Primary business number</label>
                <input
                  className={styles.textInput}
                  value={data.primaryBusinessNumber}
                  onChange={(event) => onChange("primaryBusinessNumber", event.target.value)}
                />
              </div>
            </div>

            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={onCancel}>
                Cancel
              </button>
              <button type="button" className={styles.primaryButton} onClick={onSave}>
                Save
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