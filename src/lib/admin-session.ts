const TOKEN_KEY = "babycon.admin.token";

export function getAdminToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setAdminToken(token: string) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage restrictions
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage restrictions
  }
}

export async function adminLogin(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const payload = (await response.json().catch(() => null)) as
      | { token?: string; error?: string }
      | null;
    if (!response.ok || !payload?.token) {
      return { ok: false, error: payload?.error ?? "Could not sign in." };
    }
    setAdminToken(payload.token);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reach the store server." };
  }
}

export async function adminSessionValid(): Promise<boolean> {
  const token = getAdminToken();
  if (!token) return false;
  try {
    const response = await fetch("/api/admin/session", {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) clearAdminToken();
    return response.ok;
  } catch {
    return false;
  }
}

export function adminAuthHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { authorization: `Bearer ${token}` } : {};
}
