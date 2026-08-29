import React, { useState } from 'react';
import {
  X,
  Clock,
  User,
  Building2,
  CheckSquare,
  Plus,
  AlertCircle,
  Check,
  Calendar,
  MessageSquare,
  Tag,
  UserCheck,
  ArrowRight,
  ChevronDown,
  Save,
  Trash2
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskStatus, TaskPriority, TaskComment, TaskType } from '../../../types';

interface TaskModalProps {
  task: Task;
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  onClose: () => void;
  onUpdateTask: (updated: Task) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  clients,
  teamMembers,
  onClose,
  onUpdateTask,
}) => {
  // Original task reference for diffing on save
  const [originalTask] = useState<Task>(task);
  // Working draft state
  const [draftTask, setDraftTask] = useState<Task>(task);

  const [newSubtaskTitle, setNewSubtaskTitle] = useState<string>('');

  // Logged-in user is Alex Vance (as shown in profile section)
  const activeUser = teamMembers.find((m) => m.name.toLowerCase().includes('alex')) || {
    id: 'user-alex',
    name: 'Alex Vance',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  };

  // Reassignment dialog states
  const [pendingAssigneeId, setPendingAssigneeId] = useState<string | null>(null);
  const [reassignNotes, setReassignNotes] = useState<string>('');
  const [showReassignModal, setShowReassignModal] = useState<boolean>(false);
  const [reassignError, setReassignError] = useState<string>('');

  const formatStatusLabel = (s: TaskStatus) => {
    switch (s) {
      case 'todo': return 'Todo';
      case 'in_progress': return 'InProgress';
      case 'on_hold': return 'On hold';
      case 'in_review': return 'InReview';
      case 'waiting_client': return 'Waiting for client response';
      case 'waiting_amc': return 'Waiting for AMC Response';
      case 'completed': return 'Completed';
      case 'archived': return 'Delete / archive';
      default: return s;
    }
  };

  // Handle initiate reassignment modal
  const handleInitiateReassign = (newAssigneeId: string) => {
    if (newAssigneeId === draftTask.assigneeId) return;
    setPendingAssigneeId(newAssigneeId);
    setReassignNotes('');
    setReassignError('');
    setShowReassignModal(true);
  };

  // Confirm reassignment modal
  const handleConfirmReassignment = () => {
    if (!pendingAssigneeId) return;
    if (!reassignNotes.trim()) {
      setReassignError('Reassignment notes are required to change assignee.');
      return;
    }

    const oldMember = teamMembers.find((m) => m.id === draftTask.assigneeId);
    const newMember = teamMembers.find((m) => m.id === pendingAssigneeId);

    const nowFormatted = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const reassignLogComment: TaskComment = {
      id: `comment-reassign-${Date.now()}`,
      authorName: activeUser.name,
      authorAvatar: activeUser.avatar,
      text: reassignNotes.trim(),
      createdAt: nowFormatted,
      type: 'reassignment',
      fromAssignee: oldMember?.name || 'Unassigned',
      toAssignee: newMember?.name || 'Unassigned',
    };

    const existingComments = draftTask.comments || [];
    const updatedComments = [reassignLogComment, ...existingComments];

    setDraftTask((prev) => ({
      ...prev,
      assigneeId: pendingAssigneeId,
      comments: updatedComments,
      commentsCount: updatedComments.length,
    }));

    setShowReassignModal(false);
    setPendingAssigneeId(null);
    setReassignNotes('');
    setReassignError('');
  };

  const handleCancelReassignment = () => {
    setShowReassignModal(false);
    setPendingAssigneeId(null);
    setReassignNotes('');
    setReassignError('');
  };

  // Subtasks draft operations
  const toggleSubtask = (subtaskIdx: number) => {
    const updatedSubtasks = [...draftTask.subtasks];
    updatedSubtasks[subtaskIdx].completed = !updatedSubtasks[subtaskIdx].completed;
    setDraftTask((prev) => ({
      ...prev,
      subtasks: updatedSubtasks,
    }));
  };

  const handleDeleteSubtask = (subtaskIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedSubtasks = draftTask.subtasks.filter((_, idx) => idx !== subtaskIdx);
    setDraftTask((prev) => ({
      ...prev,
      subtasks: updatedSubtasks,
    }));
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub = {
      id: `sub-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };

    setDraftTask((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, newSub],
    }));
    setNewSubtaskTitle('');
  };

  // Main Save Handler - compares draftTask vs originalTask and appends a single combined field change log
  const handleSaveChanges = () => {
    const nowFormatted = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const changes: string[] = [];

    // Title
    if (draftTask.title.trim() !== originalTask.title.trim()) {
      changes.push(`Title: "${draftTask.title.trim()}"`);
    }

    // Description
    if ((draftTask.description || '') !== (originalTask.description || '')) {
      changes.push(`Description updated`);
    }

    // Status
    if (draftTask.status !== originalTask.status) {
      changes.push(`Status: ${formatStatusLabel(originalTask.status)} → ${formatStatusLabel(draftTask.status)}`);
    }

    // Priority
    if (draftTask.priority !== originalTask.priority) {
      changes.push(`Priority: ${originalTask.priority} → ${draftTask.priority}`);
    }

    // Type
    if ((draftTask.type || 'Task') !== (originalTask.type || 'Task')) {
      changes.push(`Type: ${originalTask.type || 'Task'} → ${draftTask.type || 'Task'}`);
    }

    // Start Date
    if ((draftTask.startDate || '') !== (originalTask.startDate || '')) {
      changes.push(`Start Date: ${draftTask.startDate}`);
    }

    // Due Date
    if ((draftTask.dueDate || '') !== (originalTask.dueDate || '')) {
      changes.push(`Due Date: ${draftTask.dueDate}`);
    }

    // Client
    if (draftTask.clientId !== originalTask.clientId) {
      const oldClient = clients.find((c) => c.id === originalTask.clientId)?.name || 'None';
      const newClient = clients.find((c) => c.id === draftTask.clientId)?.name || 'None';
      changes.push(`Client: ${oldClient} → ${newClient}`);
    }

    // Subtasks check
    if (JSON.stringify(draftTask.subtasks) !== JSON.stringify(originalTask.subtasks)) {
      const deletedSubtasks = originalTask.subtasks.filter(
        (origSub) => !draftTask.subtasks.some((dSub) => dSub.id === origSub.id)
      );
      if (deletedSubtasks.length > 0) {
        changes.push(`Subtasks updated (Deleted: ${deletedSubtasks.map((s) => `"${s.title}"`).join(', ')})`);
      } else {
        changes.push(`Subtasks updated`);
      }
    }

    const changeLogs: TaskComment[] = [];

    if (changes.length > 0) {
      changeLogs.push({
        id: `log-single-${Date.now()}`,
        authorName: activeUser.name,
        authorAvatar: activeUser.avatar,
        text: `Updated fields: ${changes.join(' • ')} (by ${activeUser.name})`,
        createdAt: nowFormatted,
        type: 'change_log',
      });
    }

    const currentComments = draftTask.comments || [];
    const allUpdatedComments = [...changeLogs, ...currentComments];

    const finalTask: Task = {
      ...draftTask,
      comments: allUpdatedComments,
      commentsCount: allUpdatedComments.length,
      updatedAt: new Date().toISOString(),
    };

    onUpdateTask(finalTask);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-teal-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">

        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <h3 className="font-bold text-slate-900 text-sm">Task Details</h3>

          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-xs font-sans max-h-[80vh] overflow-y-auto">

          {/* Title */}
          <div>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Task Title</label>
            <input
              type="text"
              value={draftTask.title}
              onChange={(e) => setDraftTask({ ...draftTask, title: e.target.value })}
              className="w-full text-base font-bold text-slate-900 bg-transparent border-b border-slate-200 focus:border-teal-500 focus:outline-none py-1 mt-1"
            />
          </div>

          {/* Status, Priority, Type, Dates, Client & Assignee Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Status</span>
              <div className="relative">
                <select
                  value={draftTask.status}
                  onChange={(e) => setDraftTask({ ...draftTask, status: e.target.value as TaskStatus })}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 pl-2 pr-8 font-semibold appearance-none cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">InProgress</option>
                  <option value="on_hold">On hold</option>
                  <option value="in_review">InReview</option>
                  <option value="waiting_client">Waiting for client response</option>
                  <option value="waiting_amc">Waiting for AMC Response</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Delete / archive</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Priority</span>
              <div className="relative">
                <select
                  value={draftTask.priority}
                  onChange={(e) => setDraftTask({ ...draftTask, priority: e.target.value as TaskPriority })}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 pl-2 pr-8 font-semibold appearance-none cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Type</span>
              <div className="relative">
                <select
                  value={draftTask.type || 'Task'}
                  onChange={(e) => setDraftTask({ ...draftTask, type: e.target.value as TaskType })}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 pl-2 pr-8 font-semibold appearance-none cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Complaint">Complaint</option>
                  <option value="Request">Request</option>
                  <option value="Task">Task</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Start Date</span>
              <input
                type="date"
                value={draftTask.startDate || '2026-07-24'}
                onChange={(e) => setDraftTask({ ...draftTask, startDate: e.target.value })}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 px-2 font-semibold cursor-pointer focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Due Date</span>
              <input
                type="date"
                value={draftTask.dueDate || '2026-08-05'}
                onChange={(e) => setDraftTask({ ...draftTask, dueDate: e.target.value })}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 px-2 font-semibold cursor-pointer focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Client</span>
              <div className="relative">
                <select
                  value={draftTask.clientId || ''}
                  onChange={(e) => setDraftTask({ ...draftTask, clientId: e.target.value })}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 pl-2 pr-8 font-semibold appearance-none cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="">None / Internal</option>
                  {clients.map((c) => {
                    const isInactive = c.status === 'Inactive' || c.isActive === false;
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} {isInactive ? '(Inactive)' : ''}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Selected Client Summary Card from Client Management */}
            {(() => {
              const selectedClient = clients.find(
                (c) => c.id === draftTask.clientId || c.name.toLowerCase() === draftTask.clientId?.toLowerCase()
              );
              if (!selectedClient) return null;
              const isInactive = selectedClient.status === 'Inactive' || selectedClient.isActive === false;

              return (
                <div className="col-span-2 sm:col-span-3 bg-teal-50/70 border border-teal-200/80 rounded-xl p-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-teal-950 text-xs truncate">{selectedClient.name}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${isInactive
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                        >
                          {selectedClient.status || 'Active'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-600 font-mono mt-0.5 flex-wrap">
                        {selectedClient.panNo && <span>PAN: {selectedClient.panNo}</span>}
                        {selectedClient.email && <span>{selectedClient.email}</span>}
                        {selectedClient.mobile && <span>Ph: {selectedClient.mobile}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="col-span-2 sm:col-span-3">
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Assignee</span>
              <div className="relative">
                <select
                  value={pendingAssigneeId || draftTask.assigneeId || 'unassigned'}
                  onChange={(e) => handleInitiateReassign(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md py-1.5 pl-2 pr-8 font-semibold appearance-none cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="unassigned">Unassigned (Pending Assignment)</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Description</label>
            <textarea
              rows={3}
              value={draftTask.description || ''}
              onChange={(e) => setDraftTask({ ...draftTask, description: e.target.value })}
              className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 mt-1"
            />
          </div>

          {/* Subtasks Section */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
              Subtasks Checklist ({draftTask.subtasks.filter((s) => s.completed).length}/{draftTask.subtasks.length})
            </span>

            <div className="space-y-1.5">
              {draftTask.subtasks.map((sub, idx) => (
                <div
                  key={sub.id}
                  onClick={() => toggleSubtask(idx)}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-teal-50/50 border border-slate-200 transition-colors cursor-pointer select-none group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${sub.completed ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300 bg-white'
                      }`}>
                      {sub.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className={`text-xs ${sub.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}`}>
                      {sub.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSubtask(idx, e)}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-100 rounded-md transition-colors cursor-pointer"
                    title="Delete subtask"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddSubtask} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Add new subtask..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg p-2 focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-slate-100 hover:bg-teal-100 text-teal-800 font-semibold rounded-lg text-xs cursor-pointer"
              >
                + Add
              </button>
            </form>
          </div>

          {/* Activity Logs & Reassignment Notes Section */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                  Activity Logs & Reassignment Notes
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {(draftTask.comments || []).length} {(draftTask.comments || []).length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>

            {(draftTask.comments && draftTask.comments.length > 0) ? (
              <div className="space-y-2.5">
                {draftTask.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="bg-slate-50/90 rounded-xl p-3 border border-slate-200/90 shadow-2xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {comment.authorAvatar ? (
                          <img src={comment.authorAvatar} alt={comment.authorName} className="w-5 h-5 rounded-full object-cover border border-slate-200" />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-[10px] border border-teal-200">
                            {comment.authorName ? comment.authorName.charAt(0) : 'U'}
                          </div>
                        )}
                        <span className="text-xs font-bold text-slate-800">{comment.authorName}</span>
                        {comment.type === 'reassignment' ? (
                          <span className="text-[9px] font-extrabold text-teal-800 bg-teal-100/80 px-1.5 py-0.5 rounded border border-teal-200 uppercase font-mono">
                            Reassigned
                          </span>
                        ) : comment.type === 'change_log' ? (
                          <span className="text-[9px] font-extrabold text-slate-700 bg-slate-200/80 px-1.5 py-0.5 rounded border border-slate-300 uppercase font-mono">
                            Field Change
                          </span>
                        ) : (
                          <span className="text-[9px] font-extrabold text-slate-700 bg-slate-200/80 px-1.5 py-0.5 rounded border border-slate-300 uppercase font-mono">
                            Comment
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 font-medium bg-white px-2 py-0.5 rounded border border-slate-200">
                        {comment.createdAt}
                      </span>
                    </div>

                    {comment.type === 'reassignment' && comment.fromAssignee && comment.toAssignee && (
                      <div className="text-[10px] font-mono text-slate-600 bg-white px-2 py-1 rounded-md border border-slate-200/80 flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-500">From:</span>
                        <span className="font-bold text-slate-800">{comment.fromAssignee}</span>
                        <ArrowRight className="w-3 h-3 text-teal-600 shrink-0" />
                        <span className="font-semibold text-teal-700">To:</span>
                        <span className="font-bold text-teal-900">{comment.toAssignee}</span>
                        <span className="ml-auto font-medium text-slate-400">Reassigned by {comment.authorName}</span>
                      </div>
                    )}

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200/70">
                      <p className="text-xs text-slate-800 font-medium leading-relaxed whitespace-pre-wrap select-text">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 text-center bg-slate-50/60 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-medium font-mono">
                No activity logs or reassignment notes logged yet.
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveChanges}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>

      </div>

      {/* Reassignment Notes Dialog Overlay */}
      {showReassignModal && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-teal-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-teal-50 text-teal-700 rounded-xl border border-teal-100">
                  <UserCheck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Task Reassignment Confirmation</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Reassigned by <span className="font-bold text-teal-900">{activeUser.name}</span></p>
                </div>
              </div>
              <button
                onClick={handleCancelReassignment}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-[10px] font-bold text-slate-400 uppercase">From:</span>
                <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 truncate max-w-[110px]">
                  {teamMembers.find((m) => m.id === draftTask.assigneeId)?.name || 'Unassigned'}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-600 shrink-0" />
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-[10px] font-bold text-teal-600 uppercase">To:</span>
                <span className="font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 truncate max-w-[110px]">
                  {teamMembers.find((m) => m.id === pendingAssigneeId)?.name || 'New Member'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Reassignment Notes / Reason <span className="text-rose-500 font-black">*</span>
              </label>
              <textarea
                rows={3}
                value={reassignNotes}
                onChange={(e) => {
                  setReassignNotes(e.target.value);
                  if (e.target.value.trim()) setReassignError('');
                }}
                placeholder="Enter reason for task reassignment or handover context..."
                className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                autoFocus
              />
              {reassignError && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {reassignError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCancelReassignment}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReassignment}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Confirm & Reassign</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
