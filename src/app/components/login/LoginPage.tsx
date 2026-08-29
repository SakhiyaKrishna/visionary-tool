import React, { useState } from 'react';
import { User, Lock, ArrowRight, ShieldAlert } from 'lucide-react';
import { AppUser } from '../../../types';
import { DEFAULT_USERS } from '../../../constants/auth';

interface LoginPageProps {
    onLogin: (user: AppUser) => void;
    usersList?: AppUser[];
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, usersList = DEFAULT_USERS }) => {
    const [username, setUsername] = useState('alex.vance@sangamwealth.com');
    const [password, setPassword] = useState('password123');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);

        const inputVal = username.trim().toLowerCase();
        if (!inputVal) {
            setErrorMsg('Please enter your username or email address.');
            return;
        }

        if (!password) {
            setErrorMsg('Please enter your password.');
            return;
        }

        // Match strictly by email, id, full name, first name, email prefix, or role alias
        const matchedUser = usersList.find((u) => {
            const emailLower = u.email.toLowerCase();
            const nameLower = u.name.toLowerCase();
            const firstNameLower = nameLower.split(' ')[0];
            const idLower = u.id.toLowerCase();
            const emailPrefix = emailLower.split('@')[0];

            return (
                emailLower === inputVal ||
                idLower === inputVal ||
                nameLower === inputVal ||
                firstNameLower === inputVal ||
                emailPrefix === inputVal ||
                (inputVal === 'superadmin@sangamwealth.com' && u.role === 'super_admin') ||
                (inputVal === 'admin@sangamwealth.com' && u.role === 'admin') ||
                (inputVal === 'staff@sangamwealth.com' && u.role === 'staff')
            );
        });

        if (!matchedUser) {
            setErrorMsg('Invalid username or email. Account does not exist.');
            return;
        }

        const expectedPassword = matchedUser.password || 'password123';
        if (password !== expectedPassword) {
            setErrorMsg('Incorrect password. Please try again.');
            return;
        }

        onLogin(matchedUser);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6">
                {/* Header / Brand */}
                <div className="text-center space-y-1">
                    <div className="w-12 h-12 bg-teal-600 rounded-xl mx-auto flex items-center justify-center text-white font-black text-xl shadow-md mb-3">
                        SW
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sangam Wealth</h1>
                    <p className="text-xs text-slate-500 font-medium">Sign in to access your account</p>
                </div>

                {/* Error Alert */}
                {errorMsg && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Username or Email
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                placeholder="Enter username or email"
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-600 focus:bg-white rounded-xl text-xs font-semibold text-slate-900 focus:outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter password"
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-600 focus:bg-white rounded-xl text-xs font-semibold text-slate-900 focus:outline-none transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

