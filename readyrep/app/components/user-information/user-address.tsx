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
  isSaving?: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onChange: (field: keyof AddressInfo, value: string) => void;
};

export default function UserAddress({
  data,
  isEditing,
  isSaving = false,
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
                <label className={styles.fieldLabel} htmlFor="user-address-line-1">
                  Address line 1 <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-address-line-1"
                  className={styles.textInput}
                  value={data.addressLine1}
                  disabled={isSaving}
                  onChange={(event) => onChange("addressLine1", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-address-line-2">Address line 2</label>
                <input
                  id="user-address-line-2"
                  className={styles.textInput}
                  value={data.addressLine2}
                  disabled={isSaving}
                  onChange={(event) => onChange("addressLine2", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-address-city">
                  City <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-address-city"
                  className={styles.textInput}
                  value={data.city}
                  disabled={isSaving}
                  onChange={(event) => onChange("city", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-address-state">
                  State <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-address-state"
                  className={styles.textInput}
                  value={data.state}
                  disabled={isSaving}
                  onChange={(event) => onChange("state", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-address-zip-code">
                  Zip code <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-address-zip-code"
                  className={styles.textInput}
                  value={data.zipCode}
                  disabled={isSaving}
                  onChange={(event) => onChange("zipCode", event.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="user-address-country">
                  Country <span className={styles.requiredMark}>*</span>
                </label>
                <input
                  id="user-address-country"
                  className={styles.textInput}
                  value={data.country}
                  disabled={isSaving}
                  onChange={(event) => onChange("country", event.target.value)}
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