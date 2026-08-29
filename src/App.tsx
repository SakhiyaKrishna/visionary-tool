import React, { useState } from 'react';
import { CheckCircle2, X, Lock, Sparkles } from 'lucide-react';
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
import { LoginPage } from './app/components/login/LoginPage';
import { SidebarNavigation } from './app/components/navigation/SidebarNavigation';
import { UserManagementModule } from './app/components/user-management/UserManagementModule';
import { HomePage } from './app/components/home/HomePage';
import { TaskManagementModule } from './app/components/task-management/TaskManagementModule';
import { ClientManagementModule } from './app/components/client-management/ClientManagementModule';
import { LeadManagementModule } from './app/components/lead-management/LeadManagementModule';
import { PerformanceTrackerModule } from './app/components/lead-management/PerformanceTrackerModule';
import { TaskModal } from './app/components/task-management/TaskModal';
import { NewTaskModal } from './app/components/task-management/NewTaskModal';

export default function App() {
  // Authentication & Users State
  const [usersList, setUsersList] = useState<AppUser[]>(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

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
    triggerToast(`User ${newUser.name} added successfully.`);
  };

  const handleUpdateUserRole = (userId: string, newRole: UserRole) => {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, permissions: getRolePermissions(newRole) }
          : u
      )
    );
    triggerToast(`Role updated successfully.`);
  };

  const handleDeleteUser = (userId: string) => {
    setUsersList((prev) => prev.filter((u) => u.id !== userId));
    triggerToast(`User removed successfully.`);
  };

  // Modals
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState<boolean>(false);

  // Performance Insights Handler (Client-side)
  const handleFetchAiInsights = () => {
    triggerToast('Analyzing team performance metrics...');
    const avgVelocity = Math.round(teamMembers.reduce((acc, m) => acc + m.velocityScore, 0) / (teamMembers.length || 1));
    const avgCsat = (teamMembers.reduce((acc, m) => acc + m.csatAvg, 0) / (teamMembers.length || 1)).toFixed(2);
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  };

  // Check permission for active tab
  const hasAccessToActiveTab = () => {
    if (!currentUser) return false;
    if (activeTab === 'home' || activeTab === 'tasks' || activeTab === 'clients') return true;
    if (activeTab === 'leads') return currentUser.permissions.canViewLeads;
    // if (activeTab === 'performance') return currentUser.permissions.canViewPerformance;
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

  // Client Handlers
  const handleCreateClient = (newClientData: Omit<Client, 'id'>) => {
    const newClient: Client = {
      ...newClientData,
      id: `client-${Date.now()}`,
      status: newClientData.status || 'Active',
      isActive: newClientData.status === 'Inactive' ? false : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setClients((prev) => [newClient, ...prev]);
    triggerToast(`Client "${newClient.name}" added successfully`);
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients((prev) =>
      prev.map((c) => (c.id === updatedClient.id ? updatedClient : c))
    );
    triggerToast(`Client "${updatedClient.name}" updated successfully`);
  };

  const handleToggleClientStatus = (clientId: string, currentStatus: 'Active' | 'Inactive') => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
            ...c,
            status: nextStatus,
            isActive: nextStatus === 'Active',
            updatedAt: new Date().toISOString(),
          }
          : c
      )
    );
  };

  const handleToggleUserStatus = (userId: string, currentStatus: 'Active' | 'Inactive') => {
    const newStatus: 'Active' | 'Inactive' = currentStatus === 'Active' ? 'Inactive' : 'Active';
    const newIsActive = newStatus === 'Active';
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: newStatus, isActive: newIsActive }
          : u
      )
    );
    triggerToast(`User account ${newStatus === 'Active' ? 'activated' : 'deactivated'} successfully.`);
  };

  return (
    <div className={`min-h-screen bg-teal-50/30 text-slate-900 font-sans antialiased selection:bg-teal-200 selection:text-teal-900 relative`}>

      {/* Main Flex Container: Left Sidebar Navigation & Right Workspace */}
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

                {activeTab === 'clients' && (
                  <ClientManagementModule
                    clients={clients}
                    onAddClient={handleCreateClient}
                    onUpdateClient={handleUpdateClient}
                    onToggleClientStatus={handleToggleClientStatus}
                    onTriggerToast={triggerToast}
                  />
                )}

                {activeTab === 'leads' && (
                  <LeadManagementModule />
                )}

                {/* {activeTab === 'performance' && (
                  <PerformanceTrackerModule
                    teamMembers={teamMembers}
                    tasks={tasks}
                    onFetchAiInsights={handleFetchAiInsights}
                  />
                )} */}

                {activeTab === 'users' && (
                  <UserManagementModule
                    currentUser={currentUser}
                    usersList={usersList}
                    onAddUser={handleAddUser}
                    onUpdateUserRole={handleUpdateUserRole}
                    onToggleUserStatus={handleToggleUserStatus}
                    onDeleteUser={handleDeleteUser}
                  />
                )}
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

