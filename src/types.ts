// Core data model for the Ponte reference pipeline.
// Everything here is architecture-only: no patient data, no provider specifics.

export type LanguageCode = string; // e.g. "en", "pl", "ur", "so"

/** Raw pre-consultation input, before any processing. */
export interface RawConsultation {
  id: string;
  sourceLanguage: LanguageCode; // the patient's language
  /** Exactly one of audioUri / text is expected. */
  audioUri?: string;
  text?: string;
}

export interface Transcript {
  text: string;
  sourceLanguage: LanguageCode;
}

/** A structured, clinician-facing symptom summary. */
export interface SymptomSummary {
  presentingComplaint: string;
  history: string;
  medications: string[];
  redFlags: string[];
  notes: string;
}

export interface TranslatedSummary {
  language: LanguageCode; // the clinician's language
  summary: SymptomSummary; // same shape, translated
}

export interface Divergence {
  field: keyof SymptomSummary;
  original: string;
  backTranslated: string;
  note: string;
}

/** Output of the back-translation check. */
export interface VerificationResult {
  passed: boolean;
  divergences: Divergence[];
}

export interface PipelineResult {
  sourceSummary: SymptomSummary; // structured in the patient's language
  translated: TranslatedSummary; // structured in the clinician's language
  verification: VerificationResult; // trust signal for the clinician
}
