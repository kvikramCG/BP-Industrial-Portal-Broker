export type DropdownOption = {
  id: string;
  label: string;
};

export type UsageSummaryData = {
  currentMonthUsage: number | null;
  currentMonthUnit: string | null;
  usageVsContracted: number | null;
  usedMwh: number | null;
  contractedMwh: number | null;
  peakDemand: number | null;
  peakDemandUnit: string | null;
  peakDemandDate: string | null;
  yoyChangePercent: number | null;
  yoyTrendText: string | null;
  availableCards: {
    currentMonthUsage: boolean;
    usageVsContracted: boolean;
    peakDemand: boolean;
    yoyChange: boolean;
  };
};

export type ContractSummaryData = {
  activeContract: number | null;
  totalMeter: number | null;
  totalContractVolume: number | null;
  totalContractVolumeUnit: string | null;
  expiringIn30Days: number | null;
  expiringContract: number | null;
  expiringContractDetail: string | null;
  availableCards: {
    activeContract: boolean;
    totalMeter: boolean;
    totalContractVolume: boolean;
    expiringIn30Days: boolean;
    expiringContract: boolean;
  };
};

const getApiBaseUrl = (): string => {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BP_API_BASE_URL;
  return (configured || "https://localhost:44374/api").replace(/\/$/, "");
};

const getSessionToken = (): string | null => {
  const envToken = process.env.NEXT_PUBLIC_API_AUTH_TOKEN;

  if (typeof window === "undefined") {
    return envToken || null;
  }

  const tokenKeys = [
    "authToken",
    "token",
    "jwtToken",
    "accessToken",
    "json_web_token",
  ];

  for (const key of tokenKeys) {
    const token = sessionStorage.getItem(key);
    if (token) {
      return token;
    }
  }

  return envToken || null;
};

const getConfiguredToken = (): string | null => {
  const configured = process.env.NEXT_PUBLIC_API_TOKEN;
  if (configured && configured.trim()) {
    return configured.trim();
  }

  return null;
};

const getAuthToken = (): string | null => {
  return getSessionToken() || getConfiguredToken();
};

class MissingAuthTokenError extends Error {
  constructor() {
    super("Missing auth token for homepage summary APIs.");
    this.name = "MissingAuthTokenError";
  }
}

const buildHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return token
    ? {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    : {
        "Content-Type": "application/json",
      };
};

const fetchJson = async (
  endpoint: string,
  query?: Record<string, string | number | undefined>
): Promise<unknown> => {
  if (!getAuthToken()) {
    throw new MissingAuthTokenError();
  }

  const baseUrl = getApiBaseUrl();
  const normalizedEndpoint = endpoint.replace(/^\//, "");
  const baseWithApi = /\/api$/i.test(baseUrl) ? baseUrl : `${baseUrl}/api`;
  const url = new URL(`${baseWithApi}/${normalizedEndpoint}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: buildHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed request for ${endpoint}: ${response.status}`);
  }

  return response.json();
};

const getFirstArray = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const objectPayload = payload as Record<string, unknown>;
  for (const value of Object.values(objectPayload)) {
    if (Array.isArray(value)) {
      return value;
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

const readNumber = (record: Record<string, unknown>, keys: string[]): number | null => {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null) {
      return toNumber(value, 0);
    }
  }

  return null;
};

const readString = (record: Record<string, unknown>, keys: string[]): string | null => {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null) {
      return toStringValue(value, "");
    }
  }

  return null;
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

const asRecord = (payload: unknown): Record<string, unknown> => {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  return payload as Record<string, unknown>;
};

const hasMeaningfulValue = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  return true;
};

const mapDropdown = (
  payload: unknown,
  idKeys: string[],
  labelKeys: string[]
): DropdownOption[] => {
  const rows = getFirstArray(payload);

  return rows
    .map((row, index) => {
      if (typeof row === "string" || typeof row === "number") {
        const value = String(row);
        return {
          id: value,
          label: value,
        };
      }

      if (!row || typeof row !== "object") {
        return null;
      }

      const record = row as Record<string, unknown>;
      const idValue = idKeys
        .map((key) => record[key])
        .find((value) => value !== undefined && value !== null);
      const labelValue = labelKeys
        .map((key) => record[key])
        .find((value) => value !== undefined && value !== null);

      const id = toStringValue(idValue, `option-${index + 1}`);
      const label = toStringValue(labelValue, id);

      return {
        id,
        label,
      };
    })
    .filter((item): item is DropdownOption => Boolean(item));
};

export const getMeterDropdown = async (): Promise<DropdownOption[]> => {
  const payload = await fetchJson("GetMeterDropdown");
  return mapDropdown(
    payload,
    ["meterId", "id", "meterNumber", "meterNo", "value"],
    ["meterNumber", "meterNo", "label", "name", "id", "value"]
  );
};

export const getContractDropdown = async (): Promise<DropdownOption[]> => {
  const payload = await fetchJson("GetContractDropdown");
  return mapDropdown(
    payload,
    ["contractId", "id", "contractNumber", "contractNo", "value"],
    ["contractNumber", "contractNo", "label", "name", "id", "value"]
  );
};

