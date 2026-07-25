import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DevAgency Workspace Manager',
  description: 'AI-Powered Project & Remote Team Operating System for Agencies',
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
