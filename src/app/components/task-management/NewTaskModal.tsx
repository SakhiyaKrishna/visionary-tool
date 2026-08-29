import React, { useState } from 'react';
import { X, Plus, Clock, Building2, User, ChevronDown, AlertCircle } from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskPriority, TaskStatus, TaskType } from '../../../types';

interface NewTaskModalProps {
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  onClose: () => void;
  onCreateTask: (newTask: Omit<Task, 'id' | 'commentsCount' | 'updatedAt'>) => void;
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  clients,
  teamMembers,
  onClose,
  onCreateTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [assigneeId, setAssigneeId] = useState('unassigned');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [taskType, setTaskType] = useState<TaskType>('Task');
  const [startDate, setStartDate] = useState('2026-07-24');
  const [dueDate, setDueDate] = useState('2026-08-05');
  const [subtasksText, setSubtasksText] = useState('Design wireframes\nReview with client\nImplement API route');

  const [errors, setErrors] = useState<{
    title?: string;
    priority?: string;
    status?: string;
    assigneeId?: string;
    startDate?: string;
    dueDate?: string;
  }>({});
  const [submittedAttempted, setSubmittedAttempted] = useState(false);

  const validateForm = () => {
    const newErrors: {
      title?: string;
      priority?: string;
      status?: string;
      assigneeId?: string;
      startDate?: string;
      dueDate?: string;
    } = {};

    if (!title.trim()) {
      newErrors.title = 'Task title is required';
    }
    if (!priority) {
      newErrors.priority = 'Priority is required';
    }
    if (!status) {
      newErrors.status = 'Status is required';
    }
    if (!startDate) {
      newErrors.startDate = 'Start date is required';
    }
    if (!dueDate) {
      newErrors.dueDate = 'Due date is required';
    } else if (startDate && dueDate < startDate) {
      newErrors.dueDate = 'Due date cannot be before start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedAttempted(true);

    if (!validateForm()) {
      return;
    }

    const subtasks = subtasksText
      .split('\n')
      .filter((s) => s.trim().length > 0)
      .map((s, idx) => ({ id: `sub-${Date.now()}-${idx}`, title: s.trim(), completed: false }));

    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      clientId,
      assigneeId,
      startDate,
      dueDate,
      type: taskType,
      subtasks,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-teal-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">

        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Create New Task</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4 text-xs font-sans">
          {submittedAttempted && Object.keys(errors).length > 0 && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Please fill in all mandatory fields (*) before creating the task.</span>
            </div>
          )}

          {/* Row 1: Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 truncate">Task Title *</label>
            <input
              type="text"
              placeholder="e.g. Conduct Client UX Audit & Wireframe Review"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              className={`w-full bg-slate-50 border ${errors.title ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20' : 'border-slate-200'
                } rounded-lg p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500/20 truncate`}
            />
            {errors.title && (
              <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          {/* Row 2: Priority & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Priority *</label>
              <div className="relative">
                <select
                  value={priority}
                  onChange={(e) => {
                    setPriority(e.target.value as TaskPriority);
                    if (errors.priority) setErrors((prev) => ({ ...prev, priority: undefined }));
                  }}
                  className={`w-full bg-slate-50 border ${errors.priority ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20' : 'border-slate-200'
                    } rounded-lg py-2 pl-2.5 pr-8 text-xs font-medium appearance-none truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20`}
                >
                  <option value="urgent" className="truncate">Urgent</option>
                  <option value="high" className="truncate">High</option>
                  <option value="medium" className="truncate">Medium</option>
                  <option value="low" className="truncate">Low</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.priority && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.priority}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Status *</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as TaskStatus);
                    if (errors.status) setErrors((prev) => ({ ...prev, status: undefined }));
                  }}
                  className={`w-full bg-slate-50 border ${errors.status ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20' : 'border-slate-200'
                    } rounded-lg py-2 pl-2.5 pr-8 text-xs font-semibold appearance-none truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20`}
                >
                  <option value="todo" className="truncate">Todo</option>
                  <option value="in_progress" className="truncate">InProgress</option>
                  <option value="on_hold" className="truncate">On hold</option>
                  <option value="in_review" className="truncate">InReview</option>
                  <option value="waiting_client" className="truncate">Waiting for client response</option>
                  <option value="waiting_amc" className="truncate">Waiting for AMC Response</option>
                  <option value="completed" className="truncate">Completed</option>
                  <option value="archived" className="truncate">Delete / archive</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.status && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.status}</span>
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Assignee & Client */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Assignee</label>
              <div className="relative">
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-2.5 pr-8 text-xs font-semibold appearance-none truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="unassigned" className="truncate">Unassigned (Optional)</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id} className="truncate">{m.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Client</label>
              <div className="relative">
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-2.5 pr-8 text-xs appearance-none truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="" className="truncate">None / Internal</option>
                  {clients.map((c) => {
                    const isInactive = c.status === 'Inactive' || c.isActive === false;
                    return (
                      <option key={c.id} value={c.id} className="truncate">
                        {c.name} {isInactive ? '(Inactive)' : ''}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Selected Client Summary Card from Client Management */}
          {(() => {
            const selectedClient = clients.find((c) => c.id === clientId);
            if (!selectedClient) return null;
            const isInactive = selectedClient.status === 'Inactive' || selectedClient.isActive === false;

            return (
              <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-3.5 h-3.5" />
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

          {/* Row 4: Start Date, Due Date, Type */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Start Date *</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (errors.startDate) setErrors((prev) => ({ ...prev, startDate: undefined }));
                }}
                className={`w-full bg-slate-50 border ${errors.startDate ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20' : 'border-slate-200'
                  } rounded-lg py-2 px-2.5 text-xs font-medium truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20`}
              />
              {errors.startDate && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.startDate}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Due Date *</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
                }}
                className={`w-full bg-slate-50 border ${errors.dueDate ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20' : 'border-slate-200'
                  } rounded-lg py-2 px-2.5 text-xs font-medium truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20`}
              />
              {errors.dueDate && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.dueDate}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 truncate">Type</label>
              <div className="relative">
                <select
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value as TaskType)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-2.5 pr-8 text-xs font-medium appearance-none truncate cursor-pointer focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Complaint" className="truncate">Complaint</option>
                  <option value="Request" className="truncate">Request</option>
                  <option value="Task" className="truncate">Task</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Row 5: Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 truncate">Description</label>
            <textarea
              rows={2}
              placeholder="Provide wireframe specs or client deliverables details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
            />
          </div>

          {/* Row 6: Subtasks Checklist */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 truncate">Subtasks Checklist (1 per line)</label>
            <textarea
              rows={3}
              value={subtasksText}
              onChange={(e) => setSubtasksText(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs shadow-xs cursor-pointer"
            >
              Create Task
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
