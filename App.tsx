
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import { AppState, AppSettings, ContextLabel, Prediction, HistoryEntry, SavedPlace } from './types';
import { contextEngine } from './services/ContextEngine';
import { predictionSmoother } from './services/Smoother';
import { relevanceFilter } from './services/RelevanceFilter';
import { outputManager } from './services/OutputManager';
import { memoryStore } from './services/MemoryStore';
import { LocationService } from './services/LocationService';

import HomeView from './views/HomeView';
import HistoryView from './views/HistoryView';
import SavedPlacesView from './views/SavedPlacesView';
import SettingsView from './views/SettingsView';
import OnboardingView from './views/OnboardingView';

const MIN_INTERVAL = 3000;
const MAX_INTERVAL = 30000;
const BACKOFF_MULTIPLIER = 1.5;
const GEOFENCE_RADIUS_ENTRY = 50; // meters
const GEOFENCE_RADIUS_EXIT = 80;  // meters (hysteresis)
const LOCATION_POLL_INTERVAL = 15000; // 15 seconds

const DEFAULT_SETTINGS: AppSettings = {
  hapticsEnabled: true,
  audioEnabled: true,
  verbosity: 'Medium',
  confidenceThreshold: 0.6,
  throttleDuration: 8,
  quietContexts: [ContextLabel.LIBRARY, ContextLabel.CLINIC]
};

