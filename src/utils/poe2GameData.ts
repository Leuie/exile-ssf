export interface Poe2EmotionRecipe {
  name: string;
  icon?: string;
  emotions: string[];
  stats: string[];
}

export interface Poe2GemEntry {
  name: string;
  isSupport: boolean;
  color: 'STR' | 'DEX' | 'INT' | 'Generic';
  minLevel: number;
  tier: number;
  spiritCost: number;
  costMultiplier: number;
  supportText?: string;
}

export interface Poe2UltimatumModifier {
  id: string;
  name: string;
  tier: number;
  description: string;
  danger: 'High' | 'Medium' | 'Low';
}

export interface Poe2OmenEntry {
  id: string;
  name: string;
  dropLevel: number;
  flavour: string;
}

export interface Poe2BiomeEntry {
  id: string;
  name: string;
}

export interface Poe2TabletEntry {
  id: string;
  name: string;
  stats: string[];
}

export interface Poe2CampaignZone {
  id: string;
  name: string;
  level: number;
  isTown: boolean;
  hasWaypoint: boolean;
}

export interface Poe2PermanentReward {
  act: number;
  questName: string;
  stats: string[];
}

export interface Poe2GameDataPayload {
  version: string;
  generatedAt: string;
  emotionRecipes: Poe2EmotionRecipe[];
  gems: Poe2GemEntry[];
  ultimatumModifiers: Poe2UltimatumModifier[];
  omens: Poe2OmenEntry[];
  endgameBiomes: Poe2BiomeEntry[];
  precursorTablets: Poe2TabletEntry[];
  campaignZonesByAct: Record<string, Poe2CampaignZone[]>;
  permanentRewards: Poe2PermanentReward[];
}

let cachedData: Poe2GameDataPayload | null = null;
let inflight: Promise<Poe2GameDataPayload | null> | null = null;

export async function loadPoe2GameData(): Promise<Poe2GameDataPayload | null> {
  if (cachedData) return cachedData;
  if (inflight) return inflight;
  inflight = fetch('/data/poe2-game-data.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && Array.isArray(d.gems)) {
        cachedData = d as Poe2GameDataPayload;
        return cachedData;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
