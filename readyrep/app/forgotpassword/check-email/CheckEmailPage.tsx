"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import logo from "../logo.png";
import styles from "../../../styles/check-email.module.css";
import { resendForgotPassword } from "@/services/account-recovery-service";

type ResendStatus = "idle" | "loading" | "success" | "error";

export default function CheckEmailPage() {
	const searchParams = useSearchParams();
	const email = searchParams.get("email") ?? "";
	const router = useRouter();

	const [resendStatus, setResendStatus] = useState<ResendStatus>("idle");
	const [resendMessage, setResendMessage] = useState("");
	const [showResetAlert, setShowResetAlert] = useState(false);

	const handleResend = async () => {
		if (resendStatus === "loading") return;

		setResendStatus("loading");
		setResendMessage("");

		try {
			await resendForgotPassword({ EmailId: email });
			setResendStatus("success");
			setResendMessage("Email resent successfully. Please check your inbox.");
			setTimeout(() => {
				setShowResetAlert(true);
			}, 1000);
		} catch (err) {
			setResendStatus("error");
			if (axios.isAxiosError(err) && err.response?.data?.message) {
				setResendMessage(err.response.data.message);
			} else {
				setResendMessage("Failed to resend email. Please try again.");
			}
		}
	};

	return (
		<main className={styles.page}>
			<section
				className={styles.card}
				role="main"
				aria-labelledby="check-email-heading"
			>
				{/* Top group — Figma frame: 362 × 213.82, gap 24 */}
				<div className={styles.topGroup}>
					{/* Logo */}
					<div className={styles.brandWrap}>
						<Image
							src={logo}
							alt="bp logo"
							width={56}
							height={73.81818389892578}
							className={styles.logo}
							priority
						/>
					</div>

					{/* Text group — Figma frame: 362 × 116, gap 4 */}
					<div className={styles.textGroup}>
						{/* Title — Figma: 362 × 40 */}
						<h1 id="check-email-heading" className={styles.title}>
							Check Your Email
						</h1>
						{/* Description group — Figma: 362 × 72 */}
						<div className={styles.descGroup}>
							<p className={styles.description}>
								We&apos;ve sent password reset instructions to
							</p>
							{email ? (
								<p className={styles.emailDisplay}>{email}</p>
							) : (
								<p className={styles.emailPlaceholder}>your email address</p>
							)}
							<p className={styles.helperText}>Please check your inbox</p>
						</div>
					</div>
				</div>

				{/* Toast / status message */}
				{resendStatus === "success" && (
					<p className={styles.toastSuccess} role="status" aria-live="polite">
						{resendMessage}
					</p>
				)}
				{resendStatus === "error" && (
					<p className={styles.toastError} role="alert" aria-live="assertive">
						{resendMessage}
					</p>
				)}
				{/* Reset Alert — shown after Resend Email click */}
				{showResetAlert && (
					<div
						className={styles.resetAlert}
						role="alert"
						aria-live="polite"
					>
						<p className={styles.resetAlertTitle}>Password Reset Link Sent</p>
						<p className={styles.resetAlertMessage}>
							If you are unable to find the email, you can continue using the reset password link below.
						</p>
						<button
							type="button"
							className={styles.resetAlertLink}
							onClick={() =>
								router.push(
									`/auth/reset-password?email=${encodeURIComponent(email)}`
								)
							}
						>
							Click here to reset your password
						</button>
					</div>
				)}
				{/* Didn’t receive — Figma: direct card child, 448 × 19 */}
				<p className={styles.resendPrompt}>Didn&apos;t receive the email?</p>

				{/* Actions group — Figma: 362 × 127, gap 32 */}
				<div className={styles.actionsGroup}>
					<button
						type="button"
						className={styles.resendBtn}
						onClick={handleResend}
						disabled={resendStatus === "loading"}
						aria-label="Resend password reset email"
					>
						{resendStatus === "loading" ? "Sending…" : "Resend Email"}
					</button>

					<Link
						href="/auth/login"
						className={styles.backLink}
						aria-label="Back to Sign In page"
					>
						Back to Sign In
					</Link>
				</div>
			</section>
		</main>
	);
}
