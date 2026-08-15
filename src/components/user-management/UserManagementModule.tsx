import React, { useState } from 'react';
import { UserCheck, Plus, Trash2, Shield, User } from 'lucide-react';
import { AppUser, UserRole } from '../../types';
import { getRolePermissions } from '../../constants/auth';

interface UserManagementModuleProps {
    currentUser: AppUser;
    usersList: AppUser[];
    onAddUser: (newUser: AppUser) => void;
    onUpdateUserRole: (userId: string, newRole: UserRole) => void;
    onDeleteUser: (userId: string) => void;
}

export const UserManagementModule: React.FC<UserManagementModuleProps> = ({
    currentUser,
    usersList,
    onAddUser,
    onUpdateUserRole,
    onDeleteUser,
}) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole>('staff');
    const [title, setTitle] = useState('');
    const [department, setDepartment] = useState('Engineering');

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) return;

        const created: AppUser = {
            id: `user-${Date.now()}`,
            name,
            email,
            password: 'password123',
            role,
            title: title || 'Team Member',
            department: department || 'General',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            permissions: getRolePermissions(role),
        };

        onAddUser(created);
        setIsAddModalOpen(false);
        setName('');
        setEmail('');
        setTitle('');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-teal-100 shadow-xs">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold mb-2">
                        <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                        <span>Access Control & Team Directory</span>
                    </div>
                    <h1 className="text-2xl font-black text-teal-950 tracking-tight">USER MANAGEMENT</h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Manage user accounts, roles, and administrative permissions for workspace access
                    </p>
                </div>

                {currentUser.permissions.canManageUsers && (
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-2xl shadow-sm transition-all cursor-pointer self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4 stroke-[3]" />
                        <span>Add User</span>
                    </button>
                )}
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-3xl border border-teal-100 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-slate-50 border-b border-teal-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                                <th className="p-4 pl-6">User</th>
                                <th className="p-4">Title & Dept</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Permissions</th>
                                <th className="p-4 pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                            {usersList.map((usr) => (
                                <tr key={usr.id} className="hover:bg-teal-50/40 transition-colors">
                                    <td className="p-4 pl-6">
                                        <div className="flex items-center gap-3">
                                            <img src={usr.avatar} alt={usr.name} className="w-9 h-9 rounded-xl object-cover ring-2 ring-teal-500/20" />
                                            <div>
                                                <div className="font-bold text-teal-950 text-sm">{usr.name}</div>
                                                <div className="text-slate-400 text-xs">{usr.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold text-slate-800">{usr.title}</div>
                                        <div className="text-slate-400 text-[11px]">{usr.department}</div>
                                    </td>
                                    <td className="p-4">
                                        {currentUser.permissions.canManageRoles && usr.id !== currentUser.id ? (
                                            <select
                                                value={usr.role}
                                                onChange={(e) => onUpdateUserRole(usr.id, e.target.value as UserRole)}
                                                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold px-2 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                                            >
                                                <option value="super_admin">Super Admin</option>
                                                <option value="admin">Admin</option>
                                                <option value="staff">Staff</option>
                                            </select>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 capitalize">
                                                <Shield className="w-3 h-3 text-teal-600" />
                                                {usr.role.replace('_', ' ')}
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4">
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
                                    <td className="p-4 pr-6 text-right">
                                        {currentUser.permissions.canManageUsers && usr.id !== currentUser.id && (
                                            <button
                                                onClick={() => onDeleteUser(usr.id)}
                                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                                title="Delete User"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add User Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-teal-950/40 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-teal-100 space-y-4">
                        <h3 className="text-lg font-black text-teal-950">Add Workspace User</h3>
                        <form onSubmit={handleCreate} className="space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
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
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                                    <input
                                        type="text"
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        className="w-full px-3 py-2 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    />
                                </div>
                            </div>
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
                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs"
                                >
                                    Add User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
