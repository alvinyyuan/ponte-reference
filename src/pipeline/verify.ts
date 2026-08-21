import type { ModelProvider } from "../models/provider.js";
import type {
  Divergence,
  SymptomSummary,
  TranslatedSummary,
  VerificationResult,
} from "../types.js";

/**
 * Stage 4: the trust step. Back-translate the clinician-language summary into the
 * patient's language and compare it, field by field, against the original. Any
 * field whose meaning drifts is surfaced as a divergence so the clinician sees
 * where the translation may not be reliable, rather than trusting it blindly.
 *
 * The production system uses a semantic comparison (embeddings / an LLM judge).
 * This reference uses a transparent textual check so the control flow is clear.
 */
export async function verify(
  original: SymptomSummary,
  translated: TranslatedSummary,
  sourceLanguage: string,
  provider: ModelProvider,
): Promise<VerificationResult> {
  // Back-translate the target-language summary back to the source language.
  const back = await provider.translate(translated.summary, sourceLanguage);

  const divergences: Divergence[] = [];
  const textFields: (keyof SymptomSummary)[] = ["presentingComplaint", "history", "notes"];

  for (const field of textFields) {
    const originalText = original[field] as string;
    const backText = back[field] as string;
    if (!semanticallyClose(originalText, backText)) {
      divergences.push({
        field,
        original: originalText,
        backTranslated: backText,
        note: "Meaning may have drifted in translation; clinician review advised.",
      });
    }
  }

  return { passed: divergences.length === 0, divergences };
}

/**
 * Placeholder for a real semantic-similarity check (embeddings cosine or an
 * LLM-as-judge with a threshold). Kept deliberately simple in the reference.
 */
function semanticallyClose(a: string, b: string): boolean {
  const norm = (s: string) =>
    s.toLowerCase().replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
  return norm(a) === norm(b);
}
