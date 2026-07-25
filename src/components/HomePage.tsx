import React from 'react';
import { 
  CheckSquare, 
  Briefcase, 
  Clock, 
  Sparkles, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Plus,
  Users,
  ShieldCheck,
  Calendar,
  Layers
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, ActiveTab, WireframeMode } from '../types';

interface HomePageProps {
  tasks: Task[];
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  wireframeMode: WireframeMode;
  onNavigate: (tab: ActiveTab) => void;
  onOpenNewTaskModal: () => void;
  onSelectTask: (task: Task) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  tasks,
  clients,
  teamMembers,
  wireframeMode,
  onNavigate,
  onOpenNewTaskModal,
  onSelectTask,
}) => {
  // Determine greeting based on local time
  const [greeting, setGreeting] = React.useState('Good Day');

  React.useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Task statistics
  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const reviewTasks = tasks.filter((t) => t.status === 'review');
  const doneTasks = tasks.filter((t) => t.status === 'done');
  const urgentTasks = tasks.filter((t) => t.priority === 'urgent');

  // Client stats
  const activeClients = clients.filter((c) => c.status === 'Active');
  const totalRetainerHours = clients.reduce((acc, c) => acc + c.retainerHoursMonthly, 0);
  const usedHours = clients.reduce((acc, c) => acc + c.hoursUsedThisMonth, 0);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. Welcome Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        {/* Subtle background graphic pattern */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-teal-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 -top-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-700/50 border border-teal-500/30 text-teal-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>Sangam Wealth Private Limited • Operational Dashboard</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
              {greeting}, Alex! 👋
            </h1>

            <p className="text-teal-100/90 text-sm sm:text-base font-normal leading-relaxed">
              Welcome back. You have <strong className="text-white font-bold">{inProgressTasks.length} tasks in progress</strong> and <strong className="text-white font-bold">{reviewTasks.length} awaiting review</strong> today across {clients.length} active client retainers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('tasks')}
              className="flex items-center gap-2 px-5 py-3 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-xs sm:text-sm rounded-2xl shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <CheckSquare className="w-4 h-4 stroke-[2.5]" />
              <span>Open Task Board</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenNewTaskModal}
              className="flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-2xl border border-white/20 transition-all cursor-pointer backdrop-blur-xs"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Create Task</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* In Progress Tasks */}
        <div 
          onClick={() => onNavigate('tasks')}
          className="bg-white rounded-2xl p-5 border border-teal-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:border-teal-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">In Progress</span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-teal-950">{inProgressTasks.length}</span>
            <span className="text-xs text-slate-500 font-medium">/ {totalTasks} total</span>
          </div>
          <p className="text-xs text-teal-600 font-semibold mt-2 flex items-center gap-1">
            <span>View active work on board</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Urgent Attention */}
        <div 
          onClick={() => onNavigate('tasks')}
          className="bg-white rounded-2xl p-5 border border-rose-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:border-rose-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Urgent Priority</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-all">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-rose-950">{urgentTasks.length}</span>
            <span className="text-xs text-rose-600 font-semibold">Tasks flagged</span>
          </div>
          <p className="text-xs text-rose-600 font-semibold mt-2 flex items-center gap-1">
            <span>Requires immediate focus</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Active Clients */}
        <div 
          onClick={() => onNavigate('clients')}
          className="bg-white rounded-2xl p-5 border border-teal-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:border-teal-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Clients</span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-teal-950">{activeClients.length}</span>
            <span className="text-xs text-slate-500 font-medium">Retainers</span>
          </div>
          <p className="text-xs text-teal-600 font-semibold mt-2 flex items-center gap-1">
            <span>Client matrix overview</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Retainer Hours Usage */}
        <div 
          onClick={() => onNavigate('performance')}
          className="bg-white rounded-2xl p-5 border border-teal-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:border-teal-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Retainer Hours</span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-teal-950">{usedHours}h</span>
            <span className="text-xs text-slate-500 font-medium">/ {totalRetainerHours}h used</span>
          </div>
          <p className="text-xs text-teal-600 font-semibold mt-2 flex items-center gap-1">
            <span>{Math.round((usedHours / totalRetainerHours) * 100)}% velocity rate</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </p>
        </div>
      </div>

      {/* 3. Primary Workspace Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Section: Task Board Quick Access & Recent Urgent Tasks (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Featured Task Management Card */}
          <div className="bg-white rounded-3xl p-6 border border-teal-100 shadow-sm relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
                  <CheckSquare className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-teal-950">Task Management Board</h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Kanban stage tracking, drag & drop workflow, priority tagging & assignees
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigate('tasks')}
                className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span>Open Task Board</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Task Status Columns Snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
              {[
                { status: 'backlog', label: 'Backlog', count: tasks.filter((t) => t.status === 'backlog').length, color: 'bg-slate-100 text-slate-700' },
                { status: 'todo', label: 'To Do', count: tasks.filter((t) => t.status === 'todo').length, color: 'bg-amber-50 text-amber-800 border border-amber-200' },
                { status: 'in_progress', label: 'In Progress', count: tasks.filter((t) => t.status === 'in_progress').length, color: 'bg-teal-50 text-teal-800 border border-teal-200' },
                { status: 'review', label: 'Review', count: tasks.filter((t) => t.status === 'review').length, color: 'bg-purple-50 text-purple-800 border border-purple-200' },
                { status: 'done', label: 'Done', count: tasks.filter((t) => t.status === 'done').length, color: 'bg-emerald-50 text-emerald-800 border border-emerald-200' },
              ].map((item) => (
                <div
                  key={item.status}
                  onClick={() => onNavigate('tasks')}
                  className={`p-3 rounded-2xl ${item.color} cursor-pointer hover:opacity-90 transition-all text-center`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">{item.label}</span>
                  <span className="text-xl font-black block mt-1">{item.count}</span>
                </div>
              ))}
            </div>

            {/* Top Tasks Snapshot List */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                <span>Active Work Items</span>
                <button 
                  onClick={() => onNavigate('tasks')} 
                  className="text-teal-600 hover:text-teal-800 font-semibold cursor-pointer lowercase"
                >
                  view all {tasks.length} tasks →
                </button>
              </div>

              <div className="space-y-2">
                {tasks.slice(0, 4).map((task) => {
                  const client = clients.find((c) => c.id === task.clientId);
                  const assignee = teamMembers.find((m) => m.id === task.assigneeId);

                  return (
                    <div
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="p-3.5 bg-slate-50 hover:bg-teal-50/50 rounded-xl border border-slate-200/80 hover:border-teal-200 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          task.priority === 'urgent' ? 'bg-rose-500' :
                          task.priority === 'high' ? 'bg-amber-500' : 'bg-teal-500'
                        }`} />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-teal-900">
                            {task.title}
                          </h4>
                          <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                            {client?.name || 'Internal'} • Due {task.dueDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 capitalize">
                          {task.status.replace('_', ' ')}
                        </span>
                        {assignee && (
                          <div className="w-6 h-6 rounded-full bg-teal-800 text-white font-black text-[9px] flex items-center justify-center">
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

        {/* Right Sidebar: Quick Modules & Team Overview */}
        <div className="space-y-6">
          
          {/* Quick Shortcuts */}
          <div className="bg-white rounded-3xl p-6 border border-teal-100 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-teal-950 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-600" />
              <span>Workspace Shortcuts</span>
            </h3>

            <div className="space-y-2.5">
              <button
                onClick={() => onNavigate('tasks')}
                className="w-full text-left p-3.5 bg-teal-50/70 hover:bg-teal-100/70 rounded-2xl border border-teal-200/80 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-teal-950">Task Management</h4>
                    <p className="text-[10px] text-teal-700">View Kanban board & task list</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-teal-600 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('clients')}
                className="w-full text-left p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Client Matrix</h4>
                    <p className="text-[10px] text-slate-500">Retainer agreements & contacts</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('checkins')}
                className="w-full text-left p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-800 text-white flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Standups & Clocks</h4>
                    <p className="text-[10px] text-slate-500">Team focus & global timezones</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Team Availability Status */}
          <div className="bg-white rounded-3xl p-6 border border-teal-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-teal-950 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Team Focus</span>
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {teamMembers.length} Members Online
              </span>
            </div>

            <div className="space-y-2.5">
              {teamMembers.slice(0, 4).map((member) => (
                <div key={member.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-teal-800 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      {member.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 leading-tight">{member.name}</h5>
                      <p className="text-[10px] text-slate-500 font-medium">{member.role}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                    {member.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
