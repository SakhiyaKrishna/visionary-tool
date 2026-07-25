import React, { useState } from 'react';
import { X, Building2, Clock, CheckCircle2, Star, Send, ExternalLink, ShieldCheck } from 'lucide-react';
import { Client, Task } from '../types';

interface ClientPortalModalProps {
  client: Client;
  tasks: Task[];
  onClose: () => void;
}

export const ClientPortalModal: React.FC<ClientPortalModalProps> = ({
  client,
  tasks,
  onClose,
}) => {
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const clientTasks = tasks.filter((t) => t.clientId === client.id);
  const burnPct = Math.round((client.hoursUsedThisMonth / client.retainerHoursMonthly) * 100);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setSubmitted(true);
    setFeedback('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-teal-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Top Wireframe Banner Header */}
        <div className="bg-teal-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-300" />
            <div>
              <span className="text-[10px] font-mono text-teal-300 uppercase block font-bold">
                [EXTERNAL CLIENT PORTAL WIREFRAME]
              </span>
              <h3 className="font-bold text-sm text-white">{client.name} Workspace</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-teal-800 hover:bg-teal-700 text-teal-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-xs font-sans max-h-[80vh] overflow-y-auto">
          
          {/* Retainer Usage Gauge Card */}
          <div className="bg-teal-50 p-4 rounded-xl border border-teal-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-teal-900 text-xs">Monthly Retainer Capacity</span>
              <span className="font-mono font-bold text-teal-800 text-xs">
                {client.hoursUsedThisMonth} / {client.retainerHoursMonthly} hrs used ({burnPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-teal-200/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, burnPct)}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-teal-800 font-medium">
              Remaining retainer allowance: <strong>{client.retainerHoursMonthly - client.hoursUsedThisMonth} hours</strong> for the remainder of this cycle.
            </p>
          </div>

          {/* Active Deliverables */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-xs font-mono uppercase">
              Current Deliverables & Sprint Items ({clientTasks.length})
            </h4>

            <div className="space-y-2">
              {clientTasks.length === 0 ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-center font-mono">
                  No active tasks in flight for this retainer cycle.
                </div>
              ) : (
                clientTasks.map((t) => (
                  <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/90 flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-slate-900">{t.title}</h5>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                        Logged: {t.loggedHours}h / Est: {t.estimatedHours}h
                      </span>
                    </div>

                    <span className="font-mono uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-900 border border-teal-200">
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Feedback Form for Client */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Leave Client Feedback / SLA Note</span>
            </h4>

            {submitted && (
              <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded-lg border border-emerald-200 font-mono text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Thank you! Your feedback was logged into the Remote Operations hub.</span>
              </div>
            )}

            <form onSubmit={handleSubmitFeedback} className="space-y-2">
              <textarea
                rows={2}
                placeholder="Share your thoughts or request sprint priority changes..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Feedback</span>
              </button>
            </form>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl cursor-pointer"
          >
            Close Preview
          </button>
        </div>

      </div>
    </div>
  );
};
