import type { ModelProvider } from "../models/provider.js";
import type { SymptomSummary, Transcript } from "../types.js";

/** Stage 2: extract a structured symptom summary from free-form transcript. */
export async function structure(
  transcript: Transcript,
  provider: ModelProvider,
): Promise<SymptomSummary> {
  return provider.structure(transcript.text);
}
