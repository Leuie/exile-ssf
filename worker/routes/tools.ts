// Dual-Game Tools API (/api/tools/*)
// Provides official GGG PoE 1 Blight Oil recipes & PoB2 game-client PoE 2 Distilled Emotion recipes

export interface ToolsRouteDeps {
  request: Request;
  url: URL;
  env: any;
  db?: any;
  corsHeaders: Record<string, string>;
  readVerifiedSession?: (request: Request, env: any) => Promise<{ handle: string; isAdmin: boolean } | null>;
}

export interface AnointRecipeEntry {
  id: number;
  name: string;
  icon: string;
  stats: string[];
  recipe: string[];
  isBlightOnly?: boolean;
}

const POE1_OIL_LABEL_MAP: Record<string, string> = {
  ClearOil: 'Clear Oil',
  SepiaOil: 'Sepia Oil',
  AmberOil: 'Amber Oil',
  VerdantOil: 'Verdant Oil',
  TealOil: 'Teal Oil',
  AzureOil: 'Azure Oil',
  IndigoOil: 'Indigo Oil',
  VioletOil: 'Violet Oil',
  CrimsonOil: 'Crimson Oil',
  BlackOil: 'Black Oil',
  OpalescentOil: 'Opalescent Oil',
  SilverOil: 'Silver Oil',
  GoldenOil: 'Golden Oil',
  PrismaticOil: 'Prismatic Oil',
  TaintedOil: 'Tainted Oil',
  ReflectiveOil: 'Reflective Oil'
};

const POE2_EMOTION_LABEL_MAP: Record<string, string> = {
  DistilledIre: 'Distilled Ire',
  DistilledGuilt: 'Distilled Guilt',
  DistilledGreed: 'Distilled Greed',
  DistilledParanoia: 'Distilled Paranoia',
  DistilledEnvy: 'Distilled Envy',
  DistilledDisgust: 'Distilled Disgust',
  DistilledDespair: 'Distilled Despair',
  DistilledFear: 'Distilled Fear',
  DistilledSuffering: 'Distilled Suffering',
  DistilledIsolation: 'Distilled Isolation'
};

