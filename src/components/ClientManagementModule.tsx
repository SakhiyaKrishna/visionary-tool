import React, { useState } from 'react';
import { 
  Building2, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  Mail, 
  Sparkles, 
  Plus, 
  Globe, 
  DollarSign, 
  FileText,
  UserCheck,
  ChevronRight,
  Send,
  Eye
} from 'lucide-react';
import { Client, Task, WireframeMode } from '../types';

interface ClientManagementModuleProps {
  clients: Client[];
  tasks: Task[];
  wireframeMode: WireframeMode;
  showAnnotations: boolean;
  onOpenNewClientModal: () => void;
  onGenerateAiReport: (client: Client) => void;
  onSelectClientPortal: (client: Client) => void;
}

export const ClientManagementModule: React.FC<ClientManagementModuleProps> = ({
  clients,
  tasks,
  wireframeMode,
  showAnnotations,
  onOpenNewClientModal,
  onGenerateAiReport,
  onSelectClientPortal,
}) => {
  // Global retainer metrics
  const totalRetainerHours = clients.reduce((acc, c) => acc + c.retainerHoursMonthly, 0);
  const totalUsedHours = clients.reduce((acc, c) => acc + c.hoursUsedThisMonth, 0);
  const totalMonthlyRevenue = clients.reduce((acc, c) => acc + c.retainerHoursMonthly * c.hourlyRate, 0);
  const avgNps = (clients.reduce((acc, c) => acc + c.npsScore, 0) / clients.length).toFixed(1);

  const getHealthBadge = (health: Client['healthStatus']) => {
    switch (health) {
      case 'Excellent':
        return <span className="bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">EXCELLENT (9.5+)</span>;
      case 'Good':
        return <span className="bg-teal-100 text-teal-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-teal-300">HEALTHY</span>;
      case 'At Risk':
        return <span className="bg-rose-100 text-rose-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-300">ATTENTION NEEDED</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Metrics Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-teal-400 uppercase tracking-[0.2em]">
              Client Portfolio • {clients.length} Active Accounts
            </span>
            <h1 className="text-4xl sm:text-6xl font-black text-teal-900 tracking-tighter leading-[0.9]">
              Retainers &<br />Revenue.
            </h1>
            <p className="text-xs text-slate-500 font-bold max-w-xl pt-1">
              Tracking monthly retainer capacity, billable hours burn rate, client satisfaction index, and automated updates.
            </p>
          </div>

          {/* Global Retainer Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="bg-teal-50 px-4 py-3 rounded-2xl border border-teal-200">
              <span className="text-[10px] text-teal-700 block uppercase font-black tracking-wider">Burn Rate</span>
              <span className="font-black text-teal-950 text-sm">
                {totalUsedHours} / {totalRetainerHours} hrs ({Math.round((totalUsedHours / totalRetainerHours) * 100)}%)
              </span>
            </div>

            <div className="bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200">
              <span className="text-[10px] text-slate-400 block uppercase font-black tracking-wider">Avg NPS</span>
              <span className="font-black text-slate-900 text-sm">{avgNps} / 10.0</span>
            </div>

            <div className="bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200">
              <span className="text-[10px] text-slate-400 block uppercase font-black tracking-wider">Retainers</span>
              <span className="font-black text-teal-700 text-sm">${totalMonthlyRevenue.toLocaleString()}/mo</span>
            </div>

            <button
              onClick={onOpenNewClientModal}
              className="bg-teal-600 hover:bg-teal-700 text-white font-sans font-black text-xs uppercase tracking-wider px-4 py-3 rounded-2xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Client</span>
            </button>
          </div>
        </div>
      </div>

      {/* UX Annotation Callout (If showAnnotations toggled) */}
      {showAnnotations && (
        <div className="bg-teal-50/90 border-l-4 border-teal-600 p-3.5 rounded-r-xl font-mono text-xs text-teal-950 shadow-xs flex items-start gap-3">
          <FileText className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block uppercase tracking-wider text-[11px] text-teal-800">
              [UX WIREFRAME SPEC: CLIENT MANAGEMENT & PORTAL]
            </span>
            <p className="mt-0.5 text-teal-900 text-[11px] leading-relaxed">
              Provides real-time visibility into client retainer usage against allocated monthly allowances.
              Features 1-click Gemini AI client status email generator and an external Client Portal wireframe view.
            </p>
          </div>
        </div>
      )}

      {/* Client Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {clients.map((client) => {
          const clientTasks = tasks.filter((t) => t.clientId === client.id);
          const burnPct = Math.round((client.hoursUsedThisMonth / client.retainerHoursMonthly) * 100);
          const isHighBurn = burnPct >= 85;

          return (
            <div
              key={client.id}
              className={`bg-white rounded-2xl p-5 border border-slate-200 border-l-4 ${
                client.healthStatus === 'At Risk' ? 'border-l-rose-500' : 'border-l-teal-500'
              } transition-all hover:shadow-md flex flex-col justify-between relative ${
                wireframeMode === 'blueprint' ? 'font-mono' : ''
              }`}
            >
              {/* Card Header */}
              <div>
                {wireframeMode === 'blueprint' && (
                  <div className="text-[9px] text-teal-600 font-mono mb-2 uppercase font-black flex items-center justify-between">
                    <span>[COMP: ClientAccount_Card]</span>
                    <span>ID: {client.id}</span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 tracking-wider">
                      {client.tier}
                    </span>
                    <h3 className="text-lg font-black text-teal-950 mt-1.5 leading-tight">
                      {client.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-bold">{client.industry}</p>
                  </div>
                  {getHealthBadge(client.healthStatus)}
                </div>

                {/* Retainer Hours Burn Rate Progress Bar */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 my-3">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                    <span className="text-slate-600 font-semibold">Monthly Retainer</span>
                    <span className={`font-bold ${isHighBurn ? 'text-amber-700' : 'text-teal-700'}`}>
                      {client.hoursUsedThisMonth} / {client.retainerHoursMonthly} hrs ({burnPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHighBurn ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${Math.min(100, burnPct)}%` }}
                    ></div>
                  </div>
                  {isHighBurn && (
                    <div className="flex items-center gap-1.5 text-[10px] text-amber-700 font-mono mt-2">
                      <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                      <span>Retainer capacity over 85%. Client expansion recommended.</span>
                    </div>
                  )}
                </div>

                {/* Contact & Rate Details */}
                <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Primary Contact:</span>
                    <span className="font-semibold text-slate-900">{client.contactName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Timezone:</span>
                    <span className="font-mono text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded text-[11px]">
                      {client.timezone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Billable Rate & Value:</span>
                    <span className="font-mono font-bold text-slate-900">
                      ${client.hourlyRate}/hr (${(client.retainerHoursMonthly * client.hourlyRate).toLocaleString()}/mo)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">CSAT / NPS Score:</span>
                    <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      ★ {client.npsScore} / 10
                    </span>
                  </div>
                </div>

                {/* Communication Note */}
                <div className="mt-3 bg-teal-50/50 p-2.5 rounded-lg border border-teal-100 text-[11px] text-slate-600">
                  <span className="font-bold text-teal-800 font-mono block mb-0.5">Communication Preference:</span>
                  {client.communicationNote}
                </div>

                {/* Active Sprint Tasks Count */}
                <div className="mt-3 text-xs text-slate-500 flex items-center justify-between font-mono">
                  <span>Active Sprint Deliverables:</span>
                  <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">
                    {clientTasks.length} tasks
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
                <button
                  onClick={() => onGenerateAiReport(client)}
                  className="w-full sm:w-1/2 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold rounded-xl border border-teal-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>Draft AI Update</span>
                </button>

                <button
                  onClick={() => onSelectClientPortal(client)}
                  className="w-full sm:w-1/2 py-2 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-xl border border-slate-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-600" />
                  <span>Portal Preview</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
