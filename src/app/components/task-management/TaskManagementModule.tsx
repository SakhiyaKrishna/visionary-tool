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
  Users,
  SlidersHorizontal,
  Check,
  RotateCcw,
  X,
  Columns
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskStatus, TaskPriority, TaskViewMode } from '../../../types';

const ALL_COLUMNS: { key: TaskStatus; title: string; color: string; badgeBg: string; description: string }[] = [
  { key: 'todo', title: 'Todo', color: 'border-teal-300', badgeBg: 'bg-teal-50 text-teal-800 border border-teal-200', description: 'Queued for execution' },
  { key: 'in_progress', title: 'InProgress', color: 'border-teal-500', badgeBg: 'bg-teal-600 text-white', description: 'Active development & execution' },
  { key: 'on_hold', title: 'On hold', color: 'border-orange-400', badgeBg: 'bg-orange-100 text-orange-900 border border-orange-200', description: 'Paused or blocked' },
  { key: 'in_review', title: 'InReview', color: 'border-purple-400', badgeBg: 'bg-purple-100 text-purple-900 border border-purple-200', description: 'Under review or QA' },
  { key: 'waiting_client', title: 'Waiting for client response', color: 'border-amber-400', badgeBg: 'bg-amber-100 text-amber-900 border border-amber-200', description: 'Awaiting client feedback' },
  { key: 'waiting_amc', title: 'Waiting for AMC Response', color: 'border-indigo-400', badgeBg: 'bg-indigo-100 text-indigo-900 border border-indigo-200', description: 'Awaiting response from AMC' },
  { key: 'completed', title: 'Completed', color: 'border-emerald-500', badgeBg: 'bg-emerald-100 text-emerald-900 border border-emerald-200', description: 'Finished and delivered' },
  { key: 'archived', title: 'Delete / archive', color: 'border-slate-400', badgeBg: 'bg-slate-200 text-slate-800 border border-slate-300', description: 'Archived or deleted tasks' },
];

const isTaskInColumn = (taskStatus: TaskStatus, colKey: TaskStatus) => {
  if (taskStatus === colKey) return true;
  return false;
};

interface TaskManagementModuleProps {
  tasks: Task[];
  clients: Client[];
  teamMembers: RemoteTeamMember[];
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

