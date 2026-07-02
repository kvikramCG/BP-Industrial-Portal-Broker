"use client";

import { useState, useEffect } from "react";
import UserInfo from "./user-info";
import UserAddress from "./user-address";
import UserPassword from "./user-password";
import styles from "../../../styles/user-information.module.css";
import {
  changePassword,
  getUserInfo,
  updateAddress,
  updateUserInfo,
  type AddressInfo,
  type PasswordInfo,
  type PersonalInfo,
} from "@/services/user-service";

const initialPersonalInfo: PersonalInfo = {
  name: "Alex Johnson",
  emailId: "Alex.Johnson@example.com",
  contactNumber: "678-785-5454",
  primaryBusinessNumber: "678-785-5454",
};

const initialAddressInfo: AddressInfo = {
  billingAddress: "Billing address",
  addressLine1: "1234 Oak Street",
  addressLine2: "",
  city: "Springfield",
  state: "Massachusetts",
  zipCode: "62704",
  country: "United States",
};

const initialPasswordInfo: PasswordInfo = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function UserInfoPage() {
  const [personalInfo, setPersonalInfo] = useState(initialPersonalInfo);
  const [addressInfo, setAddressInfo] = useState(initialAddressInfo);
  const [passwordInfo, setPasswordInfo] = useState(initialPasswordInfo);
  const [isEditingPersonalInfo, setIsEditingPersonalInfo] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSavingPersonalInfo, setIsSavingPersonalInfo] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const profile = await getUserInfo();
      setUserId(profile.userId);
      setPersonalInfo(profile.personalInfo);
      setAddressInfo(profile.addressInfo);
      setPasswordInfo(initialPasswordInfo);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load user information";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setSuccessMessage(null);
    setSaveError(null);
  };

  const isEmailValid = (email: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const validatePersonalInfo = (): string | null => {
    if (!personalInfo.name.trim()) {
      return "Name is required.";
    }

    if (!personalInfo.emailId.trim() || !isEmailValid(personalInfo.emailId)) {
      return "Please enter a valid email address.";
    }

    if (!personalInfo.contactNumber.trim()) {
      return "Contact number is required.";
    }

    return null;
  };

  const validateAddressInfo = (): string | null => {
    if (!addressInfo.addressLine1.trim()) {
      return "Address line 1 is required.";
    }

    if (!addressInfo.city.trim() || !addressInfo.state.trim() || !addressInfo.country.trim()) {
      return "City, state, and country are required.";
    }

    if (!addressInfo.zipCode.trim()) {
      return "Zip code is required.";
    }

    if (!/^[a-zA-Z0-9\-\s]{3,12}$/.test(addressInfo.zipCode.trim())) {
      return "Please enter a valid zip code.";
    }

    return null;
  };

  const validatePasswordInfo = (): string | null => {
    if (!passwordInfo.currentPassword.trim()) {
      return "Current password is required.";
    }

    if (!passwordInfo.newPassword.trim()) {
      return "New password is required.";
    }

    if (passwordInfo.newPassword.length < 8) {
      return "New password must be at least 8 characters.";
    }

    if (passwordInfo.newPassword !== passwordInfo.confirmPassword) {
      return "New password and confirm password must match.";
    }

    return null;
  };

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo((current) => ({ ...current, [field]: value }));
  };

  const updateAddressInfo = (field: keyof AddressInfo, value: string) => {
    setAddressInfo((current) => ({ ...current, [field]: value }));
  };

  const updatePasswordInfo = (field: keyof PasswordInfo, value: string) => {
    setPasswordInfo((current) => ({ ...current, [field]: value }));
  };

  const callUpdateUserDetail = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    const validationError = validatePersonalInfo();
    if (validationError) {
      setSaveError(validationError);
      return false;
    }

    try {
      const payload = {
        userId: userId,
        name: personalInfo.name,
        emailId: personalInfo.emailId,
        contactNumber: personalInfo.contactNumber,
        primaryBusinessNumber: personalInfo.primaryBusinessNumber,
      };
      await updateUserInfo(payload);

      setSuccessMessage("User information updated successfully!");
      setSaveError(null);
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update user information";
      setSaveError(message);
      setSuccessMessage(null);
      return false;
    }
  };

  const callUpdateUserAddress = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    const validationError = validateAddressInfo();
    if (validationError) {
      setSaveError(validationError);
      return false;
    }

    try {
      const payload = {
        userId: userId,
        addressLine1: addressInfo.addressLine1,
        addressLine2: addressInfo.addressLine2,
        city: addressInfo.city,
        state: addressInfo.state,
        zipCode: addressInfo.zipCode,
        country: addressInfo.country,
      };
      await updateAddress(payload);

      setSuccessMessage("Address updated successfully!");
      setSaveError(null);
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update address";
      setSaveError(message);
      setSuccessMessage(null);
      return false;
    }
  };

  const callChangePassword = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    const validationError = validatePasswordInfo();
    if (validationError) {
      setSaveError(validationError);
      return false;
    }

    try {
      const response = await changePassword({
        userId,
        oldPassword: passwordInfo.currentPassword,
        newPassword: passwordInfo.newPassword,
      });

      setSuccessMessage(response.message || "Password changed successfully!");
      setSaveError(null);
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to change password";
      setSaveError(message);
      setSuccessMessage(null);
      return false;
    }
  };

  const savePersonalInfo = async () => {
    clearMessages();
    setIsSavingPersonalInfo(true);
    try {
      const success = await callUpdateUserDetail();
      if (success) {
        setIsEditingPersonalInfo(false);
      }
    } finally {
      setIsSavingPersonalInfo(false);
    }
  };

  const saveAddressInfo = async () => {
    clearMessages();
    setIsSavingAddress(true);
    try {
      const success = await callUpdateUserAddress();
      if (success) {
        setIsEditingAddress(false);
      }
    } finally {
      setIsSavingAddress(false);
    }
  };

  const savePasswordInfo = async () => {
    clearMessages();
    setIsSavingPassword(true);
    try {
      const success = await callChangePassword();
      if (success) {
        setIsEditingPassword(false);
        setPasswordInfo(initialPasswordInfo);
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  const cancelPasswordEdit = () => {
    setIsEditingPassword(false);
    setPasswordInfo(initialPasswordInfo);
  };

  if (error && !isLoading) {
    return (
      <div className={styles.pageShell}>
        <div className={styles.errorBanner}>
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageShell}>
      {isLoading ? (
        <div className={styles.loadingContainer}>Loading user information...</div>
      ) : (
        <>
          {successMessage && (
            <div className={styles.successBanner}>
              {successMessage}
            </div>
          )}

          {saveError && (
            <div className={styles.errorBanner}>
              <strong>Error:</strong> {saveError}
            </div>
          )}

          <UserInfo
            data={personalInfo}
            isEditing={isEditingPersonalInfo}
            onEdit={() => setIsEditingPersonalInfo(true)}
            onCancel={() => setIsEditingPersonalInfo(false)}
            onSave={savePersonalInfo}
            onChange={updatePersonalInfo}
            isSaving={isSavingPersonalInfo}
          />

          <UserAddress
            data={addressInfo}
            isEditing={isEditingAddress}
            onEdit={() => setIsEditingAddress(true)}
            onCancel={() => setIsEditingAddress(false)}
            onSave={saveAddressInfo}
            onChange={updateAddressInfo}
            isSaving={isSavingAddress}
          />

          <UserPassword
            data={passwordInfo}
            isEditing={isEditingPassword}
            onEdit={() => setIsEditingPassword(true)}
            onCancel={cancelPasswordEdit}
            onSave={savePasswordInfo}
            onChange={updatePasswordInfo}
            isSaving={isSavingPassword}
          />
        </>
      )}
    </div>
  );
}