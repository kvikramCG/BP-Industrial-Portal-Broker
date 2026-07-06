export type LoginPayload = {
  emailId: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  expiry: string;
  username: string;
  userId: number;
  role: string;
};

export type PortalType = "billing" | "broker";
