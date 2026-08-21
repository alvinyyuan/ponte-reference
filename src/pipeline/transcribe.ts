import type { ModelProvider } from "../models/provider.js";
import type { RawConsultation, Transcript } from "../types.js";

/** Stage 1: turn raw audio/text into a source-language transcript. */
export async function transcribe(
  raw: RawConsultation,
  provider: ModelProvider,
): Promise<Transcript> {
  const text = await provider.transcribe({ audioUri: raw.audioUri, text: raw.text });
  return { text, sourceLanguage: raw.sourceLanguage };
}
