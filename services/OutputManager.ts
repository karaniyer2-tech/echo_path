
import { Prediction, AppSettings, SemanticTag } from '../types';

export class OutputManager {
  private synth = window.speechSynthesis;
  private audioCtx: AudioContext | null = null;

  private initAudioCtx() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  /**
   * Generates a sharp alert beep to signal immediate danger/obstacles.
   */
  private playAlertBeep() {
    this.initAudioCtx();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(880, this.audioCtx.currentTime); // A5 note
    osc.frequency.exponentialRampToValueAtTime(440, this.audioCtx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.2);
  }

  public emit(prediction: Prediction, settings: AppSettings) {
    const hasObstacles = prediction.obstacles && prediction.obstacles.length > 0;

    if (settings.hapticsEnabled) {
      this.triggerHaptics(prediction.tags, hasObstacles);
    }

    if (settings.audioEnabled) {
      if (hasObstacles) {
        this.playAlertBeep();
        // Delay speech slightly to let the beep be heard
        setTimeout(() => {
          this.triggerObstacleAudio(prediction.obstacles || []);
        }, 150);
      } else if (!settings.quietContexts.includes(prediction.label)) {
        this.triggerAudio(prediction, settings.verbosity);
      }
    }
  }

  private triggerHaptics(tags: SemanticTag[], hasObstacles: boolean) {
    if (!navigator.vibrate) return;

    if (hasObstacles) {
      navigator.vibrate([200, 50, 200, 50, 200, 50, 200]);
      return;
    }

    if (tags.includes(SemanticTag.ATTENTION)) {
      navigator.vibrate([100, 50, 100, 50, 100]);
    } else if (tags.includes(SemanticTag.QUIET)) {
      navigator.vibrate(200);
    } else if (tags.includes(SemanticTag.TRANSITION)) {
      navigator.vibrate([150, 100, 150]);
    } else if (tags.includes(SemanticTag.MEDICAL)) {
      navigator.vibrate([400, 100, 100]);
    } else {
      navigator.vibrate(100);
    }
  }

  private triggerObstacleAudio(obstacles: string[]) {
    this.synth.cancel();
    // Verbalize all obstacles with their spatial data
    const text = `Warning. ${obstacles.join('. ')}.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1.3; 
    utterance.rate = 1.2; 
    this.synth.speak(utterance);
  }

  private triggerAudio(prediction: Prediction, verbosity: AppSettings['verbosity']) {
    this.synth.cancel();
    let text = "";

    switch (verbosity) {
      case 'Low':
        text = prediction.label;
        break;
      case 'Medium':
        text = `Environment: ${prediction.label}.`;
        break;
      case 'High':
        text = `Detected ${prediction.label}. Characteristics: ${prediction.tags.join(', ')}.`;
        break;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    this.synth.speak(utterance);
  }

  public speak(text: string) {
    this.synth.cancel();
    this.synth.speak(new SpeechSynthesisUtterance(text));
  }
}

export const outputManager = new OutputManager();
