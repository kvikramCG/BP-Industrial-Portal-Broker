"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import logo from "./logo.png";
import styles from "../../styles/forgotpassword-page.module.css";
import { forgotPassword } from "@/services/account-recovery-service";

export default function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const router = useRouter();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const trimmed = email.trim();
		if (!trimmed) {
			setError("Email is required");
			return;
		}

		const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailPattern.test(trimmed)) {
			setError("Please enter a valid email address");
			return;
		}

		setError("");
		setLoading(true);

		try {
			await forgotPassword({ EmailId: trimmed });
		} catch (err) {
			if (axios.isAxiosError(err) && err.response?.data?.message) {
				setError(err.response.data.message);
			}
			// Proceed regardless to avoid email enumeration
		} finally {
			setLoading(false);
		}

		router.push(`/auth/check-email?email=${encodeURIComponent(trimmed)}`);
	};

	return (
		<main className={styles.page}>
			<section className={styles.card}>
				<div className={styles.brandWrap}>
					<Image
						src={logo}
						alt="bp logo"
						width={56}
						height={74}
						className={styles.logo}
						priority
					/>
				</div>

				<h1 className={styles.title}>Forgot Password?</h1>
				<p className={styles.subtitle}>
					Enter the email address associated with your account.
					<br />
					We&apos;ll send you a link to reset your password.
				</p>

				<form className={styles.form} onSubmit={handleSubmit} noValidate>
					<label htmlFor="forgot-email" className={styles.label}>
						Email
					</label>
					<input
						id="forgot-email"
						name="email"
						type="email"
						required
						value={email}
						onChange={(e) => {
							setEmail(e.target.value);
							if (error) {
								setError("");
							}
						}}
						className={`${styles.input} ${error ? styles.inputError : ""}`}
					/>

					{error ? <p className={styles.error}>{error}</p> : null}

					<div className={styles.actionsGroup}>
						<button
							type="submit"
							className={styles.submitBtn}
							disabled={loading}
						>
							{loading ? "Sending…" : "Send Reset Link"}
						</button>

						<Link href="/auth/login" className={styles.backLink}>
							Back to Sign In
						</Link>
					</div>
				</form>

				<div className={styles.helpCard}>
					<p className={styles.helpTitle}>Can&apos;t remember your User ID?</p>
					<p className={styles.helpText}>Find your account using your Email.</p>
					<button
						type="button"
						className={styles.helpLink}
						onClick={() => router.push("/auth/find-user-id")}
					>
						<span className={styles.helpLinkText}>Find User ID</span>
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
							aria-hidden="true"
							className={styles.chevron}
						>
							<path
								d="M6 12L10 8L6 4"
								stroke="#007F00"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</button>
				</div>
			</section>
		</main>
	);
}
