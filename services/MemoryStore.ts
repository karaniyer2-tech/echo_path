
import { SavedPlace, HistoryEntry } from '../types';

const STORAGE_KEYS = {
  HISTORY: 'acl_history',
  SAVED_PLACES: 'acl_places'
};

export class MemoryStore {
  public saveHistory(entry: HistoryEntry) {
    const history = this.getHistory();
    history.unshift(entry);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
  }

  public getHistory(): HistoryEntry[] {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  }

  public savePlace(place: SavedPlace) {
    const places = this.getSavedPlaces();
    const index = places.findIndex(p => p.id === place.id);
    if (index >= 0) {
      places[index] = place;
    } else {
      places.push(place);
    }
    localStorage.setItem(STORAGE_KEYS.SAVED_PLACES, JSON.stringify(places));
  }

  public getSavedPlaces(): SavedPlace[] {
    const data = localStorage.getItem(STORAGE_KEYS.SAVED_PLACES);
    return data ? JSON.parse(data) : [];
  }

  public deletePlace(id: string) {
    const places = this.getSavedPlaces().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.SAVED_PLACES, JSON.stringify(places));
  }
}

export const memoryStore = new MemoryStore();
