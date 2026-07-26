import React, { useState } from 'react';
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
} from './types';
import { SidebarNavigation } from './components/navigation/SidebarNavigation';
import { HomePage } from './components/home/HomePage';
import { TaskManagementModule } from './components/task-management/TaskManagementModule';
import { ClientManagementModule } from './components/client-management/ClientManagementModule';
import { LeadManagementModule } from './components/lead-management/LeadManagementModule';
import { PerformanceTrackerModule } from './components/lead-management/PerformanceTrackerModule';
import { TaskModal } from './components/task-management/TaskModal';
import { NewTaskModal } from './components/task-management/NewTaskModal';

export default function App() {
  // Global Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Global Data State
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [clients] = useState<Client[]>(INITIAL_CLIENTS);
  const [teamMembers] = useState<RemoteTeamMember[]>(INITIAL_TEAM_MEMBERS);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sidebar Navigation Open/Close State
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Modals
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState<boolean>(false);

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
    newTaskData: Omit<Task, 'id' | 'loggedHours' | 'commentsCount' | 'updatedAt'>
  ) => {
    const created: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      loggedHours: 0,
      commentsCount: 0,
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [created, ...prev]);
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
        />

        {/* Right Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* Main View Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {activeTab === 'home' && (
              <HomePage
                tasks={tasks}
                clients={clients}
                teamMembers={teamMembers}
                onNavigate={(tab) => setActiveTab(tab)}
                onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
                onSelectTask={(task) => setSelectedTask(task)}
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
                tasks={tasks}
                onOpenNewClientModal={() => { }}
                onGenerateAiReport={() => { }}
                onSelectClientPortal={() => { }}
              />
            )}

            {activeTab === 'leads' && (
              <LeadManagementModule
              />
            )}

            {activeTab === 'performance' && (
              <PerformanceTrackerModule
                teamMembers={teamMembers}
                tasks={tasks}
                onFetchAiInsights={() => { }}
              />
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

    </div>
  );
}
