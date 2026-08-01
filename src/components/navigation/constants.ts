import React from "react";
import { ActiveTab } from "../../types";
import {
  Home,
  ListTodo,
  Briefcase,
  Users,
  TrendingUp,
  Shield,
} from "lucide-react";

export const menuItems: {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredPermission?: "canViewLeads" | "canViewPerformance" | "canManageUsers";
  roleRestricted?: boolean;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "TASK MANAGEMENT", icon: ListTodo },
  // { id: "clients", label: "CLIENT MANAGEMENT", icon: Briefcase },
  // {
  //   id: "leads",
  //   label: "LEAD MANAGEMENT",
  //   icon: Users,
  //   requiredPermission: "canViewLeads",
  //   roleRestricted: true,
  // },
  // {
  //   id: "users",
  //   label: "USERS & ROLES",
  //   icon: Shield,
  //   requiredPermission: "canManageUsers",
  //   roleRestricted: true,
  // },
];
