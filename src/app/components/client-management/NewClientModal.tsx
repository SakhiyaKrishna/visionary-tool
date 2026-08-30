import React, { useState, useEffect } from 'react';
import { X, AlertCircle, User, CreditCard, Calendar, Phone, Mail, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Client } from '../../../types';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (clientData: Omit<Client, 'id'> | Client) => void;
  clientToEdit?: Client | null;
}

interface FormErrors {
  name?: string;
  panNo?: string;
  dob?: string;
  mobile?: string;
  email?: string;
}

export const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  onClose,
  onSave,
  clientToEdit,
}) => {
  const isEditing = Boolean(clientToEdit);

  const [name, setName] = useState('');
  const [panNo, setPanNo] = useState('');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');

  const [errors, setErrors] = useState<FormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // Populate or reset form whenever clientToEdit or isOpen changes
  useEffect(() => {
    if (isOpen) {
      if (clientToEdit) {
        setName(clientToEdit.name || '');
        setPanNo(clientToEdit.panNo || '');
        setDob(clientToEdit.dob || '');
        setMobile(clientToEdit.mobile || '');
        setEmail(clientToEdit.email || '');
        setStatus(clientToEdit.status === 'Inactive' || clientToEdit.isActive === false ? 'Inactive' : 'Active');
      } else {
        setName('');
        setPanNo('');
        setDob('');
        setMobile('');
        setEmail('');
        setStatus('Active');
      }
      setErrors({});
      setHasAttemptedSubmit(false);
    }
  }, [isOpen, clientToEdit]);

  if (!isOpen) return null;

  // Validation logic
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // 1. Name validation
    const trimmedName = name.trim();
    if (!trimmedName) {
      newErrors.name = 'Client name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Client name must be at least 2 characters.';
    } else if (!/^[a-zA-Z0-9\s.,&'-]+$/.test(trimmedName)) {
      newErrors.name = 'Client name contains invalid special characters.';
    }

    // 2. PAN Number validation (Indian PAN format: 5 uppercase letters, 4 digits, 1 uppercase letter)
    const formattedPan = panNo.trim().toUpperCase();
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!formattedPan) {
      newErrors.panNo = 'PAN Number is required.';
    } else if (!panRegex.test(formattedPan)) {
      newErrors.panNo = 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F).';
    }

    // 3. Birth of Date (DOB) validation
    if (!dob) {
      newErrors.dob = 'Birth of Date (DOB) is required.';
    } else {
      const birthDate = new Date(dob);
      const today = new Date();
      if (isNaN(birthDate.getTime())) {
        newErrors.dob = 'Invalid date format.';
      } else if (birthDate > today) {
        newErrors.dob = 'Birth of Date cannot be in the future.';
      } else {
        // Calculate age
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (age < 18) {
          newErrors.dob = 'Client must be at least 18 years of age.';
        } else if (age > 120) {
          newErrors.dob = 'Please enter a realistic birth date.';
        }
      }
    }

    // 4. Mobile number validation (10-digit mobile number)
    const cleanMobile = mobile.replace(/[\s\-()]/g, '');
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!cleanMobile) {
      newErrors.mobile = 'Mobile number is required.';
    } else if (!/^\d+$/.test(cleanMobile)) {
      newErrors.mobile = 'Mobile number must contain digits only.';
    } else if (cleanMobile.length !== 10) {
      newErrors.mobile = `Mobile number must be 10 digits (currently ${cleanMobile.length}).`;
    } else if (!mobileRegex.test(cleanMobile)) {
      newErrors.mobile = 'Mobile number must start with 6, 7, 8, or 9.';
    }

    // 5. Email validation
    const trimmedEmail = email.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address (e.g. name@domain.com).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const isValid = validateForm();
    if (!isValid) {
      return;
    }

    const formattedPan = panNo.trim().toUpperCase();
    const cleanMobile = mobile.replace(/[\s\-()]/g, '');
    const isActive = status === 'Active';

    if (isEditing && clientToEdit) {
      const updatedClient: Client = {
        ...clientToEdit,
        name: name.trim(),
        panNo: formattedPan,
        dob,
        mobile: cleanMobile,
        email: email.trim().toLowerCase(),
        status,
        isActive,
        updatedAt: new Date().toISOString(),
      };
      onSave(updatedClient);
    } else {
      const newClient: Omit<Client, 'id'> = {
        name: name.trim(),
        panNo: formattedPan,
        dob,
        mobile: cleanMobile,
        email: email.trim().toLowerCase(),
        status,
        isActive,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onSave(newClient);
    }

    onClose();
  };

  return (
    <div
      id="client-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="client-modal-container"
        className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-teal-100 shadow-2xl space-y-6 relative my-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-200">
                {isEditing ? 'Update Mode' : 'New Registration'}
              </span>
              <span className="text-xs text-slate-400 font-mono">• Client Management</span>
            </div>
            <h2 id="client-modal-title" className="text-2xl font-black text-slate-900 tracking-tight">
              {isEditing ? 'Update Client Details' : 'Add New Client'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {isEditing
                ? 'Modify client identity, PAN, contact, and activation details below.'
                : 'Fill in the required information to register a new client profile.'}
            </p>
          </div>
          <button
            id="close-client-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Validation Errors Alert Banner */}
        {hasAttemptedSubmit && Object.keys(errors).length > 0 && (
          <div
            id="client-form-error-alert"
            className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Please fill in all mandatory fields (*) before {isEditing ? 'updating' : 'creating'} the client.</span>
          </div>
        )}

        {/* Form Body */}
        <form id="client-form" onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Name */}
          <div className="space-y-1.5">
            <label htmlFor="client-name-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Client Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="client-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="e.g. Acme Global Logistics or Sarah Jenkins"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${errors.name ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
                  } rounded-xl text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all outline-none`}
              />
            </div>
            {errors.name && (
              <p id="client-name-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* 2. PAN Number & Birth Date (2-column layout on larger screens) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* PAN No */}
            <div className="space-y-1.5">
              <label htmlFor="client-pan-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                PAN No <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <CreditCard className="w-4 h-4" />
                </div>
                <input
                  id="client-pan-input"
                  type="text"
                  maxLength={10}
                  value={panNo}
                  onChange={(e) => {
                    setPanNo(e.target.value.toUpperCase());
                    if (errors.panNo) {
                      setErrors((prev) => ({ ...prev, panNo: undefined }));
                    }
                  }}
                  placeholder="e.g. ABCDE1234F"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${errors.panNo ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
                    } rounded-xl text-sm font-mono uppercase text-slate-900 placeholder:text-slate-400 font-semibold tracking-wider transition-all outline-none`}
                />
              </div>
              <span className="text-[10px] text-slate-400 block font-mono">Format: 5 letters, 4 digits, 1 letter</span>
              {errors.panNo && (
                <p id="client-pan-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.panNo}</span>
                </p>
              )}
            </div>

            {/* Birth of Date (DOB) */}
            <div className="space-y-1.5">
              <label htmlFor="client-dob-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Birth of Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  id="client-dob-input"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    if (errors.dob) {
                      setErrors((prev) => ({ ...prev, dob: undefined }));
                    }
                  }}
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${errors.dob ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
                    } rounded-xl text-sm text-slate-900 font-medium transition-all outline-none`}
                />
              </div>
              <span className="text-[10px] text-slate-400 block font-mono">Must be 18+ years old</span>
              {errors.dob && (
                <p id="client-dob-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.dob}</span>
                </p>
              )}
            </div>
          </div>

          {/* 3. Mobile & Email (2-column layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Mobile */}
            <div className="space-y-1.5">
              <label htmlFor="client-mobile-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  id="client-mobile-input"
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => {
                    const onlyNums = e.target.value.replace(/\D/g, '');
                    setMobile(onlyNums);
                    if (errors.mobile) {
                      setErrors((prev) => ({ ...prev, mobile: undefined }));
                    }
                  }}
                  placeholder="e.g. 9876543210"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${errors.mobile ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
                    } rounded-xl text-sm font-mono text-slate-900 placeholder:text-slate-400 font-medium transition-all outline-none`}
                />
              </div>
              <span className="text-[10px] text-slate-400 block font-mono">10 digits starting with 6-9</span>
              {errors.mobile && (
                <p id="client-mobile-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.mobile}</span>
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="client-email-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="client-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="e.g. client@example.com"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border ${errors.email ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
                    } rounded-xl text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all outline-none`}
                />
              </div>
              <span className="text-[10px] text-slate-400 block font-mono">Valid format: user@domain.com</span>
              {errors.email && (
                <p id="client-email-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>
          </div>

          {/* 4. Client Status (Active / Inactive toggle) */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className={`w-4 h-4 ${status === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Client Status</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {status === 'Active'
                    ? 'Client is active and eligible for project task assignments.'
                    : 'Client is deactivated. Can be reactivated at any time.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="client-status-active-btn"
                  onClick={() => setStatus('Active')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${status === 'Active'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  Active
                </button>
                <button
                  type="button"
                  id="client-status-inactive-btn"
                  onClick={() => setStatus('Inactive')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${status === 'Inactive'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  Inactive
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              id="cancel-client-btn"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-client-btn"
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isEditing ? 'Save Changes' : 'Create Client'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
