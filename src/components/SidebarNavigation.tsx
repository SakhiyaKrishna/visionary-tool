import React from 'react';
import { 
  ShieldCheck,
  Circle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Home,
  ListTodo,
  Briefcase,
  Users
} from 'lucide-react';
import { ActiveTab, WireframeMode } from '../types';

interface SidebarNavigationProps {
  taskCount?: number;
  wireframeMode?: WireframeMode;
  isOpen: boolean;
  onToggleSidebar: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  isOpen,
  onToggleSidebar,
  activeTab,
  onTabChange,
}) => {
  const menuItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'tasks', label: 'TASK MANAGEMENT', icon: ListTodo },
    { id: 'clients', label: 'CLIENT MANAGEMENT', icon: Briefcase },
    { id: 'leads', label: 'LEAD MANAGEMENT', icon: Users },
  ];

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

          {/* Brand Name (Two-line brand text) */}
          <div>
            <h1 className="text-sm font-black text-teal-900 font-sans leading-none">
              Sangam Wealth
            </h1>
            <p className="text-[10px] font-bold text-teal-600 tracking-wider uppercase mt-0.5">
              Private Ltd
            </p>
          </div>
        </div>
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
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    title={item.label}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-teal-900 hover:bg-teal-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[2.5]" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-9 h-9 rounded-xl bg-teal-800 text-white font-black text-xs flex items-center justify-center shadow-xs ring-2 ring-teal-600/30">
            SW
          </div>
        </div>
      )}

      {/* Left Sidebar Panel (Responsive: drawer on mobile, sticky sidebar on desktop) */}
      <aside 
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen bg-white border-r border-teal-100 flex flex-col justify-between shrink-0 shadow-xl lg:shadow-xs transition-all duration-300 ease-in-out ${
          isOpen 
            ? 'w-72 translate-x-0' 
            : 'w-72 -translate-x-full lg:hidden'
        }`}
      >
        {/* Top Header & Brand */}
        <div className="p-5 space-y-6 flex-1 flex flex-col overflow-y-auto scrollbar-none">
          
          {/* Brand Title & Hamburger Close Button (Two-line text) */}
          <div className="flex items-center justify-between pb-4 border-b border-teal-100">
            <div>
              <h1 className="text-base font-black text-teal-900 font-sans tracking-tight leading-none">
                Sangam Wealth
              </h1>
              <p className="text-[11px] font-bold text-teal-600 tracking-wider uppercase mt-1">
                Private Ltd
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
          <div className="space-y-1 pt-2 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-xs font-bold'
                      : 'text-slate-600 hover:text-teal-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Profile Section */}
        <div className="p-4 m-3 bg-teal-50/80 rounded-2xl border border-teal-200/80 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-teal-700 uppercase tracking-widest flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-teal-600" />
              <span>Active Operator</span>
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100/80 px-2 py-0.5 rounded-full">
              <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500 animate-pulse" />
              <span>Online</span>
            </span>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-xl bg-teal-800 text-white font-black text-xs flex items-center justify-center shadow-xs ring-2 ring-teal-600/30">
                SW
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-black text-teal-950 truncate">
                Alex Vance
              </h4>
              <p className="text-[10px] font-bold text-slate-500 truncate">
                Lead Ops Specialist
              </p>
              <p className="text-[9px] font-mono font-semibold text-teal-700 mt-0.5">
                alex.vance@remoteops.io
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};


