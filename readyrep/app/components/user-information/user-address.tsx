"use client";

import styles from "../../../styles/user-information.module.css";

type AddressInfo = {
  billingAddress: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

type UserAddressProps = {
  data: AddressInfo;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onChange: (field: keyof AddressInfo, value: string) => void;
};

export default function UserAddress({
  data,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  onChange,
}: UserAddressProps) {
  return (
    <section className={styles.sectionBlock}>
      <h2 className={styles.sectionHeading}>Address</h2>

      <div className={styles.sectionCard}>
        <div className={styles.sectionSubheading}>{data.billingAddress}</div>

        {isEditing ? (
          <>
            <div className={styles.formGridTwo}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Address line 1 <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.addressLine1}
                  onChange={(event) => onChange("addressLine1", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Address line 2</label>
                <input
                  className={styles.textInput}
                  value={data.addressLine2}
                  onChange={(event) => onChange("addressLine2", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  City <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.city}
                  onChange={(event) => onChange("city", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  State <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.state}
                  onChange={(event) => onChange("state", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Zip code <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.zipCode}
                  onChange={(event) => onChange("zipCode", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Country <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  className={styles.textInput}
                  value={data.country}
                  onChange={(event) => onChange("country", event.target.value)}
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
            <div className={styles.addressDisplay}>{`${data.addressLine1}${data.addressLine2 ? `, ${data.addressLine2}` : ""}, ${data.city}, ${data.state} ${data.zipCode}, ${data.country}`}</div>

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