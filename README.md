# CareGuard AI

### Evidence-linked care intelligence for disability support services

**ForgeHacks | AI for Social Good**

CareGuard AI is an AI-powered care documentation and longitudinal observation platform designed to help disability support workers and care managers transform unstructured shift notes into structured, evidence-linked reports.

Rather than simply generating summaries, CareGuard AI connects observations to their original source evidence, identifies recurring patterns across shifts and supports accountable human review.

> Research and hackathon prototype. Synthetic data only. Not a clinical decision-making system.
## Product Demonstration

### Care Overview

![CareGuard AI Overview](screenshots/01-care-overview.png)

### AI-Powered Shift Documentation

![New Shift Report](screenshots/02-new-shift-report.png)

![Gemini Analysis](screenshots/03-gemini-analysis.png)

### Evidence-Linked Safety Intelligence

![Safety Intelligence](screenshots/Safety_Intelligence.png)

### Longitudinal Participant Intelligence

![Gemini Longitudinal Analysis](screenshots/Gemini_Longitudinal_Analysis_01.png)

### AI Evaluation and Benchmarking

![AI Evaluation](screenshots/AI_Evaluation.png)

[View all 11 product screenshots](screenshots/)

---
## The Problem

Disability support workers regularly document participant activities, wellbeing observations and shift handovers through unstructured written notes.

This creates several challenges:

- Time-consuming manual documentation.
- Inconsistent reporting quality across support workers.
- Important observations becoming buried in lengthy notes.
- Recurring concerns being difficult to identify across multiple shifts.
- Limited transparency when AI-generated summaries lack supporting evidence.

CareGuard AI explores how artificial intelligence can improve documentation and observation visibility while preserving human oversight.

## Core Features

| Feature | Description |
|---|---|
| AI shift documentation | Converts unstructured fictional shift notes into structured reports using Google Gemini. |
| Evidence-linked observations | Connects generated observations to exact quotations from source notes. |
| Longitudinal intelligence | Identifies recurring observations across multiple reports for the same participant. |
| Participant intelligence | Provides participant-specific observation histories and AI-assisted timeline analysis. |
| Human review | Supports reviewer identification, comments and review decisions. |
| Independent rule engine | Provides an explicitly selected local alternative and evaluation baseline. |
| AI evaluation | Compares Gemini against deterministic rules using 36 hand-labelled synthetic cases. |
| Report export | Supports plain-text report downloads. |
| Benchmark recovery | Preserves completed evaluation cases and supports resuming interrupted requests. |

## AI Evaluation

CareGuard AI was evaluated using 36 manually labelled synthetic cases covering routine observations, negation, historical context, paraphrased concerns and multiple simultaneous observations.

| Metric | Result |
|---|---:|
| Rule-based baseline F1 | 56% |
| Gemini F1 | 98% |
| Gemini precision | 96% |
| Gemini recall | 100% |
| Evaluation coverage | 36/36 cases |
| F1 improvement | +42 percentage points |

These results were obtained from a completed live Gemini evaluation using the same cases as the rule-based baseline.

The benchmark demonstrates promising category-detection performance within a small, developer-authored fictional dataset. It does not establish clinical accuracy, real-world generalisation or production readiness.

## System Architecture

```mermaid
flowchart TD
    A[Support worker enters synthetic shift notes] --> B[CareGuard AI browser interface]
    B --> C[Local Node.js API server]
    C --> D[Google Gemini API]
    D --> E[Response and evidence validation]
    E --> F[Structured draft report]
    B --> G[Independent rule engine]
    G --> F
    F --> H[Human review and local storage]
    H --> I[Cross-shift pattern aggregation]
    H --> J[Participant timeline analysis]
    J --> C
    I --> K[Care intelligence dashboard]
```

### Technology Stack

- Frontend: HTML, CSS and JavaScript
- Backend: Node.js HTTP server
- AI: Google Gemini API with structured JSON responses
- Storage: Browser local storage
- Validation: Response schema, category and exact source quotation checks
- Testing: Node.js native test runner
- Version control: Git and GitHub
- Automated code review: Prelint

## Responsible AI and Safety

