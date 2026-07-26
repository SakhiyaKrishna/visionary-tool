export type TaskStatus =
  | "todo"
  | "in_progress"
  | "on_hold"
  | "in_review"
  | "completed"
  | "archived"
  | "waiting_client"
  | "waiting_amc";

export type TaskPriority = "urgent" | "high" | "medium" | "low";
export type TaskType = "Complaint" | "Request" | "Task";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  authorName: string;
  authorAvatar?: string;
  text: string;
  createdAt: string;
  type?: "reassignment" | "general" | "change_log";
  fromAssignee?: string;
  toAssignee?: string;
  changeDetail?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  clientId: string;
  assigneeId: string;
  startDate: string;
  dueDate: string;
  type: TaskType;
  subtasks: Subtask[];
  commentsCount: number;
  comments?: TaskComment[];
  createdAt?: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  tier: "Enterprise Retainer" | "Growth Retainer" | "Project Based";
  status: "Active" | "Onboarding" | "Review";
  contactName: string;
  contactEmail: string;
  timezone: string;
  retainerHoursMonthly: number;
  hoursUsedThisMonth: number;
  hourlyRate: number;
  npsScore: number;
  healthStatus: "Excellent" | "Good" | "At Risk";
  activeProjectsCount: number;
  contractRenewalDate: string;
  communicationNote: string;
}

export interface RemoteTeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  location: string;
  timezone: string;
  utcOffset: number; // e.g. -5, +1, +9
  status: "Active Focus" | "In Deep Work" | "In Client Sync" | "Away";
  capacityWeeklyHours: number;
  assignedHoursThisWeek: number;
  velocityScore: number; // e.g., 95%
  csatAvg: number; // e.g., 4.9
  billableEfficiency: number; // e.g., 92%
  topSkills: string[];
  todayCheckIn?: {
    completedToday: string;
    focusToday: string;
    blockers: string;
    timeAgo: string;
  };
}

export type ActiveTab =
  | "home"
  | "tasks"
  | "clients"
  | "leads"
  | "performance"
  | "checkins"
  | "spec_tokens";
export type TaskViewMode = "kanban" | "list" | "timeline";

export interface WireframeAnnotation {
  id: string;
  componentName: string;
  uxRationale: string;
  designSpecs: string;
  targetSelector: string;
}
