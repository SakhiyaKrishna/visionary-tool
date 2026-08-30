import { TaskStatus } from "../../../types";

export const ALL_COLUMNS: {
  key: TaskStatus;
  title: string;
  color: string;
  badgeBg: string;
  description: string;
}[] = [
  {
    key: "todo",
    title: "Todo",
    color: "border-teal-300",
    badgeBg: "bg-teal-50 text-teal-800 border border-teal-200",
    description: "Queued for execution",
  },
  {
    key: "in_progress",
    title: "InProgress",
    color: "border-teal-500",
    badgeBg: "bg-teal-600 text-white",
    description: "Active development & execution",
  },
  {
    key: "on_hold",
    title: "On hold",
    color: "border-orange-400",
    badgeBg: "bg-orange-100 text-orange-900 border border-orange-200",
    description: "Paused or blocked",
  },
  {
    key: "in_review",
    title: "InReview",
    color: "border-purple-400",
    badgeBg: "bg-purple-100 text-purple-900 border border-purple-200",
    description: "Under review or QA",
  },
  {
    key: "waiting_client",
    title: "Waiting for client response",
    color: "border-amber-400",
    badgeBg: "bg-amber-100 text-amber-900 border border-amber-200",
    description: "Awaiting client feedback",
  },
  {
    key: "waiting_amc",
    title: "Waiting for AMC Response",
    color: "border-indigo-400",
    badgeBg: "bg-indigo-100 text-indigo-900 border border-indigo-200",
    description: "Awaiting response from AMC",
  },
  {
    key: "completed",
    title: "Completed",
    color: "border-emerald-500",
    badgeBg: "bg-emerald-100 text-emerald-900 border border-emerald-200",
    description: "Finished and delivered",
  },
  {
    key: "archived",
    title: "Delete / archive",
    color: "border-slate-400",
    badgeBg: "bg-slate-200 text-slate-800 border border-slate-300",
    description: "Archived or deleted tasks",
  },
];
