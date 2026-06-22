"use client";

import { useState, useEffect } from "react";

import styles from "../../../styles/profile.module.css";

import { getAsync } from "@/utils/api-request";
import { postAsync } from "@/utils/api-request";

import { Switch } from "../ui/switch";
import Image from "next/image";
import { Button } from "../ui/button";
import Modal from "../ui/modal-box";
import { Input } from "@/app/components/ui/input";
import { X } from "lucide-react";
import SkeletonCard from "../ui/skeleton-card";

export interface CustomerInfo {
  username: string;
  phoneNo: string;
  email: string;
  firstName: string;
  lastName: string;
}

export default function Profile() {
  const [customerData, setCustomerData] = useState<CustomerInfo | null>(null);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [phoneEnabled, setPhoneEnabled] = useState(false);
  const [smsEnabled, setSMSEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [passwordEditable, setPasswordEditable] = useState(false);
  const [error, setError] = useState("");
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  

  const isPhoneInvalid = (phone: string) => !/^\d{10}$/.test(phone);
  const [formData, setFormData] = useState({
    accountID: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });
  const [password, setPassword] = useState({
    accountID: "",
    email:"",
    newPassword: "",
    confirmPassword: ""
  });
 

  const validatePassword = (password: string) => {
      return password.length >= 6 && !/\s/.test(password);
    };

  const saveProfileChanges = async () => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      formData.accountID = userId;
    }
    if (isPhoneInvalid(formData.phoneNumber)) {
      setLoading(true);
      try {
        const apiRes = await postAsync(
          "https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/EditCustomerProfile",
          formData
        );
        if (!apiRes.isSuccess) {
          // Handle error
          console.error("Failed to update profile");
          return;
        }
        setLoading(false);
        // type EditProfileResponse = {
        //   message: string;
        //   status: string;
        // };
        // setLoading(false);
        // const response = apiRes.data as EditProfileResponse;
        //console.log(response);
      } catch {
        setLoading(false);
      } finally {
        setLoading(false);
        setEditMode(false);
        window.location.reload();
      }
    }
  };

  const changePassword = () =>{
    setPasswordEditable(true);
    setPasswordUpdated(false);
    setPassword((prev) => ({
                      ...prev,
                      confirmPassword: "",
                      newPassword: ""
                    }))
  };

  const handleClick = () => {
    console.log("Button clicked!");
  };

  const editProfile = () => {
    setEditMode(!editMode);
    // console.log("Edit Profile Clicked");
  };

  async function savePassword (){
    const userId = sessionStorage.getItem("userId");
    const email = sessionStorage.getItem("email");
    if (userId && email) {
      password.accountID = userId;
      password.email = email;
    }
    if (!validatePassword(password.newPassword)) {
            setError("Password must be at least 6 characters and contain no spaces.");
            return;
        }
    else if (password.newPassword !== password.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
    else{
        try {
          const apiRes = await postAsync(`https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/ResetPassword`, password);
          if(!apiRes.isSuccess) throw new Error("Failed to reset password");
          const apiData = apiRes.data as { 
                    status: string;
                    message: string;
                 };
          //setError(apiData.message || "Password reset successful. Please log in with your new password.");
          setPasswordUpdated(true);
        }
        catch{
          setError("An error occurred. Please try again.");
        }  
        finally{
          // setPasswordEditable(false);
          // setError("");
        }
    } 
  }

  async function getCustomerInfo() {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return { id: 0, name: "Unknown" };
    try {
      setLoading(true);
      const res = await getAsync(
        `https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/CustomerInfo?ID=${userId}`
      );
      if (!res.isSuccess) throw new Error("Failed to get customer info");
      const data = res.data as {
        username?: string;
        phoneNo?: string;
        email?: string;
        firstName?: string;
        lastName?: string;
      };
      setLoading(false);
      return {
        username: data.username || "Unknown",
        email: data.email || "Unknown",
        firstName: data.firstName || "Unknown",
        lastName: data.lastName || "Unknown",
        phoneNo: data.phoneNo || "Unknown",
      };
    } catch {
      setLoading(false);
      return { id: 0, name: "Unknown" };
    }
  }

  useEffect(() => {
    getCustomerInfo().then((data) => setCustomerData(data as CustomerInfo));
  }, []);

  if (loading) {
    return (
      <>
        <div className={styles.profileContainer}>
          <SkeletonCard />
        </div>

        <div className={styles.marketingPreferences}>
          <SkeletonCard />
        </div>
      </>
    );
  }


  return (
    <div className={styles.profileContainer}>
      <div className={styles.myProfileHeader}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.profileTitle}>My Profile</h3>
          {/* <Button className={styles.editButton} onClick={changePassword}>
            <Image
              className={styles.editIcon}
              src="/Images/edit.png"
              alt="Edit Icon"
              height={16}
              width={16}
            />
            Change Password
          </Button> */}
          {
            <Modal isOpen={passwordEditable} onClose={() => setPasswordEditable(false)}>
              <div className={styles.modalContent}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.sectionTitle}>
                    {!passwordUpdated? "Change Password" : "Password Updated"}
                  </h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => setPasswordEditable(false)}
                  >
                    <X className={styles.closeIcon} />
                  </Button>
                </div>

              {passwordUpdated && (
                <>
                <h4 className={styles.successMessage}>Your password has successfully updated</h4>
                </>
              )}
               
              {!passwordUpdated &&(<>
                <div className={styles.editLabel}>New Password</div>
                <Input
                  id="password"
                  type="password"
                  placeholder={"New Password"}
                  value={password.newPassword}
                  onChange={(e) =>
                    setPassword((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  className={styles.input}
                />

                <div className={styles.editLabel}>Confirm Password</div>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder={"Confirm Password"}
                  value={password.confirmPassword}
                  onChange={(e) =>
                    setPassword((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  className={styles.input}
                />
                </>)}
              
              </div>


              {error && !passwordUpdated &&(
                    <>
                        <div className={styles.error}>{error}</div>
                    </>
                    )} 
              {!passwordUpdated &&( 
              <div className={styles.modalFooter}>
                <Button
                  className={styles.saveButton}
                  onClick={savePassword}
                >
                  Update Password
                </Button>
              </div>)}
            </Modal>
          }
        </div>
        <p className={styles.profileSubtitle}>
          Manage your personal information and communication preferences
        </p>
      </div>

      <div className={styles.profileDetails}>
        <div className={styles.sectionHeader}>
          <div>
            <h3 className={styles.sectionTitle}>Profile Details</h3>
            <p className={styles.subtitle}>Manage your personal information</p>
          </div>
          <Button className={styles.editButton} onClick={editProfile}>
            <Image
              className={styles.editIcon}
              src="/Images/Edit.png"
              alt="Edit Icon"
              height={16}
              width={16}
            />
            Edit
          </Button>
          {
            <Modal isOpen={editMode} onClose={() => setEditMode(false)}>
              <div className={styles.modalContent}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.sectionTitle}>Edit Profile</h3>
                  <Button
                    className={styles.closeButton}
                    onClick={() => setEditMode(false)}
                  >
                    <X className={styles.closeIcon} />
                  </Button>
                </div>
                <div className={styles.editLabel}>First Name</div>
                <Input
                  id="firstName"
                  type="text"
                  placeholder={customerData?.firstName || ""}
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                  className={styles.input}
                />
                <div className={styles.editLabel}>Last Name</div>
                <Input
                  id="lastName"
                  type="text"
                  placeholder={customerData?.lastName || ""}
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                  className={styles.input}
                />
                <div className={styles.editLabel}>Phone Number</div>
                <Input
                  id="phoneNo"
                  type="text"
                  placeholder={customerData?.phoneNo || ""}
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      phoneNumber: e.target.value,
                    }))
                  }
                  className={styles.input}
                />
              </div>
              <div className={styles.modalFooter}>
                <Button
                  className={styles.saveButton}
                  onClick={saveProfileChanges}
                >
                  Save Changes
                </Button>
              </div>
            </Modal>
          }
        </div>

        <div className={styles.detailsGridTop}>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>First Name</span>
            <span className={styles.detailValue}>
              {customerData?.firstName || "Loading..."}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Last Name</span>
            <span className={styles.detailValue}>
              {customerData?.lastName || "Loading..."}
            </span>
          </div>
        </div>
        
        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>User Name</span>
            <span className={styles.detailValue}>
              {customerData?.username || "Loading..."}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Email</span>
            <span className={styles.detailValue}>
              {customerData?.email || "Loading..."}
            </span>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Phone Number</span>
            <span className={styles.detailValue}>
              {customerData?.phoneNo || "Loading..."}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.marketingPreferences}>
        <div className={styles.sectionHeader}>
          <div>
            <h3 className={styles.sectionTitle}>Marketing Preferences</h3>
            <p className={styles.subtitle}>
              Manage your communication preferences
            </p>
          </div>
          <Button className={styles.editButton} onClick={handleClick}>
            <Image
              src="/Images/Edit.png"
              alt="Edit Icon"
              height={16}
              width={16}
            />
            Edit
          </Button>
        </div>

        <div className={styles.preferencesGrid}>
          <div className={styles.preferencesContainer}>
            <div className={styles.preferenceLabel}>
              <div>
                <h4 className={styles.title}>Email Communications</h4>
                <p className={styles.subtitle}>
                  Receive promotional emails and newsletters
                </p>
              </div>
              <div className={styles.toggle}>
                <div className={styles.enabled}>
                  <Image src="/Images/CheckCircle Icon.svg" alt="Enabled" height={16} width={16} />
                  <div className={styles.enabledText}>Autopay Enabled</div>
                </div>
              </div>
            </div>
          </div>
          <br />
          <div className={styles.preferencesContainer}>
            <div className={styles.preferenceLabel}>
              <div>
                <h4 className={styles.title}>Phone Calls</h4>
                <p className={styles.subtitle}>
                  Recieve promotional phone calls
                </p>
              </div>
              <div className={styles.toggle}>
                <div className={styles.disabled}>
                  <Image src="/Images/XCircle.svg" alt="Disabled" height={16} width={16} />
                  <div className={styles.disabledText}>Phone Call Disabled</div>
                </div>
              </div>
            </div>
          </div>
          <br />
          <div className={styles.preferencesContainer}>
            <div className={styles.preferenceLabel}>
              <div>
                <h4 className={styles.title}>SMS Messages</h4>
                <p className={styles.subtitle}>
                  Receive promotional text messages
                </p>
              </div>
              <div className={styles.toggle}>
                <div className={styles.enabled}>
                  <Image src="/Images/CheckCircle Icon.svg" alt="Enabled" height={16} width={16} />
                  <div className={styles.enabledText}>SMS Enabled</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
