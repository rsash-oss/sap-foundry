# SAP Foundry — Daily S/4HANA PCE & BTP Micro-Learning PWA

An offline-first, zero-backend, zero-LLM-cost mobile Progressive Web App (PWA) for mastering **SAP S/4HANA Cloud Private Edition (RISE)**, **Clean Core Levels A–D**, **Integration Modernization (ISA-M / CPI / API Mgmt / PI-PO & RFC Retirement)**, **SAP BTP Platform & Security**, **Service Cloud v2 & Utilities**, and **SAP Business AI / Joule** in **5–10 minutes a day**.

**Live App:** https://rsash-oss.github.io/sap-foundry/

## Highlights
- **One Unified 5-Min Loop (`Learn -> Play -> Retain`):** Calm zero-timer Micro-Briefs → Interactive Mini-Drills (Clean Core A–D Classifier, Legacy Detox Matcher, Architect's Dilemma) → 3D Flip SM-2 Spaced Repetition Recall.
- **6 Progressive Worlds (162 Verified Learning Units):** Starts at Foundations and unlocks Architect depth per World (with free-jump anytime).
- **100% Static & Offline:** Precached with Workbox (`vite-plugin-pwa`), `localStorage` persistence + 1-Tap JSON Backup/Restore, Royal & Lime Dark/Light theme, and 1-tap **"Ask Mitr"** clipboard prompt bridge.

## Local Development
```bash
npm install
npm run dev       # Local dev server
npm run validate  # Validates curriculum JSON schema, citations & privacy
npm run build     # Validates, type-checks & builds production PWA into dist/
```
