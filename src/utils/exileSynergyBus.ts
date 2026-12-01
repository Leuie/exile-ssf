import { deflate, inflate } from 'pako';

export interface SsfFarmingGoal {
  id: string;
  game: 'poe1' | 'poe2';
  kind: 'unique' | 'anoint' | 'gear' | 'rune';
  title: string;
  subtitle: string;
  source: string;
  done: boolean;
  createdAtIso: string;
}

export interface ItemComparePreloadPayload {
  game: 'poe1' | 'poe2';
  slotLabel: string;
  buildName: string;
  stageLabel: string;
  itemText: string;
  createdAtIso: string;
}

export const FARMING_GOALS_STORAGE_KEY = 'exile_ssf_farming_goals_v1';
export const ITEM_COMPARE_PRELOAD_KEY = 'exile_ssf_item_compare_preload_v1';
export const BUILD_PLANS_STORAGE_KEY = 'exile_ssf_build_planner_versions_v1';

function emitCustomEvent(name: string, detail?: unknown) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

export function readFarmingGoals(game?: 'poe1' | 'poe2'): SsfFarmingGoal[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FARMING_GOALS_STORAGE_KEY);
    const arr: SsfFarmingGoal[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return game ? arr.filter((g) => g.game === game) : arr;
  } catch {
    return [];
  }
}

function writeFarmingGoals(list: SsfFarmingGoal[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FARMING_GOALS_STORAGE_KEY, JSON.stringify(list));
    emitCustomEvent('exile-farming-goals-updated', list);
  } catch {}
}

export function addFarmingGoal(
  goal: Omit<SsfFarmingGoal, 'id' | 'done' | 'createdAtIso'>
): { added: boolean; goal: SsfFarmingGoal } {
  const existing = readFarmingGoals();
  const dup = existing.find(
    (g) => g.game === goal.game && g.title.toLowerCase() === goal.title.toLowerCase() && g.kind === goal.kind
  );
  if (dup) return { added: false, goal: dup };
  const created: SsfFarmingGoal = {
    ...goal,
    id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    done: false,
    createdAtIso: new Date().toISOString()
  };
  writeFarmingGoals([created, ...existing].slice(0, 60));
  return { added: true, goal: created };
}

export function toggleFarmingGoalDone(id: string): SsfFarmingGoal[] {
  const next = readFarmingGoals().map((g) => (g.id === id ? { ...g, done: !g.done } : g));
  writeFarmingGoals(next);
  return next;
}

export function removeFarmingGoal(id: string): SsfFarmingGoal[] {
  const next = readFarmingGoals().filter((g) => g.id !== id);
  writeFarmingGoals(next);
  return next;
}

export function sendPlannedItemToCompare(payload: Omit<ItemComparePreloadPayload, 'createdAtIso'>): void {
  if (typeof window === 'undefined') return;
  try {
    const full: ItemComparePreloadPayload = {
      ...payload,
      createdAtIso: new Date().toISOString()
    };
    localStorage.setItem(ITEM_COMPARE_PRELOAD_KEY, JSON.stringify(full));
    emitCustomEvent('exile-navigate-tab', 'item_compare');
  } catch {}
}

export function consumeItemComparePreload(game: 'poe1' | 'poe2'): ItemComparePreloadPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ITEM_COMPARE_PRELOAD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ItemComparePreloadPayload;
    if (!parsed || parsed.game !== game || !parsed.itemText) return null;
    localStorage.removeItem(ITEM_COMPARE_PRELOAD_KEY);
    return parsed;
  } catch {
    return null;
  }
}

