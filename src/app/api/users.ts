import { apiRequest } from "./client";
import { AppUser, UserRole, UserPermissions } from "../../types";
import { getRolePermissions } from "../../constants/auth";

export interface BackendUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  title?: string;
  department?: string;
  permissions?: UserPermissions;
  createdAt: string;
  updatedAt: string;
}

export function toFrontendUser(u: BackendUser): AppUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatarUrl,
    title: u.title || "",
    department: u.department || "",
    permissions: u.permissions || getRolePermissions(u.role),
    status: u.isActive ? "Active" : "Inactive",
    isActive: u.isActive,
  };
}

export async function listUsers(): Promise<AppUser[]> {
  const users = await apiRequest<BackendUser[]>("/users");
  return users.map(toFrontendUser);
}

export async function createUser(user: AppUser): Promise<AppUser> {
  const created = await apiRequest<BackendUser>("/users", {
    method: "POST",
    body: JSON.stringify({
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatar,
      title: user.title,
      department: user.department,
      permissions: user.permissions,
      isActive: user.isActive ?? true,
    }),
  });
  return toFrontendUser(created);
}

export async function updateUserRole(
  userId: string,
  newRole: UserRole,
): Promise<AppUser> {
  const updated = await apiRequest<BackendUser>(`/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role: newRole }),
  });
  return toFrontendUser(updated);
}

export async function toggleUserStatus(
  userId: string,
  currentStatus: "Active" | "Inactive",
): Promise<AppUser> {
  const nextIsActive = currentStatus !== "Active";
  const updated = await apiRequest<BackendUser>(`/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive: nextIsActive }),
  });
  return toFrontendUser(updated);
}

export async function deleteUser(userId: string): Promise<void> {
  await apiRequest(`/users/${userId}`, { method: "DELETE" });
}
