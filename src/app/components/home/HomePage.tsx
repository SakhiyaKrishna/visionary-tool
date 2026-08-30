import React from 'react';
import {
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  FilePlus,
  Send,
  TrendingUp,
  Shield,
  User as UserIcon
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, ActiveTab, AppUser } from '../../../types';

interface HomePageProps {
  tasks: Task[];
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  onNavigate: (tab: ActiveTab) => void;
  onOpenNewTaskModal: () => void;
  onSelectTask: (task: Task) => void;
  currentUser?: AppUser;
}

export const HomePage: React.FC<HomePageProps> = ({
  tasks,
  clients,
  teamMembers,
  onNavigate,
  onOpenNewTaskModal,
  onSelectTask,
  currentUser,
}) => {
  // Determine greeting based on local time
  const [greeting, setGreeting] = React.useState('Good Day');

  React.useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Helper to test if a date string is today
  const isToday = (dateStr?: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const now = new Date();
    if (isNaN(d.getTime())) return false;
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  // Task statistics
  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const urgentTasks = tasks.filter((t) => t.priority === 'urgent');

  // Today's Analytics calculation using createdAt and updatedAt
  const urgentTodayCount = tasks.filter(
    (t) => t.priority === 'urgent' && (isToday(t.createdAt) || isToday(t.updatedAt))
  ).length;

  const totalCreatedToday = tasks.filter(
    (t) => isToday(t.createdAt) || isToday(t.startDate)
  ).length;

  const totalForwardedToday = tasks.filter(
    (t) =>
      (t.status === 'in_review' ||
        t.status === 'waiting_client' ||
        t.status === 'waiting_amc' ||
        t.comments?.some((c) => c.type === 'reassignment')) &&
      isToday(t.updatedAt)
  ).length;

  const totalCompletedToday = tasks.filter(
    (t) => t.status === 'completed' && (isToday(t.updatedAt) || isToday(t.createdAt))
  ).length;

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-6xl mx-auto">
      {/* Welcome Header Banner */}
      <div className="bg-gradient-to-r from-teal-800 via-cyan-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 -top-10 w-64 h-64 bg-teal-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-800/60 border border-teal-400/30 text-cyan-200 text-xs font-semibold backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>Sangam Wealth Private Limited • Operational Dashboard</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {greeting}, {currentUser?.name || 'Users'}! 👋
            </h1>

            <p className="text-cyan-100/90 text-sm font-normal leading-relaxed">
              Welcome to your daily operational overview.
            </p>
          </div>
        </div>
      </div>

      {/* Task Analytics Main Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-teal-100 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20 shrink-0">
              <TrendingUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-teal-950 capitalize">Task Analytics</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Today&apos;s real-time task creation, forwarding, and completion metrics
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('tasks')}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <span>Open Task Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Urgent */}
          <div
            className="p-3 sm:p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">Urgent</span>
              <span className="text-xl font-black text-rose-950 leading-none mt-0.5 block">{urgentTodayCount}</span>
            </div>
          </div>

          {/* Created */}
          <div
            className="p-3 sm:p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <FilePlus className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">Created</span>
              <span className="text-xl font-black text-teal-950 leading-none mt-0.5 block">{totalCreatedToday}</span>
            </div>
          </div>

          {/* Forwarded */}
          <div
            className="p-3 sm:p-3.5 rounded-xl bg-purple-50/70 border border-purple-200/80 flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Forwarded</span>
              <span className="text-xl font-black text-purple-950 leading-none mt-0.5 block">{totalForwardedToday}</span>
            </div>
          </div>

          {/* Completed */}
          <div
            className="p-3 sm:p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Completed</span>
              <span className="text-xl font-black text-emerald-950 leading-none mt-0.5 block">{totalCompletedToday}</span>
            </div>
          </div>
        </div>

        {/* Recent Active Tasks List */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            <span>Recent Active Tasks</span>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-teal-600 hover:text-teal-800 font-bold cursor-pointer lowercase"
            >
              view all ({tasks.length}) →
            </button>
          </div>

          <div className="space-y-2">
            {tasks.slice(0, 5).map((task) => {
              const client = clients.find((c) => c.id === task.clientId);
              const assignee = teamMembers.find((m) => m.id === task.assigneeId);

              return (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className="p-3 bg-slate-50 hover:bg-teal-50/60 rounded-xl border border-slate-200/80 hover:border-teal-200 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${task.priority === 'urgent'
                        ? 'bg-rose-500'
                        : task.priority === 'high'
                          ? 'bg-amber-500'
                          : 'bg-teal-500'
                        }`}
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-teal-950">
                        {task.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                        Client: {client?.name || 'None'} • Due: {task.dueDate || 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 capitalize">
                      {task.status.replace('_', ' ')}
                    </span>
                    {assignee && (
                      <div className="w-6 h-6 rounded-full bg-teal-800 text-white font-bold text-[9px] flex items-center justify-center border border-teal-700">
                        {assignee.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
