import { AppUser, UserRole, UserPermissions } from "../types";

export const getRolePermissions = (role: UserRole): UserPermissions => {
  switch (role) {
    case "super_admin":
      return {
        canManageUsers: true,
        canDeleteTasks: true,
        canDeleteClients: true,
        canCreateTasks: true,
        canCreateClients: true,
        canViewFinancials: true,
        canViewLeads: true,
        canViewPerformance: true,
        canManageRoles: true,
      };
    case "admin":
      return {
        canManageUsers: true,
        canDeleteTasks: true,
        canDeleteClients: false,
        canCreateTasks: true,
        canCreateClients: true,
        canViewFinancials: true,
        canViewLeads: true,
        canViewPerformance: true,
        canManageRoles: false,
      };
    case "staff":
    default:
      return {
        canManageUsers: false,
        canDeleteTasks: false,
        canDeleteClients: false,
        canCreateTasks: true,
        canCreateClients: false,
        canViewFinancials: false,
        canViewLeads: false,
        canViewPerformance: false,
        canManageRoles: false,
      };
  }
};

export const DEFAULT_USERS: AppUser[] = [
  {
    id: "user-super-admin",
    name: "Rajesh Sharma",
    email: "superadmin@sangamwealth.com",
    password: "password123",
    role: "super_admin",
    title: "Managing Director & Founder",
    department: "Executive Leadership",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("super_admin"),
  },
  {
    id: "user-admin",
    name: "Priya Patel",
    email: "admin@sangamwealth.com",
    password: "password123",
    role: "admin",
    title: "Operations Admin & HR Lead",
    department: "Operations & Compliance",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("admin"),
  },
  {
    id: "user-staff-alex",
    name: "Alex Vance",
    email: "staff@sangamwealth.com",
    password: "password123",
    role: "staff",
    title: "Wealth Operations Specialist",
    department: "Client Delivery",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("staff"),
  },
  {
    id: "user-staff-elena",
    name: "Elena Rostova",
    email: "elena.staff@sangamwealth.com",
    password: "password123",
    role: "staff",
    title: "Lead UI/UX Specialist",
    department: "Design & Engineering",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("staff"),
  },
];
