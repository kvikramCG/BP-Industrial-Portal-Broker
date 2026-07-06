import type { LoginResponse } from "@/types/auth";

export function saveSession(data: LoginResponse, email: string): void {
  sessionStorage.setItem("accessToken", data.token);
  sessionStorage.setItem("tokenExpiry", data.expiry);
  sessionStorage.setItem("userId", String(data.userId));
  sessionStorage.setItem("customerName", data.username ?? "");
  sessionStorage.setItem("email", email);
  sessionStorage.setItem("role", data.role);
  sessionStorage.setItem(
    "initials",
    data.username
      ? data.username
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
      : ""
  );
}

export function clearSession(): void {
  sessionStorage.clear();
}
