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
  WireframeMode 
} from './types';
import { WireframeInspector } from './components/WireframeInspector';
import { SidebarNavigation } from './components/SidebarNavigation';
import { HeaderNavbar } from './components/HeaderNavbar';
import { HomePage } from './components/HomePage';
import { TaskManagementModule } from './components/TaskManagementModule';
import { ClientManagementModule } from './components/ClientManagementModule';
import { LeadManagementModule } from './components/LeadManagementModule';
import { PerformanceTrackerModule } from './components/PerformanceTrackerModule';
import { RemoteCheckinsModule } from './components/RemoteCheckinsModule';
import { SpecTokensModule } from './components/SpecTokensModule';
import { TaskModal } from './components/TaskModal';
import { NewTaskModal } from './components/NewTaskModal';

export default function App() {
  // Global Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Global Data State
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [clients] = useState<Client[]>(INITIAL_CLIENTS);
  const [teamMembers] = useState<RemoteTeamMember[]>(INITIAL_TEAM_MEMBERS);

  // Wireframe Inspector Settings
  const [wireframeMode, setWireframeMode] = useState<WireframeMode>('interactive');
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);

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
    <div className={`min-h-screen bg-teal-50/30 text-slate-900 font-sans antialiased selection:bg-teal-200 selection:text-teal-900 relative ${
      wireframeMode === 'blueprint' ? 'font-mono' : ''
    }`}>
      
      {/* 12-Column Layout Grid Overlay */}
      {showGrid && (
        <div className="fixed inset-0 pointer-events-none z-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-12 gap-4 h-full opacity-15">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="bg-teal-600 h-full border-x border-teal-700"></div>
          ))}
        </div>
      )}

      {/* 1. Top Wireframe Inspector Bar */}
      <WireframeInspector
        wireframeMode={wireframeMode}
        showGrid={showGrid}
        showAnnotations={showAnnotations}
        onToggleMode={(mode) => setWireframeMode(mode)}
        onToggleGrid={() => setShowGrid(!showGrid)}
        onToggleAnnotations={() => setShowAnnotations(!showAnnotations)}
      />

      {/* 2. Main Flex Container: Left Sidebar Navigation & Right Workspace */}
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-45px)]">
        
        {/* Left Side Navigation Bar */}
        <SidebarNavigation
          taskCount={tasks.length}
          wireframeMode={wireframeMode}
          isOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
        />

        {/* Right Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Top Navbar */}
          <HeaderNavbar />

          {/* Main View Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {activeTab === 'home' && (
              <HomePage
                tasks={tasks}
                clients={clients}
                teamMembers={teamMembers}
                wireframeMode={wireframeMode}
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
                wireframeMode={wireframeMode}
                showAnnotations={showAnnotations}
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
                wireframeMode={wireframeMode}
                showAnnotations={showAnnotations}
                onOpenNewClientModal={() => {}}
                onGenerateAiReport={() => {}}
                onSelectClientPortal={() => {}}
              />
            )}

            {activeTab === 'leads' && (
              <LeadManagementModule
                wireframeMode={wireframeMode}
                showAnnotations={showAnnotations}
              />
            )}

            {activeTab === 'performance' && (
              <PerformanceTrackerModule
                teamMembers={teamMembers}
                tasks={tasks}
                wireframeMode={wireframeMode}
                showAnnotations={showAnnotations}
                onFetchAiInsights={() => {}}
              />
            )}

            {activeTab === 'checkins' && (
              <RemoteCheckinsModule
                teamMembers={teamMembers}
                wireframeMode={wireframeMode}
                showAnnotations={showAnnotations}
                onAddStandupCheckin={() => {}}
              />
            )}

            {activeTab === 'spec_tokens' && (
              <SpecTokensModule />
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
