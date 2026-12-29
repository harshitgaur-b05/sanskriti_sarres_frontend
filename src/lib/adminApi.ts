const TOKEN_KEY = "sanskriti_admin_token";

export const adminToken = () => localStorage.getItem(TOKEN_KEY);
export const setAdminToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearAdminToken = () => localStorage.removeItem(TOKEN_KEY);

/** fetch for the admin panel: sends the login token, and returns to the login screen once it has expired. */
export async function adminFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${adminToken()}`);
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401) {
    clearAdminToken();
    window.location.reload();
  }
  return res;
}
