import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROUTE_DEFINITIONS,
  resolveTabFromLocation,
  getInitialGameFromPath,
  resolveCanonicalTab,
  getGameOverrideForTab,
  getPairedTabForGame,
  getPathForTab,
  getLabelForTab
} from '../src/config/routes.ts';
import { POE1_LEVELLING_UNIQUES, POE2_LEVELLING_UNIQUES } from '../src/data/levellingUniquesData.ts';
import { POE2_ALL_RUNES } from '../src/data/poe2RunesComplete.ts';
import { POE1_RUNEGRAFTS } from '../src/data/poe1RunegraftsComplete.ts';
import { POE1_ASCENDANCIES, POE2_ASCENDANCIES } from '../src/data/ascendancyData.ts';
import { POE1_SEASON_MECHANICS, POE2_SEASON_MECHANICS } from '../src/data/seasonMechanicsData.ts';
import { encodeBuildToShareHash, decodeBuildFromShareHash } from '../src/utils/exileSynergyBus.ts';

function assertUniqueIdsAndValidUrls(
  label: string,
  items: Array<{ id: string; name?: string; url: string }>,
  minCount: number
) {
  assert.ok(
    items.length >= minCount,
    `${label}: expected at least ${minCount} items, got ${items.length}`
  );
  const seen = new Set<string>();
  for (const item of items) {
    assert.ok(item.id && item.id.trim().length > 0, `${label}: empty id found`);
    assert.ok(!seen.has(item.id), `${label}: duplicate id "${item.id}"`);
    seen.add(item.id);
    const isRemote = typeof item.url === 'string' && /^https?:\/\//i.test(item.url);
    const isLocalAsset = typeof item.url === 'string' && item.url.startsWith('/assets/');
    assert.ok(
      isRemote || isLocalAsset,
      `${label}: invalid or missing icon/artwork URL for "${item.name || item.id}" (${item.url})`
    );
    if (isLocalAsset) {
      const diskPath = path.resolve('public', item.url.slice(1));
      assert.ok(fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0, `${label}: missing local asset ${diskPath}`);
    }
  }
}

