import { SSF_BUILDS } from '../data/builds';
import { POE1_ASCENDANCIES, POE2_ASCENDANCIES } from '../data/ascendancyData';
import { POE1_TATTOOS, POE2_RUNES_AND_SOUL_CORES } from '../data/mechanicHelpersData';
import { POE1_RUNEGRAFTS } from '../data/poe1RunegraftsComplete';
import { POE1_LEVELLING_UNIQUES, POE2_LEVELLING_UNIQUES } from '../data/levellingUniquesData';
import { POE1_BUDGET_PROGRESSION_ANOINTS, POE2_BUDGET_PROGRESSION_ANOINTS } from '../data/anointExtras';
import { DIRECTORY_LINKS } from '../data/directoryData';
import { VENDOR_RECIPES, KNOWLEDGE_ARTICLES } from '../data/knowledgeBase';

export interface DeepSearchHit {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  tabId?: string;
  externalUrl?: string;
  game?: 'poe1' | 'poe2';
}

let cachedDataHits: DeepSearchHit[] | null = null;

/**
 * Lazily built data search index across all builds, ascendancies, runes,
 * tattoos, runegrafts, levelling uniques, anoints, recipes, and tools.
 * Dynamically imported only when the user opens global search (Ctrl+K).
 */
export function getDeepSearchDataHits(): DeepSearchHit[] {
  if (cachedDataHits) return cachedDataHits;

  cachedDataHits = [
    ...SSF_BUILDS.map((b) => ({
      id: `bld_${b.id}`,
      title: b.name,
      subtitle: `${b.ascendancy} · ${b.playstyle}`,
      category: 'Build Guide',
      tabId: 'builds'
    })),
    ...POE1_ASCENDANCIES.map((a) => ({
      id: `asc1_${a.id}`,
      title: `${a.name} (${a.baseClass})`,
      subtitle: a.headline,
      category: 'PoE 1 Ascendancy',
      tabId: 'ascendancy1',
      game: 'poe1' as const
    })),
    ...POE2_ASCENDANCIES.map((a) => ({
      id: `asc2_${a.id}`,
      title: `${a.name} (${a.baseClass})`,
      subtitle: a.headline,
      category: 'PoE 2 Ascendancy',
      tabId: 'ascendancy2',
      game: 'poe2' as const
    })),
    ...POE2_RUNES_AND_SOUL_CORES.map((r) => ({
      id: `rune_${r.id}`,
      title: r.name,
      subtitle: `Weapon: ${r.weaponEffect} | Armour: ${r.armourEffect}`,
      category: r.kind,
      tabId: 'runes_sekhemas',
      game: 'poe2' as const
    })),
    ...POE1_TATTOOS.map((t) => ({
      id: `tat_${t.id}`,
      title: t.name,
      subtitle: `${t.attribute} Node · ${t.effect}`,
      category: 'PoE 1 Tattoo',
      tabId: 'tattoos_runegrafts',
      game: 'poe1' as const
    })),
    ...POE1_RUNEGRAFTS.map((rg) => ({
      id: `rg_${rg.id}`,
      title: rg.name,
      subtitle: rg.effect,
      category: 'PoE 1 Runegraft',
      tabId: 'tattoos_runegrafts',
      game: 'poe1' as const
    })),
    ...POE1_LEVELLING_UNIQUES.map((u) => ({
      id: `lu1_${u.id}`,
      title: u.name,
      subtitle: `${u.slot} (Lvl ${u.reqLevel}) · ${u.keyStats}`,
      category: 'PoE 1 Levelling Unique',
      tabId: 'levelling_uniques',
      game: 'poe1' as const
    })),
    ...POE2_LEVELLING_UNIQUES.map((u) => ({
      id: `lu2_${u.id}`,
      title: u.name,
      subtitle: `${u.slot} (Lvl ${u.reqLevel}) · ${u.keyStats}`,
      category: 'PoE 2 Levelling Unique',
      tabId: 'levelling_uniques',
      game: 'poe2' as const
    })),
    ...POE1_BUDGET_PROGRESSION_ANOINTS.map((a) => ({
      id: `ba1_${a.name}`,
      title: a.name,
      subtitle: a.whyGood,
      category: 'PoE 1 Anoint',
      tabId: 'anoint_calculator',
      game: 'poe1' as const
    })),
    ...POE2_BUDGET_PROGRESSION_ANOINTS.map((a) => ({
      id: `ba2_${a.name}`,
      title: a.name,
      subtitle: a.whyGood,
      category: 'PoE 2 Emotion',
      tabId: 'anoint_calculator',
      game: 'poe2' as const
    })),
    ...VENDOR_RECIPES.map((v) => ({
      id: `vr_${v.id}`,
      title: v.title,
      subtitle: v.reward,
      category: 'Vendor Recipe',
      tabId: 'vendor_recipes'
    })),
    ...KNOWLEDGE_ARTICLES.map((k) => ({
      id: `ka_${k.id}`,
      title: k.title,
      subtitle: k.subtitle,
      category: 'Cheat Sheet',
      tabId: 'cheat_sheets'
    })),
    ...DIRECTORY_LINKS.map((l) => ({
      id: `dir_${l.id}`,
      title: l.title,
      subtitle: l.description,
      category: 'External Tool',
      externalUrl: l.url
    }))
  ];

  return cachedDataHits;
}
