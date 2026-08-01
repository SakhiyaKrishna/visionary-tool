import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Lock, ShieldAlert, ArrowRight, RefreshCw, UserCheck } from 'lucide-react';
import {
  INITIAL_CLIENTS,
  INITIAL_TASKS,
  INITIAL_TEAM_MEMBERS
} from './mockData';
import {
  ActiveTab,
  Client,
  RemoteTeamMember,
  Task,
  TaskStatus,
  AppUser,
  UserRole
} from './types';
import { DEFAULT_USERS, getRolePermissions } from './constants/auth';
import { LoginPage } from './components/login/LoginPage';
// import { UserManagementModule } from './components/user-management/UserManagementModule';
import { SidebarNavigation } from './components/navigation/SidebarNavigation';
import { HomePage } from './components/home/HomePage';
import { TaskManagementModule } from './components/task-management/TaskManagementModule';
// import { ClientManagementModule } from './components/client-management/ClientManagementModule';
// import { LeadManagementModule } from './components/lead-management/LeadManagementModule';
// import { PerformanceTrackerModule } from './components/lead-management/PerformanceTrackerModule';
import { TaskModal } from './components/task-management/TaskModal';
import { NewTaskModal } from './components/task-management/NewTaskModal';
import { NewClientModal } from './components/client-management/NewClientModal';
import { ClientPortalModal } from './components/client-management/ClientPortalModal';