CareGuard AI is designed around evidence traceability and human oversight.

- API credentials remain server-side.
- Private files are excluded from the public asset allowlist.
- The local server restricts external host and cross-origin requests.
- AI responses are validated against source evidence.
- Invalid or unsupported evidence causes the output to be rejected.
- AI failures are displayed rather than silently replaced with rule-based results.
- Recurring observations are scoped to the same participant.
- Human review is required before relying on generated documentation.

Exact quotation validation does not guarantee that an AI interpretation is semantically correct. The system does not diagnose conditions, determine clinical severity or replace professional judgement.

Never enter real client, participant or health information, including de-identified records.

## Engineering and Reliability

The current implementation passed all 21 automated tests.

Testing covers:

- Evidence validation and rejection of invented quotations.
- Negation handling.
- Participant-specific cross-shift aggregation.
- Benchmark checkpoint recovery.
- API error handling and rate-limit recovery.
- Secret-file protection and HTTP security restrictions.
- Mocked Gemini responses.
- Participant timeline validation.
- Application state and review workflows.

A reliability fix addressing a missing browser module was reviewed and approved through Prelint, with both automated review checks passing before merging into the main branch.

This approval applies to the reviewed change and is not a comprehensive security certification.

## Getting Started

### Prerequisites

- Node.js 22 or newer.
- Git.
- A Google Gemini API key for live AI functionality.

### Installation

Clone the repository:

```bash
git clone https://github.com/shajisreejith123/careguard-ai.git
cd careguard-ai
```

Create a private `.env` file using `.env.example` as a reference.

```env
GEMINI_API_KEY=your_key_here
```

An optional `GEMINI_MODEL` variable can override the default configured model.

Never commit your `.env` file or expose your API credentials.

Start the local server:

```bash
node --env-file=.env server.mjs
```

Open:

http://localhost:3000

### Run the Tests

On Windows PowerShell:

```powershell
npm.cmd test
```

On other supported environments:

```bash
npm test
```

### Demonstration Workflow

1. Open the care overview dashboard.
2. Navigate to New shift report.
3. Load a fictional sample.
4. Analyse the sample with Gemini.
5. Inspect the structured report and supporting source evidence.
6. Save and review the report.
7. Explore participant intelligence and recurring observations.
8. Open AI evaluation to compare Gemini against the rule-based baseline.

Live API requests are subject to provider availability, quota and billing conditions.

## Project Structure

```text
careguard-ai/
├── server/
│   ├── gemini.mjs
│   └── longitudinal.mjs
├── src/
│   ├── analysis.js
│   ├── api.js
│   ├── app.js
│   ├── benchmark.js
│   ├── data.js
│   ├── evaluation.js
│   ├── intelligence.js
│   └── style.css
├── tests/
├── screenshots/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── server.mjs
└── README.md
```

## Social Impact

CareGuard AI explores a future in which disability support teams spend less time organising documentation and more time supporting participants.

Potential benefits include:

- Reduced administrative burden.
- More consistent shift documentation.
- Improved continuity between support workers.
- Better visibility of recurring observations.
- Greater transparency and accountability in AI-assisted workflows.

These benefits are intended outcomes and have not yet been measured in real care environments.

## Current Limitations

- Synthetic data only.
- Small, developer-authored evaluation dataset.
- No independent clinical validation.
- No production authentication or central database.
- Browser-local storage rather than a shared care management system.
- Review history is not an immutable audit trail.
- AI performance may vary across models and inputs.
- Public deployment requires additional authentication, rate limiting, privacy controls and security testing.

The current server is intentionally restricted to localhost.

## Future Roadmap

- Independent evaluation with larger synthetic datasets.
- Secure role-based access and audit logging.
- Privacy-preserving organisational data management.
- Accessibility improvements.
- Integration with existing disability support workflows.
- Evaluation with qualified disability support professionals under appropriate safeguards.

## Official API References

- [Gemini Generate Content API](https://ai.google.dev/api/generate-content)
- [Gemini Structured Output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)

---

**CareGuard AI — Making care documentation more structured, traceable and actionable.**

Built for ForgeHacks — AI for Social Good.