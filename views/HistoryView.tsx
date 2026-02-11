
import React from 'react';
import { HistoryEntry } from '../types';

const HistoryView: React.FC<{ history: HistoryEntry[] }> = ({ history }) => {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-6">Recent Contexts</h2>
      {history.length === 0 ? (
        <div className="text-zinc-500 py-20 text-center">
          <ClockIcon className="mx-auto mb-4 opacity-20" size={48} />
          No history captured yet.
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((entry) => (
            <div key={entry.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex justify-between items-center shadow-sm">
              <div>
                <div className="font-bold text-lg text-white">{entry.label}</div>
                <div className="text-xs text-zinc-500 mt-1">
                  {new Date(entry.timestamp).toLocaleTimeString()} • {Math.round(entry.confidence * 100)}% confidence
                </div>
                <div className="flex gap-1 mt-2">
                  {entry.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <ChevronRightIcon />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ClockIcon = ({ className, size }: { className?: string, size?: number }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-700"><polyline points="9 18 15 12 9 6"/></svg>
);

export default HistoryView;