export default function App() {
  // Authentication & Users State
  const [usersList, setUsersList] = useState<AppUser[]>(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('sw_active_user');
      return saved ? JSON.parse(saved) : DEFAULT_USERS[0]; // Default to Super Admin for easy initial load
    } catch {
      return DEFAULT_USERS[0];
    }
  });

  // Global Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Global Data State
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [teamMembers] = useState<RemoteTeamMember[]>(INITIAL_TEAM_MEMBERS);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sidebar Navigation Open/Close State
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Login Handler
  const handleLogin = (user: AppUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('sw_active_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    triggerToast(`Welcome back, ${user.name}!`);
  };

  // Logout Handler
  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('sw_active_user');
    } catch (e) {
      console.error(e);
    }
    triggerToast("Logged out successfully.");
  };

  // User Management Handlers
  const handleAddUser = (newUser: AppUser) => {
    setUsersList((prev) => [...prev, newUser]);
    triggerToast(`User ${newUser.name} created successfully.`);
  };

  // Modals
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState<boolean>(false);
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState<boolean>(false);
  const [selectedPortalClient, setSelectedPortalClient] = useState<Client | null>(null);

  // AI Generated Report State
  const [aiReportModalData, setAiReportModalData] = useState<{ clientName: string; reportSummary: string; aiNote: string } | null>(null);
  const [aiInsightsData, setAiInsightsData] = useState<{ insights: string[]; aiNote: string } | null>(null);

  // Check permission for active tab
  const hasAccessToActiveTab = () => {
    if (!currentUser) return false;
    if (activeTab === 'home' || activeTab === 'tasks' || activeTab === 'clients') return true;
    if (activeTab === 'leads') return currentUser.permissions.canViewLeads;
    if (activeTab === 'users') return currentUser.permissions.canManageUsers;
    return true;
  };

  // Render Login Page if not authenticated
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} usersList={usersList} />;
  }

  // Task Handlers
  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
    );
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleCreateTask = (
    newTaskData: Omit<Task, 'id' | 'commentsCount' | 'updatedAt'>
  ) => {
    const created: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [created, ...prev]);
    triggerToast("Task added successfully");
  };

  const handleCreateClient = (newClient: Client) => {
    setClients((prev) => [newClient, ...prev]);
  };

  const handleGenerateAiReport = async (client: Client) => {
    try {
      const activeTasks = tasks.filter((t) => t.clientId === client.id);
      const res = await fetch('/api/ai/client-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: client.name,
          activeTasks,
          usedHours: client.hoursUsedThisMonth,
          retainerHours: client.retainerHoursMonthly,
          nps: client.npsScore,
        }),
      });
      const data = await res.json();
      setAiReportModalData({
        clientName: client.name,
        reportSummary: data.reportSummary || 'Weekly report generated successfully.',
        aiNote: data.aiNote || '',
      });
    } catch (err) {
      console.error('Error generating report:', err);
      setAiReportModalData({
        clientName: client.name,
        reportSummary: `Weekly Status Report for ${client.name}:\n• Retainer Usage: ${client.hoursUsedThisMonth}/${client.retainerHoursMonthly} hours (${Math.round((client.hoursUsedThisMonth / client.retainerHoursMonthly) * 100)}% utilized).\n• CSAT: ${client.npsScore}/10 - Healthy collaboration.\n• Status: All sprint milestones tracking on schedule.`,
        aiNote: 'Generated via client-side preview fallback.',
      });
    }
  };

  const handleFetchAiInsights = async () => {
    try {
      const res = await fetch('/api/ai/performance-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMetrics: { memberCount: teamMembers.length, activeTasksCount: tasks.length } }),
      });
      const data = await res.json();
      setAiInsightsData(data);
    } catch (err) {
      console.error('Error fetching AI insights:', err);
      setAiInsightsData({
        insights: [
          'Team velocity is up 14% this sprint with 92% on-time milestone delivery.',
          'Workload distribution notice: Alex is at 95% capacity; reallocating 2 design subtasks to Maya is recommended.',
          'Timezone overlap optimal window is 2:00 PM UTC - 5:00 PM UTC for async standup syncs.',
          'Client feedback average is 9.4/10 across active retainers.',
        ],
        aiNote: 'Generated via client-side preview fallback.',
      });
    }
  };

  return (
    <div className={`min-h-screen bg-teal-50/30 text-slate-900 font-sans antialiased selection:bg-teal-200 selection:text-teal-900 relative`}>

      {/* 2. Main Flex Container: Left Sidebar Navigation & Right Workspace */}
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-45px)]">

        {/* Left Side Navigation Bar */}
        <SidebarNavigation
          taskCount={tasks.length}
          isOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Right Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Main View Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {!hasAccessToActiveTab() ? (
              <div className="bg-white rounded-3xl p-8 border border-amber-200 shadow-sm max-w-2xl mx-auto text-center space-y-5 my-12">
                <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                  <Lock className="w-8 h-8 stroke-[2.5]" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                    Restricted Access
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    Permission Required
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    You do not have permission to view this section.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('home')}
                    className="px-5 py-2.5 bg-teal-600 text-white font-bold text-xs rounded-xl hover:bg-teal-700 transition-all cursor-pointer"
                  >
                    Return to Home
                  </button>
                </div>
              </div>
            ) : (
              <>
                {activeTab === 'home' && (
                  <HomePage
                    tasks={tasks}
                    clients={clients}
                    teamMembers={teamMembers}
                    onNavigate={(tab) => setActiveTab(tab)}
                    onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
                    onSelectTask={(task) => setSelectedTask(task)}
                    currentUser={currentUser}
                  />
                )}

                {activeTab === 'tasks' && (
                  <TaskManagementModule
                    tasks={tasks}
                    clients={clients}
                    teamMembers={teamMembers}
                    searchQuery={searchQuery}
                    onSelectTask={(task) => setSelectedTask(task)}
                    onUpdateTaskStatus={handleUpdateTaskStatus}
                    onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
                  />
                )}

                {/* {activeTab === 'clients' && (
                  <ClientManagementModule
                    clients={clients}
                    tasks={tasks}
                    onOpenNewClientModal={() => setIsNewClientModalOpen(true)}
                    onGenerateAiReport={handleGenerateAiReport}
                    onSelectClientPortal={(client) => setSelectedPortalClient(client)}
                    currentUser={currentUser}
                  />
                )}

                {activeTab === 'leads' && (
                  <LeadManagementModule />
                )}

                {activeTab === 'users' && (
                  <UserManagementModule
                    currentUser={currentUser}
                    usersList={usersList}
                    onAddUser={handleAddUser}
                    onUpdateUserRole={handleUpdateUserRole}
                    onDeleteUser={handleDeleteUser}
                  />
                )} */}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modals */}

      {/* Task Details Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          clients={clients}
          teamMembers={teamMembers}
          onClose={() => setSelectedTask(null)}
          onUpdateTask={handleUpdateTask}
        />
      )}

      {/* New Task Modal */}
      {isNewTaskModalOpen && (
        <NewTaskModal
          clients={clients}
          teamMembers={teamMembers}
          onClose={() => setIsNewTaskModalOpen(false)}
          onCreateTask={handleCreateTask}
        />
      )}

      {/* New Client Modal */}
      {isNewClientModalOpen && (
        <NewClientModal
          onClose={() => setIsNewClientModalOpen(false)}
          onCreateClient={handleCreateClient}
        />
      )}

      {/* Client Portal Modal */}
      {selectedPortalClient && (
        <ClientPortalModal
          client={selectedPortalClient}
          tasks={tasks}
          onClose={() => setSelectedPortalClient(null)}
        />
      )}

      {/* AI Client Report Modal */}
      {aiReportModalData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-teal-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                AI Client Update • {aiReportModalData.clientName}
              </h3>
              <button
                onClick={() => setAiReportModalData(null)}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-sans">
              {aiReportModalData.reportSummary}
            </div>
            {aiReportModalData.aiNote && (
              <p className="text-[10px] text-teal-700 font-mono">{aiReportModalData.aiNote}</p>
            )}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAiReportModalData(null)}
                className="px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-[100] flex items-center gap-3 bg-teal-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-teal-500/50 animate-in slide-in-from-top-3 fade-in duration-200 max-w-sm">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="text-xs font-bold font-sans tracking-wide">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 text-teal-300 hover:text-white rounded-lg hover:bg-teal-900 transition-colors ml-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

    </div>
  );
}
