import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Workspace management & Team Operating System',
  description: 'A lightweight, web-based workspace management and team operating system for remote teams. Manage tasks, clients, leads, and performance metrics in one place.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#F8F9FA] text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
