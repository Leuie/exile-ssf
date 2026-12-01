import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Search,
  ListChecks,
  Share2,
  Upload,
  Loader2,
  X,
  Trash2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

// [id, x, y, kind (0=small,1=notable,2=keystone,4=mastery,5=rootStart), name, stats, iconUrl, groupId, orbit, angleRad]
export type Poe2AtlasNodeTuple = [
  number,
  number,
  number,
  number,
  string,
  string[],
  string,
  number,
  number,
  number
];

export interface Poe2AtlasFrameSet {
  normal: string;
  canAllocate: string;
  active: string;
}

export interface Poe2AtlasTreeData {
  key: string;
  label: string;
  rootId: number;
  rootIds: number[];
  maxPoints: number;
  accent: string;
  emblem: string;
  bgArt: string;
  bgOffset: [number, number];
  nodes: Poe2AtlasNodeTuple[];
  edges: Array<[number, number, number]>;
  groups: Record<string, [number, number, number]>;
}

export interface Poe2AtlasGraphPayload {
  version: string;
  generatedAt: string;
  orbitRadii: number[];
  art: {
    background: string;
    frames: {
      small: Poe2AtlasFrameSet;
      notable: Poe2AtlasFrameSet;
      keystone: Poe2AtlasFrameSet;
      genesisSmall: Poe2AtlasFrameSet;
      genesisNotable: Poe2AtlasFrameSet;
    };
    groupBg: {
      small: string;
      medium: string;
      large: string;
    };
  };
  treeOrder: string[];
  trees: Record<string, Poe2AtlasTreeData>;
}

interface ParsedNode {
  id: number;
  x: number;
  y: number;
  kind: number;
  name: string;
  stats: string[];
  icon: string;
  groupId: number;
  orbit: number;
  angle: number;
  searchBlob: string;
}

export interface Poe2AtlasCanvasProps {
  allocatedByTree: Record<string, number[]>;
  onChangeAllocated: (treeKey: string, nextNodeIds: number[]) => void;
  onImportAllTrees?: (nextAll: Record<string, number[]>) => void;
}

let cachedPoe2Graph: Poe2AtlasGraphPayload | null = null;
let inflightPoe2Graph: Promise<Poe2AtlasGraphPayload | null> | null = null;
const imageCache = new Map<string, HTMLImageElement>();

async function loadPoe2AtlasGraph(): Promise<Poe2AtlasGraphPayload | null> {
  if (cachedPoe2Graph) return cachedPoe2Graph;
  if (inflightPoe2Graph) return inflightPoe2Graph;
  inflightPoe2Graph = fetch('/data/poe2-atlastree.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && d.trees && Array.isArray(d.treeOrder)) {
        cachedPoe2Graph = d as Poe2AtlasGraphPayload;
        return cachedPoe2Graph;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflightPoe2Graph = null;
    });
  return inflightPoe2Graph;
}

