const API_PROXY_BASE = "/api/renewals";

// ── Types ──────────────────────────────────────────────────────────────────────

export type RenewalSummary = {
  activeContracts: number;
  expiringIn60Days: number;
  openQuoteRequests: number;
  quotesApproved: number;
};

export type RenewalContract = {
  contractId: string;
  serviceAddress: string;
  contractStatus: string;
  currentPlan: number;
  endDate: string;
  daysRemaining: number;
  lastQuoteStatus: string;
};

export type RenewalQuote = {
  quoteId: string;
  requestedOn: string;
  requestedPlan: string;
  termLength: number;
  quotedPrice: number;
  status: string;
  sentOn: string;
};

export type RenewalQuoteDetail = {
  quoteId: string;
  requestedOn: string;
  companyName: string;
  contractId: string;
  serviceAddress: string;
  productType: string;
  contactTerm: string;
  meterCount: number;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  planTermMonths: number;
  quotedPrice: number;
  rateType: string;
  baseCharge: number;
  baseChargeUnit: string;
  brokerMargin: number;
  finalRate: number;
  quoteValidTill: string;
};

// ── Helpers ────────────────────────────────────────────────────────────────────

const getAccessToken = (): string => {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem("accessToken") ?? "";
};

const parseTokenExpiry = (token: string): Date | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) return null;
    return new Date(payload.exp * 1000);
  } catch {
    return null;
  }
};

const isTokenExpired = (token: string): boolean => {
  if (!token) return true;
  const expiresAt = parseTokenExpiry(token);
  if (!expiresAt) return false;
  return Date.now() >= expiresAt.getTime();
};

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
    return { "Content-Type": "application/json" };
  }
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const buildUrl = (
  endpoint: string,
  query?: Record<string, string | number | undefined>
): string => {
  const base = API_PROXY_BASE.replace(/\/$/, "");
  const normalized = endpoint.replace(/^\//, "");
  const url = new URL(`${base}/${normalized}`, "http://localhost");
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim()) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return `${url.pathname}${url.search}`;
};

const requestJson = async <T>(
  endpoint: string,
  query?: Record<string, string | number | undefined>
): Promise<T> => {
  const response = await fetch(buildUrl(endpoint, query), {
    method: "GET",
    headers: buildHeaders(),
  });

  const rawBody = await response.text();

  if (!response.ok) {
    if (response.status === 401) {
      redirectToLogin();
      throw new Error("Unauthorized: session expired.");
    }
    throw new Error(
      `${endpoint} failed with status ${response.status}. ${rawBody.slice(0, 300)}`
    );
  }

  if (!rawBody.trim()) return {} as T;
  return JSON.parse(rawBody) as T;
};

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[^0-9.-]/g, ""));
    if (Number.isFinite(n)) return n;
  }
  return fallback;
};

const toStr = (v: unknown, fallback = ""): string => {
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  return fallback;
};

const asRec = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};

// ── Public API Functions ────────────────────────────────────────────────────────

export const getRenewalSummary = async (): Promise<RenewalSummary> => {
  const raw = await requestJson<unknown>("GetRenewalSummary");
  const rec = asRec(raw);
  return {
    activeContracts: toNum(rec.activeContracts ?? rec.ActiveContracts),
    expiringIn60Days: toNum(rec.expiringIn60Days ?? rec.ExpiringIn60Days),
    openQuoteRequests: toNum(rec.openQuoteRequests ?? rec.OpenQuoteRequests),
    quotesApproved: toNum(rec.quotesApproved ?? rec.QuotesApproved),
  };
};

export const getRenewalContracts = async (): Promise<RenewalContract[]> => {
  const raw = await requestJson<unknown>("GetRenewalContracts");
  const rec = asRec(raw);
  const rows: unknown[] = Array.isArray(raw)
    ? raw
    : Array.isArray(rec.contracts)
    ? (rec.contracts as unknown[])
    : [];

  return rows.map((item) => {
    const r = asRec(item);
    return {
      contractId: toStr(r.contractId ?? r.ContractId),
      serviceAddress: toStr(r.serviceAddress ?? r.ServiceAddress),
      contractStatus: toStr(r.contractStatus ?? r.ContractStatus, "ACTIVE"),
      currentPlan: toNum(r.currentPlan ?? r.CurrentPlan),
      endDate: toStr(r.endDate ?? r.EndDate),
      daysRemaining: toNum(r.daysRemaining ?? r.DaysRemaining),
      lastQuoteStatus: toStr(r.lastQuoteStatus ?? r.LastQuoteStatus),
    };
  });
};

export const getRenewalAddresses = async (): Promise<string[]> => {
  const raw = await requestJson<unknown>("GetRenewalAddressDD");
  if (Array.isArray(raw)) return raw.map((v) => toStr(v)).filter(Boolean);
  return [];
};

export const getQuoteDetail = async (
  quoteId: string
): Promise<RenewalQuoteDetail> => {
  const raw = await requestJson<unknown>("GetRenewalQuoteDetail", { quoteId });
  const r = asRec(raw);
  return {
    quoteId:       toStr(r.quoteId       ?? r.QuoteId),
    requestedOn:   toStr(r.requestedOn   ?? r.RequestedOn),
    companyName:   toStr(r.companyName   ?? r.CompanyName),
    contractId:    toStr(r.contractId    ?? r.ContractId),
    serviceAddress:toStr(r.serviceAddress?? r.ServiceAddress),
    productType:   toStr(r.productType   ?? r.ProductType),
    contactTerm:   toStr(r.contactTerm   ?? r.ContactTerm),
    meterCount:    toNum(r.meterCount    ?? r.MeterCount),
    startDate:     toStr(r.startDate     ?? r.StartDate),
    endDate:       toStr(r.endDate       ?? r.EndDate),
    daysRemaining: toNum(r.daysRemaining ?? r.DaysRemaining),
    planTermMonths:toNum(r.planTermMonths ?? r.PlanTermMonths),
    quotedPrice:   toNum(r.quotedPrice   ?? r.QuotedPrice),
    rateType:      toStr(r.rateType      ?? r.RateType),
    baseCharge:    toNum(r.baseCharge    ?? r.BaseCharge),
    baseChargeUnit:toStr(r.baseChargeUnit ?? r.BaseChargeUnit, "month"),
    brokerMargin:  toNum(r.brokerMargin  ?? r.BrokerMargin),
    finalRate:     toNum(r.finalRate     ?? r.FinalRate),
    quoteValidTill:toStr(r.quoteValidTill ?? r.QuoteValidTill),
  };
};

export const getQuotesByContractId = async (
  contractId: string
): Promise<RenewalQuote[]> => {
  const raw = await requestJson<unknown>("GetQuoteByContractID", { contractId });
  const rec = asRec(raw);
  const rows: unknown[] = Array.isArray(raw)
    ? raw
    : Array.isArray(rec.quotes)
    ? (rec.quotes as unknown[])
    : [];

  return rows.map((item) => {
    const r = asRec(item);
    return {
      quoteId: toStr(r.quoteId ?? r.QuoteId),
      requestedOn: toStr(r.requestedOn ?? r.RequestedOn),
      requestedPlan: toStr(r.requestedPlan ?? r.RequestedPlan),
      termLength: toNum(r.termLength ?? r.TermLength),
      quotedPrice: toNum(r.quotedPrice ?? r.QuotedPrice),
      status: toStr(r.status ?? r.Status),
      sentOn: toStr(r.sentOn ?? r.SentOn, "-"),
    };
  });
};
