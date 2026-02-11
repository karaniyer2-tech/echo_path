
import { Prediction, ContextLabel } from '../types';

export class Smoother {
  private window: Prediction[] = [];
  private windowSize: number = 5;

  public update(prediction: Prediction): Prediction | null {
    this.window.push(prediction);
    if (this.window.length > this.windowSize) {
      this.window.shift();
    }

    if (this.window.length < 3) return null;

    // Weighted vote based on confidence
    const votes: Record<string, number> = {};
    this.window.forEach(p => {
      votes[p.label] = (votes[p.label] || 0) + p.confidence;
    });

    let bestLabel = this.window[this.window.length - 1].label;
    let maxWeight = 0;

    Object.entries(votes).forEach(([label, weight]) => {
      if (weight > maxWeight) {
        maxWeight = weight;
        bestLabel = label as ContextLabel;
      }
    });

    // Find the original prediction matching this label for metadata
    const stablePred = this.window.find(p => p.label === bestLabel) || prediction;
    
    // Only return if it matches the latest label for several frames (stability check)
    const recentMatch = this.window.slice(-2).every(p => p.label === bestLabel);
    return recentMatch ? stablePred : null;
  }
}

export const predictionSmoother = new Smoother();
