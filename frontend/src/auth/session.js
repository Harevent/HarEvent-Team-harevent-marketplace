import { useEffect, useState } from "react";

export const USER_STORAGE_KEY = "harevent_user";

export function readSessionUser() {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return null;

    return {
      ...parsed,
      role: parsed.role === "vendor" ? "vendor" : "customer",
    };
  } catch {
    return null;
  }
}

export function useSessionUser() {
  const [user, setUser] = useState(readSessionUser);

  useEffect(() => {
    function syncSession() {
      setUser(readSessionUser());
    }

    window.addEventListener("harevent_auth_change", syncSession);
    window.addEventListener("storage", syncSession);

    return () => {
      window.removeEventListener("harevent_auth_change", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  return user;
}
