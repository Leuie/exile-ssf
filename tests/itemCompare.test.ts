import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractItemStatsFromClipboard,
  compareItemStats,
  buildAnointRecipeKey,
  checkRecipeCraftability
} from '../src/utils/itemCompareEngine.ts';
import {
  extractAmuletAnointName,
  rankBestAnoints,
  type AnointCandidateRecipe
} from '../src/utils/anointOptimizer.ts';
import { buildDefaultCalcConfig } from '../src/utils/poeCalcEngine.ts';

describe('itemCompareEngine — PoE 1 & PoE 2 Item Compare + Anoint Key Matching', () => {
  it('parses two pasted PoE 1 rare helmets and flags the higher Life/Res item as an upgrade', () => {
    const currentText = `Item Class: Helmets
Rarity: Rare
Old Cap
Royal Burgonet
Armour: 420
Item Level: 75
+55 to maximum Life
+28% to Fire Resistance`;

    const candidateText = `Item Class: Helmets
Rarity: Rare
New Crown
Royal Burgonet
Armour: 680
Item Level: 84
+112 to maximum Life
+42% to Fire Resistance
+36% to Chaos Resistance
+14% chance to Suppress Spell Damage`;

    const cur = extractItemStatsFromClipboard(currentText);
    const cand = extractItemStatsFromClipboard(candidateText);
    const res = compareItemStats(cur, cand);

    assert.equal(cur.slotHint, 'Helm');
    assert.equal(cand.life, 112);
    assert.equal(cand.chaosRes, 36);
    assert.equal(cand.suppression, 14);
    assert.equal(res.verdict, 'upgrade');
    assert.ok(res.scoreDelta > 100);
  });

  it('parses PoE 2 Spirit and Critical Damage Bonus accurately', () => {
    const poe2Amulet = `Item Class: Amulets
Rarity: Rare
Soul Choker
Solar Amulet
Item Level: 80
+48 to Spirit
+88 to maximum Life
+26% to Critical Damage Bonus`;

    const parsed = extractItemStatsFromClipboard(poe2Amulet);
    assert.equal(parsed.slotHint, 'Amulet');
    assert.equal(parsed.spirit, 48);
    assert.equal(parsed.life, 88);
    assert.equal(parsed.critMultiPct, 26);
  });

  it('matches Blight Oil / Distilled Emotion recipes regardless of selection order', () => {
    const k1 = buildAnointRecipeKey(['Golden Oil', 'Clear Oil', 'Sepia Oil']);
    const k2 = buildAnointRecipeKey(['Sepia Oil', 'Golden Oil', 'Clear Oil']);
    assert.equal(k1, k2);
  });

  it('solves 3-to-1 SSF Oil/Emotion vendor upgrades accurately', () => {
    const tiers = ['Clear Oil', 'Sepia Oil', 'Amber Oil', 'Verdant Oil'];
    // 9 Clear Oils -> 3 Sepia -> 1 Amber, plus 1 Clear left? Here 10 Clear -> 1 Clear + 3 Sepia -> 1 Clear + 1 Amber!
    const ok = checkRecipeCraftability(
      { 'clear oil': 10 },
      ['Clear Oil', 'Amber Oil'],
      tiers
    );
    assert.equal(ok.craftableDirect, false);
    assert.equal(ok.craftableWithUpgrades, true);
    assert.equal(ok.usedUpgrades, true);

    const fail = checkRecipeCraftability(
      { 'clear oil': 8 },
      ['Amber Oil'],
      tiers
    );
    assert.equal(fail.craftableWithUpgrades, false);
  });

  it('extracts Amulet Allocates enchant and ranks Best Anoints for PoE 1 & PoE 2', () => {
    const sampleSnap: any = {
      syncedAtIso: new Date().toISOString(),
      character: { name: 'TestExile', league: 'SSF', className: 'Juggernaut', level: 92, experience: 0 },
      equipped: [
        {
          id: 'am1',
          inventoryId: 'Amulet',
          x: 0,
          name: 'Test Amulet',
          baseType: 'Jade Amulet',
          typeLine: 'Jade Amulet',
          icon: '',
          frameType: 2,
          ilvl: 84,
          corrupted: false,
          sockets: [],
          socketedGems: [],
          implicitMods: [],
          explicitMods: [],
          craftedMods: [],
          enchantMods: ['Allocates Whispers of Doom'],
          fracturedMods: []
        }
      ],
      gearStats: {
        strength: 200,
        dexterity: 100,
        intelligence: 80,
        armour: 15000,
        evasion: 1000,
        energyShield: 100,
        movementSpeed: 25,
        blockChance: 10,
        lifeRegen: 100,
        incLifePct: 120,
        incArmourPct: 100
      },
      passives: { allocatedCount: 100, allocatedHashes: [101], jewelCount: 1, voidstoneCount: 2 },
      estimatedVitals: { flatLife: 700, flatEs: 0, fireRes: 100, coldRes: 100, lightningRes: 100, chaosRes: 10, suppress: 40 }
    };

    assert.equal(extractAmuletAnointName(sampleSnap), 'Whispers of Doom');

    const recipes: AnointCandidateRecipe[] = [
      { id: 101, name: 'Already Taken', stats: ['+50% to maximum Life'], recipe: ['Clear Oil', 'Clear Oil', 'Clear Oil'] },
      { id: 202, name: 'Whispers of Doom', stats: ['You can apply an additional Curse'], recipe: ['Golden Oil', 'Golden Oil', 'Golden Oil'] },
      { id: 303, name: 'Inveterate', stats: ['+15% chance to Suppress Spell Damage'], recipe: ['Opalescent Oil', 'Black Oil', 'Silver Oil'] },
      { id: 404, name: 'Heart of Oak', stats: ['8% increased maximum Life', '+20 to maximum Life'], recipe: ['Clear Oil', 'Sepia Oil', 'Amber Oil'] }
    ];

    const cfg = buildDefaultCalcConfig(sampleSnap);
    const supRanked = rankBestAnoints({ game: 'poe1', recipes, goal: 'suppression', snapshot: sampleSnap, calcConfig: cfg });
    assert.equal(supRanked[0].recipe.name, 'Inveterate');
    assert.equal(supRanked.some((r) => r.recipe.id === 101), false); // excludes allocated node

    const utilRanked = rankBestAnoints({ game: 'poe1', recipes, goal: 'utility', snapshot: sampleSnap, calcConfig: cfg });
    assert.equal(utilRanked[0].recipe.name, 'Whispers of Doom');
    assert.equal(utilRanked[0].isCurrentAmuletAnoint, true);

    const poe2Ranked = rankBestAnoints({
      game: 'poe2',
      recipes: [
        { id: 501, name: 'Spirit Node', stats: ['+30 to Spirit'], recipe: ['Distilled Ire', 'Distilled Ire', 'Distilled Guilt'] }
      ],
      goal: 'utility'
    });
    assert.equal(poe2Ranked[0].recipe.name, 'Spirit Node');
  });
});
