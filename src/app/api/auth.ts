import { apiRequest, setAuthToken } from "./client";
import { AppUser } from "../../types";
import { BackendUser, toFrontendUser } from "./users";

interface BackendAuthSession {
  user: BackendUser;
  token: string;
  expiresIn: number;
}

/**
 * Authenticates against the real backend (email + password), stores the
 * returned JWT for subsequent Tasks/Clients/Users API calls, and returns the
 * frontend-shaped user for the app to set as currentUser.
 */
export async function login(email: string, password: string): Promise<AppUser> {
  const session = await apiRequest<BackendAuthSession>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(session.token);
  return toFrontendUser(session.user);
}

export function clearBackendSession(): void {
  setAuthToken(null);
}
