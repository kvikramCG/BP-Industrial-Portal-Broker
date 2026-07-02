"use client";

import { FormEvent, useState } from "react";
import styles from "@/styles/bills-payments.module.css";

type PaymentModalProps = {
	isOpen: boolean;
	invoiceId: string;
	contractId: string;
	totalDue: string;
	dueDate: string;
	onSubmit: (payload: {
		invoiceId: string;
		contractId: string;
		accountNumber: string;
		routingNumber: string;
	}) => Promise<void>;
	isSubmitting?: boolean;
	submitError?: string;
	onClose: () => void;
};

export const PaymentModal = ({
	isOpen,
	invoiceId,
	contractId,
	totalDue,
	dueDate,
	onSubmit,
	isSubmitting = false,
	submitError,
	onClose,
}: PaymentModalProps) => {
	const [accountNumber, setAccountNumber] = useState("");
	const [routingNumber, setRoutingNumber] = useState("");
	const [accountError, setAccountError] = useState("");
	const [routingError, setRoutingError] = useState("");

	if (!isOpen) return null;

	const resetAndClose = () => {
		setAccountNumber("");
		setRoutingNumber("");
		setAccountError("");
		setRoutingError("");
		onClose();
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		let hasError = false;
		const accountTrimmed = accountNumber.trim();
		const routingTrimmed = routingNumber.trim();

		if (!accountTrimmed) {
			setAccountError("Account Number is required");
			hasError = true;
		} else if (!/^\d{6,20}$/.test(accountTrimmed)) {
			setAccountError("Account Number must be 6-20 digits");
			hasError = true;
		} else {
			setAccountError("");
		}

		if (!routingTrimmed) {
			setRoutingError("Routing Number is required");
			hasError = true;
		} else if (!/^\d{9}$/.test(routingTrimmed)) {
			setRoutingError("Routing Number must be exactly 9 digits");
			hasError = true;
		} else {
			setRoutingError("");
		}

		if (hasError) {
			return;
		}

		await onSubmit({
			invoiceId,
			contractId,
			accountNumber: accountTrimmed,
			routingNumber: routingTrimmed,
		});
	};

	return (
		<div className={styles.invoiceModalOverlay} onClick={isSubmitting ? undefined : resetAndClose}>
			<div className={styles.paymentModal} onClick={(e) => e.stopPropagation()}>
				<div className={styles.modalHeader}>
					<h2 className={styles.modalHeaderTitle}>Make Payment</h2>
					<button
						className={styles.modalCloseBtn}
						onClick={resetAndClose}
						aria-label="Close payment modal"
						type="button"
						disabled={isSubmitting}
					>
						x
					</button>
				</div>

				<form className={styles.paymentBody} onSubmit={handleSubmit} noValidate>
					<div className={styles.paymentSummary}>
						<p><strong>Invoice ID:</strong> {invoiceId}</p>
						<p><strong>Contract ID:</strong> {contractId}</p>
						<p><strong>Total Due:</strong> {totalDue}</p>
						<p><strong>Due Date:</strong> {dueDate}</p>
					</div>

					<div className={styles.paymentFieldGroup}>
						<label htmlFor="account-number" className={styles.paymentLabel}>
							Account Number
						</label>
						<input
							id="account-number"
							name="accountNumber"
							value={accountNumber}
							onChange={(e) => {
								setAccountNumber(e.target.value);
								if (accountError) {
									setAccountError("");
								}
							}}
							className={`${styles.paymentInput} ${accountError ? styles.paymentInputError : ""}`}
							placeholder="Enter account number"
							inputMode="numeric"
							type="text"
						/>
						{accountError ? <p className={styles.paymentError}>{accountError}</p> : null}
					</div>

					<div className={styles.paymentFieldGroup}>
						<label htmlFor="routing-number" className={styles.paymentLabel}>
							Routing Number
						</label>
						<input
							id="routing-number"
							name="routingNumber"
							value={routingNumber}
							onChange={(e) => {
								setRoutingNumber(e.target.value);
								if (routingError) {
									setRoutingError("");
								}
							}}
							className={`${styles.paymentInput} ${routingError ? styles.paymentInputError : ""}`}
							placeholder="Enter routing number"
							inputMode="numeric"
							type="text"
						/>
						{routingError ? <p className={styles.paymentError}>{routingError}</p> : null}
					</div>

					{submitError ? <p className={styles.paymentError}>{submitError}</p> : null}

					<div className={styles.modalFooter}>
						<div className={styles.buttonStack}>
							<button type="button" className={styles.buttonClose} onClick={resetAndClose} disabled={isSubmitting}>
								Cancel
							</button>
							<button type="submit" className={styles.buttonDownload} disabled={isSubmitting}>
								{isSubmitting ? "Processing..." : "Submit Payment"}
							</button>
						</div>
					</div>
				</form>
			</div>
		</div>
	);
};

export default PaymentModal;
