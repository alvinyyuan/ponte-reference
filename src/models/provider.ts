// Model-agnostic provider interface.
//
// Each pipeline stage depends on this interface, not on a specific vendor, so
// the best model per stage (speech-to-text, structuring LLM, translation) can be
// swapped without touching the flow. The production system wires this to real
// providers; this reference ships a deterministic Mock so it runs offline with
// no API keys and no network.

import type { LanguageCode, SymptomSummary } from "../types.js";

export interface ModelProvider {
  transcribe(input: { audioUri?: string; text?: string }): Promise<string>;
  /** Structure free-form transcript text into a SymptomSummary. */
  structure(transcript: string): Promise<SymptomSummary>;
  /** Translate a structured summary into the target language. */
  translate(summary: SymptomSummary, target: LanguageCode): Promise<SymptomSummary>;
}

/**
 * Deterministic, offline stand-in. It does NOT call any model; it performs
 * trivial, transparent transformations so the pipeline is runnable end to end
 * as a demonstration of shape and control flow. Replace with a real provider.
 */
export class MockModelProvider implements ModelProvider {
  async transcribe(input: { audioUri?: string; text?: string }): Promise<string> {
    if (input.text) return input.text;
    // In production this is a speech-to-text model. Here we just acknowledge audio.
    return `[transcribed audio from ${input.audioUri ?? "unknown source"}]`;
  }

  async structure(transcript: string): Promise<SymptomSummary> {
    // In production an LLM extracts these fields. Here we return a clearly
    // synthetic structure derived from the transcript length so output is stable.
    return {
      presentingComplaint: firstSentence(transcript),
      history: transcript,
      medications: [],
      redFlags: detectMockRedFlags(transcript),
      notes: "[reference: structured by mock provider]",
    };
  }

  async translate(summary: SymptomSummary, target: LanguageCode): Promise<SymptomSummary> {
    // In production a translation model renders each field into `target`.
    // The mock tags fields so back-translation has something to compare.
    const tag = (s: string) => (s ? `[${target}] ${s}` : s);
    return {
      presentingComplaint: tag(summary.presentingComplaint),
      history: tag(summary.history),
      medications: summary.medications.map(tag),
      redFlags: summary.redFlags.map(tag),
      notes: tag(summary.notes),
    };
  }
}

function firstSentence(text: string): string {
  const m = text.match(/[^.!?]+[.!?]/);
  return (m ? m[0] : text).trim();
}

function detectMockRedFlags(text: string): string[] {
  const flags = ["chest pain", "shortness of breath", "confusion", "bleeding"];
  return flags.filter((f) => text.toLowerCase().includes(f));
}
