import React, { useState } from 'react';
import { Globe2, Clock, CheckCircle2, MessageSquare, Send, Sparkles, AlertCircle, Plus } from 'lucide-react';
import { RemoteTeamMember, WireframeMode } from '../types';

interface RemoteCheckinsModuleProps {
  teamMembers: RemoteTeamMember[];
  wireframeMode: WireframeMode;
  showAnnotations: boolean;
  onAddStandupCheckin: (memberId: string, completed: string, focus: string, blockers: string) => void;
}

export const RemoteCheckinsModule: React.FC<RemoteCheckinsModuleProps> = ({
  teamMembers,
  wireframeMode,
  showAnnotations,
  onAddStandupCheckin,
}) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(teamMembers[0]?.id || '');
  const [completedText, setCompletedText] = useState<string>('');
  const [focusText, setFocusText] = useState<string>('');
  const [blockersText, setBlockersText] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completedText.trim() || !focusText.trim()) return;

    onAddStandupCheckin(selectedMemberId, completedText, focusText, blockersText);
    setCompletedText('');
    setFocusText('');
    setBlockersText('');
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  // Clocks
  const hubs = [
    { city: 'San Francisco', tz: 'PST (UTC-8)', offset: -8 },
    { city: 'New York', tz: 'EST (UTC-5)', offset: -5 },
    { city: 'London', tz: 'GMT (UTC+0)', offset: 0 },
    { city: 'Berlin', tz: 'CET (UTC+1)', offset: 1 },
    { city: 'Tokyo', tz: 'JST (UTC+9)', offset: 9 },
  ];

  const [mounted, setMounted] = useState<boolean>(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const getSimulatedTime = (offset: number) => {
    if (!mounted) return '12:00 PM';
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const cityTime = new Date(utc + 3600000 * offset);
    return cityTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-teal-400 uppercase tracking-[0.2em]">
              Async Coordination • Distributed Operations
            </span>
            <h1 className="text-4xl sm:text-6xl font-black text-teal-900 tracking-tighter leading-[0.9]">
              Standups &<br />World Clocks.
            </h1>
            <p className="text-xs text-slate-500 font-bold max-w-xl pt-1">
              Synchronize remote team availability, daily async standups, and timezone overlapping focus hours.
            </p>
          </div>
        </div>
      </div>

      {/* Synchronized World Clocks Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {hubs.map((hub) => (
          <div key={hub.city} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs text-center font-mono">
            <div className="flex items-center justify-center gap-1.5 text-teal-700 mb-1">
              <Globe2 className="w-3.5 h-3.5" />
              <span className="text-xs font-bold font-sans text-slate-800">{hub.city}</span>
            </div>
            <div className="text-lg font-extrabold text-teal-950">{getSimulatedTime(hub.offset)}</div>
            <span className="text-[10px] text-slate-400 uppercase">{hub.tz}</span>
          </div>
        ))}
      </div>

      {/* Main Grid: Submit Checkin Form + Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Post Daily Standup Form */}
        <div className="bg-white rounded-2xl p-5 border border-teal-200/90 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <MessageSquare className="w-4 h-4 text-teal-600" />
            <h3 className="font-bold text-slate-900 text-sm">Post Async Standup Check-in</h3>
          </div>

          {isSubmitted && (
            <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-xl border border-emerald-200 font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Standup check-in published to team feed!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Team Member</label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-teal-500/20"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">What did you complete yesterday?</label>
              <textarea
                rows={2}
                value={completedText}
                onChange={(e) => setCompletedText(e.target.value)}
                placeholder="e.g. Completed client wireframes for Acme Global..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-teal-500/20"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">What is your main focus today?</label>
              <textarea
                rows={2}
                value={focusText}
                onChange={(e) => setFocusText(e.target.value)}
                placeholder="e.g. Building interactive performance heatmap components..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-teal-500/20"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Any blockers or client questions?</label>
              <input
                type="text"
                value={blockersText}
                onChange={(e) => setBlockersText(e.target.value)}
                placeholder="e.g. None / Awaiting API credentials"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Daily Standup</span>
            </button>
          </form>
        </div>

        {/* Right Column: Async Standup Feed */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm font-sans">
                Today's Async Standup Feed ({teamMembers.filter((m) => m.todayCheckIn).length} Updates)
              </h3>
              <span className="text-xs font-mono text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                Live Async Feed
              </span>
            </div>

            <div className="space-y-4">
              {teamMembers.map((member) => {
                if (!member.todayCheckIn) return null;

                return (
                  <div key={member.id} className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/90 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-8 h-8 rounded-full object-cover ring-2 ring-teal-500/30"
                        />
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{member.name}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">{member.role} • {member.location}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{member.todayCheckIn.timeAgo}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-sans pt-1">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                        <span className="font-bold text-teal-800 text-[10px] font-mono block uppercase">Completed Yesterday:</span>
                        <p className="text-slate-700 mt-0.5">{member.todayCheckIn.completedToday}</p>
                      </div>

                      <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                        <span className="font-bold text-teal-800 text-[10px] font-mono block uppercase">Today's Focus:</span>
                        <p className="text-slate-700 mt-0.5">{member.todayCheckIn.focusToday}</p>
                      </div>
                    </div>

                    {member.todayCheckIn.blockers && (
                      <div className="bg-amber-50 p-2 rounded-lg border border-amber-200 text-[11px] text-amber-900 flex items-center gap-2 font-mono">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Blocker: {member.todayCheckIn.blockers}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
