import {
	InvoiceHistoryRow,
	OutstandingInvoice,
	PaymentHistoryRow,
	SummaryMetric,
} from "@/app/components/bills-and-payments/types";

type ChargeBreakdown = {
	label: string;
	amount: number;
};

type MeterCharge = {
	meterId: string;
	usage: string;
	amount: number;
};

export type InvoiceDetailData = {
	invoiceId: string;
	invoiceDate: string;
	contractId: string;
	totalDue: string;
	dueDate?: string;
	pastDue?: string;
	status?: string;
	chargeBreakdown: ChargeBreakdown[];
	totalAmount: number;
	meterCharges: MeterCharge[];
	totalMeterCharges: number;
	columnDetails: Array<{ label: string; value: string }>;
};

export type MakePaymentPayload = {
	invoiceId: string;
	contractId: string;
	accountNumber: string;
	routingNumber: string;
};

const API_PROXY_BASE = "/api/billing";

/**
 * Read the access token stored by the login flow.
 * Returns an empty string when running server-side (SSR).
 */
const getAccessToken = (): string => {
	if (typeof window === "undefined") {
		return "";
	}
	return sessionStorage.getItem("accessToken") ?? "";
};

/**
 * Decode the JWT payload and return the expiry as a Date.
 * Returns null for non-JWT strings or malformed tokens.
 */
const parseTokenExpiry = (token: string): Date | null => {
	try {
		const parts = token.split(".");
		if (parts.length !== 3) {
			return null;
		}
		const payloadPart = parts[1];
		const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
		const paddingLength = (4 - (normalized.length % 4)) % 4;
		const padded = normalized + "=".repeat(paddingLength);
		const json = atob(padded);
		const payload = JSON.parse(json) as { exp?: number };
		if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
			return null;
		}
		return new Date(payload.exp * 1000);
	} catch {
		return null;
	}
};

/**
 * Returns true if the token is present and its expiry has already passed.
 */
const isTokenExpired = (token: string): boolean => {
	if (!token) {
		return true;
	}
	const expiresAt = parseTokenExpiry(token);
	if (!expiresAt) {
		return false; // non-JWT token — let the server decide
	}
	return Date.now() >= expiresAt.getTime();
};

/**
 * Redirect to the login page on the client side.
 */
const redirectToLogin = (): void => {
	if (typeof window !== "undefined") {
		sessionStorage.clear();
		window.location.replace("/auth/login");
	}
};

