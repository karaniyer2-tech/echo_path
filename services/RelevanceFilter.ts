
import { Prediction, AppSettings } from '../types';

export class RelevanceFilter {
  public shouldNotify(
    previousLabel: string | undefined,
    newPrediction: Prediction,
    lastNotifyTime: number,
    settings: AppSettings
  ): boolean {
    // Rule 1: Confidence threshold
    if (newPrediction.confidence < settings.confidenceThreshold) {
      return false;
    }

    // Rule 2: Label hasn't changed
    if (newPrediction.label === previousLabel) {
      return false;
    }

    // Rule 3: Throttle duration
    const now = Date.now();
    if (now - lastNotifyTime < settings.throttleDuration * 1000) {
      return false;
    }

    return true;
  }
}

export const relevanceFilter = new RelevanceFilter();
