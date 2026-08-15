import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Eye,
  Edit,
  Power,
  PowerOff,
  Trash2,
  Filter,
  CheckCircle2,
  XCircle,
  CreditCard,
  Calendar,
  Phone,
  Mail,
  Shield,
  UserCheck,
  UserX,
  AlertCircle
} from 'lucide-react';
import { Client } from '../../types';
import { ClientModal } from './NewClientModal';
import { ViewClientModal } from './ViewClientModal';

interface ClientManagementModuleProps {
  clients: Client[];
  onAddClient: (newClient: Omit<Client, 'id'>) => void;
  onUpdateClient: (updatedClient: Client) => void;
  onToggleClientStatus: (clientId: string, currentStatus: 'Active' | 'Inactive') => void;
  onDeleteClient?: (clientId: string) => void;
  onTriggerToast?: (message: string) => void;
}

export const ClientManagementModule: React.FC<ClientManagementModuleProps> = ({
  clients,
  onAddClient,
  onUpdateClient,
  onToggleClientStatus,
  onDeleteClient,
  onTriggerToast,
}) => {
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Deactivation confirmation modal state
  const [clientToToggle, setClientToToggle] = useState<Client | null>(null);

  // Statistics calculation
  const totalCount = clients.length;
  const activeCount = clients.filter(
    (c) => c.status === 'Active' || (c.isActive !== false && c.status !== 'Inactive')
  ).length;
  const inactiveCount = totalCount - activeCount;

  // Filtered clients list
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      // 1. Status Filter
      const isClientActive = client.status === 'Active' || (cIsActive(client));
      if (statusFilter === 'active' && !isClientActive) return false;
      if (statusFilter === 'inactive' && isClientActive) return false;

      // 2. Search Query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const matchName = client.name?.toLowerCase().includes(q);
      const matchPan = client.panNo?.toLowerCase().includes(q);
      const matchEmail = client.email?.toLowerCase().includes(q);
      const matchMobile = client.mobile?.toLowerCase().includes(q);

      return matchName || matchPan || matchEmail || matchMobile;
    });
  }, [clients, searchQuery, statusFilter]);

  function cIsActive(client: Client): boolean {
    return client.status === 'Active' || (client.isActive === true && client.status !== 'Inactive');
  }

  // Open modal for new client
  const handleOpenAddModal = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  // Open modal for editing client
  const handleOpenEditModal = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  // Handle Save (Add or Update)
  const handleSaveClient = (clientData: Omit<Client, 'id'> | Client) => {
    if ('id' in clientData) {
      onUpdateClient(clientData as Client);
      if (onTriggerToast) {
        onTriggerToast(`Client "${clientData.name}" updated successfully.`);
      }
    } else {
      onAddClient(clientData);
      if (onTriggerToast) {
        onTriggerToast(`Client "${clientData.name}" created successfully.`);
      }
    }
  };

  // Confirm and toggle status
  const handleConfirmToggleStatus = () => {
    if (!clientToToggle) return;
    const currentStatus = cIsActive(clientToToggle) ? 'Active' : 'Inactive';
    onToggleClientStatus(clientToToggle.id, currentStatus);
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    if (onTriggerToast) {
      onTriggerToast(
        newStatus === 'Inactive'
          ? `Client "${clientToToggle.name}" has been deactivated.`
          : `Client "${clientToToggle.name}" has been activated.`
      );
    }
    setClientToToggle(null);
  };

  // Format date helper
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Format phone helper
  const formatMobile = (mobileStr?: string) => {
    if (!mobileStr) return '—';
    if (mobileStr.length === 10) {
      return `+91 ${mobileStr.slice(0, 5)} ${mobileStr.slice(5)}`;
    }
    return mobileStr;
  };

  return (
    <div id="client-management-module" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Section with Title & Add Client Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-teal-100/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-black text-teal-950 tracking-tight">Client Management</h1>
            <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-teal-50 text-teal-800 rounded-full border border-teal-200">
              {filteredClients.length} Clients
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Manage client records, contact details, and account status
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          <button
            id="add-new-client-main-btn"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Main Container - blank white background with 2 sections inside (Search & Table) */}
      <div className="bg-white rounded-2xl border border-teal-100/90 shadow-2xs p-4 sm:p-5 space-y-4">
        {/* Section 1: Search & Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-80 md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              id="client-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, PAN, mobile, or email..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 font-medium focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[11px] font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto self-stretch sm:self-auto justify-center shrink-0">
            <button
              id="filter-all-clients-btn"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${statusFilter === 'all'
                  ? 'bg-white text-teal-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              All ({totalCount})
            </button>
            <button
              id="filter-active-clients-btn"
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${statusFilter === 'active'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Active ({activeCount})
            </button>
            <button
              id="filter-inactive-clients-btn"
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${statusFilter === 'inactive'
                  ? 'bg-white text-slate-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              Inactive ({inactiveCount})
            </button>
          </div>
        </div>

        {/* Section 2: Table */}
        {filteredClients.length === 0 ? (
          <div
            id="no-clients-state"
            className="p-12 text-center max-w-md mx-auto space-y-3 bg-slate-50/60 rounded-xl border border-dashed border-slate-200 my-2"
          >
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto border border-teal-100">
              <Users className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">No Clients Found</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {searchQuery || statusFilter !== 'all'
                  ? 'No client records match your current search or filter criteria.'
                  : 'No clients have been registered in the system yet.'}
              </p>
            </div>
            {searchQuery || statusFilter !== 'all' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all cursor-pointer shadow-2xs"
              >
                Reset Filters
              </button>
            ) : (
              <button
                onClick={handleOpenAddModal}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
              >
                + Register First Client
              </button>
            )}
          </div>
        ) : (
          <div className="border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table id="clients-table" className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200/90 text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    <th className="py-2.5 px-4 font-black text-slate-600">Name</th>
                    <th className="py-2.5 px-4 font-black text-slate-600">PAN</th>
                    <th className="py-2.5 px-4 font-black text-slate-600">Mobile</th>
                    <th className="py-2.5 px-4 font-black text-slate-600">Email</th>
                    <th className="py-2.5 px-4 text-right font-black text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredClients.map((client) => {
                    const isActive = cIsActive(client);

                    return (
                      <tr
                        key={client.id}
                        id={`client-row-${client.id}`}
                        className={`hover:bg-teal-50/40 transition-colors ${!isActive ? 'bg-slate-50/70 text-slate-500' : 'text-slate-800'
                          }`}
                      >
                        {/* Name */}
                        <td className="py-2.5 px-4">
                          <button
                            type="button"
                            onClick={() => setViewingClient(client)}
                            className="font-bold text-slate-900 text-xs hover:text-teal-700 hover:underline text-left cursor-pointer transition-colors"
                            title="Click to view client details"
                          >
                            {client.name}
                          </button>
                        </td>

                        {/* PAN */}
                        <td className="py-2.5 px-4">
                          <span className="font-mono font-bold text-slate-700 bg-slate-100/80 px-2 py-0.5 rounded border border-slate-200/80 text-[11px]">
                            {client.panNo || '—'}
                          </span>
                        </td>

                        {/* Mobile */}
                        <td className="py-2.5 px-4 font-mono text-slate-700">
                          {formatMobile(client.mobile)}
                        </td>

                        {/* Email */}
                        <td className="py-2.5 px-4">
                          <a
                            href={`mailto:${client.email}`}
                            className="text-teal-700 hover:text-teal-900 hover:underline truncate max-w-[200px] block"
                          >
                            {client.email || '—'}
                          </a>
                        </td>

                        {/* Actions (View, Edit & Deactivate / Activate buttons with tooltips) */}
                        <td className="py-2.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`view-client-btn-${client.id}`}
                              onClick={() => setViewingClient(client)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50 text-slate-600 hover:text-teal-800 transition-all cursor-pointer"
                              title="View"
                              aria-label="View"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`edit-client-btn-${client.id}`}
                              onClick={() => handleOpenEditModal(client)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50 text-slate-600 hover:text-teal-800 transition-all cursor-pointer"
                              title="Edit"
                              aria-label="Edit"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`toggle-status-btn-${client.id}`}
                              onClick={() => setClientToToggle(client)}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${isActive
                                  ? 'border-amber-200 bg-amber-50/60 hover:bg-amber-100 text-amber-700'
                                  : 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-700'
                                }`}
                              title={isActive ? 'Deactivate' : 'Activate'}
                              aria-label={isActive ? 'Deactivate' : 'Activate'}
                            >
                              {isActive ? (
                                <PowerOff className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <Power className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View Client Details Modal */}
      <ViewClientModal
        isOpen={Boolean(viewingClient)}
        onClose={() => setViewingClient(null)}
        client={viewingClient}
        onEdit={handleOpenEditModal}
        onToggleStatus={(c) => setClientToToggle(c)}
      />

      {/* Add / Edit Client Modal */}
      <ClientModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingClient(null);
        }}
        onSave={handleSaveClient}
        clientToEdit={editingClient}
      />

      {/* Deactivate / Reactivate Confirmation Dialog */}
      {clientToToggle && (
        <div
          id="toggle-status-confirmation-backdrop"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cIsActive(clientToToggle) ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
              >
                {cIsActive(clientToToggle) ? (
                  <PowerOff className="w-6 h-6 stroke-[2]" />
                ) : (
                  <Power className="w-6 h-6 stroke-[2]" />
                )}
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {cIsActive(clientToToggle) ? 'Deactivate Client?' : 'Activate Client?'}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {cIsActive(clientToToggle)
                    ? 'Deactivating will mark this client as inactive.'
                    : 'Activating will mark this client as active for tasks and projects.'}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">{clientToToggle.name}</div>
              <div className="text-[11px] text-slate-500 font-mono">PAN: {clientToToggle.panNo} • {clientToToggle.email}</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setClientToToggle(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmToggleStatus}
                className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer ${cIsActive(clientToToggle)
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
              >
                {cIsActive(clientToToggle) ? 'Yes, Deactivate' : 'Yes, Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
