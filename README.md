# SAP Foundry — Daily S/4HANA PCE & BTP Micro-Learning PWA

An offline-first, zero-backend, zero-LLM-cost mobile Progressive Web App (PWA) for mastering **SAP S/4HANA Cloud Private Edition (RISE)**, **Clean Core Levels A–D**, **Integration Modernization (ISA-M / CPI / API Mgmt / PI-PO & RFC Retirement)**, **SAP BTP Platform & Security**, **Service Cloud v2 & Utilities**, and **SAP Business AI / Joule** in **5–10 minutes a day**.

**Live App:** https://rsash-oss.github.io/sap-foundry/

## Highlights
- **One Unified 5-Min Loop (`Learn -> Play -> Retain`):** Calm zero-timer Micro-Briefs → Interactive Mini-Drills (Clean Core A–D Classifier, Legacy Detox Matcher, Architect's Dilemma) → 3D Flip SM-2 Spaced Repetition Recall.
- **6 Progressive Worlds (245 Verified Learning Units):** Deep technical coverage across S/4HANA PCE & HANA NSE, Clean Core + RAP + SAP Build, Integration Suite (CPI/API Mgmt/Edge Cell/AI Gateway & MCP), BTP Security (IAS/XSUAA/Blue-Green MTA), Service Cloud v2 & Utilities IS-U, and Joule Studio / Agent Builder / ISLM. Starts at Foundations and automatically unlocks Architect depth per World (with free-jump anytime).
- **In-App "How to Use" Guide + 100% Static & Offline:** Built-in interactive guide (`?` icon & Settings), Workbox offline precaching (`vite-plugin-pwa`), `localStorage` persistence + 1-Tap JSON Backup/Restore, Royal & Lime Dark/Light theme, and 1-tap **"Ask Mitr"** clipboard prompt bridge.

## Local Development
```bash
npm install
npm run dev       # Local dev server
npm run validate  # Validates curriculum JSON schema, citations & privacy
npm run build     # Validates, type-checks & builds production PWA into dist/
```
