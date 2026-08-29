import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Lock, Sparkles } from 'lucide-react';
import {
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
import { clearBackendSession } from './app/api/auth';
import * as tasksApi from './app/api/tasks';
import * as clientsApi from './app/api/clients';
import * as usersApi from './app/api/users';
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
  // Login authenticates against the real backend (see lib/api/auth.ts); the
  // resulting session token is used for all subsequent API calls below.
  // usersList is refreshed from the live Users API once authenticated.
  const [usersList, setUsersList] = useState<AppUser[]>([]);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  // Global Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Global Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [teamMembers] = useState<RemoteTeamMember[]>(INITIAL_TEAM_MEMBERS);

  // Fetch live Tasks/Clients/Users from the backend once authenticated
  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;

    (async () => {
      try {
        const [tasksResult, clientsResult, usersResult] = await Promise.allSettled([
          tasksApi.listTasks(),
          clientsApi.listClients(),
          // GET /users is admin-only on the backend — skip it for roles that
          // can't manage users rather than letting its 403 fail the batch.
          currentUser.permissions.canManageUsers
            ? usersApi.listUsers()
            : Promise.resolve<AppUser[]>([]),
        ]);
        if (cancelled) return;

        if (tasksResult.status === 'fulfilled') setTasks(tasksResult.value);
        if (clientsResult.status === 'fulfilled') setClients(clientsResult.value);
        if (usersResult.status === 'fulfilled') setUsersList(usersResult.value);

        const failed = [tasksResult, clientsResult, usersResult].some(
          (r) => r.status === 'rejected',
        );
        if (failed) {
          console.error(
            'Failed to load some data from API',
            [tasksResult, clientsResult, usersResult].filter((r) => r.status === 'rejected'),
          );
          triggerToast('Some data could not be loaded from the backend.');
        }
      } catch (e) {
        console.error('Failed to load data from API', e);
        triggerToast('Could not reach the backend API — showing empty state.');
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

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
    clearBackendSession();
    try {
      localStorage.removeItem('sw_active_user');
    } catch (e) {
      console.error(e);
    }
    triggerToast("Logged out successfully.");
  };

  // User Management Handlers
  const handleAddUser = async (newUser: AppUser) => {
    try {
      const created = await usersApi.createUser(newUser);
      setUsersList((prev) => [...prev, created]);
      triggerToast(`User ${created.name} added successfully.`);
    } catch (e: any) {
      triggerToast(`Failed to add user: ${e.message || e}`);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: UserRole) => {
    try {
      const updated = await usersApi.updateUserRole(userId, newRole);
      setUsersList((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      triggerToast(`Role updated successfully.`);
    } catch (e: any) {
      triggerToast(`Failed to update role: ${e.message || e}`);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await usersApi.deleteUser(userId);
      setUsersList((prev) => prev.filter((u) => u.id !== userId));
      triggerToast(`User removed successfully.`);
    } catch (e: any) {
      triggerToast(`Failed to remove user: ${e.message || e}`);
    }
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
    return <LoginPage onLogin={handleLogin} />;
  }

  // Task Handlers
  const handleUpdateTaskStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const updated = await tasksApi.updateTaskStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (e: any) {
      triggerToast(`Failed to update task status: ${e.message || e}`);
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    try {
      const updated = await tasksApi.updateTask(updatedTask);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (e: any) {
      triggerToast(`Failed to update task: ${e.message || e}`);
    }
  };

  const handleCreateTask = async (
    newTaskData: Omit<Task, 'id' | 'commentsCount' | 'updatedAt'>
  ) => {
    try {
      const created = await tasksApi.createTask(newTaskData);
      setTasks((prev) => [created, ...prev]);
      triggerToast("Task added successfully");
    } catch (e: any) {
      triggerToast(`Failed to add task: ${e.message || e}`);
    }
  };

  // Client Handlers
  const handleCreateClient = async (newClientData: Omit<Client, 'id'>) => {
    try {
      const created = await clientsApi.createClient(newClientData);
      setClients((prev) => [created, ...prev]);
      triggerToast(`Client "${created.name}" added successfully`);
    } catch (e: any) {
      triggerToast(`Failed to add client: ${e.message || e}`);
    }
  };

  const handleUpdateClient = async (updatedClient: Client) => {
    try {
      const updated = await clientsApi.updateClient(updatedClient);
      setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      triggerToast(`Client "${updated.name}" updated successfully`);
    } catch (e: any) {
      triggerToast(`Failed to update client: ${e.message || e}`);
    }
  };

  const handleToggleClientStatus = async (clientId: string, currentStatus: 'Active' | 'Inactive') => {
    try {
      const updated = await clientsApi.toggleClientStatus(clientId, currentStatus);
      setClients((prev) => prev.map((c) => (c.id === clientId ? updated : c)));
    } catch (e: any) {
      triggerToast(`Failed to update client status: ${e.message || e}`);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: 'Active' | 'Inactive') => {
    try {
      const updated = await usersApi.toggleUserStatus(userId, currentStatus);
      setUsersList((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      triggerToast(`User account ${updated.status === 'Active' ? 'activated' : 'deactivated'} successfully.`);
    } catch (e: any) {
      triggerToast(`Failed to update user status: ${e.message || e}`);
    }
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