const App: React.FC = () => {
  const [showOnboarding, setShowOnboarding] = useState(!localStorage.getItem('acl_onboarded'));
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [currentInterval, setCurrentInterval] = useState(MIN_INTERVAL);
  const [activePlaces, setActivePlaces] = useState<Set<string>>(new Set()); // IDs of places user is currently "in"
  
  const [state, setState] = useState<AppState>({
    currentPrediction: null,
    stablePrediction: null,
    lastNotificationTime: 0,
    ambientMode: true,
    history: memoryStore.getHistory(),
    savedPlaces: memoryStore.getSavedPlaces(),
    settings: DEFAULT_SETTINGS
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const stateRef = useRef(state);
  const timerRef = useRef<number | null>(null);
  const locationTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const processFrame = useCallback(async () => {
    if (!stateRef.current.ambientMode || showOnboarding) return;

    try {
      const prediction = await contextEngine.predict(videoRef.current || undefined);
      
      setIsRateLimited(false);
      setCurrentInterval(prev => Math.max(MIN_INTERVAL, prev - 1000));
      
      setState(prev => ({ ...prev, currentPrediction: prediction }));

      const stable = predictionSmoother.update(prediction);
      if (stable && stable.confidence >= stateRef.current.settings.confidenceThreshold) {
        const isRelevant = relevanceFilter.shouldNotify(
          stateRef.current.stablePrediction?.label,
          stable,
          stateRef.current.lastNotificationTime,
          stateRef.current.settings
        );

        if (isRelevant) {
          outputManager.emit(stable, stateRef.current.settings);
          const historyEntry: HistoryEntry = { ...stable, id: Date.now().toString() };
          memoryStore.saveHistory(historyEntry);
          
          setState(prev => ({
            ...prev,
            stablePrediction: stable,
            lastNotificationTime: Date.now(),
            history: [historyEntry, ...prev.history].slice(0, 50)
          }));
        }
      }
    } catch (error: any) {
      if (error.message === 'RATE_LIMIT_EXCEEDED') {
        setIsRateLimited(true);
        setCurrentInterval(prev => Math.min(MAX_INTERVAL, prev * BACKOFF_MULTIPLIER));
        console.warn(`Rate limit reached. Backing off to ${Math.round(currentInterval / 1000)}s`);
      }
    } finally {
      timerRef.current = window.setTimeout(processFrame, currentInterval);
    }
  }, [showOnboarding, currentInterval]);

  const processLocation = useCallback(async () => {
    if (showOnboarding) return;
    
    try {
      const currentCoords = await LocationService.getCurrentPosition();
      const savedPlaces = stateRef.current.savedPlaces;
      
      const nextActivePlaces = new Set(activePlaces);
      let changed = false;

      for (const place of savedPlaces) {
        const [latStr, lngStr] = place.signature.split(',');
        const pLat = parseFloat(latStr);
        const pLng = parseFloat(lngStr);
        
        if (isNaN(pLat) || isNaN(pLng)) continue;

        const distance = LocationService.getDistance(
          currentCoords.latitude, 
          currentCoords.longitude, 
          pLat, 
          pLng
        );

        const isIn = activePlaces.has(place.id);

        if (!isIn && distance <= GEOFENCE_RADIUS_ENTRY) {
          // Entry transition
          nextActivePlaces.add(place.id);
          changed = true;
          if (place.announceOnArrival && stateRef.current.settings.audioEnabled) {
            outputManager.speak(`Arriving at ${place.note || 'saved place'}`);
          }
        } else if (isIn && distance > GEOFENCE_RADIUS_EXIT) {
          // Exit transition
          nextActivePlaces.delete(place.id);
          changed = true;
          if (place.announceOnArrival && stateRef.current.settings.audioEnabled) {
            outputManager.speak(`Leaving ${place.note || 'saved place'}`);
          }
        }
      }

      if (changed) {
        setActivePlaces(nextActivePlaces);
      }
    } catch (err) {
      console.warn("Location geofencing check failed:", err);
    } finally {
      locationTimerRef.current = window.setTimeout(processLocation, LOCATION_POLL_INTERVAL);
    }
  }, [showOnboarding, activePlaces]);

  useEffect(() => {
    if (!showOnboarding) {
      timerRef.current = window.setTimeout(processFrame, 1000);
      locationTimerRef.current = window.setTimeout(processLocation, 2000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (locationTimerRef.current) clearTimeout(locationTimerRef.current);
    };
  }, [showOnboarding, processFrame, processLocation]);

  useEffect(() => {
    if (!showOnboarding && navigator.mediaDevices) {
      const constraints = { 
        video: { 
          facingMode: 'environment', 
          width: { ideal: 640 }, 
          height: { ideal: 480 } 
        } 
      };

      navigator.mediaDevices.getUserMedia(constraints)
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              setIsCameraReady(true);
            };
          }
        })
        .catch(err => {
          console.error("Camera access error:", err);
          outputManager.speak("Camera access failed.");
        });
    }
  }, [showOnboarding]);

  const handleOnboardingComplete = () => {
    localStorage.setItem('acl_onboarded', 'true');
    setShowOnboarding(false);
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...newSettings } }));
  };

  return (
    <HashRouter>
      {showOnboarding && <OnboardingView onComplete={handleOnboardingComplete} />}
      
      <div className="flex flex-col h-screen max-w-md mx-auto bg-black text-white relative overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="absolute opacity-0 pointer-events-none w-1 h-1" 
        />

        <header className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
          <h1 className="text-xl font-bold tracking-tight">ACL</h1>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isRateLimited ? 'bg-amber-500 animate-pulse' : (isCameraReady && state.ambientMode ? 'bg-green-500 animate-pulse' : 'bg-red-500')}`}></span>
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-tighter">
              {isRateLimited ? `Throttled (${Math.round(currentInterval/1000)}s)` : (isCameraReady ? (state.ambientMode ? 'Vision Active' : 'Paused') : 'Offline')}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24">
          <Routes>
            <Route path="/" element={
              <HomeView 
                state={state} 
                videoRef={videoRef} 
                isCameraReady={isCameraReady}
                onGlance={() => {
                  if (state.currentPrediction) {
                    outputManager.emit(state.currentPrediction, { ...state.settings, throttleDuration: 0 });
                  } else {
                    outputManager.speak("Analyzing...");
                  }
                }} 
                onToggleAmbient={() => setState(p => ({ ...p, ambientMode: !p.ambientMode }))} 
              />
            } />
            <Route path="/history" element={<HistoryView history={state.history} />} />
            <Route path="/places" element={<SavedPlacesView places={state.savedPlaces} activePlaces={activePlaces} onSave={(p) => {
              memoryStore.savePlace(p);
              setState(s => ({ ...s, savedPlaces: memoryStore.getSavedPlaces() }));
            }} />} />
            <Route path="/settings" element={<SettingsView settings={state.settings} onUpdate={updateSettings} />} />
          </Routes>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto grid grid-cols-4 bg-zinc-900 border-t border-zinc-800 pb-safe shadow-2xl z-20">
          <NavLink to="/" className={({ isActive }) => `flex flex-col items-center py-3 ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}><HomeIcon /><span className="text-[10px] mt-1">Live</span></NavLink>
          <NavLink to="/history" className={({ isActive }) => `flex flex-col items-center py-3 ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}><HistoryIcon /><span className="text-[10px] mt-1">History</span></NavLink>
          <NavLink to="/places" className={({ isActive }) => `flex flex-col items-center py-3 ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}><MapPinIcon /><span className="text-[10px] mt-1">Places</span></NavLink>
          <NavLink to="/settings" className={({ isActive }) => `flex flex-col items-center py-3 ${isActive ? 'text-blue-500' : 'text-zinc-500'}`}><SettingsIcon /><span className="text-[10px] mt-1">Settings</span></NavLink>
        </nav>
      </div>
    </HashRouter>
  );
};

const HomeIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const HistoryIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>;
const MapPinIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const SettingsIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;

export default App;
