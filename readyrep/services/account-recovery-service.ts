import axios from "axios";
import type {
  ForgotPasswordRequest,
  ResendForgotPasswordRequest,
  ResetPasswordRequest,
  FindUserIdRequest,
  VerifyCodeRequest,
  AccountRecoveryResponse,
  FindUserIdResponse,
  VerifyCodeResponse,
} from "@/types/account-recovery";

const API_BASE_URL =
  "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

export async function forgotPassword(
  payload: ForgotPasswordRequest
): Promise<AccountRecoveryResponse> {
  const response = await axios.post<AccountRecoveryResponse>(
    `${API_BASE_URL}/api/ForgotPassword`,
    payload
  );
  return response.data;
}

export async function resendForgotPassword(
  payload: ResendForgotPasswordRequest
): Promise<AccountRecoveryResponse> {
  const response = await axios.post<AccountRecoveryResponse>(
    `${API_BASE_URL}/api/ResendForgotPassword`,
    payload
  );
  return response.data;
}

export async function resetPassword(
  payload: ResetPasswordRequest
): Promise<AccountRecoveryResponse> {
  const response = await axios.post<AccountRecoveryResponse>(
    `${API_BASE_URL}/api/ResetPassword`,
    payload
  );
  return response.data;
}

export async function findUserId(
  payload: FindUserIdRequest
): Promise<FindUserIdResponse> {
  const response = await axios.post<FindUserIdResponse>(
    `${API_BASE_URL}/api/FindUserId`,
    payload
  );
  return response.data;
}

export async function verifyCode(
  payload: VerifyCodeRequest
): Promise<VerifyCodeResponse> {
  const response = await axios.post<VerifyCodeResponse>(
    `${API_BASE_URL}/api/VerifyCode`,
    payload
  );
  return response.data;
}
