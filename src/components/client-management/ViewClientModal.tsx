import React from 'react';
import {
    X,
    User,
    CreditCard,
    Calendar,
    Phone,
    Mail,
    ShieldCheck,
    Power,
    PowerOff,
    Edit,
    Clock,
    ExternalLink,
    Copy,
    Check
} from 'lucide-react';
import { Client } from '../../types';

interface ViewClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    client: Client | null;
    onEdit: (client: Client) => void;
    onToggleStatus: (client: Client) => void;
}

export const ViewClientModal: React.FC<ViewClientModalProps> = ({
    isOpen,
    onClose,
    client,
    onEdit,
    onToggleStatus,
}) => {
    const [copiedField, setCopiedField] = React.useState<string | null>(null);

    if (!isOpen || !client) return null;

    const isActive =
        client.status === 'Active' ||
        (client.isActive === true && client.status !== 'Inactive');

    const handleCopy = (text: string, fieldName: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldName);
        setTimeout(() => setCopiedField(null), 2000);
    };

    // Helper to format Date of Birth and Age
    const formatDOB = (dobStr?: string) => {
        if (!dobStr) return { formatted: '—', age: null };
        try {
            const birthDate = new Date(dobStr);
            if (isNaN(birthDate.getTime())) return { formatted: dobStr, age: null };

            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (
                monthDiff < 0 ||
                (monthDiff === 0 && today.getDate() < birthDate.getDate())
            ) {
                age--;
            }

            const formatted = birthDate.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });

            return { formatted, age: age >= 0 ? `${age} years old` : null };
        } catch {
            return { formatted: dobStr, age: null };
        }
    };

    const formatTimestamp = (dateStr?: string) => {
        if (!dateStr) return '—';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return dateStr;
            return d.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return dateStr;
        }
    };

    const formatMobile = (mobileStr?: string) => {
        if (!mobileStr) return '—';
        if (mobileStr.length === 10) {
            return `+91 ${mobileStr.slice(0, 5)} ${mobileStr.slice(5)}`;
        }
        return mobileStr;
    };

    const dobInfo = formatDOB(client.dob);

    return (
        <div
            id="view-client-modal-backdrop"
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                id="view-client-modal-container"
                className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-teal-100 shadow-2xl space-y-6 relative my-8 animate-in fade-in zoom-in-95 duration-200"
            >
                {/* Modal Top Bar */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100 font-black text-lg shadow-2xs">
                            {client.name ? client.name.charAt(0).toUpperCase() : 'C'}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isActive
                                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                                        }`}
                                >
                                    {isActive ? 'Active Client' : 'Inactive'}
                                </span>
                            </div>
                            <h2
                                id="view-client-name-title"
                                className="text-xl font-black text-slate-900 tracking-tight mt-0.5"
                            >
                                {client.name}
                            </h2>
                        </div>
                    </div>

                    <button
                        id="close-view-client-modal-btn"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Details Grid */}
                <div className="space-y-4">
                    {/* Identity & Tax Info Box */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                            Identity & Tax Information
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {/* PAN Number */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                                    PAN Number
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-sm text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                                        {client.panNo || '—'}
                                    </span>
                                    {client.panNo && (
                                        <button
                                            onClick={() => handleCopy(client.panNo, 'pan')}
                                            className="p-1 text-slate-400 hover:text-teal-700 transition-colors cursor-pointer"
                                            title="Copy PAN"
                                        >
                                            {copiedField === 'pan' ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Date of Birth */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-teal-600" />
                                    Birth Date
                                </span>
                                <div className="text-xs font-semibold text-slate-900">
                                    {dobInfo.formatted}
                                    {dobInfo.age && (
                                        <span className="ml-1.5 text-[11px] font-normal text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded">
                                            {dobInfo.age}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Details Box */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                            Contact Channels
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {/* Mobile Phone */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                                    Mobile Number
                                </span>
                                {client.mobile ? (
                                    <a
                                        href={`tel:${client.mobile}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-teal-700 hover:text-teal-900 hover:underline"
                                    >
                                        <span>{formatMobile(client.mobile)}</span>
                                        <ExternalLink className="w-3 h-3 stroke-[2]" />
                                    </a>
                                ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                )}
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                    <Mail className="w-3.5 h-3.5 text-teal-600" />
                                    Email Address
                                </span>
                                {client.email ? (
                                    <a
                                        href={`mailto:${client.email}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 hover:underline truncate max-w-full"
                                    >
                                        <span className="truncate">{client.email}</span>
                                        <ExternalLink className="w-3 h-3 stroke-[2] shrink-0" />
                                    </a>
                                ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Registration Timestamps */}
                    {(client.createdAt || client.updatedAt) && (
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono px-1">
                            {client.createdAt && (
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    <span>Created: {formatTimestamp(client.createdAt)}</span>
                                </div>
                            )}
                            {client.updatedAt && (
                                <div>Updated: {formatTimestamp(client.updatedAt)}</div>
                            )}
                        </div>
                    )}
                </div>

                {/* Modal Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            onToggleStatus(client);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${isActive
                                ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                    >
                        {isActive ? (
                            <>
                                <PowerOff className="w-3.5 h-3.5 text-amber-600" />
                                <span>Deactivate</span>
                            </>
                        ) : (
                            <>
                                <Power className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Activate</span>
                            </>
                        )}
                    </button>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            id="view-client-close-btn"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            id="view-client-edit-btn"
                            onClick={() => {
                                onClose();
                                onEdit(client);
                            }}
                            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Client</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
