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
    subtitle: 'RISE R&R, Conversion, DMOVE2S4, HANA NSE Tiering, Fiori & PCE Ops',
    icon: 'Server',
    accent: '#4F46E5',
    focusAreas: ['RISE R&R', 'DMOVE2S4', 'HANA NSE', 'ATC & Fiori'],
  },
  {
    id: 'w2',
    order: 2,
    title: 'Clean Core, RAP & SAP Build',
    shortTitle: 'RAP & SAP Build',
    subtitle: 'Levels A–D, ABAP Cloud, RAP (CDS/EML/Events), CAP, Fiori & SAP Build',
    icon: 'Layers',
    accent: '#84CC16',
    focusAreas: ['Levels A–D', 'RAP & EML', 'SAP Build', 'CAP & Fiori'],
  },
  {
    id: 'w3',
    order: 3,
    title: 'Integration Suite & API Architecture',
    shortTitle: 'Integration Suite',
    subtitle: 'CPI Internals, API Mgmt, Edge Integration Cell, AI Gateway/MCP & PI/PO Exit',
    icon: 'Workflow',
    accent: '#6366F1',
    focusAreas: ['CPI Internals', 'API Mgmt', 'Edge Cell', 'MCP & OData V4'],
  },
  {
    id: 'w4',
    order: 4,
    title: 'BTP Platform, Security & DevOps',
    shortTitle: 'BTP & Security',
    subtitle: 'Subaccounts, IAS/IPS, XSUAA & Token Exchange, Private Link, Blue-Green & cTMS',
    icon: 'ShieldCheck',
    accent: '#10B981',
    focusAreas: ['IAS & XSUAA', 'Private Link', 'Blue-Green MTA', 'Cloud ALM'],
  },
  {
    id: 'w5',
    order: 5,
    title: 'Service Cloud v2 & Utilities',
    shortTitle: 'CX & Utilities',
    subtitle: 'Service Cloud v2, Autoflow, Event Mesh, IS-U Meter-to-Cash & Cloud Boundaries',
    icon: 'Zap',
    accent: '#F59E0B',
    focusAreas: ['Service Cloud v2', 'CX Events & CAP', 'IS-U & AMI', 'NS2 Boundary'],
  },
  {
    id: 'w6',
    order: 6,
    title: 'Joule, Agent Builder & SAP AI',
    shortTitle: 'Joule & AI',
    subtitle: 'Joule Studio, Agent Builder (MCP), AI Core, ISLM/ABAP AI SDK & Data Cloud',
    icon: 'Sparkles',
    accent: '#EC4899',
    focusAreas: ['Joule Studio', 'AI Agents & MCP', 'ISLM & ABAP AI', 'HANA Vector & BDC'],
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
