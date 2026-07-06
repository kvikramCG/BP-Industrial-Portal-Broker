import axios from "axios";
import type { LoginPayload, LoginResponse, CreateAccountPayload } from "@/types/auth";

const API_BASE_URL = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await axios.post<LoginResponse>(
    `${API_BASE_URL}/api/login`,
    payload
  );
  return response.data;
}

export async function createAccount(payload: CreateAccountPayload): Promise<LoginResponse> {
  const response = await axios.post<LoginResponse>(
    `${API_BASE_URL}/api/CreateAccount`,
    payload
  );
  return response.data;
}
