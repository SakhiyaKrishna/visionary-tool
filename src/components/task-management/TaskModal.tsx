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
  ArrowRight
} from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskStatus, TaskPriority, TaskComment } from '../../types';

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
  const [currentTask, setCurrentTask] = useState<Task>(task);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState<string>('');
  const [hoursToAdd, setHoursToAdd] = useState<string>('1');

  // Reassignment dialog states
  const [pendingAssigneeId, setPendingAssigneeId] = useState<string | null>(null);
  const [reassignNotes, setReassignNotes] = useState<string>('');
  const [showReassignModal, setShowReassignModal] = useState<boolean>(false);
  const [reassignError, setReassignError] = useState<string>('');

  const client = clients.find((c) => c.id === currentTask.clientId);
  const assignee = teamMembers.find((m) => m.id === currentTask.assigneeId);

  const handleInitiateReassign = (newAssigneeId: string) => {
    if (newAssigneeId === currentTask.assigneeId) return;
    setPendingAssigneeId(newAssigneeId);
    setReassignNotes('');
    setReassignError('');
    setShowReassignModal(true);
  };

  const handleConfirmReassignment = () => {
    if (!pendingAssigneeId) return;
    if (!reassignNotes.trim()) {
      setReassignError('Reassignment notes are required to change assignee.');
      return;
    }

    const oldMember = teamMembers.find((m) => m.id === currentTask.assigneeId);
    const newMember = teamMembers.find((m) => m.id === pendingAssigneeId);

    const nowFormatted = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const newComment: TaskComment = {
      id: `comment-${Date.now()}`,
      authorName: oldMember?.name || 'System User',
      authorAvatar: oldMember?.avatar,
      text: reassignNotes.trim(),
      createdAt: nowFormatted,
      type: 'reassignment',
      fromAssignee: oldMember?.name || 'Previous Assignee',
      toAssignee: newMember?.name || 'New Assignee',
    };

    const existingComments = currentTask.comments || [];
    const updatedComments = [newComment, ...existingComments];

    const updated: Task = {
      ...currentTask,
      assigneeId: pendingAssigneeId,
      comments: updatedComments,
      commentsCount: updatedComments.length,
      updatedAt: new Date().toISOString(),
    };

    setCurrentTask(updated);
    onUpdateTask(updated);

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

  const toggleSubtask = (subtaskIdx: number) => {
    const updatedSubtasks = [...currentTask.subtasks];
    updatedSubtasks[subtaskIdx].completed = !updatedSubtasks[subtaskIdx].completed;
    const updated = { ...currentTask, subtasks: updatedSubtasks, updatedAt: new Date().toISOString() };
    setCurrentTask(updated);
    onUpdateTask(updated);
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    const newSub = {
      id: `sub-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    const updated = {
      ...currentTask,
      subtasks: [...currentTask.subtasks, newSub],
      updatedAt: new Date().toISOString(),
    };
    setCurrentTask(updated);
    onUpdateTask(updated);
    setNewSubtaskTitle('');
  };

  const handleLogHours = () => {
    const hrs = parseFloat(hoursToAdd) || 0;
    if (hrs <= 0) return;
    const updated = {
      ...currentTask,
      loggedHours: currentTask.loggedHours + hrs,
      updatedAt: new Date().toISOString(),
    };
    setCurrentTask(updated);
    onUpdateTask(updated);
  };

  const handleStatusChange = (status: TaskStatus) => {
    const updated = { ...currentTask, status, updatedAt: new Date().toISOString() };
    setCurrentTask(updated);
    onUpdateTask(updated);
  };

  const handlePriorityChange = (priority: TaskPriority) => {
    const updated = { ...currentTask, priority, updatedAt: new Date().toISOString() };
    setCurrentTask(updated);
    onUpdateTask(updated);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-teal-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">

        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full">
              Task Details • ID: {currentTask.id}
            </span>
          </div>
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
              value={currentTask.title}
              onChange={(e) => {
                const updated = { ...currentTask, title: e.target.value };
                setCurrentTask(updated);
                onUpdateTask(updated);
              }}
              className="w-full text-base font-bold text-slate-900 bg-transparent border-b border-slate-200 focus:border-teal-500 focus:outline-none py-1 mt-1"
            />
          </div>

          {/* Status, Priority, Type, Dates, Client & Assignee Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Status Stage</span>
              <select
                value={currentTask.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1.5 font-semibold focus:ring-2 focus:ring-teal-500/20"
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
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Priority</span>
              <select
                value={currentTask.priority}
                onChange={(e) => handlePriorityChange(e.target.value as TaskPriority)}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1.5 font-semibold focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Task Type</span>
              <select
                value={currentTask.type || 'Feature'}
                onChange={(e) => {
                  const updated = { ...currentTask, type: e.target.value, updatedAt: new Date().toISOString() };
                  setCurrentTask(updated);
                  onUpdateTask(updated);
                }}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1.5 font-semibold focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="Feature">Feature</option>
                <option value="Bug Fix">Bug Fix</option>
                <option value="Design">Design</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Research">Research</option>
                <option value="Refactor">Refactor</option>
                <option value="Content">Content</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Start Date</span>
              <input
                type="date"
                value={currentTask.startDate || '2026-07-24'}
                onChange={(e) => {
                  const updated = { ...currentTask, startDate: e.target.value, updatedAt: new Date().toISOString() };
                  setCurrentTask(updated);
                  onUpdateTask(updated);
                }}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1 font-semibold focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Due Date</span>
              <input
                type="date"
                value={currentTask.dueDate || '2026-08-05'}
                onChange={(e) => {
                  const updated = { ...currentTask, dueDate: e.target.value, updatedAt: new Date().toISOString() };
                  setCurrentTask(updated);
                  onUpdateTask(updated);
                }}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1 font-semibold focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Associated Client</span>
              <select
                value={currentTask.clientId}
                onChange={(e) => {
                  const updated = { ...currentTask, clientId: e.target.value };
                  setCurrentTask(updated);
                  onUpdateTask(updated);
                }}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1.5 font-semibold focus:ring-2 focus:ring-teal-500/20"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2 sm:col-span-3">
              <span className="text-[10px] font-mono text-slate-500 block uppercase mb-1 font-semibold">Assignee</span>
              <select
                value={pendingAssigneeId || currentTask.assigneeId || 'unassigned'}
                onChange={(e) => handleInitiateReassign(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-md p-1.5 font-semibold focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="unassigned">Unassigned (Pending Assignment)</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Description & Specifications</label>
            <textarea
              rows={3}
              value={currentTask.description}
              onChange={(e) => {
                const updated = { ...currentTask, description: e.target.value };
                setCurrentTask(updated);
                onUpdateTask(updated);
              }}
              className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 mt-1"
            />
          </div>

          {/* Billable Hours Tracker Bar */}
          <div className="bg-teal-50/80 p-3.5 rounded-xl border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono text-teal-800 font-bold uppercase block">Time Tracking & Schedule</span>
              <span className="text-xs font-bold text-teal-950 font-mono flex items-center gap-2 mt-0.5">
                <span>{currentTask.loggedHours} hrs logged</span>
                <span className="text-teal-400">•</span>
                <span>Start: {currentTask.startDate || '2026-07-24'}</span>
                <span className="text-teal-400">•</span>
                <span>Due: {currentTask.dueDate || '2026-08-05'}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={hoursToAdd}
                onChange={(e) => setHoursToAdd(e.target.value)}
                className="w-16 bg-white border border-teal-300 rounded-lg p-1.5 text-xs text-center font-bold"
              />
              <button
                onClick={handleLogHours}
                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg text-xs cursor-pointer shadow-2xs"
              >
                + Log Hours
              </button>
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
              Subtasks Checklist ({currentTask.subtasks.filter((s) => s.completed).length}/{currentTask.subtasks.length})
            </span>

            <div className="space-y-1.5">
              {currentTask.subtasks.map((sub, idx) => (
                <div
                  key={sub.id}
                  onClick={() => toggleSubtask(idx)}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-teal-50/50 border border-slate-200 transition-colors cursor-pointer select-none"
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

          {/* Uneditable Activity Log & Reassignment Comments Section */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                  Reassignment Notes & Comments (Read-Only Audit Log)
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {(currentTask.comments || []).length} {(currentTask.comments || []).length === 1 ? 'Note' : 'Notes'}
              </span>
            </div>

            {(currentTask.comments && currentTask.comments.length > 0) ? (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {currentTask.comments.map((comment) => (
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
                            {comment.authorName.charAt(0)}
                          </div>
                        )}
                        <span className="text-xs font-bold text-slate-800">{comment.authorName}</span>
                        {comment.type === 'reassignment' && (
                          <span className="text-[9px] font-extrabold text-teal-800 bg-teal-100/80 px-1.5 py-0.5 rounded border border-teal-200 uppercase font-mono">
                            Reassigned
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 font-medium bg-white px-2 py-0.5 rounded border border-slate-200">
                        {comment.createdAt}
                      </span>
                    </div>

                    {comment.fromAssignee && comment.toAssignee && (
                      <div className="text-[10px] font-mono text-slate-600 bg-white px-2 py-1 rounded-md border border-slate-200/80 flex items-center gap-1.5">
                        <span className="font-semibold text-slate-500">From:</span>
                        <span className="font-bold text-slate-800">{comment.fromAssignee}</span>
                        <ArrowRight className="w-3 h-3 text-teal-600 shrink-0" />
                        <span className="font-semibold text-teal-700">To:</span>
                        <span className="font-bold text-teal-900">{comment.toAssignee}</span>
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
                No reassignment notes or audit comments logged yet.
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl shadow-xs cursor-pointer"
          >
            Save & Done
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
                  <p className="text-[11px] text-slate-500 font-medium">Please enter notes before reassigning this task.</p>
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
                  {teamMembers.find((m) => m.id === currentTask.assigneeId)?.name || 'Unassigned'}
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
                Cancel (Keep Original)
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
