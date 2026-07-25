import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  TrendingUp, 
  PhoneCall, 
  Mail, 
  Building2, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sparkles,
  ArrowRight,
  MoreVertical
} from 'lucide-react';
import { WireframeMode } from '../types';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: string;
  status: 'New Lead' | 'Contacted' | 'Proposal Sent' | 'Qualified' | 'Converted' | 'Lost';
  estimatedValue: number;
  assignedTo: string;
  createdAt: string;
  lastContacted: string;
}

const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Vikram Malhotra',
    company: 'Apex Capital Advisors',
    email: 'vikram@apexcapital.com',
    phone: '+91 98765 43210',
    source: 'Website Inquiry',
    status: 'Proposal Sent',
    estimatedValue: 45000,
    assignedTo: 'Alex Vance',
    createdAt: '2026-07-20',
    lastContacted: '2 Hours ago',
  },
  {
    id: 'lead-2',
    name: 'Ananya Sharma',
    company: 'Horizon FinServ',
    email: 'ananya@horizonfin.io',
    phone: '+91 98123 76543',
    source: 'Referral',
    status: 'Qualified',
    estimatedValue: 60000,
    assignedTo: 'Sarah Jenkins',
    createdAt: '2026-07-18',
    lastContacted: 'Yesterday',
  },
  {
    id: 'lead-3',
    name: 'Rajesh Patel',
    company: 'Starlight Holdings',
    email: 'rajesh@starlight.in',
    phone: '+91 99887 66554',
    source: 'LinkedIn Campaign',
    status: 'Contacted',
    estimatedValue: 30000,
    assignedTo: 'Alex Vance',
    createdAt: '2026-07-22',
    lastContacted: '3 days ago',
  },
  {
    id: 'lead-4',
    name: 'Meera Iyer',
    company: 'NextGen Asset Mgmt',
    email: 'meera@nextgenasset.com',
    phone: '+91 97112 33445',
    source: 'Direct Outreach',
    status: 'New Lead',
    estimatedValue: 80000,
    assignedTo: 'Michael Chen',
    createdAt: '2026-07-23',
    lastContacted: 'Not contacted yet',
  },
  {
    id: 'lead-5',
    name: 'Siddharth Rao',
    company: 'Trident Ventures',
    email: 'siddharth@trident.com',
    phone: '+91 98990 11223',
    source: 'Partner Network',
    status: 'Converted',
    estimatedValue: 120000,
    assignedTo: 'Sarah Jenkins',
    createdAt: '2026-07-10',
    lastContacted: 'Converted yesterday',
  },
];

interface LeadManagementModuleProps {
  wireframeMode?: WireframeMode;
  showAnnotations?: boolean;
}

export const LeadManagementModule: React.FC<LeadManagementModuleProps> = ({
  wireframeMode,
}) => {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Lead Form State
  const [newName, setNewName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newValue, setNewValue] = useState('50000');
  const [newSource, setNewSource] = useState('Website Inquiry');

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || lead.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPipelineValue = leads.reduce((sum, l) => sum + l.estimatedValue, 0);
  const totalConverted = leads.filter((l) => l.status === 'Converted').length;

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCompany.trim()) return;

    const newLeadItem: Lead = {
      id: `lead-${Date.now()}`,
      name: newName,
      company: newCompany,
      email: newEmail || 'contact@company.com',
      phone: newPhone || '+91 90000 00000',
      source: newSource,
      status: 'New Lead',
      estimatedValue: parseFloat(newValue) || 30000,
      assignedTo: 'Alex Vance',
      createdAt: new Date().toISOString().split('T')[0],
      lastContacted: 'Just now',
    };

    setLeads([newLeadItem, ...leads]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewCompany('');
    setNewEmail('');
    setNewPhone('');
  };

  const getStatusColor = (status: Lead['status']) => {
    switch (status) {
      case 'Converted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Proposal Sent':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      case 'Qualified':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Contacted':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'New Lead':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Lost':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-teal-100 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold mb-2">
            <Users className="w-3.5 h-3.5 text-teal-600" />
            <span>Lead Pipeline Management</span>
          </div>
          <h1 className="text-2xl font-black text-teal-950 tracking-tight">LEAD MANAGEMENT</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Track, nurture, and convert sales prospects into active wealth management retainers
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-2xl shadow-sm transition-all cursor-pointer self-start sm:self-auto active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Lead</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-teal-100 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Leads</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-teal-950">{leads.length}</span>
            <span className="text-xs text-teal-600 font-semibold">In Active Pipeline</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-teal-100 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Pipeline Valuation</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-teal-950">${totalPipelineValue.toLocaleString()}</span>
            <span className="text-xs text-emerald-600 font-semibold">+18% vs last month</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-teal-100 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Conversion Rate</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-700">
              {Math.round((totalConverted / leads.length) * 100)}%
            </span>
            <span className="text-xs text-slate-500 font-medium">({totalConverted} Converted)</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-teal-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by name, company, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 text-slate-900 text-xs font-medium rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {['all', 'New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Converted'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all text-nowrap cursor-pointer ${
                selectedStatus === status
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-900'
              }`}
            >
              {status === 'all' ? 'All Leads' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table Card */}
      <div className="bg-white rounded-3xl border border-teal-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-teal-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4 pl-6">Prospect Name & Company</th>
                <th className="p-4">Contact Detail</th>
                <th className="p-4">Pipeline Stage</th>
                <th className="p-4">Est. Annual Value</th>
                <th className="p-4">Lead Source</th>
                <th className="p-4">Assigned To</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                    No leads found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-teal-50/40 transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="font-black text-teal-950 text-sm">{lead.name}</div>
                      <div className="text-slate-500 text-xs font-semibold flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        <span>{lead.company}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="text-slate-700 font-medium flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{lead.email}</span>
                      </div>
                      <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                        <PhoneCall className="w-3 h-3 text-slate-400" />
                        <span>{lead.phone}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>

                    <td className="p-4 font-black text-teal-900 text-sm">
                      ${lead.estimatedValue.toLocaleString()}
                    </td>

                    <td className="p-4 text-slate-600 font-medium">
                      {lead.source}
                    </td>

                    <td className="p-4 text-slate-700 font-semibold">
                      {lead.assignedTo}
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <button className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs rounded-xl border border-teal-200 transition-all cursor-pointer">
                        Contact
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Creating a New Lead */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-teal-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-teal-100 space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-teal-100 pb-3">
              <h3 className="text-lg font-black text-teal-950">Add New Lead</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Prospect Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Verma"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Wealth Partners"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="email@company.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+91 98000 00000"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Est. Value ($)</label>
                  <input
                    type="number"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lead Source</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Website Inquiry">Website Inquiry</option>
                    <option value="Referral">Referral</option>
                    <option value="LinkedIn Campaign">LinkedIn Campaign</option>
                    <option value="Direct Outreach">Direct Outreach</option>
                    <option value="Partner Network">Partner Network</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
