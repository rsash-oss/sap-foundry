import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../src/data');

const EXPECTED_FILES = [
  { file: 'world-01-s4hana-pce.json', worldId: 'w1' },
  { file: 'world-02-clean-core.json', worldId: 'w2' },
  { file: 'world-03-integration.json', worldId: 'w3' },
  { file: 'world-04-btp-ops.json', worldId: 'w4' },
  { file: 'world-05-cx-utilities.json', worldId: 'w5' },
  { file: 'world-06-ai-joule.json', worldId: 'w6' },
];

const PRIVACY_BLOCKLIST = [
  /\b10\.0\.0\.\d+\b/,
  /\b76\.137\.\d+\.\d+\b/,
  /AIza[0-9A-Za-z_-]{20,}/,
  /AQ\.Ab8/,
  /rajsinghashish/i,
  /ubuntusrv/i,
];

const VALID_TYPES = new Set(['brief', 'swipe', 'matcher', 'dilemma', 'flashcard']);
const VALID_TIERS = new Set(['foundations', 'architect']);

let totalCards = 0;
const seenIds = new Set();
const errors = [];
const countsByWorld = {};
const countsByType = { brief: 0, swipe: 0, matcher: 0, dilemma: 0, flashcard: 0 };

for (const { file, worldId } of EXPECTED_FILES) {
  const fullPath = path.join(dataDir, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing curriculum file: ${file}`);
    continue;
  }
  const raw = fs.readFileSync(fullPath, 'utf8');
  for (const pat of PRIVACY_BLOCKLIST) {
    if (pat.test(raw)) {
      errors.push(`PRIVACY VIOLATION in ${file}: matched ${pat}`);
    }
  }

  let cards;
  try {
    cards = JSON.parse(raw);
  } catch (err) {
    errors.push(`Invalid JSON in ${file}: ${err.message}`);
    continue;
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    errors.push(`${file} must export a non-empty JSON array.`);
    continue;
  }

  countsByWorld[worldId] = { total: cards.length, foundations: 0, architect: 0 };

  for (const card of cards) {
    const label = `${file}:${card?.id || 'UNKNOWN'}`;
    if (!card.id || typeof card.id !== 'string') {
      errors.push(`${label} missing string id`);
      continue;
    }
    if (seenIds.has(card.id)) {
      errors.push(`Duplicate card id: ${card.id}`);
    }
    seenIds.add(card.id);

    if (card.worldId !== worldId) {
      errors.push(`${label} has worldId=${card.worldId}, expected ${worldId}`);
    }
    if (!VALID_TIERS.has(card.tier)) {
      errors.push(`${label} invalid tier: ${card.tier}`);
    } else {
      countsByWorld[worldId][card.tier]++;
    }
    if (!VALID_TYPES.has(card.type)) {
      errors.push(`${label} invalid type: ${card.type}`);
      continue;
    }
    countsByType[card.type]++;

    if (!card.topic || !Array.isArray(card.tags) || card.tags.length === 0) {
      errors.push(`${label} missing topic or tags`);
    }
    if (!card.source || !card.source.label || !card.source.url) {
      errors.push(`${label} missing source.label or source.url`);
    } else {
      if (!/^https:\/\/.+/.test(card.source.url)) {
        errors.push(`${label} source.url must start with https://`);
      }
      if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(card.source.url)) {
        errors.push(`${label} GitHub source.url must point to a specific .md file (/blob/.../*.md), not repo root`);
      }
    }
    if (!card.mitrPrompt || card.mitrPrompt.length < 15) {
      errors.push(`${label} missing/short mitrPrompt`);
    }

    if (card.type === 'brief') {
      if (!card.title || !card.summary || !Array.isArray(card.bullets) || card.bullets.length < 2 || !card.pitfall) {
        errors.push(`${label} brief missing required fields`);
      }
    } else if (card.type === 'swipe') {
      if (!card.prompt || !Array.isArray(card.options) || card.options.length < 2) {
        errors.push(`${label} swipe invalid options`);
      } else if (card.correctIndex < 0 || card.correctIndex >= card.options.length) {
        errors.push(`${label} swipe correctIndex out of range`);
      }
      if (!card.explanation) errors.push(`${label} swipe missing explanation`);
    } else if (card.type === 'matcher') {
      if (!card.title || !Array.isArray(card.pairs) || card.pairs.length !== 4) {
        errors.push(`${label} matcher must have exactly 4 pairs`);
      }
    } else if (card.type === 'dilemma') {
      if (!card.title || !card.scenario || !Array.isArray(card.options) || card.options.length < 3) {
        errors.push(`${label} dilemma needs >=3 options`);
      } else if (card.correctIndex < 0 || card.correctIndex >= card.options.length) {
        errors.push(`${label} dilemma correctIndex out of range`);
      }
      if (!card.rationale || !card.whyOthersFail) {
        errors.push(`${label} dilemma missing rationale or whyOthersFail`);
      }
    } else if (card.type === 'flashcard') {
      if (!card.front || !card.back) {
        errors.push(`${label} flashcard missing front/back`);
      }
    }
    totalCards++;
  }
}

if (errors.length > 0) {
  console.error(`CURRICULUM VALIDATION FAILED (${errors.length} error(s)):`);
  for (const e of errors.slice(0, 30)) console.error(' -', e);
  process.exit(1);
}

console.log(`CURRICULUM VALIDATION PASSED: ${totalCards} verified learning units across 6 Worlds!`);
console.log('By type:', countsByType);
console.log('By world:', countsByWorld);
