import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Globe2, 
  Award, 
  Sparkles, 
  Zap, 
  Users, 
  ShieldAlert,
  FileText
} from 'lucide-react';
import { RemoteTeamMember, Task, WireframeMode } from '../types';

interface PerformanceTrackerModuleProps {
  teamMembers: RemoteTeamMember[];
  tasks: Task[];
  wireframeMode: WireframeMode;
  showAnnotations: boolean;
  onFetchAiInsights: () => void;
}

export const PerformanceTrackerModule: React.FC<PerformanceTrackerModuleProps> = ({
  teamMembers,
  tasks,
  wireframeMode,
  showAnnotations,
  onFetchAiInsights,
}) => {
  const [selectedMember, setSelectedMember] = useState<RemoteTeamMember | null>(null);

  // Overall calculations
  const totalAssignedHours = teamMembers.reduce((acc, m) => acc + m.assignedHoursThisWeek, 0);
  const totalCapacityHours = teamMembers.reduce((acc, m) => acc + m.capacityWeeklyHours, 0);
  const avgVelocity = Math.round(teamMembers.reduce((acc, m) => acc + m.velocityScore, 0) / teamMembers.length);
  const avgCsat = (teamMembers.reduce((acc, m) => acc + m.csatAvg, 0) / teamMembers.length).toFixed(2);
  const avgEfficiency = Math.round(teamMembers.reduce((acc, m) => acc + m.billableEfficiency, 0) / teamMembers.length);

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Quick Metrics */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-teal-400 uppercase tracking-[0.2em]">
              Team Analytics • Distributed Workforce
            </span>
            <h1 className="text-4xl sm:text-6xl font-black text-teal-900 tracking-tighter leading-[0.9]">
              Velocity &<br />Bandwidth.
            </h1>
            <p className="text-xs text-slate-500 font-bold max-w-xl pt-1">
              Measuring sprint velocity, CSAT client feedback, billable efficiency, and workload distribution across timezones.
            </p>
          </div>

          {/* Action Button & Stats */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div className="bg-teal-50 px-3.5 py-2.5 rounded-2xl border border-teal-200 text-teal-900">
                <span className="text-[10px] text-teal-700 block uppercase font-black tracking-wider">Velocity</span>
                <span className="font-black text-sm text-teal-950">{avgVelocity}% On-Time</span>
              </div>
              <div className="bg-slate-50 px-3.5 py-2.5 rounded-2xl border border-slate-200 text-slate-900">
                <span className="text-[10px] text-slate-400 block uppercase font-black tracking-wider">CSAT Rating</span>
                <span className="font-black text-sm text-slate-900">{avgCsat} / 5.0</span>
              </div>
              <div className="bg-slate-50 px-3.5 py-2.5 rounded-2xl border border-slate-200 text-slate-900">
                <span className="text-[10px] text-slate-400 block uppercase font-black tracking-wider">Efficiency</span>
                <span className="font-black text-sm text-teal-700">{avgEfficiency}%</span>
              </div>
            </div>

            <button
              onClick={onFetchAiInsights}
              className="bg-teal-600 hover:bg-teal-700 text-white font-sans font-black text-xs uppercase tracking-wider px-4 py-3 rounded-2xl shadow-sm flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-teal-200" />
              <span>AI Performance Insights</span>
            </button>
          </div>
        </div>
      </div>

      {/* UX Annotation Callout Card (If showAnnotations toggled) */}
      {showAnnotations && (
        <div className="bg-teal-50/90 border-l-4 border-teal-600 p-3.5 rounded-r-xl font-mono text-xs text-teal-950 shadow-xs flex items-start gap-3">
          <FileText className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block uppercase tracking-wider text-[11px] text-teal-800">
              [UX WIREFRAME SPEC: TEAM PERFORMANCE & WORKLOAD HEATMAP]
            </span>
            <p className="mt-0.5 text-teal-900 text-[11px] leading-relaxed">
              Provides manager visibility into individual workload capacities, preventing burnout for remote engineers.
              Color-coded capacities highlight overloaded members (&gt;100% capacity) vs available bandwidth.
            </p>
          </div>
        </div>
      )}

      {/* Workload Capacity Heatmap Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-slate-900 text-sm font-sans">
              Team Workload & Capacity Heatmap (This Week)
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
            Total Assigned: {totalAssignedHours}h / {totalCapacityHours}h ({Math.round((totalAssignedHours / totalCapacityHours) * 100)}%)
          </span>
        </div>

        {/* Member Capacity Bars */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          {teamMembers.map((member) => {
            const capPct = Math.round((member.assignedHoursThisWeek / member.capacityWeeklyHours) * 100);
            const isOverloaded = capPct > 100;

            return (
              <div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isOverloaded
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-slate-50/80 border-slate-200 hover:border-teal-400 hover:bg-teal-50/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-teal-500/20"
                  />
                  <div className="truncate">
                    <h4 className="font-bold text-xs text-slate-900 truncate">{member.name}</h4>
                    <span className="text-[10px] text-slate-500 font-mono block">{member.timezone.split(' ')[0]}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-500">Capacity</span>
                    <span className={`font-bold ${isOverloaded ? 'text-amber-800' : 'text-teal-800'}`}>
                      {member.assignedHoursThisWeek}h / {member.capacityWeeklyHours}h
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isOverloaded ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${Math.min(100, capPct)}%` }}
                    ></div>
                  </div>
                  {isOverloaded && (
                    <span className="text-[10px] font-mono text-amber-800 font-bold block mt-1">
                      ⚠️ 105% Over Capacity
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Individual Team Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {teamMembers.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);

          return (
            <div
              key={member.id}
              className={`bg-white rounded-2xl p-5 border border-slate-200 border-l-4 border-l-teal-500 transition-all hover:shadow-md flex flex-col justify-between ${
                wireframeMode === 'blueprint' ? 'font-mono' : ''
              }`}
            >
              <div>
                {wireframeMode === 'blueprint' && (
                  <div className="text-[9px] text-teal-600 font-mono mb-2 uppercase font-black flex items-center justify-between">
                    <span>[COMP: MemberPerformance_Card]</span>
                    <span>ID: {member.id}</span>
                  </div>
                )}

                {/* Member Header */}
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="relative">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-teal-500/30"
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-white ${
                        member.status === 'Active Focus'
                          ? 'bg-emerald-500'
                          : member.status === 'In Deep Work'
                          ? 'bg-amber-500'
                          : 'bg-slate-400'
                      }`}
                    ></span>
                  </div>

                  <div>
                    <h3 className="font-black text-teal-950 text-base leading-tight">{member.name}</h3>
                    <p className="text-xs text-slate-500 font-bold">{member.role}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] font-mono text-teal-800 font-bold">
                      <Globe2 className="w-3 h-3 text-teal-600" />
                      <span>{member.location} ({member.timezone})</span>
                    </div>
                  </div>
                </div>

                {/* Status Pill */}
                <div className="mb-3">
                  <span className="text-[10px] font-mono font-bold uppercase text-teal-900 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 inline-block">
                    ● Status: {member.status}
                  </span>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-center font-mono my-3">
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Velocity</span>
                    <span className="font-bold text-teal-800 text-xs">{member.velocityScore}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">CSAT Rating</span>
                    <span className="font-bold text-emerald-700 text-xs">★ {member.csatAvg}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Billable</span>
                    <span className="font-bold text-slate-900 text-xs">{member.billableEfficiency}%</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-1.5 my-3">
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Top Skills</span>
                  <div className="flex flex-wrap gap-1">
                    {member.topSkills.map((skill, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Today Standup Note */}
                {member.todayCheckIn && (
                  <div className="bg-teal-50/60 p-2.5 rounded-xl border border-teal-100 text-[11px] text-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-teal-800 font-bold">
                      <span>Daily Standup Check-in</span>
                      <span>{member.todayCheckIn.timeAgo}</span>
                    </div>
                    <p className="line-clamp-2 text-slate-600">{member.todayCheckIn.completedToday}</p>
                  </div>
                )}
              </div>

              {/* Tasks count footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-500">
                <span>Active Tasks Assigned:</span>
                <span className="font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  {memberTasks.length} tasks
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