function normalizeIngredient(raw: string, game: 'poe1' | 'poe2'): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (game === 'poe1') {
    if (POE1_OIL_LABEL_MAP[trimmed]) return POE1_OIL_LABEL_MAP[trimmed];
    return trimmed
      .replace(/Oil$/i, ' Oil')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (POE2_EMOTION_LABEL_MAP[trimmed]) return POE2_EMOTION_LABEL_MAP[trimmed];
  const spaced = trimmed
    .replace(/^Distilled/i, 'Distilled ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return /^distilled\s+/i.test(spaced) ? spaced : `Distilled ${spaced}`;
}

function extractRecipesFromTreeJson(rawTree: any, game: 'poe1' | 'poe2'): AnointRecipeEntry[] {
  const rawNodes = rawTree?.nodes || {};
  const entries: AnointRecipeEntry[] = [];
  const seenNames = new Set<string>();

  for (const [idStr, nd] of Object.entries<any>(rawNodes)) {
    if (!nd || !Array.isArray(nd.recipe) || nd.recipe.length !== 3) continue;
    const name = String(nd.name || '').trim();
    if (!name) continue;
    const recipe = nd.recipe.map((r: any) => normalizeIngredient(String(r), game)).filter(Boolean);
    if (recipe.length !== 3) continue;

    const dedupeKey = `${name.toLowerCase()}::${[...recipe].sort().join('|')}`;
    if (seenNames.has(dedupeKey)) continue;
    seenNames.add(dedupeKey);

    entries.push({
      id: Number(idStr) || entries.length + 1,
      name,
      icon: typeof nd.icon === 'string' ? nd.icon : '',
      stats: Array.isArray(nd.stats) ? nd.stats.slice(0, 6).map(String) : [],
      recipe,
      isBlightOnly: Boolean(nd.isBlighted)
    });
  }

  entries.sort((a, b) => a.name.localeCompare(b.name));
  return entries;
}

let overridesTableReady = false;

async function ensureOverridesTable(db: any): Promise<void> {
  if (overridesTableReady || !db) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS site_content_overrides (
        override_key TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_by TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`
    )
    .run();
  overridesTableReady = true;
}

export async function handleToolsRoutes(deps: ToolsRouteDeps): Promise<Response | null> {
  const { request, url, env, db, corsHeaders, readVerifiedSession } = deps;

  // GET /api/site-overrides (Public read of live admin inline content overrides)
  if (url.pathname === '/api/site-overrides' && request.method === 'GET') {
    try {
      if (!db) {
        return new Response(JSON.stringify({ status: 'ok', overrides: {} }), { headers: corsHeaders });
      }
      await ensureOverridesTable(db);
      const rows = await db.prepare('SELECT override_key, data, updated_by, updated_at FROM site_content_overrides').all();
      const overrides: Record<string, any> = {};
      for (const r of (rows.results || []) as any[]) {
        try {
          overrides[String(r.override_key)] = JSON.parse(String(r.data));
        } catch {}
      }
      return new Response(JSON.stringify({ status: 'ok', overrides }), { headers: corsHeaders });
    } catch (err: any) {
      return new Response(JSON.stringify({ status: 'error', error: err?.message || 'Failed to read overrides.' }), {
        status: 500,
        headers: corsHeaders
      });
    }
  }

  // POST /api/admin/site-overrides (Admin-only inline create/update/delete for any sitewide content)
  if (url.pathname === '/api/admin/site-overrides' && request.method === 'POST') {
    try {
      const sess = readVerifiedSession ? await readVerifiedSession(request, env) : null;
      if (!sess || !sess.isAdmin) {
        return new Response(JSON.stringify({ error: 'Administrator authentication required.' }), {
          status: 403,
          headers: corsHeaders
        });
      }
      if (!db) {
        return new Response(JSON.stringify({ error: 'Database unavailable.' }), { status: 503, headers: corsHeaders });
      }
      await ensureOverridesTable(db);
      const body: any = await request.json();
      const key = String(body?.key || '').trim();
      if (!key || key.length > 160) {
        return new Response(JSON.stringify({ error: 'Valid override key is required.' }), {
          status: 400,
          headers: corsHeaders
        });
      }
      if (body?.remove) {
        await db.prepare('DELETE FROM site_content_overrides WHERE override_key = ?').bind(key).run();
        return new Response(JSON.stringify({ status: 'ok', key, removed: true }), { headers: corsHeaders });
      }
      const serialized = JSON.stringify(body?.value ?? null);
      if (serialized.length > 200000) {
        return new Response(JSON.stringify({ error: 'Override payload too large.' }), {
          status: 413,
          headers: corsHeaders
        });
      }
      const nowIso = new Date().toISOString();
      await db
        .prepare(
          `INSERT INTO site_content_overrides (override_key, data, updated_by, updated_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(override_key) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
        )
        .bind(key, serialized, sess.handle, nowIso)
        .run();
      return new Response(JSON.stringify({ status: 'ok', key, updatedAt: nowIso }), { headers: corsHeaders });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err?.message || 'Failed to save override.' }), {
        status: 500,
        headers: corsHeaders
      });
    }
  }

  if (url.pathname === '/api/tools/anoint-recipes' && request.method === 'GET') {
    const gameParam = (url.searchParams.get('game') || 'poe1').toLowerCase() === 'poe2' ? 'poe2' : 'poe1';
    const kvKey = `tools:anoint-recipes:${gameParam}:v2`;

    if (env.EXILE_KV) {
      try {
        const cached = await env.EXILE_KV.get(kvKey);
        if (cached) {
          return new Response(cached, {
            headers: {
              ...corsHeaders,
              'Cache-Control': 'public, max-age=3600'
            }
          });
        }
      } catch {}
    }

    const ua = { 'User-Agent': 'OAuth exile-ssf/1.0 (contact: exilessf.app)' };

    try {
      let rawTree: any = null;
      let sourceLabel = '';

      if (gameParam === 'poe1') {
        const res = await fetch(
          'https://raw.githubusercontent.com/grindinggear/skilltree-export/master/data.json',
          { headers: ua }
        );
        if (res.ok) {
          rawTree = await res.json();
          sourceLabel = 'Official GGG skilltree-export (PoE 1)';
        }
      } else {
        const poe2Candidates = [
          {
            url: 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/TreeData/0_5/tree.json',
            label: 'Path of Building Community PoE 2 (0.5)'
          },
          {
            url: 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/TreeData/0_4/tree.json',
            label: 'Path of Building Community PoE 2 (0.4)'
          },
          {
            url: 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/TreeData/0_3/tree.json',
            label: 'Path of Building Community PoE 2 (0.3)'
          },
          {
            url: 'https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/TreeData/0_2/tree.json',
            label: 'Path of Building Community PoE 2 (0.2)'
          }
        ];

        for (const cand of poe2Candidates) {
          try {
            const res = await fetch(cand.url, { headers: ua });
            if (res.ok) {
              rawTree = await res.json();
              sourceLabel = cand.label;
              break;
            }
          } catch {}
        }
      }

      if (!rawTree) {
        return new Response(
          JSON.stringify({
            status: 'error',
            error: `Could not fetch upstream ${gameParam === 'poe2' ? 'PoE 2' : 'PoE 1'} passive recipe data.`
          }),
          { status: 502, headers: corsHeaders }
        );
      }

      const recipes = extractRecipesFromTreeJson(rawTree, gameParam);
      const payload = JSON.stringify({
        status: 'ok',
        game: gameParam,
        source: sourceLabel,
        count: recipes.length,
        updatedAtIso: new Date().toISOString(),
        recipes
      });

      if (env.EXILE_KV && recipes.length > 0) {
        try {
          await env.EXILE_KV.put(kvKey, payload, { expirationTtl: 86400 * 7 });
        } catch {}
      }

      return new Response(payload, {
        headers: {
          ...corsHeaders,
          'Cache-Control': 'public, max-age=3600'
        }
      });
    } catch (err: any) {
      return new Response(
        JSON.stringify({ status: 'error', error: err?.message || 'Anoint recipe load failed.' }),
        { status: 500, headers: corsHeaders }
      );
    }
  }

  return null;
}
