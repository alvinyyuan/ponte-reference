import type { ModelProvider } from "../models/provider.js";
import type { LanguageCode, PipelineResult, RawConsultation } from "../types.js";
import { transcribe } from "./transcribe.js";
import { structure } from "./structure.js";
import { translate } from "./translate.js";
import { verify } from "./verify.js";

/**
 * The Ponte pipeline, end to end:
 *   capture -> transcribe -> structure -> translate -> verify
 *
 * Each stage is model-agnostic (see ModelProvider). The verify stage is what
 * makes the output trustworthy in a language the clinician cannot read.
 */
export async function runPipeline(
  raw: RawConsultation,
  clinicianLanguage: LanguageCode,
  provider: ModelProvider,
): Promise<PipelineResult> {
  const transcript = await transcribe(raw, provider);
  const sourceSummary = await structure(transcript, provider);
  const translated = await translate(sourceSummary, clinicianLanguage, provider);
  const verification = await verify(
    sourceSummary,
    translated,
    raw.sourceLanguage,
    provider,
  );

  return { sourceSummary, translated, verification };
}

export * from "../types.js";
