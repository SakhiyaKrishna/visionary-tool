import React from 'react';
import { Palette, Layers, CheckCircle2, Code, FileText, Ruler, Copy } from 'lucide-react';

export const SpecTokensModule: React.FC = () => {
  const colorTokens = [
    { name: 'Teal-50', hex: '#f0fdfa', usage: 'Canvas & card hover surfaces', text: 'text-teal-950' },
    { name: 'Teal-100', hex: '#ccfbf1', usage: 'Soft pill badges & callout fills', text: 'text-teal-950' },
    { name: 'Teal-200', hex: '#99f6e4', usage: 'Borders & divider accents', text: 'text-teal-950' },
    { name: 'Teal-300', hex: '#5eead4', usage: 'Interactive outline focus rings', text: 'text-teal-950' },
    { name: 'Teal-500', hex: '#14b8a6', usage: 'Secondary status indicators', text: 'text-white' },
    { name: 'Teal-600', hex: '#0d9488', usage: 'Primary brand CTAs & active tabs', text: 'text-white' },
    { name: 'Teal-700', hex: '#0f766e', usage: 'Hover states & high contrast titles', text: 'text-white' },
    { name: 'Teal-800', hex: '#115e59', usage: 'Deep text headers on soft backgrounds', text: 'text-white' },
    { name: 'Teal-950', hex: '#042f2e', usage: 'Primary typography & dark accents', text: 'text-white' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-teal-100 shadow-sm space-y-4">
        <span className="block text-[10px] font-black text-teal-400 uppercase tracking-[0.2em]">
          Design System • Specification Tokens
        </span>
        <h1 className="text-4xl sm:text-6xl font-black text-teal-900 tracking-tighter leading-[0.9]">
          Bold Typography &<br />Teal Palette.
        </h1>
        <p className="text-xs text-slate-500 font-bold max-w-xl">
          Light Mode Wireframe specifications, ultra-bold typography scale, uppercase tracked eyebrows, and high-contrast teal visual tokens for remote operational efficiency.
        </p>
      </div>

      {/* Color Palette Grid */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-slate-900 font-mono uppercase">Primary Teal Palette Tokens</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-3">
          {colorTokens.map((t) => (
            <div key={t.name} className="p-3 rounded-xl border border-slate-200 font-mono text-xs flex flex-col justify-between h-28" style={{ backgroundColor: t.hex }}>
              <span className={`font-bold ${t.text}`}>{t.name}</span>
              <div>
                <code className={`block font-bold text-[11px] ${t.text}`}>{t.hex}</code>
                <span className={`text-[9px] block leading-tight mt-1 opacity-90 ${t.text}`}>{t.usage}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Typography & Layout Spacing Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Typography Scale */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 font-mono uppercase flex items-center gap-2">
            <Ruler className="w-4 h-4 text-teal-600" />
            <span>Typography & Hierarchy</span>
          </h3>

          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="pt-2">
              <span className="text-[10px] font-mono text-teal-700 block font-bold">H1 Display Heading (20px / 1.25)</span>
              <p className="text-xl font-bold text-teal-950 mt-0.5">TealWork Remote Operations</p>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-mono text-teal-700 block font-bold">H2 Module Title (16px / 1.3)</span>
              <p className="text-base font-bold text-slate-900 mt-0.5">Task Management & Client Retainers</p>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-mono text-teal-700 block font-bold">Body / UI Control Text (13px / 1.5)</span>
              <p className="text-xs text-slate-700 mt-0.5">Designed with strict WCAG AA contrast (minimum 4.5:1 ratio for body text).</p>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-mono text-teal-700 block font-bold">Code & Wireframe Specs (11px Mono)</span>
              <code className="text-[11px] font-mono text-teal-800 bg-teal-50 px-2 py-1 rounded block mt-0.5">
                [COMP: Kanban_Column_Header] • Padding: 16px • Radius: 12px
              </code>
            </div>
          </div>
        </div>

        {/* Blueprint Wireframe Rules */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 font-mono uppercase flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <span>Wireframe Blueprint Principles</span>
          </h3>

          <ul className="space-y-2.5 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Light Mode Base:</strong> High clarity white canvas (<code className="font-mono bg-slate-100 px-1">#ffffff</code>) with soft teal background tints (<code className="font-mono bg-teal-50 px-1">#f0fdfa</code>).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Teal Visual Accent:</strong> Dominant teal tone (<code className="font-mono bg-teal-600 text-white px-1">#0d9488</code>) provides clean focal points without overwhelming user attention.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Interactive Fidelity Modes:</strong> Toggle seamlessly between clean light prototype and technical blueprint schematic with dashed grid specs.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Remote First Context:</strong> Built-in timezone indicators, billable retainer gauges, and async standup feeds.</span>
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};
