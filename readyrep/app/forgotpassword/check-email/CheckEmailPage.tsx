"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import logo from "../logo.png";
import styles from "../../../styles/check-email.module.css";
import { resendForgotPassword } from "@/services/account-recovery-service";

export default function CheckEmailPage() {
	const searchParams = useSearchParams();
	const email = searchParams.get("email") ?? "";

	const [resendLoading, setResendLoading] = useState(false);

	const handleResend = async () => {
		if (resendLoading) return;

		setResendLoading(true);
		try {
			await resendForgotPassword({ EmailId: email });
		} catch {
			// Silent — keep user on page regardless of outcome
		} finally {
			setResendLoading(false);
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

				{/* Didn't receive — Figma: direct card child, 448 × 19 */}
				<p className={styles.resendPrompt}>Didn&apos;t receive the email?</p>

				{/* Actions group — Figma: 362 × 127, gap 32 */}
				<div className={styles.actionsGroup}>
					<button
						type="button"
						className={styles.resendBtn}
						onClick={handleResend}
						disabled={resendLoading}
						aria-label="Resend password reset email"
					>
						{resendLoading ? "Sending…" : "Resend Email"}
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