describe('routes.ts — Centralized Route Resolution & Integrity', () => {
  it('has unique tabIds, unique canonical paths, and no alias collisions', () => {
    const tabIds = new Set<string>();
    const paths = new Set<string>();

    for (const def of ROUTE_DEFINITIONS) {
      assert.ok(def.tabId.trim().length > 0, 'Route tabId must be non-empty');
      assert.ok(!tabIds.has(def.tabId), `Duplicate route tabId: ${def.tabId}`);
      tabIds.add(def.tabId);

      assert.ok(def.path.startsWith('/'), `Route path must start with /: ${def.path}`);
      const normPath = def.path.toLowerCase();
      assert.ok(!paths.has(normPath), `Duplicate route path: ${def.path}`);
      paths.add(normPath);

      assert.ok(def.label.trim().length > 0, `Route label must be non-empty for ${def.tabId}`);

      if (def.poe2Path) {
        assert.ok(def.poe2Path.startsWith('/'), `poe2Path must start with /: ${def.poe2Path}`);
        const normP2 = def.poe2Path.toLowerCase();
        assert.ok(!paths.has(normP2), `poe2Path collides with existing path/alias: ${def.poe2Path}`);
        paths.add(normP2);
      }

      if (def.aliases) {
        for (const alias of def.aliases) {
          assert.ok(alias.startsWith('/'), `Alias must start with /: ${alias}`);
          const normAlias = alias.toLowerCase();
          assert.ok(!paths.has(normAlias), `Alias collides with existing path/alias: ${alias}`);
          paths.add(normAlias);
        }
      }

      if (def.poe2Aliases) {
        for (const alias of def.poe2Aliases) {
          assert.ok(alias.startsWith('/'), `poe2Alias must start with /: ${alias}`);
          const normAlias = alias.toLowerCase();
          assert.ok(!paths.has(normAlias), `poe2Alias collides with existing path/alias: ${alias}`);
          paths.add(normAlias);
        }
      }
    }
  });

  it('resolves every canonical path, poe2Path, and alias back to its tabId', () => {
    for (const def of ROUTE_DEFINITIONS) {
      assert.equal(resolveTabFromLocation(def.path), def.tabId);
      assert.equal(getPathForTab(def.tabId, 'poe1'), def.path);
      if (def.poe2Path) {
        assert.equal(resolveTabFromLocation(def.poe2Path), def.tabId);
        assert.equal(getPathForTab(def.tabId, 'poe2'), def.poe2Path);
        assert.equal(getInitialGameFromPath(def.poe2Path), 'poe2');
        assert.equal(getInitialGameFromPath(def.path), 'poe1');
      }
      if (def.aliases) {
        for (const alias of def.aliases) {
          assert.equal(resolveTabFromLocation(alias), def.tabId);
        }
      }
      if (def.poe2Aliases) {
        for (const alias of def.poe2Aliases) {
          assert.equal(resolveTabFromLocation(alias), def.tabId);
          assert.equal(getInitialGameFromPath(alias), 'poe2');
        }
      }
    }
  });

  it('resolves Defense, Offense, Ascendancies, Runes/Tattoos, and dynamic routes cleanly', () => {
    assert.equal(getLabelForTab('defenses', 'poe1'), 'Defense');
    assert.equal(getLabelForTab('offenses', 'poe1'), 'Offense');
    assert.equal(getLabelForTab('anoint_calculator', 'poe1'), 'Anoint Calculator');
    assert.equal(getLabelForTab('anoint_calculator', 'poe2'), 'Distilled Emotions Calculator');

    assert.equal(resolveTabFromLocation('/ascendancy1'), 'ascendancy1');
    assert.equal(resolveTabFromLocation('/ascendancy2'), 'ascendancy2');
    assert.equal(getInitialGameFromPath('/ascendancy2'), 'poe2');
    assert.equal(getInitialGameFromPath('/runes-sekhemas'), 'poe2');
    assert.equal(getGameOverrideForTab('tattoos_runegrafts'), 'poe1');
    assert.equal(getGameOverrideForTab('runes_sekhemas'), 'poe2');

    assert.equal(getPairedTabForGame('ascendancy1', 'poe2'), 'ascendancy2');
    assert.equal(getPairedTabForGame('ascendancy2', 'poe1'), 'ascendancy1');
    assert.equal(getPairedTabForGame('tattoos_runegrafts', 'poe2'), 'runes_sekhemas');
    assert.equal(getPairedTabForGame('runes_sekhemas', 'poe1'), 'tattoos_runegrafts');

    assert.equal(resolveCanonicalTab('ascendancy_picker', 'poe2'), 'ascendancy2');
    assert.equal(resolveCanonicalTab('mechanics_helper', 'poe1'), 'tattoos_runegrafts');

    assert.equal(resolveTabFromLocation('/league/poe1-330-umbra'), 'single_league');
    assert.equal(resolveTabFromLocation('/armory/Leuie/Leumie'), 'armory');
    assert.equal(resolveTabFromLocation('/exile/leuie'), 'exile_profile');
  });
});

