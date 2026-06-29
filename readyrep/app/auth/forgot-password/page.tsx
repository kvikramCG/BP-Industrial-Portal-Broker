"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { getAsync, postAsync } from "@/utils/api-request";
import { Navbar } from "@/app/components/navbar";

import styles from "../../../styles/forgot-password.module.css";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import { Input } from "@/app/components/ui/input";

import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";

export default function ForgotPassword(){
    const [formData, setFormData] = useState({
        email: "",
        newPassword: "",
        confirmPassword: "",
        accountID : ""
    });
    const [loading, setLoading] = useState(false);
    const [emailExists, setEmailExists] = useState(false);
    const [error, setError] = useState("");
    const [passwordUpdated, setPasswordUpdated] = useState(false);
    const [showError, setShowError] = useState(true);
    // const router = useRouter();
    
    const validateEmail = (email: string) => {
        // Simple email regex
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };
    
    const validatePassword = (password: string) => {
        // At least 6 characters, no spaces
      return password.length >= 6 && !/\s/.test(password);
    };


    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!emailExists && !validateEmail(formData.email)) {
          setError("Please enter a valid email address.");
          return;
        }
        else{
            try {
                setLoading(true);
                const res = await getAsync(`https://readyrep-dev-ed.develop.my.salesforce.com/services/apexrest/FindUserFromEmail?Email=${formData.email}`);
                if(!res.isSuccess) throw new Error("Email not found");
                const data = res.data as { 
                    status: string;
                    message: string;
                    email: string;
                    accountID: string;
                 };
                if(data.status === "Success"){
                    setEmailExists(true);
                    setFormData((prev) => ({...prev, email: data.email}));
                    setFormData((prev) => ({...prev, accountID: data.accountID}));
                }
                else{
                    // setError(data.message || "Email not found");
                    // setShowError(true);
                }
            }
            catch (error) {
                setError("An error occurred. Please try again.");
            }
            finally{
                setLoading(false);
                setPasswordUpdated(true);
            }
        }
        
    };

    const backToLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        window.location.href = '/auth/login';
    }

    const handleTabCallback = (callbackData: string)=>{
      }

    return(
        <>
            <Navbar onTabCallback={handleTabCallback}/>
            {/* {!passwordUpdated && ( */}
            <div
                className={styles.container}
                style={{
                    backgroundImage: "url('/Images/login_background.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center-bottom",
                    backgroundRepeat: "no-repeat",
                    // minHeight: "100vh",
                    // maxHeight: "90vh",
                }}
            >
            <Card className={styles.card}>

                {!passwordUpdated && (
                <>
                <CardHeader>
                    <CardTitle className={styles.title}>
                        Forgot Password
                    </CardTitle>
                    <div className={styles.subtitle}>
                        Enter your registered email and we will send you instructions to reset your password
                    </div>
                </CardHeader>
                <CardContent className={styles.content}>

                   <form onSubmit={handleForgotPassword} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <Label htmlFor="email" className={styles.inputLabel}>
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="text"
                            value={formData.email}
                            onChange={(e) =>
                            setFormData((prev) => ({ ...prev, email: e.target.value }))
                            }
                            className={styles.input}
                            disabled={emailExists}
                            placeholder={emailExists ? formData.email : "Enter your email"}

                            
                        />
                    </div>
                    {error && showError && (
                    <>
                        <div className={styles.error}>{error}</div>
                    </>
                    )}                    
                    <Button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                        >
                        {loading ? <div className={styles.loader}></div> : "Submit"}
                    </Button>
                    </form> 

                    <div className={styles.backToLogin} onClick={() => window.location.href = '/auth/login'}>
                        Back to Login
                    </div>

                </CardContent>
                </>
                )}

                {passwordUpdated && (
                    <>
                    <CardHeader>
                    <CardTitle className={styles.title}>
                        Check your email
                    </CardTitle>
                    <div className={styles.subtitle}>
                        Please check your email address {formData.email} for instructions. 
                    </div>
                    </CardHeader>
                    
                     <CardContent className={styles.content}>
                        <form onSubmit={backToLogin} className={styles.form}>
                            <Button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                        >
                        {loading ? <div className={styles.loader}></div> : "Back to Login"}
                    </Button>
                        </form>
                        <div className={styles.backToLogin} onClick={() => setPasswordUpdated(true)}>
                        Resend Email
                    </div>
                    </CardContent>
                    
                    </>
                )}
                
            </Card>

        </div>
        </>
    );
}