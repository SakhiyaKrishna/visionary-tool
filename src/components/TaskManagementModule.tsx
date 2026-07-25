import React, { useState, useMemo } from 'react';
import { 
  Kanban, 
  List, 
  Calendar, 
  Filter, 
  Plus, 
  Clock, 
  UserCheck, 
  Building2, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  ChevronDown,
  Sparkles,
  ArrowRight,
  ListTodo,
  FileText,
  Search,
  Users
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskStatus, TaskPriority, TaskViewMode, WireframeMode } from '../types';

interface TaskManagementModuleProps {
  tasks: Task[];
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  wireframeMode: WireframeMode;
  showAnnotations: boolean;
  searchQuery?: string;
  onSelectTask: (task: Task) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onOpenNewTaskModal: () => void;
  onOpenAiDecomposeModal?: () => void;
}

export const TaskManagementModule: React.FC<TaskManagementModuleProps> = ({
  tasks,
  clients,
  teamMembers,
  wireframeMode,
  showAnnotations,
  searchQuery = '',
  onSelectTask,
  onUpdateTaskStatus,
  onOpenNewTaskModal,
  onOpenAiDecomposeModal,
}) => {
  const [viewMode, setViewMode] = useState<TaskViewMode>('kanban');
  const [selectedClientFilter, setSelectedClientFilter] = useState<string>('all');
  const [selectedAssigneeFilter, setSelectedAssigneeFilter] = useState<string>('all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('all');
  const [localSearch, setLocalSearch] = useState<string>('');

  // Swimlane grouping & collapse state
  const [groupByAssignee, setGroupByAssignee] = useState<boolean>(true);
  const [collapsedAssignees, setCollapsedAssignees] = useState<Record<string, boolean>>({});

  // Drag and Drop state
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColKey, setDragOverColKey] = useState<string | null>(null);

  const activeSearch = localSearch || searchQuery;

  // Filter tasks based on search & dropdowns
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(activeSearch.toLowerCase()) ||
      t.description.toLowerCase().includes(activeSearch.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(activeSearch.toLowerCase()));

    const matchesClient = selectedClientFilter === 'all' || t.clientId === selectedClientFilter;
    const matchesAssignee =
      selectedAssigneeFilter === 'all'
        ? true
        : selectedAssigneeFilter === 'unassigned'
        ? !t.assigneeId || !teamMembers.some((m) => m.id === t.assigneeId)
        : t.assigneeId === selectedAssigneeFilter;
    const matchesPriority = selectedPriorityFilter === 'all' || t.priority === selectedPriorityFilter;

    return matchesSearch && matchesClient && matchesAssignee && matchesPriority;
  });

  // Unique list of assignees for swimlanes
  const assigneeList = useMemo(() => {
    let list = [...teamMembers];
    if (selectedAssigneeFilter !== 'all') {
      if (selectedAssigneeFilter === 'unassigned') {
        list = [];
      } else {
        list = list.filter((m) => m.id === selectedAssigneeFilter);
      }
    }

    // Always include Unassigned Tasks row at top when viewing all or when unassigned filter selected
    if (selectedAssigneeFilter === 'all' || selectedAssigneeFilter === 'unassigned') {
      list.unshift({
        id: 'unassigned',
        name: 'Unassigned Tasks',
        role: 'Pending Assignment',
        status: 'Away',
        avatar: '',
        location: 'Unassigned',
        timezone: 'UTC',
        utcOffset: 0,
        capacityWeeklyHours: 0,
        assignedHoursThisWeek: 0,
        velocityScore: 0,
        csatAvg: 0,
        billableEfficiency: 0,
        topSkills: [],
      });
    }

    return list;
  }, [teamMembers, selectedAssigneeFilter]);

  // Calculate metrics
  const totalEstimated = filteredTasks.reduce((acc, t) => acc + t.estimatedHours, 0);
  const totalLogged = filteredTasks.reduce((acc, t) => acc + t.loggedHours, 0);
  const inProgressCount = filteredTasks.filter((t) => t.status === 'in_progress').length;
  const reviewCount = filteredTasks.filter((t) => t.status === 'review').length;

  const columns: { key: TaskStatus; title: string; color: string; badgeBg: string }[] = [
    { key: 'backlog', title: 'Backlog', color: 'border-slate-300', badgeBg: 'bg-slate-100 text-slate-700' },
    { key: 'todo', title: 'To Do', color: 'border-teal-300', badgeBg: 'bg-teal-50 text-teal-800' },
    { key: 'in_progress', title: 'In Progress', color: 'border-teal-500', badgeBg: 'bg-teal-600 text-white' },
    { key: 'review', title: 'Client Review', color: 'border-amber-400', badgeBg: 'bg-amber-100 text-amber-900' },
    { key: 'done', title: 'Completed', color: 'border-emerald-500', badgeBg: 'bg-emerald-100 text-emerald-900' },
  ];

  const getPriorityBadge = (p: TaskPriority) => {
    switch (p) {
      case 'urgent':
        return <span className="bg-rose-100 text-rose-800 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-300">URGENT</span>;
      case 'high':
        return <span className="bg-amber-100 text-amber-800 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-300">HIGH</span>;
      case 'medium':
        return <span className="bg-teal-100 text-teal-800 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-teal-300">MED</span>;
      case 'low':
        return <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-300">LOW</span>;
    }
  };

  const getClientName = (clientId: string) => {
    return clients.find((c) => c.id === clientId)?.name || 'Internal Task';
  };

  const getAssignee = (assigneeId: string) => {
    return teamMembers.find((m) => m.id === assigneeId);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Section with Title & Create Task Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-teal-100/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-black text-teal-950 tracking-tight">Task Board & Workflow</h1>
            <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-teal-50 text-teal-800 rounded-full border border-teal-200">
              {filteredTasks.length} Tasks
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Manage agency workload, track stage progress, and organize team swimlanes.
          </p>
        </div>

        <button
          onClick={onOpenNewTaskModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Create Task</span>
        </button>
      </div>

      {/* UX Annotation Callout Card (If showAnnotations toggled) */}
      {showAnnotations && (
        <div className="bg-amber-50/90 border-l-4 border-amber-500 p-3.5 rounded-r-xl font-mono text-xs text-amber-900 shadow-xs flex items-start gap-3">
          <FileText className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block uppercase tracking-wider text-[11px] text-amber-800">
              [UX WIREFRAME SPEC: TASK MANAGEMENT MODULE]
            </span>
            <p className="mt-0.5 text-amber-900 text-[11px] leading-relaxed">
              Designed with a primary light mode Teal palette (<code className="font-bold">#0d9488</code>) to maintain high contrast legibility for remote async teams.
              Includes drag-and-drop Kanban state triggers, live assignee timezone status indicators, subtask progress bars, and client retainer linking tags.
            </p>
          </div>
        </div>
      )}

      {/* Toolbar: Search, View Controls & Filters */}
      <div className="bg-white rounded-2xl p-4 border border-teal-100/90 shadow-2xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        
        {/* Left Side: Search & View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Search Input Box */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 text-slate-900 text-xs font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all placeholder:text-slate-400"
            />
          </div>

          {/* View Switcher Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white text-teal-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5 text-teal-600" />
              <span>Kanban</span>
            </button>

            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-teal-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5 text-teal-600" />
              <span>List</span>
            </button>

            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white text-teal-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-teal-600" />
              <span>Gantt</span>
            </button>
          </div>
        </div>

        {/* Right Side: Filter Dropdowns */}
        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-slate-500 font-medium mr-1">
              <Filter className="w-3.5 h-3.5 text-teal-600" />
              <span className="font-bold">Filter:</span>
            </div>

            {/* Client Filter */}
            <select
              value={selectedClientFilter}
              onChange={(e) => setSelectedClientFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-1.5 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
            >
              <option value="all">All Clients ({clients.length})</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            {/* Assignee Filter */}
            <select
              value={selectedAssigneeFilter}
              onChange={(e) => setSelectedAssigneeFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-1.5 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
            >
              <option value="all">All Team ({teamMembers.length})</option>
              <option value="unassigned">Unassigned Tasks</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.timezone.split(' ')[0]})</option>
              ))}
            </select>

            {/* Priority Filter */}
            <select
              value={selectedPriorityFilter}
              onChange={(e) => setSelectedPriorityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-1.5 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Swimlane Grouping Toggle */}
            {viewMode === 'kanban' && (
              <button
                onClick={() => setGroupByAssignee(!groupByAssignee)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
                  groupByAssignee
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="Toggle Swimlanes by Assignee"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Assignee Swimlanes</span>
              </button>
            )}

            {(selectedClientFilter !== 'all' || selectedAssigneeFilter !== 'all' || selectedPriorityFilter !== 'all' || localSearch) && (
              <button
                onClick={() => {
                  setSelectedClientFilter('all');
                  setSelectedAssigneeFilter('all');
                  setSelectedPriorityFilter('all');
                  setLocalSearch('');
                }}
                className="text-teal-700 hover:underline text-xs font-bold px-2 py-1 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: KANBAN BOARD WITH ASSIGNEE SWIMLANES */}
      {viewMode === 'kanban' && (
        <div className="bg-white rounded-2xl border border-teal-100/90 shadow-2xs p-4 sm:p-5 overflow-x-auto scrollbar-thin scrollbar-thumb-teal-200/80">
          <div className="min-w-max space-y-4">
            {/* Top Sticky Header Row across columns */}
            <div className="flex gap-4 bg-slate-100/90 p-3 rounded-xl border border-slate-200 sticky top-0 z-10 shadow-2xs backdrop-blur-xs">
              {/* Stage Columns Headers */}
              {columns.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.key);
                const colLogged = colTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);

                return (
                  <div
                    key={col.key}
                    className="w-[290px] sm:w-[320px] shrink-0 flex items-center justify-between px-3.5 py-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs group/header hover:border-teal-300 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono">
                        {col.title}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${col.badgeBg}`}>
                        {colTasks.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500 font-bold">{colLogged}h logged</span>
                      <button
                        onClick={onOpenNewTaskModal}
                        title={`Add task to ${col.title}`}
                        className="p-1 text-slate-400 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-all cursor-pointer flex items-center gap-1 font-bold text-[11px]"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Swimlane Rows by Assignee */}
            {groupByAssignee ? (
              assigneeList.map((assignee) => {
                const isUnassigned = assignee.id === 'unassigned';
                const assigneeTasks = filteredTasks.filter((t) => {
                  if (isUnassigned) {
                    return !t.assigneeId || !teamMembers.some((m) => m.id === t.assigneeId);
                  }
                  return t.assigneeId === assignee.id;
                });

                const isCollapsed = collapsedAssignees[assignee.id];
                const totalAssignedHours = assigneeTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);

                return (
                  <div
                    key={assignee.id}
                    className="bg-slate-50/50 rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all"
                  >
                    {/* Collapsible Section Title Row */}
                    <div
                      onClick={() =>
                        setCollapsedAssignees((prev) => ({
                          ...prev,
                          [assignee.id]: !prev[assignee.id],
                        }))
                      }
                      className="sticky left-0 z-5 flex items-center justify-between bg-teal-50/90 hover:bg-teal-100/80 p-3 px-4 border-b border-teal-100/80 cursor-pointer select-none transition-colors"
                    >
                    <div className="flex items-center gap-3">
                      <button className="p-1 text-teal-800 hover:bg-teal-200/50 rounded-lg transition-colors">
                        {isCollapsed ? <ChevronRight className="w-4 h-4 stroke-[3]" /> : <ChevronDown className="w-4 h-4 stroke-[3]" />}
                      </button>

                      {assignee.avatar ? (
                        <img
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-7 h-7 rounded-full object-cover ring-2 ring-teal-500/30"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                          ?
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-teal-950">{assignee.name}</span>
                        {!isUnassigned && assignee.role && (
                          <span className="text-xs text-slate-500 font-medium hidden sm:inline-block">({assignee.role})</span>
                        )}
                      </div>

                      {!isUnassigned && (
                        <div className="hidden md:flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-teal-200/80 text-[10px] font-semibold text-slate-600 shadow-2xs">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              assignee.status === 'Active Focus'
                                ? 'bg-emerald-500'
                                : assignee.status === 'In Deep Work'
                                ? 'bg-amber-500'
                                : 'bg-slate-400'
                            }`}
                          ></span>
                          <span>{assignee.status}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-slate-500 font-bold">{assigneeTasks.length} Tasks</span>
                      <span className="font-black text-teal-900 bg-white px-2.5 py-1 rounded-lg border border-teal-200 shadow-2xs">
                        {totalAssignedHours}h Total
                      </span>
                    </div>
                  </div>

                  {/* Stage Columns Row for this Assignee */}
                  {!isCollapsed && (
                    <div className="flex gap-4 p-3">
                      {columns.map((col) => {
                        const colTasks = assigneeTasks.filter((t) => t.status === col.key);
                        const colKeyWithAssignee = `${assignee.id}-${col.key}`;
                        const isDragOver = dragOverColKey === colKeyWithAssignee;

                        return (
                          <div
                            key={col.key}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverColKey !== colKeyWithAssignee) {
                                setDragOverColKey(colKeyWithAssignee);
                              }
                            }}
                            onDragLeave={(e) => {
                              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                setDragOverColKey(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                              if (taskId) {
                                onUpdateTaskStatus(taskId, col.key);
                              }
                              setDragOverColKey(null);
                              setDraggedTaskId(null);
                            }}
                            className={`w-[290px] sm:w-[320px] shrink-0 bg-slate-50/70 rounded-xl p-2.5 border transition-all ${col.color} flex flex-col min-h-[140px] ${
                              isDragOver ? 'ring-2 ring-teal-500 bg-teal-50/80 border-teal-500 shadow-md scale-[1.01]' : ''
                            }`}
                          >
                            {/* Task Cards in this swimlane cell */}
                            <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
                              {colTasks.length === 0 ? (
                                <div
                                  className={`border-2 border-dashed rounded-xl p-3 text-center text-[11px] font-mono my-2 transition-all ${
                                    isDragOver
                                      ? 'border-teal-500 bg-teal-100/60 text-teal-900 font-bold'
                                      : 'border-slate-200/80 text-slate-400'
                                  }`}
                                >
                                  <span>{isDragOver ? 'Drop task here' : 'No tasks'}</span>
                                </div>
                              ) : (
                                colTasks.map((task) => {
                                  const clientName = getClientName(task.clientId);
                                  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

                                  return (
                                    <div
                                      key={task.id}
                                      draggable
                                      onDragStart={(e) => {
                                        e.stopPropagation();
                                        e.dataTransfer.setData('text/plain', task.id);
                                        e.dataTransfer.effectAllowed = 'move';
                                        setDraggedTaskId(task.id);
                                      }}
                                      onDragEnd={() => {
                                        setDraggedTaskId(null);
                                        setDragOverColKey(null);
                                      }}
                                      onClick={() => onSelectTask(task)}
                                      className={`bg-white rounded-xl p-3 border border-l-4 shadow-2xs transition-all cursor-grab active:cursor-grabbing hover:shadow-md group relative ${
                                        draggedTaskId === task.id ? 'opacity-40 scale-95 border-teal-400 ring-2 ring-teal-300' : ''
                                      } ${
                                        task.priority === 'urgent'
                                          ? 'border-l-rose-500 border-slate-200'
                                          : task.status === 'in_progress'
                                          ? 'border-l-teal-500 border-slate-200'
                                          : 'border-l-teal-300 border-slate-200'
                                      }`}
                                    >
                                      {/* Top Badges */}
                                      <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                                          <span className="text-[10px] font-black text-teal-900 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200 uppercase tracking-tight truncate">
                                            {clientName}
                                          </span>
                                          <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase font-mono">
                                            {task.type || 'Feature'}
                                          </span>
                                        </div>
                                        {getPriorityBadge(task.priority)}
                                      </div>

                                      {/* Title */}
                                      <h4 className="text-xs font-black text-teal-950 leading-tight group-hover:text-teal-600 transition-colors">
                                        {task.title}
                                      </h4>

                                      {/* Description */}
                                      <p className="text-[11px] font-medium text-slate-500 line-clamp-2 mt-1 leading-snug">
                                        {task.description}
                                      </p>

                                      {/* Start Date & Subtasks footer */}
                                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-600">
                                        <div className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                                          <Calendar className="w-3 h-3 text-teal-600" />
                                          <span>Start: {task.startDate || '2026-07-24'}</span>
                                        </div>
                                        {task.subtasks.length > 0 && (
                                          <span className="text-[10px] font-bold text-slate-500">
                                            {completedSubtasks}/{task.subtasks.length} subtasks
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            {/* Column Card Add Task Action */}
                            <button
                              onClick={onOpenNewTaskModal}
                              className="w-full mt-2 py-1.5 px-3 rounded-lg border border-dashed border-slate-200/90 hover:border-teal-400 hover:bg-teal-50/70 text-slate-500 hover:text-teal-800 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer group/addbtn shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[3] text-slate-400 group-hover/addbtn:text-teal-600" />
                              <span>Add Task</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            /* Standard Columns View if Group By Assignee toggled off */
            <div className="flex gap-4">
              {columns.map((col) => {
                const columnTasks = filteredTasks.filter((t) => t.status === col.key);
                const colLogged = columnTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
                const isDragOver = dragOverColKey === col.key;

                return (
                  <div
                    key={col.key}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverColKey !== col.key) setDragOverColKey(col.key);
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverColKey(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                      if (taskId) onUpdateTaskStatus(taskId, col.key);
                      setDragOverColKey(null);
                      setDraggedTaskId(null);
                    }}
                    className={`w-[290px] sm:w-[320px] shrink-0 bg-slate-50/80 rounded-2xl p-3 border transition-all ${col.color} flex flex-col min-h-[520px] ${
                      isDragOver ? 'ring-2 ring-teal-500 bg-teal-50/80 border-teal-500 shadow-md scale-[1.01]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono">
                          {col.title}
                        </span>
                        <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold ${col.badgeBg}`}>
                          {columnTasks.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500 font-bold">{colLogged}h logged</span>
                        <button
                          onClick={onOpenNewTaskModal}
                          className="p-1 hover:bg-teal-100/70 text-slate-500 hover:text-teal-800 rounded-lg transition-colors cursor-pointer"
                          title={`Add task to ${col.title}`}
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                      {columnTasks.map((task) => {
                        const clientName = getClientName(task.clientId);
                        const assignee = getAssignee(task.assigneeId);
                        return (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', task.id);
                              setDraggedTaskId(task.id);
                            }}
                            onClick={() => onSelectTask(task)}
                            className="bg-white rounded-xl p-3.5 border shadow-2xs hover:shadow-md cursor-grab"
                          >
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black text-teal-900 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                                  {clientName}
                                </span>
                                <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase font-mono">
                                  {task.type || 'Feature'}
                                </span>
                              </div>
                              {getPriorityBadge(task.priority)}
                            </div>
                            <h4 className="text-sm font-black text-teal-950">{task.title}</h4>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{task.description}</p>
                            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                              <span className="font-mono text-slate-600 text-[11px] flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-teal-600" />
                                <span>Start: {task.startDate || '2026-07-24'}</span>
                              </span>
                              {assignee && (
                                <img src={assignee.avatar} alt={assignee.name} className="w-6 h-6 rounded-full object-cover" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={onOpenNewTaskModal}
                      className="w-full mt-3 py-2 px-3 rounded-xl border border-dashed border-slate-200 hover:border-teal-400 hover:bg-teal-50/70 text-slate-500 hover:text-teal-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer group/addbtn shrink-0"
                    >
                      <Plus className="w-4 h-4 stroke-[3] text-slate-400 group-hover/addbtn:text-teal-600" />
                      <span>Add Task</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: LIST TABLE VIEW */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Task Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Start Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => {
                  const clientName = getClientName(task.clientId);
                  const assignee = getAssignee(task.assigneeId);

                  return (
                    <tr
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="hover:bg-teal-50/30 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900 group-hover:text-teal-700">
                        {task.title}
                        <div className="text-[11px] text-slate-500 font-normal line-clamp-1 mt-0.5">
                          {task.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 uppercase font-mono">
                          {task.type || 'Feature'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        <span className="bg-teal-50 text-teal-800 px-2 py-0.5 rounded border border-teal-200">
                          {clientName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {assignee ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={assignee.avatar}
                              alt={assignee.name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            <span className="font-medium text-slate-800">{assignee.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                          {task.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">{getPriorityBadge(task.priority)}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 text-[11px]">
                        {task.startDate || '2026-07-24'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                        {task.dueDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTask(task);
                          }}
                          className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded font-semibold text-[11px]"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 3: TIMELINE / GANTT VIEW */}
      {viewMode === 'timeline' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm font-mono uppercase">Sprint Timeline Gantt Wireframe</h3>
            <span className="text-xs text-slate-500 font-mono">July 2026 - Sprint Schedule</span>
          </div>

          <div className="space-y-3">
            {filteredTasks.map((t) => {
              const clientName = getClientName(t.clientId);
              const progressPct = Math.min(100, Math.round((t.loggedHours / (t.estimatedHours || 8)) * 100));

              return (
                <div key={t.id} className="p-3 bg-slate-50/80 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="w-full md:w-1/3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-teal-700 font-bold bg-teal-100 px-1.5 py-0.5 rounded">
                        {clientName}
                      </span>
                      <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase font-mono">
                        {t.type || 'Feature'}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 mt-1">{t.title}</h4>
                    <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                      Start: {t.startDate || '2026-07-24'} • Due: {t.dueDate}
                    </p>
                  </div>

                  {/* Horizontal Bar Chart Gantt Simulation */}
                  <div className="w-full md:w-2/3 bg-slate-200/80 rounded-full h-5 relative overflow-hidden flex items-center px-2">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-teal-600 h-full rounded-full flex items-center justify-end px-2 text-[10px] font-mono text-white font-bold transition-all duration-500"
                      style={{ width: `${Math.max(15, progressPct)}%` }}
                    >
                      {progressPct}% ({t.loggedHours}h)
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