export const getMeterUsageSummary = async (meterId?: string): Promise<UsageSummaryData> => {
  const payload = asRecord(await fetchJson("GetMeterSummary", { meterId }));
  const currentMonthUsage = asRecord(payload.currentMonthUsage);
  const usageVsContracted = asRecord(payload.usageVsContracted);
  const peakDemand = asRecord(payload.peakDemand);
  const yoYChange = asRecord(payload.yoYChange);
  const yoYDirection = toStringValue(yoYChange.direction, "up").toLowerCase();
  const yoYRawPercent = readNumber(yoYChange, ["changePercent"])
    ?? readNumber(payload, ["yoyChangePercent", "yoyChange"])
    ?? null;
  const yoyChangePercent =
    yoYRawPercent === null
      ? null
      : yoYDirection === "down"
      ? -Math.abs(yoYRawPercent)
      : yoYRawPercent;
  const comparedMWh = readNumber(yoYChange, ["comparedMWh"]);
  const comparedYear = readNumber(yoYChange, ["comparedYear"]);

  return {
    currentMonthUsage:
      readNumber(currentMonthUsage, ["usageMWh", "usageMwh"]) ??
      readNumber(payload, ["currentMonthUsage", "monthUsage", "usageMwh", "totalUsage"]),
    currentMonthUnit: readString(payload, ["currentMonthUnit", "unit"]),
    usageVsContracted:
      readNumber(usageVsContracted, ["utilizedPercent"]) ??
      readNumber(payload, ["usageVsContracted", "utilizedPercentage", "contractUtilization"]),
    usedMwh:
      readNumber(usageVsContracted, ["usedMWh"]) ??
      readNumber(payload, ["usedMwh", "usedUsage", "actualUsage"]),
    contractedMwh:
      readNumber(usageVsContracted, ["contractedMWh"]) ??
      readNumber(payload, ["contractedMwh", "contractedUsage"]),
    peakDemand:
      readNumber(peakDemand, ["peakKW"]) ??
      readNumber(payload, ["peakDemand", "peakKw", "maxDemand"]),
    peakDemandUnit: readString(payload, ["peakDemandUnit", "peakUnit"]),
    peakDemandDate: readString(peakDemand, ["peakDate"]) ?? readString(payload, ["peakDemandDate", "peakDate"]),
    yoyChangePercent,
    yoyTrendText: toStringValue(
      payload.yoyTrendText ?? payload.trendText,
      comparedMWh !== null && comparedYear !== null ? `${comparedMWh} MWh vs ${comparedYear}` : ""
    ),
    availableCards: {
      currentMonthUsage: hasMeaningfulValue(payload.currentMonthUsage) || hasMeaningfulValue(payload.monthUsage) || hasMeaningfulValue(payload.usageMwh) || hasMeaningfulValue(payload.totalUsage),
      usageVsContracted: hasMeaningfulValue(payload.usageVsContracted) || hasMeaningfulValue(payload.utilizedPercentage) || hasMeaningfulValue(payload.contractUtilization),
      peakDemand: hasMeaningfulValue(payload.peakDemand) || hasMeaningfulValue(payload.peakKw) || hasMeaningfulValue(payload.maxDemand),
      yoyChange: hasMeaningfulValue(payload.yoYChange) || hasMeaningfulValue(payload.yoyChangePercent) || hasMeaningfulValue(payload.yoyChange),
    },
  };
};

export const getContractSummary = async (contractId?: string): Promise<ContractSummaryData> => {
  const payload = asRecord(await fetchJson("GetContractSummary", { contractId }));
  const activeContracts = asRecord(payload.activeContracts);
  const totalMeter = asRecord(payload.totalMeter);
  const totalContractVolume = asRecord(payload.totalContractVolume);
  const expiringIn30Days = asRecord(payload.expiringIn30Days);
  const expiringContract = asRecord(payload.expiringContract);

  return {
    activeContract:
      readNumber(activeContracts, ["count"]) ??
      readNumber(payload, ["activeContract", "activeContracts", "activeContractCount"]),
    totalMeter:
      readNumber(totalMeter, ["count"]) ??
      readNumber(payload, ["totalMeter", "totalMeters", "meterCount"]),
    totalContractVolume:
      readNumber(totalContractVolume, ["volumeMWh"]) ??
      readNumber(payload, ["totalContractVolume", "contractVolume", "totalVolume"]),
    totalContractVolumeUnit: readString(payload, ["totalContractVolumeUnit", "volumeUnit"]),
    expiringIn30Days:
      readNumber(expiringIn30Days, ["count"]) ??
      readNumber(payload, ["expiringIn30Days", "expiringSoonCount"]),
    expiringContract:
      readNumber(expiringContract, ["count"]) ??
      readNumber(payload, ["expiringContract", "expiringContracts", "expiringCount"]),
    expiringContractDetail:
      readString(expiringContract, ["daysLabel"]) ??
      readString(payload, ["expiringContractDetail", "expiringDetail"]),
    availableCards: {
      activeContract: hasMeaningfulValue(payload.activeContracts) || hasMeaningfulValue(payload.activeContract) || hasMeaningfulValue(payload.activeContractCount),
      totalMeter: hasMeaningfulValue(payload.totalMeter) || hasMeaningfulValue(payload.totalMeters) || hasMeaningfulValue(payload.meterCount),
      totalContractVolume: hasMeaningfulValue(payload.totalContractVolume) || hasMeaningfulValue(payload.contractVolume) || hasMeaningfulValue(payload.totalVolume),
      expiringIn30Days: hasMeaningfulValue(payload.expiringIn30Days) || hasMeaningfulValue(payload.expiringSoonCount),
      expiringContract: hasMeaningfulValue(payload.expiringContract) || hasMeaningfulValue(payload.expiringContracts) || hasMeaningfulValue(payload.expiringCount),
    },
  };
};
