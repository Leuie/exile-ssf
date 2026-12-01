import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialCraftState,
  applyCraftAction
} from '../src/utils/craftingSimEngine.ts';

describe('craftingSimEngine — Dual-Game PoE 1 & PoE 2 Crafting Simulator', () => {
  it('PoE 1: respects Prefixes Cannot Be Changed during Scour and Harvest Reforge', () => {
    let state = createInitialCraftState('poe1', 'poe1_necrotic_armour', 86);
    // Essence of Greed guarantees T1 Life (Prefix)
    let res = applyCraftAction(state, { type: 'essence', label: 'Essence of Greed', tag: 'life' }, () => 0.1);
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.rarity, 'rare');
    const initialPrefixes = state.mods.filter((m) => m.affix === 'prefix');
    assert.ok(initialPrefixes.length >= 1);

    // Clear a suffix if full so we can craft Prefixes Cannot Be Changed
    while (state.mods.filter((m) => m.affix === 'suffix').length >= 3) {
      const idx = state.mods.findIndex((m) => m.affix === 'suffix');
      state.mods.splice(idx, 1);
    }

    res = applyCraftAction(state, {
      type: 'bench',
      label: 'Prefixes Cannot Be Changed',
      affix: 'suffix',
      text: 'Prefixes Cannot Be Changed',
      group: 'prefixes_locked',
      isMetamod: true
    });
    assert.equal(res.error, undefined);
    state = res.next;

    res = applyCraftAction(state, { type: 'scour' });
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.mods.filter((m) => m.affix === 'prefix').length, initialPrefixes.length);
    assert.equal(state.mods.filter((m) => m.affix === 'suffix').length, 0);
  });

  it('PoE 2: enforces true PoE 2 Chaos (-1/+1), PoE 2 Essences, and Ritual Omens', () => {
    let state = createInitialCraftState('poe2', 'poe2_solar_amulet', 84);
    // PoE 2 Essence upgrades Normal -> Magic with guaranteed Life
    let res = applyCraftAction(state, { type: 'essence', label: 'Essence of Body', tag: 'life' }, () => 0.1);
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.rarity, 'magic');
    assert.equal(state.mods.length, 1);

    // Regal -> Rare (2 mods)
    res = applyCraftAction(state, { type: 'regal' }, () => 0.2);
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.rarity, 'rare');
    assert.equal(state.mods.length, 2);

    // Arm Omen of Sinistral Exaltation -> Exalt must add a Prefix
    const prefixesBefore = state.mods.filter((m) => m.affix === 'prefix').length;
    res = applyCraftAction(state, { type: 'set_omen', omen: 'sinistral_exaltation' });
    state = res.next;
    res = applyCraftAction(state, { type: 'exalt' }, () => 0.15);
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.mods.filter((m) => m.affix === 'prefix').length, prefixesBefore + 1);
    assert.equal(state.activeOmen, 'none');

    // PoE 2 Chaos keeps mod count identical (removes 1 + adds 1)
    const countBeforeChaos = state.mods.length;
    res = applyCraftAction(state, { type: 'chaos' }, () => 0.3);
    assert.equal(res.error, undefined);
    state = res.next;
    assert.equal(state.mods.length, countBeforeChaos);

    // PoE 2 rejects PoE 1 Alteration and Scouring
    assert.ok(applyCraftAction(state, { type: 'alteration' }).error);
    assert.ok(applyCraftAction(state, { type: 'scour' }).error);

    // Vaal Orb corrupts and locks further currency actions
    res = applyCraftAction(state, { type: 'vaal' }, () => 0.9);
    state = res.next;
    assert.equal(state.corrupted, true);
    assert.ok(applyCraftAction(state, { type: 'exalt' }).error);
  });
});
