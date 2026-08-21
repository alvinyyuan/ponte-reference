# Ponte (reference)

A sanitised reference implementation of **Ponte**, an AI-native tool targeted at GP practices and private healthcare providers that helps clinicians serve non-native-speaking patients. It generates **pre-consultation symptom summaries** and runs a **multi-model pipeline over unstructured clinical audio and text** (transcription → structuring → translation), with a **back-translation verification step** so a clinician can trust the output in a language they cannot read.

> This repository is a **reference build with synthetic, non-patient data** and **mock models**. The production version is private. No real patient data, credentials, or provider endpoints are included. It exists to show the architecture and the design judgment, not to be the production system.

## Why it exists
Clinicians lose time and signal when a patient doesn't share their language. Ponte turns a pre-consultation conversation into a structured summary in the clinician's language, then verifies that translation by back-translating it, so the clinician can rely on it during care rather than guessing at its fidelity.

## How it works
```
capture -> transcribe -> structure -> translate -> verify
```
1. **Capture** (`RawConsultation`) — unstructured audio and/or text from a pre-consultation exchange.
2. **Transcribe** (`src/pipeline/transcribe.ts`) — speech-to-text on the source-language input.
3. **Structure** (`src/pipeline/structure.ts`) — an LLM extracts a structured `SymptomSummary` (presenting complaint, history, medications, red flags) from free-form text.
4. **Translate** (`src/pipeline/translate.ts`) — renders the summary into the clinician's language.
5. **Verify** (`src/pipeline/verify.ts`) — back-translates the output and compares it, field by field, against the original, surfacing any divergence for clinician review before it is trusted.

Each stage depends on a model-agnostic `ModelProvider` interface (`src/models/provider.ts`), so the best model per stage can be swapped without touching the flow.

## Design decisions / trade-offs
- **Trust over speed.** The back-translation verification step adds latency and model cost on every request. In a clinical setting, output a clinician can rely on matters more than shaving seconds, so it stays in, with optimisation done elsewhere.
- **Model-agnostic by design.** Transcription, structuring and translation are swappable models behind one interface.
- **Synthetic data by default.** The example is a fabricated consultation; nothing is patient-identifiable.

## Run
Runs offline with the mock provider, no API keys, no network:
```
npm install
npm run demo
```
`npm run typecheck` checks types.

## Stack
TypeScript. The production system uses Next.js and Supabase with a multi-model LLM pipeline; this reference isolates the pipeline so the architecture is easy to read.

## Note
Built solo, end to end (product, pipeline, UI). This reference is illustrative; swap `MockModelProvider` for a real provider (see `.env.example`) to wire live models.
