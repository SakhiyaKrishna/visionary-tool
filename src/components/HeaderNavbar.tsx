import React from 'react';

export const HeaderNavbar: React.FC = () => {
  return (
    <header className="bg-white border-b border-teal-100 sticky top-0 z-30 shadow-xs">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand Title */}
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-teal-900 tracking-tight font-sans leading-none">
            Sangam Wealth
          </h1>
          <p className="text-xs font-bold text-teal-600 tracking-wider uppercase mt-1">
            Private Ltd
          </p>
        </div>
      </div>
    </header>
  );
};
