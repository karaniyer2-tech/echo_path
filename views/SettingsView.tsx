
import React from 'react';
import { AppSettings, ContextLabel } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (newSettings: Partial<AppSettings>) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  return (
    <div className="p-4 space-y-8">
      <h2 className="text-2xl font-bold">Settings</h2>

      {/* Output Settings */}
      <section className="space-y-4">
        <h3 className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Feedback</h3>
        <div className="bg-zinc-900 rounded-2xl p-2 border border-zinc-800">
          <div className="flex items-center justify-between p-4 border-b border-zinc-800">
            <span className="font-medium">Haptic Feedback</span>
            <input 
              type="checkbox" 
              className="w-10 h-6 bg-zinc-800 rounded-full appearance-none checked:bg-blue-600 relative transition-all cursor-pointer before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-1 before:left-1 checked:before:translate-x-4 before:transition-transform"
              checked={settings.hapticsEnabled}
              onChange={() => onUpdate({ hapticsEnabled: !settings.hapticsEnabled })}
            />
          </div>
          <div className="flex items-center justify-between p-4">
            <span className="font-medium">Voice Audio</span>
            <input 
              type="checkbox" 
              className="w-10 h-6 bg-zinc-800 rounded-full appearance-none checked:bg-blue-600 relative transition-all cursor-pointer before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-1 before:left-1 checked:before:translate-x-4 before:transition-transform"
              checked={settings.audioEnabled}
              onChange={() => onUpdate({ audioEnabled: !settings.audioEnabled })}
            />
          </div>
        </div>
      </section>

      {/* Threshold Settings */}
      <section className="space-y-4">
        <h3 className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Thresholds</h3>
        <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <label className="text-zinc-400">Confidence Threshold</label>
              <span className="font-mono text-blue-400">{Math.round(settings.confidenceThreshold * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0.3" 
              max="0.95" 
              step="0.05"
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none accent-blue-600"
              value={settings.confidenceThreshold}
              onChange={(e) => onUpdate({ confidenceThreshold: parseFloat(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <label className="text-zinc-400">Throttle Duration</label>
              <span className="font-mono text-blue-400">{settings.throttleDuration}s</span>
            </div>
            <input 
              type="range" 
              min="2" 
              max="60" 
              step="1"
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none accent-blue-600"
              value={settings.throttleDuration}
              onChange={(e) => onUpdate({ throttleDuration: parseInt(e.target.value) })}
            />
          </div>
        </div>
      </section>

      {/* Verbosity */}
      <section className="space-y-4">
        <h3 className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Verbosity</h3>
        <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800">
          {(['Low', 'Medium', 'High'] as const).map(v => (
            <button
              key={v}
              onClick={() => onUpdate({ verbosity: v })}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${settings.verbosity === v ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* Quiet Zones */}
      <section className="space-y-4">
        <h3 className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Haptic-Only Zones</h3>
        <div className="bg-zinc-900 rounded-2xl p-2 border border-zinc-800">
          {[ContextLabel.LIBRARY, ContextLabel.CLINIC, ContextLabel.OFFICE].map(label => (
            <div key={label} className="flex items-center justify-between p-4 last:border-0 border-b border-zinc-800">
              <span className="text-sm font-medium">{label}</span>
              <input 
                type="checkbox"
                className="w-5 h-5 rounded border-zinc-700 bg-zinc-800 text-blue-600 focus:ring-blue-600"
                checked={settings.quietContexts.includes(label)}
                onChange={(e) => {
                  const newQuiet = e.target.checked 
                    ? [...settings.quietContexts, label]
                    : settings.quietContexts.filter(q => q !== label);
                  onUpdate({ quietContexts: newQuiet });
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="text-[10px] text-zinc-700 text-center pt-8 uppercase tracking-widest pb-10">
        Ambient Context Layer v1.0.0-MVP
      </div>
    </div>
  );
};

export default SettingsView;
