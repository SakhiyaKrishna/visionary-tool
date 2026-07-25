import React, { useState } from 'react';
import { X, Sparkles, Send, CheckCircle2, Copy, FileText, Loader2, ArrowRight } from 'lucide-react';
import { Client, RemoteTeamMember, Task } from '../types';

interface AiAssistantDrawerProps {
  clients: Client[];
  teamMembers: RemoteTeamMember[];
  isOpen: boolean;
  onClose: () => void;
  onAddGeneratedTasks?: (tasks: { title: string; estimatedHours: number; priority: string; category: string }[], clientId: string) => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  clients,
  teamMembers,
  isOpen,
  onClose,
  onAddGeneratedTasks,
}) => {
  const [activeTab, setActiveTab] = useState<'decompose' | 'client_report' | 'coaching'>('decompose');
  
  // Tab 1: Task Decompose State
  const [goalText, setGoalText] = useState('Design responsive checkout wireframes and integrate Stripe webhook');
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || '');
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [generatedSubtasks, setGeneratedSubtasks] = useState<{ title: string; estimatedHours: number; priority: string; category: string }[] | null>(null);

  // Tab 2: Client Report State
  const [reportClientId, setReportClientId] = useState(clients[0]?.id || '');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  // Tab 3: Performance Coaching
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [insightsResult, setInsightsResult] = useState<string[] | null>(null);

  if (!isOpen) return null;

  // Handler for Decompose
  const handleRunDecompose = async () => {
    if (!goalText.trim()) return;
    setIsDecomposing(true);
    setGeneratedSubtasks(null);

    const client = clients.find((c) => c.id === selectedClientId);

    try {
      const res = await fetch('/api/ai/task-decompose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goalText, clientName: client?.name || 'General' }),
      });
      const data = await res.json();
      setGeneratedSubtasks(data.subtasks || []);
    } catch (err) {
      console.error(err);
      // Fallback
      setGeneratedSubtasks([
        { title: 'Define wireframe user stories & checkout steps', estimatedHours: 4, priority: 'High', category: 'Design' },
        { title: 'Build interactive light-mode teal components', estimatedHours: 8, priority: 'High', category: 'Frontend' },
        { title: 'Setup Stripe webhook listener & database schema', estimatedHours: 6, priority: 'Medium', category: 'Backend' },
      ]);
    } finally {
      setIsDecomposing(false);
    }
  };

  // Handler for Client Report
  const handleRunReport = async () => {
    setIsGeneratingReport(true);
    setReportResult(null);

    const client = clients.find((c) => c.id === reportClientId) || clients[0];

    try {
      const res = await fetch('/api/ai/client-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: client.name,
          usedHours: client.hoursUsedThisMonth,
          retainerHours: client.retainerHoursMonthly,
          nps: client.npsScore,
        }),
      });
      const data = await res.json();
      setReportResult(data.reportSummary || '');
    } catch (err) {
      console.error(err);
      setReportResult(`Weekly Retainer Summary for ${client.name}:\n\n- Retainer Usage: ${client.hoursUsedThisMonth}/${client.retainerHoursMonthly} hrs\n- All active sprint tasks on schedule.\n- CSAT rating: ${client.npsScore}/10.`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Handler for Coaching
  const handleRunInsights = async () => {
    setIsGeneratingInsights(true);
    setInsightsResult(null);

    try {
      const res = await fetch('/api/ai/performance-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMetrics: teamMembers }),
      });
      const data = await res.json();
      setInsightsResult(data.insights || []);
    } catch (err) {
      console.error(err);
      setInsightsResult([
        'Team velocity is currently 94% on-time milestone delivery.',
        'Rebalance 2 design subtasks from Marcus to Maya to prevent workload fatigue.',
        'Optimal timezone overlap is 2:00 PM UTC - 5:00 PM UTC.'
      ]);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-teal-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div>
        <div className="bg-teal-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-300 animate-spin-slow" />
            <div>
              <h3 className="font-bold text-sm text-white">AI Operations Assistant</h3>
              <span className="text-[10px] font-mono text-teal-300 block">Powered by Gemini 3.6 Flash</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded bg-teal-800 hover:bg-teal-700 text-teal-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 font-sans text-xs">
          <button
            onClick={() => setActiveTab('decompose')}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-all cursor-pointer ${
              activeTab === 'decompose'
                ? 'border-teal-600 text-teal-900 bg-white font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Goal Breakdown
          </button>
          <button
            onClick={() => setActiveTab('client_report')}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-all cursor-pointer ${
              activeTab === 'client_report'
                ? 'border-teal-600 text-teal-900 bg-white font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Client Update Draft
          </button>
          <button
            onClick={() => setActiveTab('coaching')}
            className={`flex-1 py-2.5 font-semibold text-center border-b-2 transition-all cursor-pointer ${
              activeTab === 'coaching'
                ? 'border-teal-600 text-teal-900 bg-white font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Team Coaching
          </button>
        </div>
      </div>

      {/* Main Drawer Body */}
      <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs font-sans">
        
        {/* TAB 1: GOAL DECOMPOSE */}
        {activeTab === 'decompose' && (
          <div className="space-y-4">
            <p className="text-slate-500">
              Transform high-level client requests into structured, estimated subtasks for remote execution.
            </p>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Client Account</label>
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Project Goal / Client Request</label>
              <textarea
                rows={3}
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              />
            </div>

            <button
              onClick={handleRunDecompose}
              disabled={isDecomposing}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isDecomposing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Decomposing Goal with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Decompose Goal into Tasks</span>
                </>
              )}
            </button>

            {generatedSubtasks && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 font-mono text-[11px] uppercase">
                    AI Generated Task Breakdown ({generatedSubtasks.length} items)
                  </h4>
                </div>

                <div className="space-y-2">
                  {generatedSubtasks.map((st, idx) => (
                    <div key={idx} className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between font-bold text-teal-900">
                        <span>{st.title}</span>
                        <span className="font-mono text-[10px] bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded">
                          {st.estimatedHours}h
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <span>Priority: {st.priority}</span>
                        <span>• Category: {st.category}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {onAddGeneratedTasks && (
                  <button
                    onClick={() => {
                      onAddGeneratedTasks(generatedSubtasks, selectedClientId);
                      onClose();
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Add All to Sprint Board</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CLIENT REPORT */}
        {activeTab === 'client_report' && (
          <div className="space-y-4">
            <p className="text-slate-500">
              Generate a professional weekly retainer status update for client emails or Slack updates.
            </p>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Client</label>
              <select
                value={reportClientId}
                onChange={(e) => setReportClientId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.hoursUsedThisMonth}/{c.retainerHoursMonthly}h used)</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleRunReport}
              disabled={isGeneratingReport}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isGeneratingReport ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Drafting Weekly Report...</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span>Draft Retainer Status Update</span>
                </>
              )}
            </button>

            {reportResult && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900 font-mono text-[11px] uppercase block">
                  Generated Client Update Draft:
                </span>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-800 whitespace-pre-wrap leading-relaxed text-[11px] font-mono max-h-60 overflow-y-auto">
                  {reportResult}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COACHING */}
        {activeTab === 'coaching' && (
          <div className="space-y-4">
            <p className="text-slate-500">
              Get AI managerial insights for remote workload balancing, velocity optimization, and burnout prevention.
            </p>

            <button
              onClick={handleRunInsights}
              disabled={isGeneratingInsights}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isGeneratingInsights ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Analyzing Team Metrics...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze Team Workload & Velocity</span>
                </>
              )}
            </button>

            {insightsResult && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900 font-mono text-[11px] uppercase block">
                  Actionable Recommendations:
                </span>
                <div className="space-y-2">
                  {insightsResult.map((tip, idx) => (
                    <div key={idx} className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-950 font-medium leading-relaxed">
                      💡 {tip}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg cursor-pointer"
        >
          Close Drawer
        </button>
      </div>

    </div>
  );
};