function getOrLoadImg(url: string, onLoaded: () => void): HTMLImageElement | null {
  if (!url) return null;
  const existing = imageCache.get(url);
  if (existing) {
    if (existing.complete && existing.naturalWidth > 0) return existing;
    return null;
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => onLoaded();
  img.src = url;
  imageCache.set(url, img);
  return null;
}

const KIND_LABELS: Record<number, string> = {
  0: 'Atlas Passive',
  1: 'Atlas Notable',
  2: 'Atlas Keystone',
  4: 'Mastery Emblem',
  5: 'Tree Origin'
};

// Base world radii for PoE 2 Atlas nodes (/10 world scale)
function getNodeWorldRadius(kind: number): number {
  if (kind === 5) return 11;
  if (kind === 2) return 9.8;
  if (kind === 1) return 8.2;
  if (kind === 4) return 13.5;
  return 5.4;
}

function encodeAllTreesCode(allocatedByTree: Record<string, number[]>): string {
  try {
    const compact: Record<string, number[]> = {};
    for (const [k, ids] of Object.entries(allocatedByTree)) {
      if (Array.isArray(ids) && ids.length > 0) compact[k] = ids;
    }
    const json = JSON.stringify({ v: 2, t: compact });
    return btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return '';
  }
}

function decodeAllTreesCode(raw: string): Record<string, number[]> | null {
  try {
    const cleaned = raw.trim().replace(/-/g, '+').replace(/_/g, '/');
    const pad = cleaned.length % 4 ? '='.repeat(4 - (cleaned.length % 4)) : '';
    const parsed = JSON.parse(decodeURIComponent(escape(atob(cleaned + pad))));
    if (parsed?.t && typeof parsed.t === 'object') {
      const out: Record<string, number[]> = {};
      for (const [k, v] of Object.entries(parsed.t)) {
        if (Array.isArray(v)) out[k] = v.map(Number).filter(Number.isFinite);
      }
      return out;
    }
    return null;
  } catch {
    return null;
  }
}

function aggregateStatLines(lines: string[]): string[] {
  const numericTotals = new Map<string, { sum: number; sample: string; prefix: string; suffix: string; signed: boolean }>();
  const plainCounts = new Map<string, number>();

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(.*?)([+-]?\d+(?:\.\d+)?)(%?.*)$/);
    if (m) {
      const prefix = m[1];
      const num = parseFloat(m[2]);
      const suffix = m[3];
      const signed = m[2].startsWith('+') || m[2].startsWith('-');
      const key = `${prefix}###${suffix}`.toLowerCase();
      const prev = numericTotals.get(key);
      if (prev) {
        prev.sum = Number((prev.sum + num).toFixed(2));
      } else {
        numericTotals.set(key, { sum: num, sample: line, prefix, suffix, signed });
      }
    } else {
      plainCounts.set(line, (plainCounts.get(line) || 0) + 1);
    }
  }

  const out: string[] = [];
  for (const entry of numericTotals.values()) {
    const numStr = entry.signed && entry.sum >= 0 ? `+${entry.sum}` : `${entry.sum}`;
    out.push(`${entry.prefix}${numStr}${entry.suffix}`);
  }
  for (const [line, cnt] of plainCounts.entries()) {
    out.push(cnt > 1 ? `${line} (×${cnt})` : line);
  }
  return out.sort((a, b) => a.localeCompare(b));
}

