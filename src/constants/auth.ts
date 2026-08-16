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
    id: "user-alex",
    name: "Alex Vance",
    email: "alex.vance@sangamwealth.com",
    password: "password123",
    role: "super_admin",
    title: "Lead Ops Specialist",
    department: "Operations & Delivery",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("super_admin"),
    status: "Active",
    isActive: true,
  },
  {
    id: "user-1",
    name: "Elena Rostova",
    email: "elena.rostova@sangamwealth.com",
    password: "password123",
    role: "admin",
    title: "Lead UI/UX Designer",
    department: "Design & Experience",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("admin"),
    status: "Active",
    isActive: true,
  },
  {
    id: "user-2",
    name: "Marcus Vance",
    email: "marcus.vance@sangamwealth.com",
    password: "password123",
    role: "staff",
    title: "Senior Full-Stack Lead",
    department: "Engineering",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("staff"),
    status: "Active",
    isActive: true,
  },
  {
    id: "user-3",
    name: "Aria Takahashi",
    email: "aria.takahashi@sangamwealth.com",
    password: "password123",
    role: "admin",
    title: "Client Success & Ops Manager",
    department: "Client Delivery",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("admin"),
    status: "Active",
    isActive: true,
  },
  {
    id: "user-4",
    name: "Devon Thorne",
    email: "devon.thorne@sangamwealth.com",
    password: "password123",
    role: "staff",
    title: "Senior Frontend Engineer",
    department: "Engineering",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("staff"),
    status: "Active",
    isActive: true,
  },
  {
    id: "user-5",
    name: "Carlos Mendez",
    email: "carlos.mendez@sangamwealth.com",
    password: "password123",
    role: "staff",
    title: "Backend & Cloud Specialist",
    department: "Infrastructure",
    avatar:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    permissions: getRolePermissions("staff"),
    status: "Active",
    isActive: true,
  },
];