describe('Data Integrity — Levelling Uniques, Runes, Runegrafts & Ascendancies', () => {
  it('validates all PoE 1 & PoE 2 Levelling Uniques have unique IDs and verified icon URLs', () => {
    assertUniqueIdsAndValidUrls(
      'POE1_LEVELLING_UNIQUES',
      POE1_LEVELLING_UNIQUES.map((u) => ({ id: u.id, name: u.name, url: u.icon })),
      109
    );
    assertUniqueIdsAndValidUrls(
      'POE2_LEVELLING_UNIQUES',
      POE2_LEVELLING_UNIQUES.map((u) => ({ id: u.id, name: u.name, url: u.icon })),
      64
    );
  });

  it('validates all 140 PoE 2 Runes have unique IDs, icons, and effect text', () => {
    assertUniqueIdsAndValidUrls(
      'POE2_ALL_RUNES',
      POE2_ALL_RUNES.map((r) => ({ id: r.id, name: r.name, url: r.icon })),
      140
    );
    for (const r of POE2_ALL_RUNES) {
      assert.ok(
        (r.weaponEffect && r.weaponEffect.trim().length > 0) ||
          (r.armourEffect && r.armourEffect.trim().length > 0),
        `Missing weapon/armour effect on ${r.name}`
      );
      assert.ok(Array.isArray(r.tags), `Expected tags array on ${r.name}`);
    }
  });

  it('validates all 31 PoE 1 Runegrafts have unique IDs, icons, and effects', () => {
    assertUniqueIdsAndValidUrls(
      'POE1_RUNEGRAFTS',
      POE1_RUNEGRAFTS.map((rg) => ({ id: rg.id, name: rg.name, url: rg.icon })),
      31
    );
    for (const rg of POE1_RUNEGRAFTS) {
      assert.ok(rg.effect && rg.effect.trim().length > 0, `Missing effect on ${rg.name}`);
    }
  });

  it('validates all PoE 1 (19) & PoE 2 (17) Ascendancies have unique IDs and artwork URLs', () => {
    assertUniqueIdsAndValidUrls(
      'POE1_ASCENDANCIES',
      POE1_ASCENDANCIES.map((a) => ({ id: a.id, name: a.name, url: a.artworkUrl })),
      19
    );
    assertUniqueIdsAndValidUrls(
      'POE2_ASCENDANCIES',
      POE2_ASCENDANCIES.map((a) => ({ id: a.id, name: a.name, url: a.artworkUrl })),
      17
    );
  });

  it('validates official PoE 2 Atlas Tree JSON graph, reachability, and all WebP art assets on disk', () => {
    const jsonPath = path.resolve('public/data/poe2-atlastree.json');
    assert.ok(fs.existsSync(jsonPath), 'public/data/poe2-atlastree.json must exist');
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.ok(Array.isArray(data.treeOrder) && data.treeOrder.length >= 8, 'Expected at least 8 PoE 2 Atlas trees');

    const assertAssetExists = (relUrl: string, label: string) => {
      assert.ok(relUrl && relUrl.startsWith('/assets/poe2-atlas/'), `${label}: expected /assets/poe2-atlas/ URL, got "${relUrl}"`);
      const diskPath = path.resolve('public', relUrl.slice(1));
      assert.ok(fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0, `${label}: missing art file ${diskPath}`);
    };

    assertAssetExists(data.art.background, 'Atlas background');
    assertAssetExists(data.art.frames.small.active, 'Small active frame');
    assertAssetExists(data.art.frames.notable.active, 'Notable active frame');
    assertAssetExists(data.art.frames.keystone.active, 'Keystone active frame');
    assertAssetExists(data.art.groupBg.large, 'Large group backdrop');

    for (const key of data.treeOrder) {
      const tree = data.trees[key];
      assert.ok(tree, `Missing tree payload for ${key}`);
      assert.ok(tree.nodes.length >= 20, `${key}: expected >= 20 nodes, got ${tree.nodes.length}`);
      assert.ok(tree.edges.length >= 20, `${key}: expected >= 20 edges, got ${tree.edges.length}`);
      assertAssetExists(tree.emblem, `${key} emblem`);
      assertAssetExists(tree.bgArt, `${key} bgArt`);

      // Verify reachability of all non-mastery nodes from rootIds
      const adj = new Map<number, number[]>();
      for (const [a, b] of tree.edges) {
        if (!adj.has(a)) adj.set(a, []);
        if (!adj.has(b)) adj.set(b, []);
        adj.get(a)!.push(b);
        adj.get(b)!.push(a);
      }
      const vis = new Set<number>(tree.rootIds);
      const q = [...tree.rootIds];
      while (q.length) {
        const cur = q.shift()!;
        for (const nxt of adj.get(cur) || []) {
          if (!vis.has(nxt)) {
            vis.add(nxt);
            q.push(nxt);
          }
        }
      }
      for (const nd of tree.nodes) {
        const [id, , , kind, , , iconUrl] = nd;
        if (kind !== 4) {
          assert.ok(vis.has(id), `${key}: node ${id} is not reachable from rootIds`);
        }
        if (iconUrl) {
          assertAssetExists(iconUrl, `${key} node ${id} icon`);
        }
      }
    }
  });

  it('validates official PoE 2 Passive Tree JSON (5,152+ nodes) and PoE 2 Game Data JSON', () => {
    const ptPath = path.resolve('public/data/poe2-passivetree.json');
    assert.ok(fs.existsSync(ptPath), 'public/data/poe2-passivetree.json must exist');
    const pt = JSON.parse(fs.readFileSync(ptPath, 'utf8'));
    assert.ok(Array.isArray(pt.nodes) && pt.nodes.length >= 4500, `Expected >= 4500 PoE 2 passive nodes, got ${pt.nodes?.length}`);
    assert.ok(Array.isArray(pt.edges) && pt.edges.length >= 5000, `Expected >= 5000 PoE 2 passive edges, got ${pt.edges?.length}`);
    // Verify no cross-map stray edges > 400 units exist
    const pById = new Map<number, any>(pt.nodes.map((n: any) => [n[0], n]));
    for (const [a, b] of pt.edges) {
      const na = pById.get(a);
      const nb = pById.get(b);
      assert.ok(na && nb, `Edge references missing node ${a}-${b}`);
      assert.equal(na[10], nb[10], `Cross-ascendancy edge found between ${a} (${na[10]}) and ${b} (${nb[10]})`);
      assert.ok(Math.hypot(na[1] - nb[1], na[2] - nb[2]) <= 400, `Stray long edge found between ${a} and ${b}`);
    }
    for (const cls of ['Monk', 'Sorceress', 'Witch', 'Ranger', 'Mercenary', 'Warrior', 'Huntress', 'Druid']) {
      assert.ok(typeof pt.classStarts?.[cls] === 'number', `Missing classStart for ${cls}`);
    }

    const gdPath = path.resolve('public/data/poe2-game-data.json');
    assert.ok(fs.existsSync(gdPath), 'public/data/poe2-game-data.json must exist');
    const gd = JSON.parse(fs.readFileSync(gdPath, 'utf8'));
    assert.ok(gd.emotionRecipes.length >= 800, `Expected >= 800 emotion recipes, got ${gd.emotionRecipes.length}`);
    const recipesWithIcons = gd.emotionRecipes.filter((r: any) => typeof r.icon === 'string' && r.icon.startsWith('/assets/poe2-passive/'));
    assert.ok(recipesWithIcons.length >= 850, `Expected >= 850 emotion recipes with local WebP notable artwork, got ${recipesWithIcons.length}`);
    assert.ok(gd.gems.length >= 1000, `Expected >= 1000 PoE 2 gems, got ${gd.gems.length}`);
    assert.ok(gd.ultimatumModifiers.length >= 100, `Expected >= 100 Trial of Chaos modifiers, got ${gd.ultimatumModifiers.length}`);
    assert.ok(gd.omens.length >= 40, `Expected >= 40 Ritual Omens, got ${gd.omens.length}`);
    assert.ok(gd.endgameBiomes.length >= 10, `Expected >= 10 Endgame Biomes, got ${gd.endgameBiomes.length}`);
    assert.ok(gd.precursorTablets.length >= 6, `Expected >= 6 Precursor Tablets, got ${gd.precursorTablets.length}`);
    assert.ok(Object.keys(gd.campaignZonesByAct).length >= 5, 'Expected >= 5 PoE 2 Campaign Acts');
  });

  it('round-trips Build Planner share links cleanly while stripping huge base64 images', () => {
    const sample = {
      name: 'Spark Archmage SSF',
      game: 'poe2',
      className: 'Sorceress',
      ascendancy: 'Stormweaver',
      customAvatarUrl: 'data:image/png;base64,HUGE_INLINE_DATA',
      customBannerUrl: 'https://i.imgur.com/abc1234.png',
      activeStageId: 'midgame',
      loadouts: {
        midgame: {
          paperdoll: { Weapon: { name: 'Spark Wand', baseType: 'Attuned Wand', rarity: 'Rare', mods: '+4 Lightning', notes: '' } },
          gemGroups: [{ id: 'g1', label: 'Main', kind: 'active', gems: ['Spark', 'Arcane Tempo'], notes: '' }]
        }
      }
    };
    const hash = encodeBuildToShareHash(sample);
    assert.ok(hash.startsWith('#share-build='), 'Share hash must start with #share-build=');
    const decoded = decodeBuildFromShareHash(hash);
    assert.ok(decoded, 'Decoded shared build should not be null');
    assert.equal(decoded?.name, 'Spark Archmage SSF');
    assert.equal(decoded?.customAvatarUrl, '', 'Inline data: URLs should be stripped from share links');
    assert.equal(decoded?.customBannerUrl, 'https://i.imgur.com/abc1234.png', 'External image URLs should be preserved');
    assert.equal(decoded?.loadouts?.midgame?.paperdoll?.Weapon?.name, 'Spark Wand');
  });

  it('validates PoE 1 & PoE 2 Season Mechanics encyclopedia entries and routes', () => {
    assert.equal(resolveTabFromLocation('/season-mechanics1'), 'season_mechanics');
    assert.equal(resolveTabFromLocation('/season-mechanics2'), 'season_mechanics');
    assert.ok(POE1_SEASON_MECHANICS.length >= 18, `Expected >= 18 PoE 1 season mechanics, got ${POE1_SEASON_MECHANICS.length}`);
    assert.ok(POE2_SEASON_MECHANICS.length >= 12, `Expected >= 12 PoE 2 season mechanics, got ${POE2_SEASON_MECHANICS.length}`);
    const seen = new Set<string>();
    for (const s of [...POE1_SEASON_MECHANICS, ...POE2_SEASON_MECHANICS]) {
      assert.ok(!seen.has(s.id), `Duplicate season mechanic id: ${s.id}`);
      seen.add(s.id);
      assert.ok(s.name.trim() && s.shortDesc.trim() && s.overview.trim(), `Missing text on ${s.id}`);
    }
  });
});
