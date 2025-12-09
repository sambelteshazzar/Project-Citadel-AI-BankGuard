import { GoogleGenAI } from "@google/genai";
import { Transaction, ThreatEvent } from "../types";

// Safe Environment Access for Vite
const getApiKey = () => {
  // Check for Vite environment variable
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    return (import.meta as any).env.VITE_API_KEY || '';
  }
  // Fallback for Node/Test environments
  if (typeof process !== 'undefined' && process.env) {
    return process.env.API_KEY || '';
  }
  return '';
};

const apiKey = getApiKey();
const ai = new GoogleGenAI({ apiKey });

const MODEL_REASONING = 'gemini-3-pro-preview';
const MODEL_FAST = 'gemini-2.5-flash';

export class GeminiService {
  
  /**
   * Helper: Validates and formats base64 images for Gemini Multimodality
   * Dynamically detects MIME type to support PNG, JPEG, WEBP
   */
  private static formatImagePart(base64String: string | undefined): any | null {
    if (!base64String) return null;
    
    // Default to PNG if no header found
    let mimeType = 'image/png';
    let cleanData = base64String;

    // Check if the string contains a Data URI header (e.g. data:image/jpeg;base64,...)
    const match = base64String.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      mimeType = match[1]; // e.g. "image/jpeg"
      cleanData = match[2]; // The raw base64 data
    } else {
      // If no header, assume it's raw base64. 
      // We strip any potential leading prefix just in case, though regex above handles standard cases.
      cleanData = base64String.replace(/^data:image\/\w+;base64,/, "");
    }
    
    return {
      inlineData: {
        data: cleanData,
        mimeType: mimeType
      }
    };
  }

  /**
   * Performs a deep forensic analysis of a transaction using Gemini 3 Pro's reasoning capabilities.
   * Supports Multimodality: Can analyze a transaction in the context of uploaded evidence (screenshot).
   */
  static async analyzeTransactionRisk(transaction: Transaction, evidenceImageBase64?: string): Promise<string> {
    if (!apiKey) {
      return "AI Analysis Unavailable: API Key not configured. Please check your .env file has VITE_API_KEY.";
    }

    try {
      const parts: any[] = [];

      // 1. Multimodality: Add Image Evidence
      const imagePart = this.formatImagePart(evidenceImageBase64);
      if (imagePart) {
        parts.push(imagePart);
      }

      // 2. Add Transaction Context with Reasoning Instructions
      const prompt = `
        Act as a Senior Financial Fraud Analyst (Citadel-9). 
        
        TASK: Analyze the following transaction metadata for potential fraud. 
        ${evidenceImageBase64 ? "I have also attached a screenshot of evidence (e.g., a suspicious email, log, or SMS) associated with this user." : ""}
        
        Transaction Data:
        ${JSON.stringify(transaction, null, 2)}
        
        ENRICHMENT DATA:
        - ISP: ${transaction.enrichment?.isp || 'Unknown'}
        - Proxy: ${transaction.enrichment?.isProxy ? 'YES' : 'NO'}
        - Geo: ${transaction.enrichment?.geoCoordinates ? `${transaction.enrichment.geoCoordinates.lat}, ${transaction.enrichment.geoCoordinates.lng}` : 'N/A'}

        REASONING STEPS:
        1. Compare User Location vs. IP Geolocation. Is there a velocity anomaly?
        2. ${evidenceImageBase64 ? "CORRELATE the transaction data with the visual evidence provided. Does the screenshot confirm fraud (e.g., phishing URL matches merchant)?" : "Predict the likelihood of a coordinated attack."}
        3. Evaluate the Risk Score (${transaction.riskScore}/100). Is it a False Positive or True Positive?

        OUTPUT:
        Provide a concise, bulleted forensic report. Start with a VERDICT: [SAFE / SUSPICIOUS / MALICIOUS].
      `;

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: MODEL_REASONING,
        contents: { parts: parts },
        config: {
          temperature: 0.2, // Low temperature for analytical precision
        }
      });

      return response.text || "Analysis complete but no output generated.";
    } catch (error) {
      console.error("Gemini Analysis Failed:", error);
      return "System Error: Unable to reach Neural Core for analysis.";
    }
  }

  /**
   * Generates a CISO-level Executive Briefing based on the entire system state.
   * Demonstrates Long Context Window reasoning.
   */
  static async generateExecutiveBriefing(stats: any): Promise<string> {
    if (!apiKey) return "Briefing Unavailable: API Key missing.";

    try {
      const prompt = `
        You are the Chief Information Security Officer (CISO) AI for Project Citadel.
        Write a high-level Morning Intelligence Briefing based on the current system dashboard metrics below.
        
        System Metrics:
        ${JSON.stringify(stats, null, 2)}
        
        Requirements:
        - Tone: Professional, authoritative, and concise.
        - Structure: 
          1. Executive Summary (1 sentence).
          2. Key Threat Vectors (Analyze the risk distribution).
          3. Strategic Recommendation (Actionable advice based on the data).
        - Do not use markdown headers, just plain text with clear separation.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_REASONING,
        contents: prompt,
      });

      return response.text || "Briefing generation failed.";
    } catch (e) {
      return "AI Briefing System Offline.";
    }
  }

  /**
   * Chat with Citadel AI (Gemini) with full system context and multimodality.
   */
  static async chatWithCitadel(
    message: string, 
    contextData: string, 
    imageBase64?: string
  ): Promise<string> {
    if (!apiKey) {
      return "Citadel Core Offline: API Key missing.";
    }

    try {
      const parts: any[] = [];
      const imagePart = this.formatImagePart(imageBase64);
      if (imagePart) parts.push(imagePart);

      parts.push({
        text: `
          System Context (Current Dashboard State):
          ${contextData}

          User Query: ${message}
          
          You are CITADEL, an AI Sentinel for a global banking network. 
          If an image is provided, analyze it for security threats (logs, emails, code snippets).
        `
      });

      const response = await ai.models.generateContent({
        model: MODEL_REASONING,
        contents: { parts: parts },
        config: {
          systemInstruction: "You are CITADEL. Protective, Technical, Concise.",
        }
      });

      return response.text || "No response generated.";
    } catch (error) {
      console.error("Gemini Chat Failed:", error);
      return "Error: Neural Link Unstable.";
    }
  }

  static async summarizeThreats(threats: ThreatEvent[]): Promise<string> {
    if (!apiKey) return "AI Summary Unavailable";

    try {
       const response = await ai.models.generateContent({
        model: MODEL_FAST, 
        contents: `Summarize these security events into a single sentence briefing for the CISO: ${JSON.stringify(threats.map(t => t.type))}`,
      });
      return response.text || "Analysis failed.";
    } catch (e) {
      return "Analysis failed.";
    }
  }
}