  // Status column selection state
  const [selectedStatusColumns, setSelectedStatusColumns] = useState<TaskStatus[]>([
    'todo',
    'in_progress',
    'on_hold',
    'in_review',
    'waiting_client',
    'waiting_amc',
    'completed',
    'archived',
  ]);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);

  // Swimlane grouping & collapse state
  const [groupByAssignee, setGroupByAssignee] = useState<boolean>(true);
  const [collapsedAssignees, setCollapsedAssignees] = useState<Record<string, boolean>>({});

  // Drag and Drop state
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColKey, setDragOverColKey] = useState<string | null>(null);

  const activeSearch = localSearch || searchQuery;

  // Active columns derived from selection
  const columns = useMemo(() => {
    return ALL_COLUMNS.filter((col) => selectedStatusColumns.includes(col.key));
  }, [selectedStatusColumns]);

  const toggleColumn = (key: TaskStatus) => {
    if (selectedStatusColumns.includes(key)) {
      if (selectedStatusColumns.length > 1) {
        setSelectedStatusColumns((prev) => prev.filter((k) => k !== key));
      }
    } else {
      const ordered = ALL_COLUMNS.map((c) => c.key).filter((k) => k === key || selectedStatusColumns.includes(k));
      setSelectedStatusColumns(ordered);
    }
  };

  const selectAllColumns = () => {
    setSelectedStatusColumns(ALL_COLUMNS.map((c) => c.key));
  };

  const selectActiveOnly = () => {
    setSelectedStatusColumns(['todo', 'in_progress', 'on_hold', 'in_review', 'waiting_client', 'waiting_amc']);
  };

  const getClient = (clientId?: string) => {
    if (!clientId) return null;
    return clients.find((c) => c.id === clientId || c.name.toLowerCase() === clientId.toLowerCase()) || null;
  };

  const getClientName = (clientId?: string) => {
    const client = getClient(clientId);
    return client ? client.name : (clientId && clientId !== '' ? clientId : 'Internal / No Client');
  };

  const getAssignee = (assigneeId: string) => {
    return teamMembers.find((m) => m.id === assigneeId);
  };

  // Filter tasks based on search & dropdowns
  const filteredTasks = tasks.filter((t) => {
    const clientObj = getClient(t.clientId);
    const clientName = clientObj?.name || t.clientId || '';

    const matchesSearch =
      !activeSearch.trim() ||
      t.title.toLowerCase().includes(activeSearch.toLowerCase()) ||
      t.description.toLowerCase().includes(activeSearch.toLowerCase()) ||
      clientName.toLowerCase().includes(activeSearch.toLowerCase());

    const matchesClient =
      selectedClientFilter === 'all'
        ? true
        : selectedClientFilter === 'none'
          ? !t.clientId || t.clientId === ''
          : t.clientId === selectedClientFilter || (clientObj && clientObj.id === selectedClientFilter);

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

    const hasUnassigned = filteredTasks.some(
      (t) => !t.assigneeId || t.assigneeId === 'unassigned' || !teamMembers.some((m) => m.id === t.assigneeId)
    );

    // Only include Unassigned Tasks row if selectedAssigneeFilter === 'unassigned' or if there are unassigned tasks
    if (selectedAssigneeFilter === 'unassigned' || (selectedAssigneeFilter === 'all' && hasUnassigned)) {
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
  }, [teamMembers, selectedAssigneeFilter, filteredTasks]);

  // Calculate metrics
  const inProgressCount = filteredTasks.filter((t) => t.status === 'in_progress').length;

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

  return (
    <div className="space-y-6">
      {/* Top Header Section with Title & Create Task Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-teal-100/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-black text-teal-950 tracking-tight">Task Management</h1>
            <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-teal-50 text-teal-800 rounded-full border border-teal-200">
              {filteredTasks.length} {filteredTasks.length === 1 ? 'Task' : 'Tasks'}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Manage client deliverables and team execution across stages
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Status Column Config Button & Popover */}
          <div className="relative">
            <button
              onClick={() => setIsConfigModalOpen(!isConfigModalOpen)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${selectedStatusColumns.length < ALL_COLUMNS.length
                ? 'bg-amber-500 text-white border-amber-500 shadow-xs hover:bg-amber-600'
                : 'bg-teal-50/80 border-teal-200 text-teal-900 hover:bg-teal-100'
                }`}
              title="Configure visible status columns on the board"
            >
              <Columns className="w-4 h-4 text-teal-700" />
              <span>Columns</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${selectedStatusColumns.length < ALL_COLUMNS.length
                  ? 'bg-white text-amber-950 font-black'
                  : 'bg-teal-200/80 text-teal-900 font-bold'
                  }`}
              >
                {selectedStatusColumns.length}/{ALL_COLUMNS.length}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {/* Dropdown Popover Modal */}
            {isConfigModalOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsConfigModalOpen(false)}
                />

                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-teal-100 z-30 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <h3 className="text-xs font-black text-teal-950 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600" />
                        <span>Status Columns</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                        Select columns to display on board
                      </p>
                    </div>
                    <button
                      onClick={() => setIsConfigModalOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Column Selection Checklist */}
                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                    {ALL_COLUMNS.map((col) => {
                      const isSelected = selectedStatusColumns.includes(col.key);
                      const count = filteredTasks.filter((t) => isTaskInColumn(t.status, col.key)).length;

                      return (
                        <button
                          key={col.key}
                          type="button"
                          onClick={() => toggleColumn(col.key)}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${isSelected
                            ? 'bg-teal-50/70 border-teal-300/80 shadow-2xs'
                            : 'bg-slate-50/50 border-slate-200/80 text-slate-400 opacity-60 hover:opacity-100 hover:bg-slate-100'
                            }`}
                        >
                          <div
                            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors ${isSelected
                              ? 'bg-teal-600 border-teal-600 text-white'
                              : 'border-slate-300 bg-white'
                              }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className={`text-xs font-bold ${isSelected ? 'text-teal-950' : 'text-slate-600'}`}>
                                {col.title}
                              </span>
                              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${col.badgeBg}`}>
                                {count} tasks
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                              {col.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Presets & Reset Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                    <button
                      onClick={selectActiveOnly}
                      className="text-teal-700 hover:text-teal-900 font-bold hover:underline cursor-pointer"
                    >
                      Active Stages Only
                    </button>

                    <button
                      onClick={selectAllColumns}
                      className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3 text-teal-600" />
                      <span>Show All ({ALL_COLUMNS.length})</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            onClick={onOpenNewTaskModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* FILTER & VIEW CONTROLS TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl border border-teal-100/90 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks, descriptions, or client name..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-8 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
            />
            {localSearch && (
              <button
                onClick={() => setLocalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns Grid */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Client Filter Dropdown */}
            <div className="relative flex-1 sm:flex-none min-w-[170px]">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <select
                  value={selectedClientFilter}
                  onChange={(e) => setSelectedClientFilter(e.target.value)}
                  className={`w-full bg-slate-50 border rounded-xl py-2 pl-2.5 pr-8 text-xs font-semibold appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all ${selectedClientFilter !== 'all'
                    ? 'border-teal-500 bg-teal-50/50 text-teal-950 ring-1 ring-teal-500/20'
                    : 'border-slate-200/80 text-slate-700'
                    }`}
                >
                  <option value="all">All Clients ({clients.length})</option>
                  {clients.map((c) => {
                    const clientTaskCount = tasks.filter(
                      (t) => t.clientId === c.id || t.clientId?.toLowerCase() === c.name.toLowerCase()
                    ).length;
                    const isInactive = c.status === 'Inactive' || c.isActive === false;
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} {isInactive ? '(Inactive)' : ''} ({clientTaskCount})
                      </option>
                    );
                  })}
                  <option value="none">Internal / No Client</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Assignee Filter Dropdown */}
            <div className="relative flex-1 sm:flex-none min-w-[150px]">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Users className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <select
                  value={selectedAssigneeFilter}
                  onChange={(e) => setSelectedAssigneeFilter(e.target.value)}
                  className={`w-full bg-slate-50 border rounded-xl py-2 pl-2.5 pr-8 text-xs font-semibold appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all ${selectedAssigneeFilter !== 'all'
                    ? 'border-teal-500 bg-teal-50/50 text-teal-950 ring-1 ring-teal-500/20'
                    : 'border-slate-200/80 text-slate-700'
                    }`}
                >
                  <option value="all">All Assignees</option>
                  <option value="unassigned">Unassigned Tasks</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Priority Filter Dropdown */}
            <div className="relative flex-1 sm:flex-none min-w-[130px]">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <AlertCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <select
                  value={selectedPriorityFilter}
                  onChange={(e) => setSelectedPriorityFilter(e.target.value)}
                  className={`w-full bg-slate-50 border rounded-xl py-2 pl-2.5 pr-8 text-xs font-semibold appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all ${selectedPriorityFilter !== 'all'
                    ? 'border-teal-500 bg-teal-50/50 text-teal-950 ring-1 ring-teal-500/20'
                    : 'border-slate-200/80 text-slate-700'
                    }`}
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* View Mode & Swimlane Controls */}
            <div className="flex items-center gap-2 pl-1 border-l border-slate-200">
              {/* Reset Filters */}
              {(selectedClientFilter !== 'all' || selectedAssigneeFilter !== 'all' || selectedPriorityFilter !== 'all' || localSearch.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClientFilter('all');
                    setSelectedAssigneeFilter('all');
                    setSelectedPriorityFilter('all');
                    setLocalSearch('');
                  }}
                  className="flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 px-2 py-1.5 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: KANBAN BOARD WITH ASSIGNEE SWIMLANES */}
      {viewMode === 'kanban' && (
        <div className="bg-white rounded-2xl border border-teal-100/90 shadow-2xs p-4 sm:p-5 overflow-x-auto scrollbar-thin scrollbar-thumb-teal-200/80">
          {selectedStatusColumns.length < ALL_COLUMNS.length && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between shadow-2xs mb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Showing <strong>{columns.length}</strong> of <strong>{ALL_COLUMNS.length}</strong> status columns on the board.
                </span>
              </div>
              <button
                onClick={selectAllColumns}
                className="text-amber-800 hover:text-amber-950 underline font-bold cursor-pointer shrink-0 ml-2"
              >
                Show All Columns
              </button>
            </div>
          )}

          <div className="min-w-max space-y-4">
            {/* Top Sticky Header Row across columns */}
            <div className="flex gap-4 bg-slate-100/90 p-3 rounded-xl border border-slate-200 sticky top-0 z-10 shadow-2xs backdrop-blur-xs">
              {/* Stage Columns Headers */}
              {columns.map((col) => {
                const colTasks = filteredTasks.filter((t) => isTaskInColumn(t.status, col.key));

                return (
                  <div
                    key={col.key}
                    className="w-[290px] sm:w-[320px] shrink-0 flex items-center justify-between px-3.5 py-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs group/header hover:border-teal-300 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono">
                        {col.title}
                      </span>

                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${col.badgeBg}`}>
                        {colTasks.length}
                      </span>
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
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className="font-bold text-teal-900 bg-white px-2.5 py-1 rounded-lg border border-teal-200 shadow-2xs">
                          {assigneeTasks.length} {assigneeTasks.length === 1 ? 'Task' : 'Tasks'}
                        </span>
                      </div>
                    </div>

                    {/* Stage Columns Row for this Assignee */}
                    {!isCollapsed && (
                      <div className="flex gap-4 p-3">
                        {columns.map((col) => {
                          const colTasks = assigneeTasks.filter((t) => isTaskInColumn(t.status, col.key));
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
                              className={`w-[290px] sm:w-[320px] shrink-0 bg-slate-50/70 rounded-xl p-2.5 border transition-all ${col.color} flex flex-col min-h-[140px] ${isDragOver ? 'ring-2 ring-teal-500 bg-teal-50/80 border-teal-500 shadow-md scale-[1.01]' : ''
                                }`}
                            >
                              {/* Task Cards in this swimlane cell */}
                              <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
                                {colTasks.length === 0 ? (
                                  <div
                                    className={`border-2 border-dashed rounded-xl p-3 text-center text-[11px] font-mono my-2 transition-all ${isDragOver
                                      ? 'border-teal-500 bg-teal-100/60 text-teal-900 font-bold'
                                      : 'border-slate-200/80 text-slate-400'
                                      }`}
                                  >
                                    <span>{isDragOver ? 'Drop task here' : 'No tasks'}</span>
                                  </div>
                                ) : (
                                  colTasks.map((task) => {
                                    const clientObj = getClient(task.clientId);
                                    const clientName = clientObj ? clientObj.name : (task.clientId || 'Internal Task');
                                    const isClientInactive = clientObj?.status === 'Inactive' || clientObj?.isActive === false;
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
                                        className={`bg-white rounded-xl p-3 border border-l-4 shadow-2xs transition-all cursor-grab active:cursor-grabbing hover:shadow-md group relative ${draggedTaskId === task.id ? 'opacity-40 scale-95 border-teal-400 ring-2 ring-teal-300' : ''
                                          } ${task.priority === 'urgent'
                                            ? 'border-l-rose-500 border-slate-200'
                                            : task.status === 'in_progress'
                                              ? 'border-l-teal-500 border-slate-200'
                                              : 'border-l-teal-300 border-slate-200'
                                          }`}
                                      >
                                        {/* Top Badges */}
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                          <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                                            <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md border uppercase tracking-tight truncate ${isClientInactive
                                              ? 'bg-slate-100 text-slate-600 border-slate-300'
                                              : 'text-teal-900 bg-teal-50 border-teal-200'
                                              }`}>
                                              <Building2 className="w-2.5 h-2.5 shrink-0 opacity-70" />
                                              <span className="truncate">{clientName}</span>
                                            </span>
                                            <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase font-mono">
                                              {task.type || 'Task'}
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
                                            <span>Due: {task.dueDate || '2026-08-05'}</span>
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
                  const columnTasks = filteredTasks.filter((t) => isTaskInColumn(t.status, col.key));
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
                      className={`w-[290px] sm:w-[320px] shrink-0 bg-slate-50/80 rounded-2xl p-3 border transition-all ${col.color} flex flex-col min-h-[520px] ${isDragOver ? 'ring-2 ring-teal-500 bg-teal-50/80 border-teal-500 shadow-md scale-[1.01]' : ''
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
                          const clientObj = getClient(task.clientId);
                          const clientName = clientObj ? clientObj.name : (task.clientId || 'Internal Task');
                          const isClientInactive = clientObj?.status === 'Inactive' || clientObj?.isActive === false;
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
                              className="bg-white rounded-xl p-3.5 border shadow-2xs hover:shadow-md cursor-grab transition-all group"
                            >
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-1.5 truncate max-w-[180px]">
                                  <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md border uppercase tracking-tight truncate ${isClientInactive
                                    ? 'bg-slate-100 text-slate-600 border-slate-300'
                                    : 'text-teal-900 bg-teal-50 border-teal-200'
                                    }`}>
                                    <Building2 className="w-2.5 h-2.5 shrink-0 opacity-70" />
                                    <span className="truncate">{clientName}</span>
                                  </span>
                                  <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 uppercase font-mono">
                                    {task.type || 'Task'}
                                  </span>
                                </div>
                                {getPriorityBadge(task.priority)}
                              </div>
                              <h4 className="text-sm font-black text-teal-950 group-hover:text-teal-600 transition-colors">{task.title}</h4>
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{task.description}</p>
                              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="font-mono text-slate-600 text-[11px] flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-teal-600" />
                                  <span>Due: {task.dueDate || '2026-08-05'}</span>
                                </span>
                                {assignee && (
                                  <div className="flex items-center gap-1.5" title={assignee.name}>
                                    <img src={assignee.avatar} alt={assignee.name} className="w-5 h-5 rounded-full object-cover" />
                                    <span className="text-[11px] font-semibold text-slate-700">{assignee.name.split(' ')[0]}</span>
                                  </div>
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
    </div>
  );
};
