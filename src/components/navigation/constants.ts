import { ActiveTab } from "../../types";
import { Home, ListTodo, Briefcase, Users } from "lucide-react";

export const menuItems: {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "TASK MANAGEMENT", icon: ListTodo },
  //   { id: "clients", label: "CLIENT MANAGEMENT", icon: Briefcase },
  //   { id: "leads", label: "LEAD MANAGEMENT", icon: Users },
];
