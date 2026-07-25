import React from 'react';
import { Info, Code2, Layers, CheckCircle2, Ruler } from 'lucide-react';
import { WireframeMode } from '../types';

interface WireframeInspectorProps {
  wireframeMode: WireframeMode;
  showGrid: boolean;
  showAnnotations: boolean;
  onToggleMode: (mode: WireframeMode) => void;
  onToggleGrid: () => void;
  onToggleAnnotations: () => void;
}

export const WireframeInspector: React.FC<WireframeInspectorProps> = ({
  wireframeMode,
  showGrid,
  showAnnotations,
  onToggleMode,
  onToggleGrid,
  onToggleAnnotations,
}) => {
  return (
    <div className="bg-teal-900 text-teal-50 text-xs py-2 px-4 border-b border-teal-800 flex flex-wrap items-center justify-between gap-3 shadow-inner">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 font-mono font-semibold tracking-wide text-teal-300 uppercase text-[11px]">
          <Ruler className="w-3.5 h-3.5 text-teal-400" />
          Wireframe Inspector & Spec Overlay
        </span>
        <span className="hidden sm:inline text-teal-400">|</span>
        <div className="flex items-center gap-1 bg-teal-950/80 p-0.5 rounded border border-teal-700/60 font-mono">
          <button
            onClick={() => onToggleMode('interactive')}
            className={`px-2 py-0.5 rounded transition-all ${
              wireframeMode === 'interactive'
                ? 'bg-teal-600 text-white font-medium shadow-sm'
                : 'text-teal-300 hover:text-white'
            }`}
          >
            Clean Interactive
          </button>
          <button
            onClick={() => onToggleMode('blueprint')}
            className={`px-2 py-0.5 rounded transition-all ${
              wireframeMode === 'blueprint'
                ? 'bg-teal-600 text-white font-medium shadow-sm'
                : 'text-teal-300 hover:text-white'
            }`}
          >
            Blueprint Schematic
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 font-mono">
        {/* Toggle Annotations */}
        <label className="flex items-center gap-1.5 cursor-pointer text-teal-200 hover:text-white select-none">
          <input
            type="checkbox"
            checked={showAnnotations}
            onChange={onToggleAnnotations}
            className="rounded border-teal-700 text-teal-500 focus:ring-teal-400 bg-teal-950 accent-teal-500 w-3.5 h-3.5"
          />
          <Info className="w-3 h-3 text-teal-300" />
          <span>UX Callout Specs</span>
        </label>

        <span className="text-teal-600 hidden md:inline">|</span>

        <div className="hidden lg:flex items-center gap-2 text-[11px] text-teal-300">
          <span className="w-2 h-2 rounded-full bg-teal-400 inline-block animate-pulse"></span>
          <span>Primary: <code className="text-teal-200 font-bold">#0d9488</code> (Teal-600)</span>
          <span className="text-teal-600">•</span>
          <span>Canvas: <code className="text-teal-200 font-bold">#f0fdfa</code> (Light Mode)</span>
        </div>
      </div>
    </div>
  );
};
