# CareGuard AI V2
**ForgeHacks — AI for Social Good**

A synthetic-data demonstration of disability care documentation and evidence-linked review. V2 adds actual Gemini API integration to V1's independent rule engine and recurring-observation aggregator. No clinical validation, production authentication, or real patient records. Never enter real client or health information, even de-identified notes.

## Local setup (Windows / VS Code)
1. Extract the ZIP, open its inner CareGuard-AI-V2 directory in VS Code.
2. Node.js 22+ is required. Copy your existing private .env file into this directory using PowerShell, or create one with `GEMINI_API_KEY=your_key_here`. Do not commit it or show it in screenshots. The optional `GEMINI_MODEL` variable defaults to gemini-3.1-flash-lite.
3. Stop the V1 server with Ctrl+C; it was a basic local static server and must not be run with a secret file present.
4. Run `node server.mjs` in this directory, then open http://localhost:3000.
5. Open New shift report → Load sample → Analyse with Gemini. Only the synthetic note text is sent to Google; the credentials remain server-side. Save after reviewing the result.
6. If the external API fails, the error is shown and the app does not silently substitute local output. Choose Rule-based demo explicitly for a local alternative.

The configured model has a published free tier (subject to eligibility and quota); confirm your AI Studio project's billing/tier before calling it. The free service may use submitted data to improve products, which is why synthetic data is mandatory. No services were purchased for this build.

## How it works
- Browser calls local POST /api/analyze.
- Server sends a bounded prompt and JSON schema to Gemini's generateContent API. The API key is a server-only request header.
- Server verifies the response structure, allowed categories, and exact source quotations. It rejects the entire output if evidence cannot be matched.
- Each structured section and observation links back to exact source evidence. A valid quote does NOT prove the generated paraphrase is accurate or the model's judgement is appropriate; manager review is necessary.
- The browser stores the report, origin label (Gemini or local rules) and review controls locally. V1 seed records keep their original rule-based labels.
- Cross-shift pattern recognition remains deterministic: two or more distinct reports for the same participant and category within seven days of the latest matching report. It does not infer health status or clinical severity. Pattern evidence shows the originating analysis mode.

## Files
- server.mjs: HTTP routes, static allowlist, local-origin checks and API proxy.
- server/gemini.mjs: model configuration, prompt, schema and evidence validator.
- src/api.js: browser API client.
- src/analysis.js: rule-based fallback and cross-report aggregation.
- src/app.js: dashboard and report workflow.
- src/data.js: synthetic fixtures and local storage.
- tests/: analysis, API security, mocked model response, local app workflow and optional browser regression.

## Tests
Run `npm.cmd test` from PowerShell, or `node --test tests/*.test.mjs`.
Twelve offline tests passed, including HTTP checks that private files cannot be downloaded and cross-origin requests are rejected. Gemini HTTP calls were mocked, not performed against a live model. A real request must be tested using the user's private key. Full browser regression still requires a working Chromium installation. To run the optional browser test: `npm.cmd install --save-dev playwright`, `npx.cmd playwright install chromium`, `npm.cmd run test:browser` while the server runs.

## Limitations / deployment
The app is a local prototype: no login, central database, clinical validation or production security testing. Do not expose its local server publicly; it explicitly binds to 127.0.0.1. To deploy for judges, implement deployment-specific authentication/rate limits, secret management, data controls and a hosting configuration. Existing browser records may persist if the same browser uses the same localhost origin; file:// preview records are separate. Do not claim measured AI accuracy until evaluating a labeled synthetic dataset.

## Official API references
https://ai.google.dev/api/generate-content
https://ai.google.dev/gemini-api/docs/structured-output
https://ai.google.dev/gemini-api/docs/pricing

## V3 additions
Participant intelligence groups exact evidence by category within a participant-specific seven-day window. This aggregation is deterministic, not a second LLM. Review decisions now require a fictional reviewer and comment; reopening removes the current decision (not an immutable audit trail). AI evaluation compares category-level precision, recall and F1 on 12 hand-labelled synthetic cases; live results are session-only, and incomplete requests are excluded with coverage displayed. This small developer-authored benchmark is not clinical validation. Gemini prompt now requests plain language and preservation of uncertainty. Exact excerpt validation does not establish semantic correctness. Run `node server.mjs` after copying the private `.env` from V2. Never commit it. No real client data. Local-only server; public deployment requires additional security and quota controls.

## V4 upgrade
V4 adds a 36-case synthetic benchmark, on-demand Gemini longitudinal analysis on participant pages (latest ten reports, exact quotations from at least two distinct reports), and plain-text report downloads. The timeline output is session-only and must be reviewed by a human. The server remains localhost-only; do not expose it publicly without authentication and rate limiting. Benchmark labels are author-assigned, not clinical validation. Live V4 scores are not supplied. Run `node server.mjs` and `npm.cmd test` on Windows. Use fictional records only.

## V4.1 benchmark reliability
Completed live predictions are checkpointed in browser local storage after each case. Resume skips completed cases; a 429 triggers one retry after 60 seconds and then pauses. Requests are spaced by two seconds. The matched rules score uses the same completed cases as Gemini; the full baseline is separately labelled. Reset clears benchmark checkpoints. Changing the model requires a reset. V4 did not persist benchmark results, so its previous live run cannot be imported automatically. Storage is local to the browser and origin; use the same localhost URL. Synthetic evaluation only, not clinical validation.
