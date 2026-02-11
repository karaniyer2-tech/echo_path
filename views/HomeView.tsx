
import React, { useState, useEffect } from 'react';
import { AppState } from '../types';

interface HomeViewProps {
  state: AppState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraReady: boolean;
  onGlance: () => void;
  onToggleAmbient: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ state, videoRef, isCameraReady, onGlance, onToggleAmbient }) => {
  const [showPreview, setShowPreview] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  const current = state.currentPrediction;
  const stable = state.stablePrediction;
  
  // High-priority real-time obstacles
  const obstacles = current?.obstacles || [];

  useEffect(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      setLocalStream(videoRef.current.srcObject as MediaStream);
    }
  }, [isCameraReady]);

  return (
    <div className="p-4 space-y-4">
      {/* Dynamic Obstacle Geospace Map */}
      {obstacles.length > 0 && (
        <div className="bg-red-600 rounded-3xl p-5 space-y-3 border-4 border-red-400 shadow-[0_0_30px_rgba(220,38,38,0.6)] animate-pulse">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-full p-2 text-red-600 animate-bounce">
              <AlertTriangleIcon />
            </div>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Geospace Obstacles</h3>
          </div>
          <div className="space-y-2">
            {obstacles.map((obs, i) => (
              <div key={i} className="flex items-center gap-3 bg-red-700/50 p-2.5 rounded-xl border border-red-500/30">
                <div className="w-1.5 h-1.5 bg-white rounded-full shrink-0" />
                <p className="text-lg font-black text-white leading-tight uppercase italic italic">
                  {obs}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Camera Preview */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-zinc-900 aspect-square border-2 border-zinc-800 shadow-2xl group transition-all duration-700">
        {!isCameraReady ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600 bg-zinc-950 p-6">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-bold uppercase tracking-widest text-zinc-500 italic">Awakening Vision...</p>
          </div>
        ) : !showPreview ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700 bg-zinc-950">
            <EyeOffIcon />
            <p className="mt-2 text-sm font-black uppercase tracking-widest">Privacy Active</p>
          </div>
        ) : (
          <video
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-all duration-700 ${obstacles.length > 0 ? 'sepia-[0.8] saturate-[3] contrast-150' : 'grayscale brightness-75 contrast-125'}`}
            ref={(el) => {
              if (el && localStream) {
                el.srcObject = localStream;
              }
            }}
          />
        )}
        
        <button 
          onClick={() => setShowPreview(!showPreview)}
          className="absolute bottom-6 right-6 p-4 bg-black/70 backdrop-blur-2xl rounded-full text-white/80 hover:text-white border border-white/10 transition-all active:scale-90"
        >
          {showPreview ? <EyeIcon /> : <EyeOffIcon />}
        </button>

        {isCameraReady && state.ambientMode && (
          <div className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-xl rounded-full border border-white/10">
            <div className={`w-2.5 h-2.5 rounded-full ${obstacles.length > 0 ? 'bg-red-500 animate-ping' : 'bg-green-500 animate-pulse'}`} />
            <span className={`text-[10px] font-black uppercase tracking-widest ${obstacles.length > 0 ? 'text-red-400' : 'text-green-400'}`}>
              {obstacles.length > 0 ? 'Danger Detected' : 'Scan Active'}
            </span>
          </div>
        )}
      </div>

      {/* Dynamic Status Display */}
      <div className={`rounded-[2rem] p-6 border transition-all duration-500 shadow-xl ${obstacles.length > 0 ? 'bg-red-950/20 border-red-900/50' : 'bg-zinc-900/50 border-zinc-800'}`}>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-black mb-2">Current Context</h2>
            <div className="text-3xl font-black text-white leading-none tracking-tighter">
              {stable?.label || <span className="text-zinc-800">Calibrating...</span>}
            </div>
          </div>
          <div className={`p-4 rounded-2xl transition-all duration-500 ${state.ambientMode ? (obstacles.length > 0 ? 'bg-red-600 text-white animate-pulse' : 'bg-blue-600/10 text-blue-500 border border-blue-500/20') : 'bg-zinc-800 text-zinc-500 border border-zinc-700'}`}>
             {state.ambientMode ? <ActivityIcon /> : <ShieldAlertIcon />}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {stable?.tags.map(tag => (
            <span key={tag} className="px-4 py-2 bg-zinc-800/60 text-zinc-300 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-zinc-700/50">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-1 gap-4 pb-20">
        <button 
          onClick={onGlance}
          className="group relative overflow-hidden w-full py-7 bg-white text-black rounded-[2rem] font-black text-2xl shadow-2xl active:scale-[0.97] transition-all flex items-center justify-center gap-4"
        >
          <ZapIcon />
          GLANCE GEOSPACE
        </button>

        <button 
          onClick={onToggleAmbient}
          className={`w-full py-4 rounded-[2rem] font-black text-xs tracking-[0.2em] transition-all border-2 flex items-center justify-center gap-3 ${state.ambientMode ? 'border-zinc-800 text-zinc-500 hover:bg-zinc-900' : 'border-blue-600 text-blue-400 bg-blue-600/5'}`}
        >
          {state.ambientMode ? 'SUSPEND VISION' : 'ENGAGE VISION'}
        </button>
      </div>
    </div>
  );
};

// Icons
const AlertTriangleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
const EyeIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOffIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>;
const ZapIcon = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor"/></svg>;
const ActivityIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>;
const ShieldAlertIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>;

export default HomeView;
