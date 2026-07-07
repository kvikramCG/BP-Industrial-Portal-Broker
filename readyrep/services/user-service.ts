export type PersonalInfo = {
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

export type AddressInfo = {
  billingAddress: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

export type PasswordInfo = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type UserProfile = {
  userId: number;
  personalInfo: PersonalInfo;
  addressInfo: AddressInfo;
};

export type UpdateUserInfoPayload = {
  userId: number;
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
};

export type UpdateAddressPayload = {
  userId: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

export type ChangePasswordPayload = {
  userId: number;
  oldPassword: string;
  newPassword: string;
};

type ApiUserResponse = {
  userId: number;
  name: string;
  emailId: string;
  contactNumber: string;
  primaryBusinessNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
};

const API_BASE_URL = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

const DEFAULT_BILLING_LABEL = "Billing address";

const getToken = (): string => {
  if (typeof window === "undefined") {
    return "";
  }
  // Login stores the token under "accessToken" (set by login-form.tsx).
  return sessionStorage.getItem("accessToken") ?? "";
};

const getSessionUserId = (): number => {
  if (typeof window === "undefined") {
    return 1;
  }
  // Login stores the user id under "userId" (set by login-form.tsx).
  const rawUserId = sessionStorage.getItem("userId") ?? "1";
  const parsed = Number(rawUserId);
  return Number.isNaN(parsed) ? 1 : parsed;
};

const toUserProfile = (apiData: ApiUserResponse): UserProfile => ({
  userId: apiData.userId,
  personalInfo: {
    name: apiData.name,
    emailId: apiData.emailId,
    contactNumber: apiData.contactNumber,
    primaryBusinessNumber: apiData.primaryBusinessNumber,
  },
  addressInfo: {
    billingAddress: DEFAULT_BILLING_LABEL,
    addressLine1: apiData.address1,
    addressLine2: apiData.address2,
    city: apiData.city,
    state: apiData.state,
    zipCode: apiData.zipcode,
    country: apiData.country,
  },
});

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { message?: string; error?: string };
    return body.message ?? body.error ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
};

const requestJson = async <TResponse>(
  url: string,
  options: RequestInit = {},
): Promise<TResponse> => {
  const token = getToken();

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new Error(message);
  }

  return (await response.json()) as TResponse;
};

export const getUserInfo = async (userId?: number): Promise<UserProfile> => {
  try {
    const resolvedUserId = userId ?? getSessionUserId();
    const apiData = await requestJson<ApiUserResponse>(
      `${API_BASE_URL}/api/GetUserDetailById?id=${resolvedUserId}`,
      { method: "GET" },
    );

    return toUserProfile(apiData);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Failed to fetch user info");
  }
};

export const updateUserInfo = async (data: UpdateUserInfoPayload): Promise<PersonalInfo> => {
  try {
    await requestJson<unknown>(`${API_BASE_URL}/api/UpdateUserDetail`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    return {
      name: data.name,
      emailId: data.emailId,
      contactNumber: data.contactNumber,
      primaryBusinessNumber: data.primaryBusinessNumber,
    };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Failed to update user information");
  }
};

export const updateAddress = async (data: UpdateAddressPayload): Promise<AddressInfo> => {
  try {
    await requestJson<unknown>(`${API_BASE_URL}/api/UpdateUserAddress`, {
      method: "POST",
      body: JSON.stringify({
        userId: data.userId,
        address1: data.addressLine1,
        address2: data.addressLine2,
        city: data.city,
        state: data.state,
        zipcode: data.zipCode,
        country: data.country,
      }),
    });

    return {
      billingAddress: DEFAULT_BILLING_LABEL,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      country: data.country,
    };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Failed to update address");
  }
};

export const changePassword = async (data: ChangePasswordPayload): Promise<{ message: string }> => {
  try {
    return await requestJson<{ message: string }>(`${API_BASE_URL}/api/ChangePassword`, {
      method: "POST",
      body: JSON.stringify({
        UserId: data.userId,
        OldPassword: data.oldPassword,
        NewPassword: data.newPassword,
      }),
    });
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Failed to change password");
  }
};
