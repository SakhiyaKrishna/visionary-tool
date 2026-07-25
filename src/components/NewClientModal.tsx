import React, { useState } from 'react';
import { X, Building2, DollarSign, Clock, Mail } from 'lucide-react';
import { Client } from '../types';

interface NewClientModalProps {
  onClose: () => void;
  onCreateClient: (newClient: Client) => void;
}

export const NewClientModal: React.FC<NewClientModalProps> = ({
  onClose,
  onCreateClient,
}) => {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Tech & Software');
  const [tier, setTier] = useState<Client['tier']>('Enterprise Retainer');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [timezone, setTimezone] = useState('EST (UTC-5)');
  const [retainerHoursMonthly, setRetainerHoursMonthly] = useState(60);
  const [hourlyRate, setHourlyRate] = useState(150);
  const [communicationNote, setCommunicationNote] = useState('Prefers weekly async Loom updates on Tuesdays.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactName.trim()) return;

    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: name.trim(),
      industry: industry.trim(),
      tier,
      status: 'Active',
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim() || 'contact@client.com',
      timezone,
      retainerHoursMonthly: Number(retainerHoursMonthly) || 60,
      hoursUsedThisMonth: 0,
      hourlyRate: Number(hourlyRate) || 150,
      npsScore: 9.0,
      healthStatus: 'Excellent',
      activeProjectsCount: 1,
      contractRenewalDate: '2027-01-01',
      communicationNote: communicationNote.trim(),
    };

    onCreateClient(newClient);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full border border-teal-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Add New Client Account</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs font-sans">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company / Client Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. CloudScale Systems"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Account Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Client['tier'])}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              >
                <option value="Enterprise Retainer">Enterprise Retainer</option>
                <option value="Growth Retainer">Growth Retainer</option>
                <option value="Project Based">Project Based</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Contact Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Alex Rivera"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Timezone</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Monthly Hours</label>
              <input
                type="number"
                value={retainerHoursMonthly}
                onChange={(e) => setRetainerHoursMonthly(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-center font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hourly Rate ($)</label>
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-center font-bold text-teal-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Communication Preference</label>
            <input
              type="text"
              value={communicationNote}
              onChange={(e) => setCommunicationNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs shadow-xs cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