export const Poe2AtlasCanvas: React.FC<Poe2AtlasCanvasProps> = ({
  allocatedByTree,
  onChangeAllocated,
  onImportAllTrees
}) => {
  const [graph, setGraph] = useState<Poe2AtlasGraphPayload | null>(cachedPoe2Graph);
  const [loading, setLoading] = useState<boolean>(!cachedPoe2Graph);
  const [activeTreeKey, setActiveTreeKey] = useState<string>('atlas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showStatsDrawer, setShowStatsDrawer] = useState<boolean>(false);
  const [statsScope, setStatsScope] = useState<'active' | 'all'>('active');
  const [showImportBox, setShowImportBox] = useState<boolean>(false);
  const [importText, setImportText] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<{
    node: ParsedNode;
    screenX: number;
    screenY: number;
  } | null>(null);
  const [imgTick, setImgTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef({ x: 0, y: 0, zoom: 1 });
  const dragRef = useRef<{ active: boolean; moved: boolean; startX: number; startY: number; camX: number; camY: number }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    camX: 0,
    camY: 0
  });
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const rafTickRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2800);
  }, []);

  const bumpImageRedraw = useCallback(() => {
    if (rafTickRef.current !== null) return;
    rafTickRef.current = window.requestAnimationFrame(() => {
      rafTickRef.current = null;
      setImgTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPoe2AtlasGraph().then((data) => {
      if (!cancelled) {
        setGraph(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeTree: Poe2AtlasTreeData | null = useMemo(() => {
    if (!graph) return null;
    return graph.trees[activeTreeKey] || graph.trees.atlas || null;
  }, [graph, activeTreeKey]);

  const parsedNodes = useMemo<ParsedNode[]>(() => {
    if (!activeTree) return [];
    return activeTree.nodes.map((t) => ({
      id: t[0],
      x: t[1],
      y: t[2],
      kind: t[3],
      name: t[4],
      stats: t[5],
      icon: t[6],
      groupId: t[7],
      orbit: t[8],
      angle: t[9],
      searchBlob: `${t[4]} ${t[5].join(' ')}`.toLowerCase()
    }));
  }, [activeTree]);

  const nodeById = useMemo(() => {
    const m = new Map<number, ParsedNode>();
    for (const n of parsedNodes) m.set(n.id, n);
    return m;
  }, [parsedNodes]);

  const adjacency = useMemo(() => {
    const m = new Map<number, number[]>();
    if (!activeTree) return m;
    for (const [a, b] of activeTree.edges) {
      if (!m.has(a)) m.set(a, []);
      if (!m.has(b)) m.set(b, []);
      m.get(a)!.push(b);
      m.get(b)!.push(a);
    }
    return m;
  }, [activeTree]);

  const rootSet = useMemo(() => {
    return new Set<number>(activeTree?.rootIds || (activeTree ? [activeTree.rootId] : []));
  }, [activeTree]);

  const allocatedSet = useMemo(() => {
    const ids = allocatedByTree[activeTreeKey] || [];
    const s = new Set<number>(ids.filter((id) => nodeById.has(id) && !rootSet.has(id)));
    return s;
  }, [allocatedByTree, activeTreeKey, nodeById, rootSet]);

  // Nodes considered "connected anchor" = all tree roots + all currently allocated nodes
  const connectedAnchors = useMemo(() => {
    const s = new Set<number>(rootSet);
    for (const id of allocatedSet) s.add(id);
    return s;
  }, [rootSet, allocatedSet]);

  // Can-allocate neighbors (directly adjacent to an anchor, not yet allocated, not mastery decor)
  const canAllocateSet = useMemo(() => {
    const s = new Set<number>();
    for (const id of connectedAnchors) {
      for (const nxt of adjacency.get(id) || []) {
        const nd = nodeById.get(nxt);
        if (nd && nd.kind !== 4 && !connectedAnchors.has(nxt)) {
          s.add(nxt);
        }
      }
    }
    return s;
  }, [connectedAnchors, adjacency, nodeById]);

  // Shortest path BFS from connectedAnchors -> targetId (returns list of newly added node IDs)
  const computeShortestPathTo = useCallback(
    (targetId: number): number[] => {
      if (connectedAnchors.has(targetId)) return [];
      const nd = nodeById.get(targetId);
      if (!nd || nd.kind === 4) return [];

      const parent = new Map<number, number>();
      const visited = new Set<number>(connectedAnchors);
      const queue: number[] = [...connectedAnchors];

      while (queue.length > 0) {
        const cur = queue.shift()!;
        for (const nxt of adjacency.get(cur) || []) {
          if (visited.has(nxt)) continue;
          const nxtNode = nodeById.get(nxt);
          if (!nxtNode || nxtNode.kind === 4) continue;
          visited.add(nxt);
          parent.set(nxt, cur);
          if (nxt === targetId) {
            const path: number[] = [];
            let p: number | undefined = targetId;
            while (p !== undefined && !connectedAnchors.has(p)) {
              path.push(p);
              p = parent.get(p);
            }
            return path.reverse();
          }
          queue.push(nxt);
        }
      }
      return [];
    },
    [connectedAnchors, adjacency, nodeById]
  );

  // Orphan-safe refund: remove targetId and any allocated node no longer reachable from roots
  const computeAfterRefund = useCallback(
    (targetId: number): number[] => {
      if (!allocatedSet.has(targetId)) return [...allocatedSet];
      const remaining = new Set<number>(allocatedSet);
      remaining.delete(targetId);

      const reachable = new Set<number>(rootSet);
      const queue: number[] = [...rootSet];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        for (const nxt of adjacency.get(cur) || []) {
          if (!reachable.has(nxt) && remaining.has(nxt)) {
            reachable.add(nxt);
            queue.push(nxt);
          }
        }
      }
      return [...remaining].filter((id) => reachable.has(id));
    },
    [allocatedSet, rootSet, adjacency]
  );

  const hoverPreviewPath = useMemo(() => {
    if (!hoveredNode) return new Set<number>();
    const nd = hoveredNode.node;
    if (nd.kind === 4 || nd.kind === 5 || allocatedSet.has(nd.id)) return new Set<number>();
    return new Set<number>(computeShortestPathTo(nd.id));
  }, [hoveredNode, allocatedSet, computeShortestPathTo]);

  // Cross-tree search match counts
  const searchMatchesByTree = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const counts: Record<string, number> = {};
    if (!q || !graph) return counts;
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const [k, t] of Object.entries(graph.trees)) {
      let c = 0;
      for (const nd of t.nodes) {
        if (nd[3] === 4 || nd[3] === 5) continue;
        const hay = `${nd[4]} ${nd[5].join(' ')}`.toLowerCase();
        if (tokens.every((tok) => hay.includes(tok))) c++;
      }
      counts[k] = c;
    }
    return counts;
  }, [graph, searchQuery]);

  const activeSearchMatchIds = useMemo(() => {
    const s = new Set<number>();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return s;
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const nd of parsedNodes) {
      if (nd.kind === 4 || nd.kind === 5) continue;
      if (tokens.every((tok) => nd.searchBlob.includes(tok))) {
        s.add(nd.id);
      }
    }
    return s;
  }, [parsedNodes, searchQuery]);

  // Fit camera cleanly to the active tree's bounding box
  const fitCameraToTree = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || parsedNodes.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 320);
    const h = Math.max(rect.height, 320);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of parsedNodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }
    const spanX = Math.max(maxX - minX + 90, 120);
    const spanY = Math.max(maxY - minY + 90, 120);
    const zoom = Math.min((w * 0.88) / spanX, (h * 0.88) / spanY, 2.2);
    cameraRef.current = {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      zoom: Math.max(zoom, 0.25)
    };
    setImgTick((t) => t + 1);
  }, [parsedNodes]);

  useEffect(() => {
    fitCameraToTree();
  }, [activeTreeKey, fitCameraToTree, isFullscreen]);

  // Non-passive wheel zoom so the page never scrolls while zooming the Atlas canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const cam = cameraRef.current;
      const worldBeforeX = cam.x + (sx - rect.width / 2) / cam.zoom;
      const worldBeforeY = cam.y + (sy - rect.height / 2) / cam.zoom;

      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      const nextZoom = Math.min(Math.max(cam.zoom * factor, 0.22), 5.5);
      cameraRef.current = {
        x: worldBeforeX - (sx - rect.width / 2) / nextZoom,
        y: worldBeforeY - (sy - rect.height / 2) / nextZoom,
        zoom: nextZoom
      };
      setImgTick((t) => t + 1);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [loading]);

  // Aggregated stats list
  const aggregatedStats = useMemo(() => {
    if (!graph) return [];
    const lines: string[] = [];
    const keys = statsScope === 'active' ? [activeTreeKey] : graph.treeOrder;
    for (const k of keys) {
      const t = graph.trees[k];
      if (!t) continue;
      const alloc = new Set(allocatedByTree[k] || []);
      for (const nd of t.nodes) {
        if (alloc.has(nd[0])) {
          lines.push(...nd[5]);
        }
      }
    }
    return aggregateStatLines(lines);
  }, [graph, statsScope, activeTreeKey, allocatedByTree]);

  // Render the full official-art HTML5 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !graph || !activeTree) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(Math.floor(rect.width), 1);
    const height = Math.max(Math.floor(rect.height), 1);
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Base obsidian background + tiled official GGG atlaspassivebackground.webp
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, width, height);

    const bgTile = getOrLoadImg(graph.art.background, bumpImageRedraw);
    if (bgTile) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      const pattern = ctx.createPattern(bgTile, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }

    // Subtle radial atmospheric tint matched to active tree accent
    const radGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    radGrad.addColorStop(0, `${activeTree.accent}18`);
    radGrad.addColorStop(0.65, 'rgba(7, 10, 18, 0.25)');
    radGrad.addColorStop(1, 'rgba(4, 6, 12, 0.82)');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, width, height);

    const cam = cameraRef.current;
    ctx.translate(width / 2, height / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // 2. Official Full-Art Subtree Illustration behind the tree origin
    const rootNode = nodeById.get(activeTree.rootId);
    if (activeTree.bgArt && rootNode) {
      const bgImg = getOrLoadImg(activeTree.bgArt, bumpImageRedraw);
      if (bgImg) {
        const scale = activeTree.key === 'atlas' ? 0.34 : 0.32;
        const drawW = bgImg.naturalWidth * scale;
        const drawH = bgImg.naturalHeight * scale;
        const cx = rootNode.x + (activeTree.bgOffset?.[0] || 0);
        const cy = rootNode.y + (activeTree.bgOffset?.[1] || 0);
        ctx.save();
        ctx.globalAlpha = activeTree.key === 'atlas' ? 0.45 : 0.55;
        ctx.drawImage(bgImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
        ctx.restore();
      }
    }

    // 3. Official Group Wheel Backdrops
    const gBgSmall = getOrLoadImg(graph.art.groupBg.small, bumpImageRedraw);
    const gBgMed = getOrLoadImg(graph.art.groupBg.medium, bumpImageRedraw);
    const gBgLarge = getOrLoadImg(graph.art.groupBg.large, bumpImageRedraw);

    for (const [gx, gy, count] of Object.values(activeTree.groups)) {
      if (count < 3) continue;
      const img = count >= 8 ? gBgLarge : count >= 5 ? gBgMed : gBgSmall;
      if (!img) continue;
      const drawScale = 0.24;
      const dw = img.naturalWidth * drawScale;
      const dh = img.naturalHeight * drawScale;
      ctx.save();
      ctx.globalAlpha = 0.38;
      ctx.drawImage(img, gx - dw / 2, gy - dh / 2, dw, dh);
      ctx.restore();
    }

    // 4. Official Curved Orbit Arcs & Straight Connections
    const orbitRadii = graph.orbitRadii || [0, 8, 16, 34, 49, 66, 85, 25, 108, 132];
    const drawEdge = (
      a: ParsedNode,
      b: ParsedNode,
      strokeStyle: string,
      lineWidth: number,
      dashed = false
    ) => {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([4, 3]);

      ctx.beginPath();
      const sameOrbit =
        a.groupId === b.groupId && a.orbit === b.orbit && a.orbit > 0 && activeTree.groups[String(a.groupId)];
      if (sameOrbit) {
        const [gx, gy] = activeTree.groups[String(a.groupId)];
        const radius = orbitRadii[a.orbit] || Math.hypot(a.x - gx, a.y - gy);
        const startA = Math.atan2(a.y - gy, a.x - gx);
        const endA = Math.atan2(b.y - gy, b.x - gx);
        let diff = endA - startA;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ctx.arc(gx, gy, radius, startA, startA + diff, diff < 0);
      } else {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();
    };

    for (const [idA, idB] of activeTree.edges) {
      const a = nodeById.get(idA);
      const b = nodeById.get(idB);
      if (!a || !b) continue;

      const aAlloc = connectedAnchors.has(idA);
      const bAlloc = connectedAnchors.has(idB);
      const aPrev = hoverPreviewPath.has(idA) || aAlloc;
      const bPrev = hoverPreviewPath.has(idB) || bAlloc;

      if (aAlloc && bAlloc) {
        drawEdge(a, b, 'rgba(245, 193, 108, 0.32)', 5.6);
        drawEdge(a, b, '#f5c16c', 2.4);
      } else if (hoverPreviewPath.size > 0 && aPrev && bPrev && (hoverPreviewPath.has(idA) || hoverPreviewPath.has(idB))) {
        drawEdge(a, b, 'rgba(56, 189, 248, 0.32)', 5.2);
        drawEdge(a, b, '#38bdf8', 2.2, true);
      } else if (aAlloc || bAlloc) {
        drawEdge(a, b, 'rgba(180, 152, 108, 0.72)', 1.9);
      } else {
        drawEdge(a, b, 'rgba(110, 100, 86, 0.5)', 1.5);
      }
    }

    // 5. Mastery Center Decor Icons (kind === 4)
    for (const nd of parsedNodes) {
      if (nd.kind !== 4 || !nd.icon) continue;
      const mImg = getOrLoadImg(nd.icon, bumpImageRedraw);
      if (!mImg) continue;
      const r = getNodeWorldRadius(4);
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(mImg, nd.x - r, nd.y - r, r * 2, r * 2);
      ctx.restore();
    }

    // 6. Interactive Nodes (Small, Notable, Keystone, Root Emblem)
    const isGenesis = activeTree.key === 'genesis';
    const smallFrames = isGenesis ? graph.art.frames.genesisSmall : graph.art.frames.small;
    const notableFrames = isGenesis ? graph.art.frames.genesisNotable : graph.art.frames.notable;
    const keystoneFrames = graph.art.frames.keystone;

    for (const nd of parsedNodes) {
      if (nd.kind === 4) continue;
      const r = getNodeWorldRadius(nd.kind);
      const isRoot = nd.kind === 5;
      const isAlloc = allocatedSet.has(nd.id) || isRoot;
      const isCanAlloc = canAllocateSet.has(nd.id);
      const isPreview = hoverPreviewPath.has(nd.id);
      const isHovered = hoveredNode?.node.id === nd.id;
      const isSearchMatch = activeSearchMatchIds.has(nd.id);

      // Search match halo
      if (isSearchMatch) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r + 5.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#fbbf24';
        ctx.stroke();
        ctx.restore();
      }

      // Hover or path preview outer ring
      if (isHovered || isPreview) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r + 3.4, 0, Math.PI * 2);
        ctx.strokeStyle = isHovered ? '#38bdf8' : 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      if (isRoot) {
        // Official circular starting emblem crest!
        const embImg = getOrLoadImg(activeTree.emblem, bumpImageRedraw);
        ctx.save();
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#0c101b';
        ctx.fill();
        if (embImg) {
          ctx.drawImage(embImg, nd.x - r * 1.45, nd.y - r * 1.45, r * 2.9, r * 2.9);
        } else {
          ctx.strokeStyle = activeTree.accent;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        ctx.restore();
        continue;
      }

      // Node dark backing circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isAlloc ? '#1a140a' : '#0b0e17';
      ctx.fill();

      // Circular-clipped official GGG node icon
      const iconImg = nd.icon ? getOrLoadImg(nd.icon, bumpImageRedraw) : null;
      if (iconImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r * 0.92, 0, Math.PI * 2);
        ctx.clip();
        if (!isAlloc && !isHovered && !isPreview) {
          ctx.globalAlpha = isCanAlloc ? 0.78 : 0.48;
        }
        ctx.drawImage(iconImg, nd.x - r, nd.y - r, r * 2, r * 2);
        ctx.restore();
      }

      // Official GGG ornate frame sprite
      const frameSet =
        nd.kind === 2 ? keystoneFrames : nd.kind === 1 ? notableFrames : smallFrames;
      const frameUrl = isAlloc
        ? frameSet.active
        : isCanAlloc || isPreview
        ? frameSet.canAllocate
        : frameSet.normal;
      const frameImg = getOrLoadImg(frameUrl, bumpImageRedraw);

      if (frameImg) {
        const frameScale = nd.kind === 2 ? 2.85 : nd.kind === 1 ? 2.75 : 2.65;
        ctx.drawImage(
          frameImg,
          nd.x - (r * frameScale) / 2,
          nd.y - (r * frameScale) / 2,
          r * frameScale,
          r * frameScale
        );
      } else {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = isAlloc ? '#f5c16c' : isCanAlloc ? '#94a3b8' : '#475569';
        ctx.lineWidth = nd.kind === 2 ? 2.4 : nd.kind === 1 ? 1.8 : 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }, [
    graph,
    activeTree,
    parsedNodes,
    nodeById,
    connectedAnchors,
    allocatedSet,
    canAllocateSet,
    hoverPreviewPath,
    hoveredNode,
    activeSearchMatchIds,
    imgTick,
    bumpImageRedraw
  ]);

  // Screen -> World hit test
  const hitTestNode = useCallback(
    (clientX: number, clientY: number): { node: ParsedNode; screenX: number; screenY: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const cam = cameraRef.current;
      const wx = cam.x + (sx - rect.width / 2) / cam.zoom;
      const wy = cam.y + (sy - rect.height / 2) / cam.zoom;

      let best: ParsedNode | null = null;
      let bestDist = Infinity;
      for (const nd of parsedNodes) {
        if (nd.kind === 4) continue;
        const r = getNodeWorldRadius(nd.kind) + 3 / Math.max(cam.zoom, 0.5);
        const d = Math.hypot(nd.x - wx, nd.y - wy);
        if (d <= r && d < bestDist) {
          best = nd;
          bestDist = d;
        }
      }
      return best ? { node: best, screenX: sx, screenY: sy } : null;
    },
    [parsedNodes]
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag.active) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      cameraRef.current = {
        ...cameraRef.current,
        x: drag.camX - dx / cameraRef.current.zoom,
        y: drag.camY - dy / cameraRef.current.zoom
      };
      setImgTick((t) => t + 1);
      return;
    }
    setHoveredNode(hitTestNode(e.clientX, e.clientY));
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved || !activeTree) return;

    const hit = hitTestNode(e.clientX, e.clientY);
    if (!hit || hit.node.kind === 4 || hit.node.kind === 5) return;

    if (allocatedSet.has(hit.node.id)) {
      const nextIds = computeAfterRefund(hit.node.id);
      onChangeAllocated(activeTreeKey, nextIds);
    } else {
      const addPath = computeShortestPathTo(hit.node.id);
      if (addPath.length === 0) return;
      const nextCount = allocatedSet.size + addPath.length;
      if (nextCount > activeTree.maxPoints) {
        notify(
          `${activeTree.label} cap is ${activeTree.maxPoints} pts (needs +${addPath.length}, currently ${allocatedSet.size}/${activeTree.maxPoints}).`
        );
        return;
      }
      onChangeAllocated(activeTreeKey, [...allocatedSet, ...addPath]);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = { dist: d, zoom: cameraRef.current.zoom };
    } else if (e.touches.length === 1) {
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        camX: cameraRef.current.x,
        camY: cameraRef.current.y
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const nextZoom = Math.min(Math.max(pinchRef.current.zoom * (d / pinchRef.current.dist), 0.22), 5.5);
      cameraRef.current = { ...cameraRef.current, zoom: nextZoom };
      setImgTick((t) => t + 1);
    } else if (e.touches.length === 1 && dragRef.current.active) {
      const dx = e.touches[0].clientX - dragRef.current.startX;
      const dy = e.touches[0].clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 5) dragRef.current.moved = true;
      cameraRef.current = {
        ...cameraRef.current,
        x: dragRef.current.camX - dx / cameraRef.current.zoom,
        y: dragRef.current.camY - dy / cameraRef.current.zoom
      };
      setImgTick((t) => t + 1);
    }
  };

  const handleTouchEnd = () => {
    dragRef.current.active = false;
    pinchRef.current = null;
  };

  const handleCopyShareCode = () => {
    const code = encodeAllTreesCode(allocatedByTree);
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    notify('Copied PoE 2 Atlas Tree share code to clipboard!');
  };

  const handleImportCode = () => {
    const decoded = decodeAllTreesCode(importText);
    if (!decoded) {
      notify('Invalid PoE 2 Atlas share code.');
      return;
    }
    if (onImportAllTrees) {
      onImportAllTrees(decoded);
    } else {
      for (const [k, ids] of Object.entries(decoded)) {
        onChangeAllocated(k, ids);
      }
    }
    setImportText('');
    setShowImportBox(false);
    notify('Imported PoE 2 Atlas Tree allocations!');
  };

  if (loading) {
    return (
      <div className="h-[560px] rounded-2xl border border-slate-800 bg-[#070a12] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
        <span className="text-xs font-mono">Loading Official PoE 2 Atlas Skill Trees &amp; GGG Artwork...</span>
      </div>
    );
  }

  if (!graph || !activeTree) {
    return (
      <div className="h-[420px] rounded-2xl border border-rose-500/30 bg-rose-950/20 flex items-center justify-center text-xs text-rose-300 font-mono">
        Could not load /data/poe2-atlastree.json.
      </div>
    );
  }

  const totalPointsAllTrees = graph.treeOrder.reduce(
    (sum, k) => sum + (allocatedByTree[k]?.length || 0),
    0
  );

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[80] bg-[#070a12] flex flex-col'
          : 'rounded-2xl border border-slate-800 bg-[#070a12] overflow-hidden flex flex-col shadow-2xl'
      }
    >
      {/* Top Official Tree Toolbar */}
      <div className="px-3.5 py-2.5 bg-slate-950/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 8 trees (Waystone, Breach, Omen...)"
              className="pl-8 pr-7 py-1.5 w-60 sm:w-72 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-xs font-mono font-bold text-amber-300">
            {activeTree.label}: {allocatedSet.size} / {activeTree.maxPoints}
          </span>
          <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
            Total Across All Trees: <strong className="text-slate-200">{totalPointsAllTrees}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowStatsDrawer((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showStatsDrawer
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5 text-amber-400" />
            <span>Stats ({aggregatedStats.length})</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareCode}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Copy Shareable PoE 2 Atlas Code"
          >
            <Share2 className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            onClick={() => setShowImportBox((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Import PoE 2 Atlas Share Code"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={() => {
              cameraRef.current = { ...cameraRef.current, zoom: Math.min(cameraRef.current.zoom * 1.25, 5.5) };
              setImgTick((t) => t + 1);
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              cameraRef.current = { ...cameraRef.current, zoom: Math.max(cameraRef.current.zoom / 1.25, 0.22) };
              setImgTick((t) => t + 1);
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={fitCameraToTree}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="Fit Tree to View"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {allocatedSet.size > 0 && (
            <button
              type="button"
              onClick={() => onChangeAllocated(activeTreeKey, [])}
              className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 cursor-pointer"
              title={`Clear all points in ${activeTree.label}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Optional Import Code Strip */}
      {showImportBox && (
        <div className="px-3.5 py-2 bg-slate-900/95 border-b border-slate-800 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste Exile SSF PoE 2 Atlas Share Code..."
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-400/60"
          />
          <button
            type="button"
            onClick={handleImportCode}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
          >
            Apply Code
          </button>
          <button
            type="button"
            onClick={() => setShowImportBox(false)}
            className="px-2 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Main Split: Left Official Mechanic Rail + Full-Art Canvas + Optional Stats Drawer */}
      <div className={`relative flex flex-col lg:flex-row ${isFullscreen ? 'flex-1 min-h-0' : 'h-[640px]'}`}>
        {/* Official In-Game Style Tree Switcher Rail */}
        <aside className="lg:w-52 shrink-0 bg-[#0a0e18] border-b lg:border-b-0 lg:border-r border-slate-800 p-2 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto">
          {graph.treeOrder.map((key) => {
            const t = graph.trees[key];
            if (!t) return null;
            const isSel = key === activeTreeKey;
            const pts = (allocatedByTree[key] || []).length;
            const matchCnt = searchMatchesByTree[key] || 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTreeKey(key)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left transition-all shrink-0 cursor-pointer ${
                  isSel
                    ? 'bg-slate-800/95 border-amber-400/60 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/60 hover:bg-slate-900 border-slate-800/80'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-950 border border-slate-700/80 flex items-center justify-center overflow-hidden shrink-0">
                  {t.emblem ? (
                    <img src={t.emblem} alt={t.label} className="w-7 h-7 object-contain" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-bold truncate ${isSel ? 'text-white' : 'text-slate-300'}`}>
                      {t.label}
                    </span>
                    {matchCnt > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-500/25 border border-amber-400/50 text-[10px] font-mono font-bold text-amber-200">
                        {matchCnt}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    <span className={pts > 0 ? 'text-amber-300 font-bold' : ''}>{pts}</span> / {t.maxPoints} pts
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Interactive Official GGG HTML5 Canvas */}
        <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              dragRef.current.active = false;
              setHoveredNode(null);
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />

          {/* Toast */}
          {toast && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-2 rounded-xl bg-slate-950/95 border border-amber-400/50 text-xs text-amber-200 font-semibold shadow-2xl flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Bottom-Left Controls Hint */}
          <div className="pointer-events-none absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800/80 text-[10px] font-mono text-slate-400">
            Click node to auto-path / refund • Drag to pan • Scroll to zoom • Official GGG PoE 2 Art
          </div>

          {/* Rich Node Hover Tooltip */}
          {hoveredNode && (
            <div
              className="pointer-events-none absolute z-30 w-72 rounded-xl border border-amber-500/45 bg-[#0b0f1c]/95 backdrop-blur-md p-3 shadow-2xl space-y-2"
              style={{
                left: Math.min(hoveredNode.screenX + 18, (canvasRef.current?.clientWidth || 600) - 300),
                top: Math.max(10, Math.min(hoveredNode.screenY - 12, (canvasRef.current?.clientHeight || 500) - 180))
              }}
            >
              <div className="flex items-start gap-2.5">
                {hoveredNode.node.icon && (
                  <img
                    src={hoveredNode.node.icon}
                    alt=""
                    className="w-9 h-9 rounded-full border border-amber-500/40 bg-slate-950 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-200 leading-snug">
                    {hoveredNode.node.name || activeTree.label}
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {KIND_LABELS[hoveredNode.node.kind] || 'Atlas Passive'}
                  </div>
                </div>
              </div>

              {hoveredNode.node.stats.length > 0 && (
                <ul className="space-y-1 border-t border-slate-800 pt-2">
                  {hoveredNode.node.stats.map((st, idx) => (
                    <li key={idx} className="text-[11px] text-sky-200 leading-snug">
                      {st}
                    </li>
                  ))}
                </ul>
              )}

              {hoveredNode.node.kind !== 5 && (
                <div className="border-t border-slate-800 pt-1.5 text-[10px] font-mono">
                  {allocatedSet.has(hoveredNode.node.id) ? (
                    <span className="text-rose-300">Click to refund node (prunes disconnected branches)</span>
                  ) : hoverPreviewPath.size > 0 ? (
                    <span className="text-emerald-300">
                      Click to allocate (+{hoverPreviewPath.size} {hoverPreviewPath.size === 1 ? 'pt' : 'pts'})
                    </span>
                  ) : (
                    <span className="text-slate-500">Not reachable from origin</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Aggregated Stats Sidebar */}
        {showStatsDrawer && (
          <aside className="lg:w-80 shrink-0 bg-[#0a0e18] border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col max-h-[280px] lg:max-h-none">
            <div className="px-3 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">Active Atlas Modifiers</span>
              <div className="flex items-center gap-1 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setStatsScope('active')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    statsScope === 'active'
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {activeTree.label}
                </button>
                <button
                  type="button"
                  onClick={() => setStatsScope('all')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    statsScope === 'all'
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All Trees
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {aggregatedStats.length === 0 ? (
                <div className="text-xs text-slate-500 italic">
                  Allocate nodes on the canvas to see summed Atlas modifiers here.
                </div>
              ) : (
                aggregatedStats.map((line, i) => (
                  <div
                    key={i}
                    className="text-[11px] text-sky-200 bg-slate-900/70 border border-slate-800/80 rounded-lg px-2.5 py-1.5 leading-snug"
                  >
                    {line}
                  </div>
                ))
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
