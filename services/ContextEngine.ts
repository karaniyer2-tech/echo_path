
import { GoogleGenAI, Type } from "@google/genai";
import { ContextLabel, Prediction, SemanticTag } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class ContextEngine {
  private labels = Object.values(ContextLabel);
  private canvas: HTMLCanvasElement | null = null;

  /**
   * Captures a frame from the video element and analyzes it using Gemini.
   */
  public async predict(videoElement?: HTMLVideoElement): Promise<Prediction> {
    if (!videoElement || videoElement.readyState < 2 || videoElement.videoWidth === 0) {
      return {
        label: ContextLabel.UNKNOWN,
        confidence: 0,
        tags: [],
        timestamp: Date.now()
      };
    }

    try {
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
      }
      
      const maxWidth = 512;
      const scale = Math.min(1, maxWidth / videoElement.videoWidth);
      this.canvas.width = videoElement.videoWidth * scale;
      this.canvas.height = videoElement.videoHeight * scale;
      
      const ctx = this.canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error("Could not get canvas context");
      
      ctx.drawImage(videoElement, 0, 0, this.canvas.width, this.canvas.height);
      const base64Image = this.canvas.toDataURL('image/jpeg', 0.5).split(',')[1];

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Image
                }
              },
              {
                text: `You are a high-precision spatial awareness engine for the blind. Analyze this camera frame. 
                1. Identify the general environment: ${this.labels.join(', ')}.
                2. Identify EVERY physical barrier or obstacle in the user's immediate geospace. 
                3. For each obstacle, specify its relative position (e.g., 'pole ahead', 'chair to your left', 'step down 2 meters ahead', 'person on your right'). Be extremely specific about spatial orientation.
                4. Use 'Obstacle Detected' tag if any risks are found.
                Return JSON only.`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              label: { 
                type: Type.STRING, 
                description: "Environment label." 
              },
              confidence: { 
                type: Type.NUMBER, 
                description: "Confidence score for the context label." 
              },
              tags: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Relevant semantic tags."
              },
              obstacles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Directional list of physical barriers (e.g., 'wall on left')."
              }
            },
            required: ["label", "confidence", "tags", "obstacles"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      const data = JSON.parse(text);
      
      return {
        label: (data.label as ContextLabel) || ContextLabel.UNKNOWN,
        confidence: data.confidence || 0.5,
        tags: (data.tags || []) as SemanticTag[],
        obstacles: data.obstacles || [],
        timestamp: Date.now()
      };
    } catch (error: any) {
      if (error?.message?.includes('429') || error?.status === 429) {
        throw new Error('RATE_LIMIT_EXCEEDED');
      }
      console.error("ContextEngine prediction failed:", error);
      return {
        label: ContextLabel.UNKNOWN,
        confidence: 0,
        tags: [],
        timestamp: Date.now()
      };
    }
  }
}

export const contextEngine = new ContextEngine();
