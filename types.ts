
export enum ContextLabel {
  GROCERY = 'Grocery Aisle',
  LIBRARY = 'Library',
  STREET = 'Busy Street',
  CLINIC = 'Medical Clinic',
  OFFICE = 'Workplace',
  UNKNOWN = 'Unknown Environment'
}

export enum SemanticTag {
  QUIET = 'Quiet Zone',
  FOOD = 'Food Zone',
  RETAIL = 'Retail',
  ATTENTION = 'High Attention',
  TRANSITION = 'Transition Zone',
  MEDICAL = 'Medical Zone',
  OBSTACLE = 'Obstacle Detected'
}

export interface Prediction {
  label: ContextLabel;
  confidence: number;
  tags: SemanticTag[];
  timestamp: number;
  obstacles?: string[]; // New field for physical barriers/objects detected
}

export interface AppSettings {
  hapticsEnabled: boolean;
  audioEnabled: boolean;
  verbosity: 'Low' | 'Medium' | 'High';
  confidenceThreshold: number;
  throttleDuration: number;
  quietContexts: ContextLabel[];
}

export interface HistoryEntry extends Prediction {
  id: string;
}

export interface SavedPlace {
  id: string;
  signature: string; // Lat,Lng or manual name
  label: ContextLabel;
  tags: SemanticTag[];
  note: string;
  announceOnArrival: boolean;
}

export interface AppState {
  currentPrediction: Prediction | null;
  stablePrediction: Prediction | null;
  lastNotificationTime: number;
  ambientMode: boolean;
  history: HistoryEntry[];
  savedPlaces: SavedPlace[];
  settings: AppSettings;
}