export function sendAnointToBuildPlanner(opts: {
  game: 'poe1' | 'poe2';
  notableName: string;
  stats: string[];
  recipe: string[];
}): { ok: boolean; buildName: string; stageLabel: string } {
  if (typeof window === 'undefined') {
    return { ok: false, buildName: '', stageLabel: '' };
  }
  try {
    const raw = localStorage.getItem(BUILD_PLANS_STORAGE_KEY);
    const builds: any[] = raw ? JSON.parse(raw) : [];
    const targetIdx = builds.findIndex((b) => b && b.game === opts.game);
    if (targetIdx === -1) {
      return { ok: false, buildName: '', stageLabel: '' };
    }
    const build = { ...builds[targetIdx] };
    const stageId = build.activeStageId || 'endgame';
    const existingLoadouts = build.loadouts && typeof build.loadouts === 'object' ? { ...build.loadouts } : {};
    const stage = existingLoadouts[stageId]
      ? { ...existingLoadouts[stageId] }
      : {
          paperdoll: { ...(build.paperdoll || {}) },
          gemGroups: [...(build.gemGroups || [])],
          ascendancyNodes: [],
          keystones: [],
          masteries: [],
          vitals: {
            level: 90,
            life: 0,
            energyShield: 0,
            armour: 0,
            evasion: 0,
            spiritOrMana: opts.game === 'poe2' ? 100 : 0,
            fireRes: 75,
            coldRes: 75,
            lightRes: 75,
            chaosRes: 0,
            suppressOrBlock: '',
            dps: ''
          },
          allocatedHashes: [],
          stageNotes: ''
        };

    // Attach "Allocates <Notable>" to Amulet slot
    const prevAmulet = stage.paperdoll?.Amulet || {
      name: 'Planned Amulet',
      baseType: 'Amulet',
      rarity: 'Rare',
      mods: '',
      notes: ''
    };
    const cleanedMods = String(prevAmulet.mods || '')
      .split(/\r?\n/)
      .filter((l) => !/^Allocates\s+/i.test(l.trim()))
      .filter(Boolean);
    cleanedMods.unshift(`Allocates ${opts.notableName}`);

    const recipeStr = opts.recipe.join(' + ');
    stage.paperdoll = {
      ...(stage.paperdoll || {}),
      Amulet: {
        ...prevAmulet,
        mods: cleanedMods.join('\n'),
        notes: prevAmulet.notes
          ? `${prevAmulet.notes.replace(/\s*\|\s*Anoint:.*$/i, '')} | Anoint: ${recipeStr}`
          : `Anoint: ${recipeStr}`
      }
    };

    // Also record in Masteries / Anoints list if not already present
    const existingMasteries: any[] = Array.isArray(stage.masteries) ? [...stage.masteries] : [];
    const anointCategory = opts.game === 'poe2' ? 'Amulet Distilled Anoint' : 'Amulet Blight Anoint';
    const filteredMasteries = existingMasteries.filter((m) => m?.category !== anointCategory);
    filteredMasteries.unshift({
      id: `anoint-${Date.now()}`,
      category: anointCategory,
      effect: `${opts.notableName} (${recipeStr})${opts.stats[0] ? ` — ${opts.stats[0]}` : ''}`
    });
    stage.masteries = filteredMasteries;

    existingLoadouts[stageId] = stage;
    build.loadouts = existingLoadouts;
    if (stageId === 'endgame') {
      build.paperdoll = stage.paperdoll;
    }
    build.updatedAtIso = new Date().toISOString();

    builds[targetIdx] = build;
    localStorage.setItem(BUILD_PLANS_STORAGE_KEY, JSON.stringify(builds));
    emitCustomEvent('exile-build-plans-updated', { buildId: build.id });

    return { ok: true, buildName: build.name || 'Build Plan', stageLabel: stageId };
  } catch {
    return { ok: false, buildName: '', stageLabel: '' };
  }
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeBuildToShareHash(build: Record<string, any>): string {
  // Strip large inline base64 uploaded images so URL stays compact; keep https/imgur URLs
  const sanitized = {
    ...build,
    customAvatarUrl:
      typeof build.customAvatarUrl === 'string' && !build.customAvatarUrl.startsWith('data:')
        ? build.customAvatarUrl
        : '',
    customBannerUrl:
      typeof build.customBannerUrl === 'string' && !build.customBannerUrl.startsWith('data:')
        ? build.customBannerUrl
        : ''
  };
  const json = JSON.stringify(sanitized);
  const compressed = deflate(new TextEncoder().encode(json));
  return `#share-build=${uint8ToBase64Url(compressed)}`;
}

export function decodeBuildFromShareHash(hash: string): Record<string, any> | null {
  try {
    const clean = String(hash || '').trim();
    const match = clean.match(/#?share-build=([A-Za-z0-9_-]+)/);
    if (!match) return null;
    const inflated = inflate(base64UrlToUint8(match[1]));
    const parsed = JSON.parse(new TextDecoder().decode(inflated));
    if (!parsed || typeof parsed !== 'object' || !parsed.name) return null;
    return parsed;
  } catch {
    return null;
  }
}
