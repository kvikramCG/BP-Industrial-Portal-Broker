export type LoginPayload = {
  emailId: string;
  password: string;
  isBroker: boolean;
};

export type LoginResponse = {
  token: string;
  expiry: string;
  username: string;
  userId: number;
  role: string;
};

export type CreateAccountPayload = {
  name: string;
  emailId: string;
  password: string;
  contactNumber: string;
  primaryBusinessNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  isBroker: boolean;
};

export type PortalType = "billing" | "broker";
