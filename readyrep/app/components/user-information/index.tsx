"use client";

import { useState } from "react";
import UserInfo from "./user-info";
import UserAddress from "./user-address";
import UserPassword from "./user-password";
import styles from "../../../styles/user-information.module.css";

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

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo((current) => ({ ...current, [field]: value }));
  };

  const updateAddressInfo = (field: keyof AddressInfo, value: string) => {
    setAddressInfo((current) => ({ ...current, [field]: value }));
  };

  const updatePasswordInfo = (field: keyof PasswordInfo, value: string) => {
    setPasswordInfo((current) => ({ ...current, [field]: value }));
  };

  const savePersonalInfo = () => setIsEditingPersonalInfo(false);
  const saveAddressInfo = () => setIsEditingAddress(false);
  const savePasswordInfo = () => {
    setIsEditingPassword(false);
    setPasswordInfo(initialPasswordInfo);
  };

  const cancelPasswordEdit = () => {
    setIsEditingPassword(false);
    setPasswordInfo(initialPasswordInfo);
  };

  return (
    <div className={styles.pageShell}>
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
    </div>
  );
}