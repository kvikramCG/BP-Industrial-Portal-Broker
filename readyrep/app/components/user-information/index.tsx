"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import UserInfo from "./user-info";
import UserAddress from "./user-address";
import UserPassword from "./user-password";
import styles from "../../../styles/user-information.module.css";

const API_BASE_URL = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

const getAuthToken = (): string => sessionStorage.getItem("accessToken") ?? "";

type PersonalInfo = {
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

type AddressInfo = {
  billingAddress: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

type PasswordInfo = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ApiUserResponse = {
  userId: number;
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  password: string;
};

type UpdateUserRequest = {
  userId: number;
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

type UpdateUserResponse = {
  userId: number;
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

type UpdateUserAddressRequest = {
  userId: number;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
};

type UpdateUserAddressResponse = {
  userId: number;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
};

type ChangePasswordRequest = {
  UserId: number;
  OldPassword: string;
  NewPassword: string;
};

type ChangePasswordResponse = {
  message: string;
};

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
  const [currentPassword, setCurrentPassword] = useState<string>("");

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      const id = sessionStorage.getItem("id") ?? "1"; // Default to 1 if not found
      const response = await axios.get(
        `${API_BASE_URL}/api/GetUserDetailById?id=${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      );

      const data: ApiUserResponse = response.data;
      console.log("Fetched user data:", data);

      // Store userId for later use in update calls
      setUserId(data.userId);
      setCurrentPassword(data.password);

      // Map API response to component state (normalize field names)
      setPersonalInfo({
        name: data.name,
        emailId: data.emailId,
        contactNumber: data.contactNumber,
        primaryBusinessNumber: data.primaryBusinessNumber,
      });

      setAddressInfo({
        billingAddress: "Billing address",
        addressLine1: data.address1,
        addressLine2: data.address2,
        city: data.city,
        state: data.state,
        zipCode: data.zipcode, // Normalize: zipcode -> zipCode
        country: data.country,
      });

      // Reset password fields (don't display API response password)
      setPasswordInfo(initialPasswordInfo);
    } catch (err: any) {
      console.error("Error fetching user data:", err);
      setError(err.message || "Failed to load user information");
    } finally {
      setIsLoading(false);
    }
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

  // API call to update user details (personal info only)
  const callUpdateUserDetail = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    try {
      const token = getAuthToken();

      const payload: UpdateUserRequest = {
        userId: userId,
        name: personalInfo.name,
        emailId: personalInfo.emailId,
        contactNumber: personalInfo.contactNumber,
        primaryBusinessNumber: personalInfo.primaryBusinessNumber,
      };

      console.log("Sending UpdateUserDetail request:", payload);

      const response = await axios.post(
        `${API_BASE_URL}/api/UpdateUserDetail`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data: UpdateUserResponse = response.data;
      console.log("Update successful:", data);

      setSuccessMessage("User information updated successfully!");
      setSaveError(null);

      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: any) {
      console.error("Error updating user details:", err);
      setSaveError(err.message || "Failed to update user information");
      setSuccessMessage(null);
      return false;
    }
  };

  // API call to update user address
  const callUpdateUserAddress = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    try {
      const token = getAuthToken();

      const payload: UpdateUserAddressRequest = {
        userId: userId,
        address1: addressInfo.addressLine1,
        address2: addressInfo.addressLine2,
        city: addressInfo.city,
        state: addressInfo.state,
        zipcode: addressInfo.zipCode, // Normalize: zipCode -> zipcode
        country: addressInfo.country,
      };

      console.log("Sending UpdateUserAddress request:", payload);

      const response = await axios.post(
        `${API_BASE_URL}/api/UpdateUserAddress`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data: UpdateUserAddressResponse = response.data;
      console.log("Address update successful:", data);

      setSuccessMessage("Address updated successfully!");
      setSaveError(null);

      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: any) {
      console.error("Error updating address:", err);
      setSaveError(err.message || "Failed to update address");
      setSuccessMessage(null);
      return false;
    }
  };

  // API call to change password
  const callChangePassword = async () => {
    if (!userId) {
      setSaveError("User ID not found");
      return false;
    }

    // Validation: new password and confirm password must match
    if (passwordInfo.newPassword !== passwordInfo.confirmPassword) {
      setSaveError("New password and confirm password do not match");
      return false;
    }

    // Validation: new password cannot be empty
    if (!passwordInfo.newPassword || passwordInfo.newPassword.trim() === "") {
      setSaveError("New password cannot be empty");
      return false;
    }

    // Validation: old password cannot be empty
    if (!passwordInfo.currentPassword || passwordInfo.currentPassword.trim() === "") {
      setSaveError("Current password cannot be empty");
      return false;
    }

    try {
      const token = getAuthToken();

      const payload: ChangePasswordRequest = {
        UserId: userId,
        OldPassword: passwordInfo.currentPassword,
        NewPassword: passwordInfo.newPassword,
      };

      console.log("Sending ChangePassword request:", { UserId: userId, OldPassword: "***", NewPassword: "***" });

      const response = await axios.post(
        `${API_BASE_URL}/api/ChangePassword`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data: ChangePasswordResponse = response.data;
      console.log("Password change response:", data);

      // Check for error message in response
      if (data.message && data.message.toLowerCase().includes("incorrect")) {
        setSaveError(data.message);
        setSuccessMessage(null);
        return false;
      }

      setSuccessMessage("Password changed successfully!");
      setSaveError(null);

      // Update currentPassword to the new password for future API calls
      setCurrentPassword(passwordInfo.newPassword);

      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err: any) {
      console.error("Error changing password:", err);
      setSaveError(err.message || "Failed to change password");
      setSuccessMessage(null);
      return false;
    }
  };

  const savePersonalInfo = async () => {
    const success = await callUpdateUserDetail();
    if (success) {
      setIsEditingPersonalInfo(false);
    }
  };

  const saveAddressInfo = async () => {
    const success = await callUpdateUserAddress();
    if (success) {
      setIsEditingAddress(false);
    }
  };

  const savePasswordInfo = async () => {
    const success = await callChangePassword();
    if (success) {
      setIsEditingPassword(false);
      setPasswordInfo(initialPasswordInfo);
    }
  };

  const cancelPasswordEdit = () => {
    setIsEditingPassword(false);
    setPasswordInfo(initialPasswordInfo);
  };

  // Show error message if API fails
  if (error && !isLoading) {
    return (
      <div className={styles.pageShell}>
        <div style={{ padding: "20px", color: "#d64545", backgroundColor: "#ffe0e0", borderRadius: "8px" }}>
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageShell}>
      {isLoading ? (
        <div style={{ padding: "20px", textAlign: "center" }}>Loading user information...</div>
      ) : (
        <>
          {/* Success Message */}
          {successMessage && (
            <div style={{ padding: "15px", color: "#1e8d1e", backgroundColor: "#e0ffe0", borderRadius: "8px", marginBottom: "20px" }}>
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {saveError && (
            <div style={{ padding: "15px", color: "#d64545", backgroundColor: "#ffe0e0", borderRadius: "8px", marginBottom: "20px" }}>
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
          />

          <UserAddress
            data={addressInfo}
            isEditing={isEditingAddress}
            onEdit={() => setIsEditingAddress(true)}
            onCancel={() => setIsEditingAddress(false)}
            onSave={saveAddressInfo}
            onChange={updateAddressInfo}
          />

          <UserPassword
            data={passwordInfo}
            isEditing={isEditingPassword}
            onEdit={() => setIsEditingPassword(true)}
            onCancel={cancelPasswordEdit}
            onSave={savePasswordInfo}
            onChange={updatePasswordInfo}
          />
        </>
      )}
    </div>
  );
}