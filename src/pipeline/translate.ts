import type { ModelProvider } from "../models/provider.js";
import type { LanguageCode, SymptomSummary, TranslatedSummary } from "../types.js";

/** Stage 3: translate the structured summary into the clinician's language. */
export async function translate(
  summary: SymptomSummary,
  target: LanguageCode,
  provider: ModelProvider,
): Promise<TranslatedSummary> {
  const translated = await provider.translate(summary, target);
  return { language: target, summary: translated };
}
