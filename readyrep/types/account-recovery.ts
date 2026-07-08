// ── Request types ──────────────────────────────────────────────────────────

export type ForgotPasswordRequest = {
  EmailId: string;
};

export type ResendForgotPasswordRequest = {
  EmailId: string;
};

export type ResetPasswordRequest = {
  Token: string;
  NewPassword: string;
  ConfirmPassword: string;
};

export type FindUserIdRequest = {
  EmailId: string;
};

export type VerifyCodeRequest = {
  EmailId: string;
  Code: string;
};

// ── Response types ─────────────────────────────────────────────────────────

export type AccountRecoveryResponse = {
  message?: string;
  success?: boolean;
};

export type FindUserIdResponse = {
  message?: string;
  success?: boolean;
};

export type VerifyCodeResponse = {
  userId?: string;
  message?: string;
  success?: boolean;
};
