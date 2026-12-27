import type { LearningCard, WorldId, WorldMeta } from '../types/curriculum';
import w1 from './world-01-s4hana-pce.json';
import w2 from './world-02-clean-core.json';
import w3 from './world-03-integration.json';
import w4 from './world-04-btp-ops.json';
import w5 from './world-05-cx-utilities.json';
import w6 from './world-06-ai-joule.json';

export const WORLDS: WorldMeta[] = [
  {
    id: 'w1',
    order: 1,
    title: 'S/4HANA PCE & RISE Foundations',
    shortTitle: 'S/4 PCE & RISE',
    subtitle: 'RISE R&R, Conversion, DMOVE2S4, Simplification List & PCE Ops',
    icon: 'Server',
    accent: '#4F46E5',
    focusAreas: ['RISE R&R', 'DMOVE2S4', 'SBGRFCCONF', 'ATC & SPDD/SPAU'],
  },
  {
    id: 'w2',
    order: 2,
    title: 'Clean Core & Modern Dev',
    shortTitle: 'Clean Core & Dev',
    subtitle: 'Clean Core Levels A–D, ABAP Cloud, RAP, CAP, Fiori & Build',
    icon: 'Layers',
    accent: '#84CC16',
    focusAreas: ['Levels A–D', 'C0/C1/C2', 'RAP & EML', 'CAP & Fiori'],
  },
  {
    id: 'w3',
    order: 3,
    title: 'Integration Modernization',
    shortTitle: 'Integration Suite',
    subtitle: 'ISA-M, CPI, API Mgmt vs Direct OData, PI/PO & RFC Retirement',
    icon: 'Workflow',
    accent: '#6366F1',
    focusAreas: ['ISA-M', 'API Mgmt', 'PI/PO Exit', 'RFC -> OData V4'],
  },
  {
    id: 'w4',
    order: 4,
    title: 'BTP Platform, Security & Ops',
    shortTitle: 'BTP & Security',
    subtitle: 'Subaccounts, CF vs Kyma, IAS/IPS, Private Link, Cloud ALM & cTMS',
    icon: 'ShieldCheck',
    accent: '#10B981',
    focusAreas: ['IAS/IPS', 'Private Link', 'cTMS & Terraform', 'Cloud ALM'],
  },
  {
    id: 'w5',
    order: 5,
    title: 'Service Cloud v2 & Utilities',
    shortTitle: 'CX & Utilities',
    subtitle: 'Service Cloud v2, Autoflow, Mashups, IS-U, AMI/MDUS & Cloud Boundaries',
    icon: 'Zap',
    accent: '#F59E0B',
    focusAreas: ['Service Cloud v2', 'IS-U & AMI/MDUS', 'ACDOCA & BP', 'NS2 Boundary'],
  },
  {
    id: 'w6',
    order: 6,
    title: 'SAP Business AI & Joule',
    shortTitle: 'AI & Joule',
    subtitle: 'AI Core, GenAI Hub Orchestration, HANA Vector/Graph & Joule Studio',
    icon: 'Sparkles',
    accent: '#EC4899',
    focusAreas: ['Orchestration', 'PII Masking', 'HANA Vector', 'Joule Studio'],
  },
];

export const ALL_CARDS: LearningCard[] = [
  ...(w1 as LearningCard[]),
  ...(w2 as LearningCard[]),
  ...(w3 as LearningCard[]),
  ...(w4 as LearningCard[]),
  ...(w5 as LearningCard[]),
  ...(w6 as LearningCard[]),
];

export const CARDS_BY_ID: Record<string, LearningCard> = Object.fromEntries(
  ALL_CARDS.map((c) => [c.id, c])
);

export function getWorldCards(worldId: WorldId): LearningCard[] {
  return ALL_CARDS.filter((c) => c.worldId === worldId);
}

export function getWorldMeta(worldId: WorldId): WorldMeta {
  return WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
}
