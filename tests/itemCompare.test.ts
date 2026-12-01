import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractItemStatsFromClipboard,
  compareItemStats,
  buildAnointRecipeKey,
  checkRecipeCraftability
} from '../src/utils/itemCompareEngine.ts';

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
});
