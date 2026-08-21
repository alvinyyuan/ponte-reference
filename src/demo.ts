// Runs the reference pipeline end to end on a synthetic consultation, offline,
// using the MockModelProvider. No API keys, no network, no patient data.
//
//   npm run demo

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runPipeline } from "./pipeline/index.js";
import { MockModelProvider } from "./models/provider.js";
import type { RawConsultation } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const examplePath = join(here, "..", "examples", "synthetic-consultation.json");

async function main() {
  const raw = JSON.parse(readFileSync(examplePath, "utf8")) as RawConsultation;
  const clinicianLanguage = "en";

  const result = await runPipeline(raw, clinicianLanguage, new MockModelProvider());

  console.log("=== Ponte reference pipeline (mock provider) ===\n");
  console.log(`Patient language: ${raw.sourceLanguage}  ->  Clinician language: ${clinicianLanguage}\n`);
  console.log("Clinician-facing summary:");
  console.log(JSON.stringify(result.translated.summary, null, 2));
  console.log("\nVerification (back-translation check):");
  console.log(
    result.verification.passed
      ? "  PASSED — no meaningful drift detected."
      : `  ${result.verification.divergences.length} divergence(s) flagged for clinician review.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