const buildHeaders = (): HeadersInit => {
	const token = getAccessToken();

	if (isTokenExpired(token)) {
		redirectToLogin();
		// Return minimal headers; the redirect will cancel any in-flight request.
		return { "Content-Type": "application/json" };
	}

	return {
		"Content-Type": "application/json",
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const buildApiUrl = (
	endpoint: string,
	query?: Record<string, string | number | undefined>
): string => {
	const baseUrl = API_PROXY_BASE.replace(/\/$/, "");
	const normalized = endpoint.replace(/^\//, "");
	const url = new URL(`${baseUrl}/${normalized}`, "http://localhost");

	if (query) {
		Object.entries(query).forEach(([key, value]) => {
			if (value !== undefined && value !== null && String(value).trim()) {
				url.searchParams.set(key, String(value));
			}
		});
	}

	return `${url.pathname}${url.search}`;
};

const requestJson = async <TResponse>(
	endpoint: string,
	init?: RequestInit,
	query?: Record<string, string | number | undefined>
): Promise<TResponse> => {
	const response = await fetch(buildApiUrl(endpoint, query), {
		...init,
		headers: {
			...buildHeaders(),
			...(init?.headers ?? {}),
		},
	});

	const rawBody = await response.text();

	if (!response.ok) {
		if (response.status === 401) {
			redirectToLogin();
			throw new Error("Unauthorized: session expired. Redirecting to login.");
		}

		const preview = rawBody.length > 500 ? `${rawBody.slice(0, 500)}...` : rawBody;
		throw new Error(`${endpoint} failed with status ${response.status}. Response: ${preview}`);
	}

	if (response.status === 204) {
		return {} as TResponse;
	}

	if (!rawBody.trim()) {
		return {} as TResponse;
	}

	try {
		return JSON.parse(rawBody) as TResponse;
	} catch {
		throw new Error(`${endpoint} returned non-JSON response.`);
	}
};

const asRecord = (value: unknown): Record<string, unknown> => {
	if (!value || typeof value !== "object") {
		return {};
	}

	return value as Record<string, unknown>;
};

const getFirstArray = (value: unknown): unknown[] => {
	if (Array.isArray(value)) {
		return value;
	}

	const record = asRecord(value);
	const knownArrayKeys = [
		"data",
		"items",
		"rows",
		"result",
		"results",
		"invoices",
		"payments",
		"invoiceHistory",
		"paymentHistory",
		"outstandingInvoices",
	];

	for (const key of knownArrayKeys) {
		const candidate = record[key];
		if (Array.isArray(candidate)) {
			return candidate;
		}
	}

	for (const candidate of Object.values(record)) {
		if (Array.isArray(candidate)) {
			return candidate;
		}
	}

	return [];
};

const toNumber = (value: unknown, fallback = 0): number => {
	if (typeof value === "number" && Number.isFinite(value)) {
		return value;
	}

	if (typeof value === "string") {
		const parsed = Number(value.replace(/[^0-9.-]/g, ""));
		if (Number.isFinite(parsed)) {
			return parsed;
		}
	}

	return fallback;
};

const toStringValue = (value: unknown, fallback = ""): string => {
	if (typeof value === "string") {
		return value;
	}

	if (typeof value === "number") {
		return String(value);
	}

	return fallback;
};

const readValue = (record: Record<string, unknown>, keys: string[]): unknown => {
	for (const key of keys) {
		const value = record[key];
		if (value !== undefined && value !== null) {
			return value;
		}
	}

	return undefined;
};

const readString = (record: Record<string, unknown>, keys: string[], fallback = ""): string => {
	return toStringValue(readValue(record, keys), fallback);
};

const readNumber = (record: Record<string, unknown>, keys: string[], fallback = 0): number => {
	return toNumber(readValue(record, keys), fallback);
};

const formatCurrency = (amount: number): string => {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(amount);
};

const formatDate = (value: string): string => {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return date.toLocaleDateString("en-US");
};

const formatStatus = (value: string): "DUE" | "OVERDUE" => {
	return value.toUpperCase().includes("OVER") ? "OVERDUE" : "DUE";
};

const buildFallbackChargeBreakdown = (totalAmount: number): ChargeBreakdown[] => {
	return [
		{ label: "Energy charge", amount: totalAmount * 0.72 },
		{ label: "Capacity charge", amount: totalAmount * 0.08 },
		{ label: "Renewable energy charge", amount: totalAmount * 0.04 },
		{ label: "Losses", amount: totalAmount * 0.03 },
		{ label: "Transmission charge", amount: totalAmount * 0.08 },
		{ label: "Taxes", amount: totalAmount * 0.05 },
	];
};

const buildFallbackMeterCharges = (totalAmount: number): MeterCharge[] => {
	return [
		{ meterId: "00313867", usage: "500 MWh", amount: totalAmount * 0.42 },
		{ meterId: "00313868", usage: "700 MWh", amount: totalAmount * 0.58 },
	];
};

export const getBillingSummary = async (): Promise<SummaryMetric[]> => {
	const payload = await requestJson<unknown>("GetBillingSummary", { method: "GET" });
	const rows = getFirstArray(payload);
	const summary = asRecord(rows[0] ?? payload);

	const currentBalance = readNumber(summary, ["currentBalance", "CurrentBalance", "balance"]);
	const invoicedAmount = readNumber(summary, ["invoicedAmount", "InvoicedAmount", "totalInvoiced"]);
	const openInvoice = readNumber(summary, ["openInvoice", "openInvoices", "OpenInvoice", "openCount"]);
	const overdue = readNumber(summary, ["overdue", "Overdue", "overdueInvoice", "overdueCount"]);

	return [
		{ label: "Current Balance", value: formatCurrency(currentBalance) },
		{ label: "Invoiced Amount", value: formatCurrency(invoicedAmount) },
		{ label: "Open Invoice", value: String(openInvoice) },
		{ label: "Overdue", value: String(overdue) },
	];
};

export const getOutstandingInvoices = async (): Promise<OutstandingInvoice[]> => {
	const payload = await requestJson<unknown>("GetOutstandingInvoices", { method: "GET" });
	const rows = getFirstArray(payload);

	return rows.map((row, index) => {
		const record = asRecord(row);
		const amount = readNumber(record, ["totalDue", "amount", "TotalDue", "Amount"]);
		const dueDate = readString(record, ["dueDate", "DueDate", "date", "Date"], "N/A");
		const status = formatStatus(readString(record, ["status", "Status"], "DUE"));

		return {
			invoiceId: readString(record, ["invoiceId", "invoiceNumber", "InvoiceId", "InvoiceNumber"], `INV-${index + 1}`),
			contractId: readString(record, ["contractId", "contractNumber", "ContractId", "ContractNumber"], "-"),
			totalDue: formatCurrency(amount),
			dueDate: formatDate(dueDate),
			status,
		};
	});
};

export const getInvoiceHistory = async (): Promise<InvoiceHistoryRow[]> => {
	const payload = await requestJson<unknown>("GetInvoiceHistory", { method: "GET" });
	const rows = getFirstArray(payload);

	return rows.map((row, index) => {
		const record = asRecord(row);
		const totalDue = readNumber(record, ["totalDue", "amount", "TotalDue", "Amount"]);
		const pastDue = readNumber(record, ["pastDue", "PastDue", "pastDueAmount"]);

		return {
			invoiceId: readString(record, ["invoiceId", "invoiceNumber", "InvoiceId", "InvoiceNumber"], `INVH-${index + 1}`),
			contractId: readString(record, ["contractId", "contractNumber", "ContractId", "ContractNumber"], "-"),
			date: formatDate(readString(record, ["date", "invoiceDate", "Date", "InvoiceDate"], "N/A")),
			totalDue: formatCurrency(totalDue),
			pastDue: formatCurrency(pastDue),
		};
	});
};

export const getPaymentHistory = async (): Promise<PaymentHistoryRow[]> => {
	const payload = await requestJson<unknown>("GetPaymentHistory", { method: "GET" });
	const rows = getFirstArray(payload);

	return rows.map((row, index) => {
		const record = asRecord(row);
		const amount = readNumber(record, ["amount", "Amount", "paymentAmount"]);

		return {
			paymentId: readString(record, ["paymentId", "PaymentId"], `PAY-${index + 1}`),
			invoiceId: readString(record, ["invoiceId", "invoiceNumber", "InvoiceId", "InvoiceNumber"], "-"),
			contractId: readString(record, ["contractId", "contractNumber", "ContractId", "ContractNumber"], "-"),
			date: formatDate(readString(record, ["date", "paymentDate", "Date", "PaymentDate"], "N/A")),
			type: readString(record, ["type", "paymentType", "Type", "PaymentType"], "ACH"),
			amount: formatCurrency(amount),
		};
	});
};

export const getInvoiceDetail = async (invoiceId: string): Promise<InvoiceDetailData> => {
	const payload = await requestJson<unknown>("GetInvoiceDetail", { method: "GET" }, { invoiceId });
	const details = asRecord(payload);

	// The API returns chargeBreakdown as a named-field object, not an array.
	// e.g. { energyCharge, capacityCharge, renewableEnergyCharge, losses, transmissionCharge, taxes, total }
	const rawChargeBreakdown = readValue(details, ["chargeBreakdown", "ChargeBreakdown"]);
	const chargeBreakdownObj = asRecord(rawChargeBreakdown);
	const chargeRows = getFirstArray(rawChargeBreakdown);

	// totalAmount lives inside chargeBreakdown.total in the actual API response.
	const totalAmount =
		"total" in chargeBreakdownObj || "Total" in chargeBreakdownObj
			? toNumber(chargeBreakdownObj["total"] ?? chargeBreakdownObj["Total"])
			: readNumber(details, ["totalAmount", "totalDue", "TotalAmount", "TotalDue"]);

	const meterRows = getFirstArray(readValue(details, ["meterCharges", "MeterCharges"]));

	let chargeBreakdown: ChargeBreakdown[];
	if (chargeRows.length > 0) {
		// Future-compatible: array of { label, amount } objects
		chargeBreakdown = chargeRows.map((row, index) => {
			const record = asRecord(row);
			return {
				label: readString(record, ["label", "name", "Label", "Name"], `Charge ${index + 1}`),
				amount: readNumber(record, ["amount", "Amount"]),
			};
		});
	} else if (Object.keys(chargeBreakdownObj).length > 0) {
		// Named-field object format — current API response structure
		chargeBreakdown = [
			{ label: "Energy charge", amount: toNumber(chargeBreakdownObj["energyCharge"] ?? chargeBreakdownObj["EnergyCharge"]) },
			{ label: "Capacity charge", amount: toNumber(chargeBreakdownObj["capacityCharge"] ?? chargeBreakdownObj["CapacityCharge"]) },
			{ label: "Renewable energy charge", amount: toNumber(chargeBreakdownObj["renewableEnergyCharge"] ?? chargeBreakdownObj["RenewableEnergyCharge"]) },
			{ label: "Losses", amount: toNumber(chargeBreakdownObj["losses"] ?? chargeBreakdownObj["Losses"]) },
			{ label: "Transmission charge", amount: toNumber(chargeBreakdownObj["transmissionCharge"] ?? chargeBreakdownObj["TransmissionCharge"]) },
			{ label: "Taxes", amount: toNumber(chargeBreakdownObj["taxes"] ?? chargeBreakdownObj["Taxes"]) },
		];
	} else {
		chargeBreakdown = buildFallbackChargeBreakdown(totalAmount);
	}

	const meterCharges =
		meterRows.length > 0
			? meterRows.map((row, index) => {
					const record = asRecord(row);
					return {
						meterId: readString(record, ["meterId", "MeterId"], `METER-${index + 1}`),
						usage: readString(record, ["usage", "Usage"], "-"),
						amount: readNumber(record, ["amount", "Amount"]),
					};
				})
			: buildFallbackMeterCharges(totalAmount);

	const totalMeterCharges = meterCharges.reduce((sum, item) => sum + item.amount, 0);
	const contractId = readString(details, ["contractId", "contractNumber", "ContractId"], "-");
	const totalDueText = formatCurrency(readNumber(details, ["totalDue", "amount", "TotalDue", "Amount"], totalAmount));
	const invoiceDate = formatDate(readString(details, ["invoiceDate", "date", "InvoiceDate", "Date"], "N/A"));
	const dueDate = readString(details, ["dueDate", "DueDate"], "");
	const status = readString(details, ["status", "Status"], "");
	const pastDueValue = readNumber(details, ["pastDue", "PastDue"], 0);

	const columnDetails: Array<{ label: string; value: string }> = [
		{ label: "Invoice ID", value: invoiceId },
		{ label: "Contract ID", value: contractId },
		{ label: "Total Due", value: totalDueText },
	];

	if (dueDate) {
		columnDetails.push({ label: "Due Date", value: formatDate(dueDate) });
	}

	if (status) {
		columnDetails.push({ label: "Status", value: status });
	}

	if (pastDueValue) {
		columnDetails.push({ label: "Past Due", value: formatCurrency(pastDueValue) });
	}

	return {
		invoiceId,
		invoiceDate,
		contractId,
		totalDue: totalDueText,
		dueDate: dueDate ? formatDate(dueDate) : undefined,
		pastDue: pastDueValue ? formatCurrency(pastDueValue) : undefined,
		status: status || undefined,
		chargeBreakdown,
		totalAmount,
		meterCharges,
		totalMeterCharges,
		columnDetails,
	};
};

export const makePayment = async (payload: MakePaymentPayload): Promise<void> => {
	await requestJson<unknown>("MakePayment", {
		method: "POST",
		body: JSON.stringify(payload),
	});
};
