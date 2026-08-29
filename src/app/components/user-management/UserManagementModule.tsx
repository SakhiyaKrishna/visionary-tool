import React, { useState } from 'react';
import { Plus, Power, PowerOff, Shield, ArrowRight, X, CheckCircle2, UserX } from 'lucide-react';
import { AppUser, UserRole } from '../../../types';
import { getRolePermissions } from '../../../constants/auth';

interface UserManagementModuleProps {
    currentUser: AppUser;
    usersList: AppUser[];
    onAddUser: (newUser: AppUser) => void;
    onUpdateUserRole: (userId: string, newRole: UserRole) => void;
    onToggleUserStatus: (userId: string, currentStatus: 'Active' | 'Inactive') => void;
    onDeleteUser?: (userId: string) => void;
}

export const UserManagementModule: React.FC<UserManagementModuleProps> = ({
    currentUser,
    usersList,
    onAddUser,
    onUpdateUserRole,
    onToggleUserStatus,
}) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole>('staff');
    const [title, setTitle] = useState('');
    const [department, setDepartment] = useState('Engineering');
    const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');

    // Role change confirmation state
    const [pendingRoleChange, setPendingRoleChange] = useState<{
        user: AppUser;
        newRole: UserRole;
    } | null>(null);

    // User activation/deactivation confirmation state
    const [userToToggle, setUserToToggle] = useState<AppUser | null>(null);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) return;

        const created: AppUser = {
            id: `user-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: 'password123',
            role,
            title: title.trim() || 'Team Member',
            department: department.trim() || 'General',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            permissions: getRolePermissions(role),
            status,
            isActive: status === 'Active',
        };

        onAddUser(created);
        setIsAddModalOpen(false);
        setName('');
        setEmail('');
        setTitle('');
        setStatus('Active');
    };

    const handleConfirmRoleChange = () => {
        if (!pendingRoleChange) return;
        onUpdateUserRole(pendingRoleChange.user.id, pendingRoleChange.newRole);
        setPendingRoleChange(null);
    };

    const handleConfirmToggleStatus = () => {
        if (!userToToggle) return;
        const currentStatus = userToToggle.status === 'Inactive' || userToToggle.isActive === false ? 'Inactive' : 'Active';
        onToggleUserStatus(userToToggle.id, currentStatus);
        setUserToToggle(null);
    };

    const getRoleBadgeStyle = (r: UserRole) => {
        switch (r) {
            case 'super_admin':
                return 'bg-purple-50 text-purple-800 border-purple-200';
            case 'admin':
                return 'bg-teal-50 text-teal-800 border-teal-200';
            case 'staff':
            default:
                return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const formatRoleLabel = (r: UserRole) => {
        switch (r) {
            case 'super_admin':
                return 'Super Admin';
            case 'admin':
                return 'Admin';
            case 'staff':
                return 'Staff';
            default:
                return r;
        }
    };

    return (
        <div className="space-y-6">
            {/* Top Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-teal-100/90 shadow-2xs">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-xl font-black text-teal-950 tracking-tight">User Management</h1>
                        <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-teal-50 text-teal-800 rounded-full border border-teal-200">
                            {usersList.length} Members
                        </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                        Manage user accounts, roles, and permissions across your workspace
                    </p>
                </div>

                {currentUser.permissions.canManageUsers && (
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4 stroke-[3]" />
                        <span>Add User</span>
                    </button>
                )}
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-teal-100/90 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-slate-50/90 border-b border-teal-100/80 text-slate-500 font-bold uppercase tracking-wider text-[10px] font-mono">
                                <th className="p-3.5 pl-5 font-black text-slate-600">User</th>
                                <th className="p-3.5 font-black text-slate-600">Title & Dept</th>
                                <th className="p-3.5 font-black text-slate-600">Role</th>
                                <th className="p-3.5 font-black text-slate-600">Status</th>
                                <th className="p-3.5 font-black text-slate-600">Permissions</th>
                                <th className="p-3.5 pr-5 text-right font-black text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800 text-xs">
                            {usersList.map((usr) => {
                                const isUserActive = usr.status === 'Active' || (usr.isActive !== false && usr.status !== 'Inactive');

                                return (
                                    <tr key={usr.id} className={`hover:bg-teal-50/40 transition-colors ${!isUserActive ? 'bg-slate-50/50 opacity-75' : ''}`}>
                                        <td className="p-3.5 pl-5">
                                            <div className="flex items-center gap-3">
                                                <img src={usr.avatar} alt={usr.name} className="w-8 h-8 rounded-xl object-cover ring-2 ring-teal-500/20" />
                                                <div>
                                                    <div className="font-bold text-slate-900 text-xs flex items-center gap-2">
                                                        <span>{usr.name}</span>
                                                        {usr.id === currentUser.id && (
                                                            <span className="px-1.5 py-0.2 bg-teal-100 text-teal-800 font-mono text-[9px] font-bold rounded">You</span>
                                                        )}
                                                    </div>
                                                    <div className="text-slate-400 text-[11px]">{usr.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3.5">
                                            <div className="font-semibold text-slate-800 text-xs">{usr.title}</div>
                                            <div className="text-slate-400 text-[11px]">{usr.department}</div>
                                        </td>
                                        <td className="p-3.5">
                                            {currentUser.permissions.canManageRoles && usr.id !== currentUser.id ? (
                                                <select
                                                    value={usr.role}
                                                    onChange={(e) => {
                                                        const newRole = e.target.value as UserRole;
                                                        if (newRole !== usr.role) {
                                                            setPendingRoleChange({ user: usr, newRole });
                                                        }
                                                    }}
                                                    className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
                                                >
                                                    <option value="super_admin">Super Admin</option>
                                                    <option value="admin">Admin</option>
                                                    <option value="staff">Staff</option>
                                                </select>
                                            ) : (
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getRoleBadgeStyle(usr.role)}`}>
                                                    <Shield className="w-3 h-3 text-teal-600" />
                                                    {formatRoleLabel(usr.role)}
                                                </span>
                                            )}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="p-3.5">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isUserActive
                                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                                    }`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${isUserActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                {isUserActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        {/* Permissions */}
                                        <td className="p-3.5">
                                            <div className="flex flex-wrap gap-1 max-w-xs">
                                                {usr.permissions.canViewLeads && (
                                                    <span className="text-[9px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">Leads</span>
                                                )}
                                                {usr.permissions.canViewFinancials && (
                                                    <span className="text-[9px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">Financials</span>
                                                )}
                                                {usr.permissions.canManageUsers && (
                                                    <span className="text-[9px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">User Mgmt</span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Actions: Activate / Deactivate Toggle Button */}
                                        <td className="p-3.5 pr-5 text-right">
                                            {currentUser.permissions.canManageUsers && usr.id !== currentUser.id ? (
                                                isUserActive ? (
                                                    <button
                                                        id={`deactivate-user-btn-${usr.id}`}
                                                        onClick={() => setUserToToggle(usr)}
                                                        className="p-1.5 rounded-lg border border-amber-200 hover:border-amber-300 hover:bg-amber-50 text-amber-600 hover:text-amber-700 transition-all cursor-pointer inline-flex items-center gap-1"
                                                        title="Deactivate User"
                                                        aria-label="Deactivate User"
                                                    >
                                                        <PowerOff className="w-3.5 h-3.5" />
                                                    </button>
                                                ) : (
                                                    <button
                                                        id={`activate-user-btn-${usr.id}`}
                                                        onClick={() => setUserToToggle(usr)}
                                                        className="p-1.5 rounded-lg border border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 transition-all cursor-pointer inline-flex items-center gap-1"
                                                        title="Activate User"
                                                        aria-label="Activate User"
                                                    >
                                                        <Power className="w-3.5 h-3.5" />
                                                    </button>
                                                )
                                            ) : (
                                                <span className="text-[11px] text-slate-400 font-mono">—</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Role Change Confirmation Modal */}
            {pendingRoleChange && (
                <div
                    id="role-change-modal-backdrop"
                    className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setPendingRoleChange(null);
                    }}
                >
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-teal-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                                    <Shield className="w-5 h-5 stroke-[2]" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-slate-900">Change User Role?</h3>
                                    <p className="text-xs text-slate-500 font-medium">Confirmation required to update workspace permissions</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setPendingRoleChange(null)}
                                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Target User Info */}
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2.5">
                            <div className="flex items-center gap-3">
                                <img
                                    src={pendingRoleChange.user.avatar}
                                    alt={pendingRoleChange.user.name}
                                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-teal-500/20"
                                />
                                <div>
                                    <div className="font-bold text-slate-900 text-xs">{pendingRoleChange.user.name}</div>
                                    <div className="text-[11px] text-slate-500">{pendingRoleChange.user.email}</div>
                                    <div className="text-[10px] text-slate-400 font-mono">{pendingRoleChange.user.title} • {pendingRoleChange.user.department}</div>
                                </div>
                            </div>

                            {/* Role Transition Comparison */}
                            <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2 px-1">
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Current Role</span>
                                    <div>
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs ${getRoleBadgeStyle(pendingRoleChange.user.role)}`}>
                                            <Shield className="w-3 h-3 text-teal-600" />
                                            {formatRoleLabel(pendingRoleChange.user.role)}
                                        </span>
                                    </div>
                                </div>

                                <div className="text-slate-400 pt-3.5">
                                    <ArrowRight className="w-4 h-4" />
                                </div>

                                <div className="space-y-1 text-right">
                                    <span className="text-[10px] uppercase font-bold text-teal-600 font-mono block">New Role</span>
                                    <div>
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs ${getRoleBadgeStyle(pendingRoleChange.newRole)}`}>
                                            <Shield className="w-3 h-3 text-teal-600" />
                                            {formatRoleLabel(pendingRoleChange.newRole)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                            Changing this role will adjust <span className="font-semibold text-slate-900">{pendingRoleChange.user.name}</span>&apos;s workspace permissions immediately.
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setPendingRoleChange(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmRoleChange}
                                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
                            >
                                Confirm Role Change
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Activate / Deactivate User Confirmation Modal */}
            {userToToggle && (() => {
                const isCurrentlyActive = userToToggle.status === 'Active' || (userToToggle.isActive !== false && userToToggle.status !== 'Inactive');

                return (
                    <div
                        id="toggle-user-status-modal-backdrop"
                        className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setUserToToggle(null);
                        }}
                    >
                        <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${isCurrentlyActive
                                    ? 'bg-amber-50 text-amber-600 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                    }`}>
                                    {isCurrentlyActive ? <PowerOff className="w-5 h-5 stroke-[2]" /> : <Power className="w-5 h-5 stroke-[2]" />}
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-slate-900">
                                        {isCurrentlyActive ? 'Deactivate User Account?' : 'Activate User Account?'}
                                    </h3>
                                    <p className="text-xs text-slate-500 font-medium">
                                        {isCurrentlyActive ? 'Suspend workspace access for this member' : 'Restore full workspace access'}
                                    </p>
                                </div>
                            </div>

                            {/* Target User Info */}
                            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2.5">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={userToToggle.avatar}
                                        alt={userToToggle.name}
                                        className="w-10 h-10 rounded-xl object-cover ring-2 ring-teal-500/20"
                                    />
                                    <div>
                                        <div className="font-bold text-slate-900 text-xs">{userToToggle.name}</div>
                                        <div className="text-[11px] text-slate-500">{userToToggle.email}</div>
                                        <div className="text-[10px] text-slate-400 font-mono">{userToToggle.title} • {userToToggle.department}</div>
                                    </div>
                                </div>

                                {/* Status Transition Comparison */}
                                <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2 px-1">
                                    <div className="space-y-1">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Current Status</span>
                                        <div>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs ${isCurrentlyActive
                                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                                    }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${isCurrentlyActive ? 'bg-emerald-500 ring-2 ring-emerald-200' : 'bg-slate-400 ring-2 ring-slate-200'}`} />
                                                {isCurrentlyActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="text-slate-400 pt-3.5">
                                        <ArrowRight className="w-4 h-4" />
                                    </div>

                                    <div className="space-y-1 text-right">
                                        <span className={`text-[10px] uppercase font-bold font-mono block ${isCurrentlyActive ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            New Status
                                        </span>
                                        <div>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs ${isCurrentlyActive
                                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                    }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${isCurrentlyActive ? 'bg-amber-500 ring-2 ring-amber-200' : 'bg-emerald-500 ring-2 ring-emerald-200'}`} />
                                                {isCurrentlyActive ? 'Inactive' : 'Active'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                                {isCurrentlyActive
                                    ? <>Are you sure you want to deactivate <span className="font-semibold text-slate-900">{userToToggle.name}</span>? They will not be able to log in or be assigned new tasks until reactivated.</>
                                    : <>Are you sure you want to activate <span className="font-semibold text-slate-900">{userToToggle.name}</span>? Their workspace access and permissions will be fully restored.</>}
                            </p>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setUserToToggle(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmToggleStatus}
                                    className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer ${isCurrentlyActive
                                        ? 'bg-amber-600 hover:bg-amber-700'
                                        : 'bg-emerald-600 hover:bg-emerald-700'
                                        }`}
                                >
                                    {isCurrentlyActive ? 'Yes, Deactivate' : 'Yes, Activate'}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Add User Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-teal-950/40 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-teal-100 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-lg font-black text-teal-950">Add Workspace User</h3>
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Rachel Adams"
                                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="rachel.adams@example.com"
                                    className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Product Lead"
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                                    <input
                                        type="text"
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        placeholder="e.g. Design"
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Role</label>
                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value as UserRole)}
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    >
                                        <option value="staff">Staff</option>
                                        <option value="admin">Admin</option>
                                        <option value="super_admin">Super Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Initial Status</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                                >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Add User</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
