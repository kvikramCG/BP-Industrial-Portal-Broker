import { useEffect, useState } from "react";

export type UserRole = "Broker" | "Billing" | null;

export default function useRole() {
  const [role, setRole] = useState<UserRole>(null);

  useEffect(() => {
    const storedRole = sessionStorage.getItem("role");

    if (storedRole) {
      setRole(storedRole as UserRole);
    }
  }, []);
  return role;
}