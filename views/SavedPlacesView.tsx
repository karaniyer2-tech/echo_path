
import React, { useState } from 'react';
import { SavedPlace, ContextLabel } from '../types';
import { LocationService } from '../services/LocationService';

interface SavedPlacesViewProps {
  places: SavedPlace[];
  activePlaces: Set<string>;
  onSave: (place: SavedPlace) => void;
}

const SavedPlacesView: React.FC<SavedPlacesViewProps> = ({ places, activePlaces, onSave }) => {
  const [isPinning, setIsPinning] = useState(false);

  const handlePinLocation = async () => {
    setIsPinning(true);
    try {
      const coords = await LocationService.getCurrentPosition();
      const name = prompt("Name this place (e.g., My Grocery Store):");
      if (!name) return;

      const newPlace: SavedPlace = {
        id: Date.now().toString(),
        signature: `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`,
        label: ContextLabel.UNKNOWN, // Will be updated on arrival
        tags: [],
        note: name,
        announceOnArrival: true
      };
      onSave(newPlace);
    } catch (error) {
      alert("Failed to get location. Ensure GPS is enabled.");
    } finally {
      setIsPinning(false);
    }
  };

  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Saved Places</h2>
        <button 
          onClick={handlePinLocation}
          disabled={isPinning}
          className={`flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-full text-white font-bold transition-all ${isPinning ? 'opacity-50' : 'hover:bg-blue-500'}`}
        >
          {isPinning ? 'PINNING...' : <><PlusIcon /> PIN CURRENT</>}
        </button>
      </div>

      {places.length === 0 ? (
        <div className="text-zinc-500 py-20 text-center bg-zinc-900/50 rounded-3xl border border-dashed border-zinc-800">
          <div className="mb-4 text-4xl">📍</div>
          <p>No precise places saved yet.</p>
          <p className="text-sm mt-2 text-zinc-600 px-8">Pin your current GPS coordinates to get alerts when you enter or leave this vicinity.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {places.map((place) => {
            const isActive = activePlaces.has(place.id);
            return (
              <div 
                key={place.id} 
                className={`transition-all duration-500 border rounded-2xl p-4 shadow-sm group ${
                  isActive 
                  ? 'bg-blue-600/10 border-blue-500/50 scale-[1.02]' 
                  : 'bg-zinc-900 border-zinc-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`font-black text-xl leading-none transition-colors ${isActive ? 'text-blue-400' : 'text-white'}`}>
                      {place.note || 'Untitled Place'}
                    </span>
                    <p className="text-[10px] text-zinc-500 font-mono mt-1 tracking-widest">{place.signature}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[10px] px-2 py-1 rounded font-black tracking-tighter uppercase ${
                      place.announceOnArrival 
                      ? (isActive ? 'bg-blue-500 text-white' : 'bg-blue-500/20 text-blue-400') 
                      : 'bg-zinc-800 text-zinc-500'
                    }`}>
                      {place.announceOnArrival ? 'Announce On' : 'Silent'}
                    </span>
                    {isActive && (
                      <span className="text-[10px] font-black text-green-500 uppercase animate-pulse">
                        Current Location
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-4 mt-4 pt-4 border-t border-zinc-800/50 opacity-40 group-hover:opacity-100 transition-opacity">
                  <button className="text-[10px] uppercase font-black tracking-widest text-zinc-400 hover:text-white">Edit</button>
                  <button className="text-[10px] uppercase font-black tracking-widest text-red-500/70 hover:text-red-500">Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PlusIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;

export default SavedPlacesView;
