import React, { useState } from 'react';
import { X, Plus, Clock, Building2, User } from 'lucide-react';
import { Task, Client, RemoteTeamMember, TaskPriority, TaskStatus } from '../../types';

interface NewTaskModalProps {
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  onClose: () => void;
  onCreateTask: (newTask: Omit<Task, 'id' | 'loggedHours' | 'commentsCount' | 'updatedAt'>) => void;
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  clients,
  teamMembers,
  onClose,
  onCreateTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [assigneeId, setAssigneeId] = useState('unassigned');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [taskType, setTaskType] = useState('Feature');
  const [startDate, setStartDate] = useState('2026-07-24');
  const [dueDate, setDueDate] = useState('2026-08-05');
  const [subtasksText, setSubtasksText] = useState('Design wireframes\nReview with client\nImplement API route');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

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
      estimatedHours: 8,
      tags: ['Wireframe', 'Task'],
      subtasks,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-teal-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">

        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Create New Remote Task</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs font-sans">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Task Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Conduct Client UX Audit & Wireframe Review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Client</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold"
              >
                <option value="unassigned">Unassigned (Pending Assignment)</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status Stage</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold"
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
              <label className="block font-semibold text-slate-700 mb-1">Task Type</label>
              <select
                value={taskType}
                onChange={(e) => setTaskType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium"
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
              <label className="block font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              placeholder="Provide wireframe specs or client deliverables details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subtasks Checklist (1 per line)</label>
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
