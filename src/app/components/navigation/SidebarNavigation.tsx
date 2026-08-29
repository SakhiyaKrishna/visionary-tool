import React from 'react';
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User as UserIcon,
  Lock
} from 'lucide-react';
import { ActiveTab, AppUser } from '../../../types';
import { menuItems } from './constants';

interface SidebarNavigationProps {
  taskCount?: number;
  isOpen: boolean;
  onToggleSidebar: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentUser: AppUser;
  onLogout: () => void;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  isOpen,
  onToggleSidebar,
  activeTab,
  onTabChange,
  currentUser,
  onLogout,
}) => {

  const brandTitle = "Sangam Wealth";
  const brandSubtitle = "Private Ltd";

  return (
    <>
      {/* Top Main Navigation Bar with Hamburger Menu Toggle (Mobile) */}
      <header className="sticky top-0 z-30 bg-white border-b border-teal-100 px-4 py-3 shadow-xs flex items-center justify-between lg:hidden">
        <div className="flex items-center gap-3">
          {/* Hamburger Menu Toggle Button */}
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle Navigation Menu"
            className="p-2 text-teal-800 hover:text-teal-950 hover:bg-teal-50 rounded-xl border border-teal-200/80 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {isOpen ? <X className="w-5 h-5 stroke-[2.5]" /> : <Menu className="w-5 h-5 stroke-[2.5]" />}
          </button>

          <div>
            <h1 className="text-sm font-black text-teal-900 font-sans leading-none">
              {brandTitle}
            </h1>
            <p className="text-[10px] font-bold text-teal-600 tracking-wider uppercase mt-0.5">
              {brandSubtitle}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          title="Logout"
          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Backdrop overlay for mobile drawer */}
      {isOpen && (
        <div
          onClick={onToggleSidebar}
          className="fixed inset-0 bg-teal-950/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Desktop Sidebar Toggle Bar (when sidebar is collapsed on desktop) */}
      {!isOpen && (
        <div className="hidden lg:flex flex-col items-center py-4 px-3 bg-white border-r border-teal-100 h-screen sticky top-0 z-30 w-16 shrink-0 shadow-xs justify-between">
          <div className="flex flex-col items-center gap-4 w-full">
            <button
              onClick={onToggleSidebar}
              title="Expand Sidebar Navigation"
              className="p-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl border border-teal-200 transition-all cursor-pointer shadow-xs hover:scale-105"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Menu Icons in Collapsed Mode */}
            <div className="w-full space-y-2 pt-3 border-t border-teal-100 flex flex-col items-center">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const hasPermission =
                  !item.requiredPermission || currentUser.permissions[item.requiredPermission];

                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    title={`${item.label} ${!hasPermission ? '(Restricted)' : ''}`}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer relative ${isActive
                      ? 'bg-teal-600 text-white shadow-xs'
                      : hasPermission
                        ? 'text-slate-500 hover:text-teal-900 hover:bg-teal-50'
                        : 'text-slate-300 hover:text-slate-500'
                      }`}
                  >
                    <Icon className="w-4 h-4 stroke-[2.5]" />
                    {!hasPermission && (
                      <Lock className="w-2.5 h-2.5 text-amber-500 absolute top-1 right-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Logout"
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Left Sidebar Panel (Responsive: drawer on mobile, sticky sidebar on desktop) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen bg-white border-r border-teal-100 flex flex-col justify-between shrink-0 shadow-xl lg:shadow-xs transition-all duration-300 ease-in-out ${isOpen ? 'w-72 translate-x-0' : 'w-72 -translate-x-full lg:hidden'
          }`}
      >
        {/* Top Header & Brand */}
        <div className="p-5 space-y-5 flex-1 flex flex-col overflow-y-auto scrollbar-none">
          {/* Brand Title & Hamburger Close Button */}
          <div className="flex items-center justify-between pb-3 border-b border-teal-100">
            <div>
              <h1 className="text-base font-black text-teal-900 font-sans tracking-tight leading-none">
                {brandTitle}
              </h1>
              <p className="text-[11px] font-bold text-teal-600 tracking-wider uppercase mt-1">
                {brandSubtitle}
              </p>
            </div>

            {/* Collapse Sidebar Button */}
            <button
              onClick={onToggleSidebar}
              title="Close Sidebar Navigation"
              className="p-2 text-slate-400 hover:text-teal-900 hover:bg-teal-50 rounded-xl transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="space-y-1 flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1">
              Main Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const hasPermission =
                !item.requiredPermission || currentUser.permissions[item.requiredPermission];

              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${isActive
                    ? 'bg-teal-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-teal-900 hover:bg-slate-100/80'
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 stroke-[2.5] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {!hasPermission && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md shrink-0">
                      <Lock className="w-2.5 h-2.5" />
                      Restricted
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Profile Section */}
        <div className="p-3.5 m-3 bg-teal-50/90 rounded-2xl border border-teal-200/80 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={currentUser.name}
                className="w-9 h-9 rounded-xl object-cover border border-teal-300/60 shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <h4 className="text-xs font-black text-teal-950 truncate">
                  {currentUser.name}
                </h4>
                <p className="text-[10px] font-bold text-slate-500 truncate">
                  {currentUser.title} - {currentUser.department}
                </p>
                <p className="text-[10px] font-mono text-slate-500 truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>

            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-100/60 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};



