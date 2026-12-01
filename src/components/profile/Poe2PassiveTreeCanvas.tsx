import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Search,
  ListChecks,
  Loader2,
  X,
  Trash2,
  Crosshair
} from 'lucide-react';

// [id, x, y, kind (0=small,1=notable,2=keystone,3=jewel,4=mastery,5=classStart), name, stats, iconUrl, groupId, orbit, angleRad, ascName]
type Poe2PassiveNodeTuple = [
  number,
  number,
  number,
  number,
  string,
  string[],
  string,
  number,
  number,
  number,
  string
];

interface FrameSet {
  normal: string;
  canAllocate: string;
  active: string;
}

interface Poe2PassiveTreePayload {
  version: string;
  orbitRadii: number[];
  classStarts: Record<string, number>;
  frames: {
    small: FrameSet;
    notable: FrameSet;
    keystone: FrameSet;
    jewel: FrameSet;
  };
  nodes: Poe2PassiveNodeTuple[];
  edges: Array<[number, number]>;
  groups: Record<string, [number, number, number]>;
}

interface ParsedPassive {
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
  ascName: string;
  searchBlob: string;
}

export interface Poe2PassiveTreeCanvasProps {
  selectedClass: string;
  allocatedHashes: number[];
  onAllocatedChange: (nextHashes: number[]) => void;
}

let cachedPoe2Passive: Poe2PassiveTreePayload | null = null;
let inflightPoe2Passive: Promise<Poe2PassiveTreePayload | null> | null = null;
const imgCache = new Map<string, HTMLImageElement>();

async function loadPoe2PassiveTree(): Promise<Poe2PassiveTreePayload | null> {
  if (cachedPoe2Passive) return cachedPoe2Passive;
  if (inflightPoe2Passive) return inflightPoe2Passive;
  inflightPoe2Passive = fetch('/data/poe2-passivetree.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && Array.isArray(d.nodes) && Array.isArray(d.edges)) {
        cachedPoe2Passive = d as Poe2PassiveTreePayload;
        return cachedPoe2Passive;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflightPoe2Passive = null;
    });
  return inflightPoe2Passive;
}

function getOrLoadImg(url: string, onLoaded: () => void): HTMLImageElement | null {
  if (!url) return null;
  const existing = imgCache.get(url);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => onLoaded();
  img.src = url;
  imgCache.set(url, img);
  return null;
}

function getRadius(kind: number): number {
  if (kind === 5) return 11;
  if (kind === 2) return 9.6;
  if (kind === 1) return 7.4;
  if (kind === 3) return 7.2;
  if (kind === 4) return 10;
  return 4.6;
}

const KIND_LABELS: Record<number, string> = {
  0: 'Passive Skill',
  1: 'Notable Passive',
  2: 'Keystone',
  3: 'Jewel Socket',
  4: 'Mastery',
  5: 'Class Start'
};

export const Poe2PassiveTreeCanvas: React.FC<Poe2PassiveTreeCanvasProps> = ({
  selectedClass,
  allocatedHashes,
  onAllocatedChange
}) => {
  const [graph, setGraph] = useState<Poe2PassiveTreePayload | null>(cachedPoe2Passive);
  const [loading, setLoading] = useState<boolean>(!cachedPoe2Passive);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [weaponSetMode, setWeaponSetMode] = useState<'main' | 'set1' | 'set2'>('main');
  const [weaponSet1Ids, setWeaponSet1Ids] = useState<Set<number>>(() => new Set());
  const [weaponSet2Ids, setWeaponSet2Ids] = useState<Set<number>>(() => new Set());
  const [hovered, setHovered] = useState<{ node: ParsedPassive; sx: number; sy: number } | null>(null);
  const [tick, setTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef({ x: 0, y: 0, zoom: 0.45 });
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, camX: 0, camY: 0 });
  const rafRef = useRef<number | null>(null);

  const bumpRedraw = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      setTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPoe2PassiveTree().then((d) => {
      if (!cancelled) {
        setGraph(d);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const parsedNodes = useMemo<ParsedPassive[]>(() => {
    if (!graph) return [];
    return graph.nodes.map((t) => ({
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
      ascName: t[10] || '',
      searchBlob: `${t[4]} ${t[5].join(' ')} ${t[10] || ''}`.toLowerCase()
    }));
  }, [graph]);

  const nodeById = useMemo(() => {
    const m = new Map<number, ParsedPassive>();
    for (const n of parsedNodes) m.set(n.id, n);
    return m;
  }, [parsedNodes]);

  const adjacency = useMemo(() => {
    const m = new Map<number, number[]>();
    if (!graph) return m;
    for (const [a, b] of graph.edges) {
      if (!m.has(a)) m.set(a, []);
      if (!m.has(b)) m.set(b, []);
      m.get(a)!.push(b);
      m.get(b)!.push(a);
    }
    return m;
  }, [graph]);

  const classStartId = useMemo(() => {
    if (!graph) return 0;
    return graph.classStarts[selectedClass] || graph.classStarts.Monk || Object.values(graph.classStarts)[0] || 0;
  }, [graph, selectedClass]);

  const allocatedSet = useMemo(() => {
    return new Set<number>(allocatedHashes.filter((id) => nodeById.has(id) && id !== classStartId));
  }, [allocatedHashes, nodeById, classStartId]);

  const anchors = useMemo(() => {
    const s = new Set<number>(allocatedSet);
    if (classStartId) s.add(classStartId);
    return s;
  }, [allocatedSet, classStartId]);

  const canAllocateSet = useMemo(() => {
    const s = new Set<number>();
    for (const id of anchors) {
      for (const nxt of adjacency.get(id) || []) {
        const nd = nodeById.get(nxt);
        if (nd && nd.kind !== 4 && !anchors.has(nxt)) s.add(nxt);
      }
    }
    return s;
  }, [anchors, adjacency, nodeById]);

  const computeShortestPath = useCallback(
    (targetId: number): number[] => {
      if (anchors.has(targetId)) return [];
      const nd = nodeById.get(targetId);
      if (!nd || nd.kind === 4) return [];

      const parent = new Map<number, number>();
      const visited = new Set<number>(anchors);
      const q: number[] = [...anchors];
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const nxt of adjacency.get(cur) || []) {
          if (visited.has(nxt)) continue;
          const nObj = nodeById.get(nxt);
          if (!nObj || nObj.kind === 4) continue;
          visited.add(nxt);
          parent.set(nxt, cur);
          if (nxt === targetId) {
            const path: number[] = [];
            let p: number | undefined = targetId;
            while (p !== undefined && !anchors.has(p)) {
              path.push(p);
              p = parent.get(p);
            }
            return path.reverse();
          }
          q.push(nxt);
        }
      }
      return [];
    },
    [anchors, adjacency, nodeById]
  );

  const computeAfterRefund = useCallback(
    (targetId: number): number[] => {
      if (!allocatedSet.has(targetId)) return [...allocatedSet];
      const rem = new Set<number>(allocatedSet);
      rem.delete(targetId);
      const reach = new Set<number>(classStartId ? [classStartId] : []);
      const q: number[] = classStartId ? [classStartId] : [];
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const nxt of adjacency.get(cur) || []) {
          if (!reach.has(nxt) && rem.has(nxt)) {
            reach.add(nxt);
            q.push(nxt);
          }
        }
      }
      return [...rem].filter((id) => reach.has(id));
    },
    [allocatedSet, classStartId, adjacency]
  );

  const hoverPreview = useMemo(() => {
    if (!hovered) return new Set<number>();
    const nd = hovered.node;
    if (nd.kind === 4 || nd.kind === 5 || allocatedSet.has(nd.id)) return new Set<number>();
    return new Set<number>(computeShortestPath(nd.id));
  }, [hovered, allocatedSet, computeShortestPath]);

  const searchMatches = useMemo(() => {
    const s = new Set<number>();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return s;
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const nd of parsedNodes) {
      if (nd.kind === 4) continue;
      if (tokens.every((t) => nd.searchBlob.includes(t))) s.add(nd.id);
    }
    return s;
  }, [parsedNodes, searchQuery]);

  const centerOnClassStart = useCallback(() => {
    const startNode = nodeById.get(classStartId);
    if (startNode) {
      cameraRef.current = { x: startNode.x, y: startNode.y, zoom: 0.95 };
    } else {
      cameraRef.current = { x: 0, y: 0, zoom: 0.35 };
    }
    setTick((t) => t + 1);
  }, [nodeById, classStartId]);

  useEffect(() => {
    if (!loading && classStartId) {
      centerOnClassStart();
    }
  }, [loading, classStartId, centerOnClassStart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const cam = cameraRef.current;
      const wx = cam.x + (sx - rect.width / 2) / cam.zoom;
      const wy = cam.y + (sy - rect.height / 2) / cam.zoom;
      const nextZoom = Math.min(Math.max(cam.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 0.14), 4.2);
      cameraRef.current = {
        x: wx - (sx - rect.width / 2) / nextZoom,
        y: wy - (sy - rect.height / 2) / nextZoom,
        zoom: nextZoom
      };
      setTick((t) => t + 1);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [loading]);

  // Draw HiDPI viewport-culled official PoE 2 Passive Tree
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !graph) return;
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
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, width, height);

    const grad = ctx.createRadialGradient(width / 2, height / 2, 40, width / 2, height / 2, Math.max(width, height) * 0.7);
    grad.addColorStop(0, '#111827');
    grad.addColorStop(1, '#05070d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const cam = cameraRef.current;
    const pad = 120 / Math.max(cam.zoom, 0.15);
    const minVisX = cam.x - width / (2 * cam.zoom) - pad;
    const maxVisX = cam.x + width / (2 * cam.zoom) + pad;
    const minVisY = cam.y - height / (2 * cam.zoom) - pad;
    const maxVisY = cam.y + height / (2 * cam.zoom) + pad;

    ctx.translate(width / 2, height / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    const orbitRadii = graph.orbitRadii || [0, 8, 16, 34, 49, 66, 85, 25, 108, 132];

    // 1. Edges (viewport culled)
    for (const [idA, idB] of graph.edges) {
      const a = nodeById.get(idA);
      const b = nodeById.get(idB);
      if (!a || !b) continue;
      if (
        (a.x < minVisX && b.x < minVisX) ||
        (a.x > maxVisX && b.x > maxVisX) ||
        (a.y < minVisY && b.y < minVisY) ||
        (a.y > maxVisY && b.y > maxVisY)
      ) {
        continue;
      }

      const aAlloc = anchors.has(idA);
      const bAlloc = anchors.has(idB);
      const inPreview =
        hoverPreview.size > 0 &&
        (hoverPreview.has(idA) || aAlloc) &&
        (hoverPreview.has(idB) || bAlloc) &&
        (hoverPreview.has(idA) || hoverPreview.has(idB));

      let stroke = 'rgba(100, 105, 120, 0.42)';
      let lw = 1.4;
      if (aAlloc && bAlloc) {
        const isSet1 = weaponSet1Ids.has(idA) || weaponSet1Ids.has(idB);
        const isSet2 = weaponSet2Ids.has(idA) || weaponSet2Ids.has(idB);
        stroke = isSet1 ? '#fb7185' : isSet2 ? '#34d399' : '#f5c16c';
        lw = 2.6;
      } else if (inPreview) {
        stroke = '#38bdf8';
        lw = 2.2;
      } else if (aAlloc || bAlloc) {
        stroke = 'rgba(180, 155, 115, 0.72)';
        lw = 1.8;
      }

      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.beginPath();
      const sameOrbit =
        a.groupId === b.groupId && a.orbit === b.orbit && a.orbit > 0 && graph.groups[String(a.groupId)];
      if (sameOrbit) {
        const [gx, gy] = graph.groups[String(a.groupId)];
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
    }

    // 2. Nodes (viewport culled; crisp icons + official GGG frames when zoomed in)
    const showIcons = cam.zoom >= 0.32;
    for (const nd of parsedNodes) {
      if (nd.kind === 4) continue;
      if (nd.x < minVisX || nd.x > maxVisX || nd.y < minVisY || nd.y > maxVisY) continue;

      const r = getRadius(nd.kind);
      const isStart = nd.id === classStartId;
      const isAlloc = allocatedSet.has(nd.id) || isStart;
      const isCanAlloc = canAllocateSet.has(nd.id);
      const isPrev = hoverPreview.has(nd.id);
      const isMatch = searchMatches.has(nd.id);
      const isHov = hovered?.node.id === nd.id;

      if (isMatch) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (isHov || isPrev) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r + 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isStart
        ? '#f59e0b'
        : isAlloc
        ? weaponSet1Ids.has(nd.id)
          ? '#4c0519'
          : weaponSet2Ids.has(nd.id)
          ? '#022c22'
          : '#23190b'
        : '#0d121f';
      ctx.fill();

      if (showIcons && nd.icon && !isStart) {
        const iconImg = getOrLoadImg(nd.icon, bumpRedraw);
        if (iconImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(nd.x, nd.y, r * 0.9, 0, Math.PI * 2);
          ctx.clip();
          if (!isAlloc && !isHov && !isPrev) ctx.globalAlpha = isCanAlloc ? 0.75 : 0.45;
          ctx.drawImage(iconImg, nd.x - r, nd.y - r, r * 2, r * 2);
          ctx.restore();
        }
      }

      const fSet =
        nd.kind === 2
          ? graph.frames.keystone
          : nd.kind === 1
          ? graph.frames.notable
          : nd.kind === 3
          ? graph.frames.jewel
          : graph.frames.small;
      const frameUrl = isAlloc ? fSet.active : isCanAlloc || isPrev ? fSet.canAllocate : fSet.normal;
      const fImg = showIcons ? getOrLoadImg(frameUrl, bumpRedraw) : null;

      if (fImg && !isStart) {
        const fs = nd.kind === 2 ? 2.75 : nd.kind === 1 ? 2.65 : 2.55;
        ctx.drawImage(fImg, nd.x - (r * fs) / 2, nd.y - (r * fs) / 2, r * fs, r * fs);
      } else {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = isStart
          ? '#fde68a'
          : isAlloc
          ? weaponSet1Ids.has(nd.id)
            ? '#fb7185'
            : weaponSet2Ids.has(nd.id)
            ? '#34d399'
            : '#f5c16c'
          : nd.kind === 2
          ? '#a855f7'
          : nd.kind === 1
          ? '#60a5fa'
          : '#475569';
        ctx.lineWidth = nd.kind >= 1 ? 1.8 : 1.1;
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [
    graph,
    parsedNodes,
    nodeById,
    classStartId,
    anchors,
    allocatedSet,
    canAllocateSet,
    hoverPreview,
    hovered,
    searchMatches,
    weaponSet1Ids,
    weaponSet2Ids,
    tick,
    bumpRedraw
  ]);

  const hitTest = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const cam = cameraRef.current;
      const wx = cam.x + (sx - rect.width / 2) / cam.zoom;
      const wy = cam.y + (sy - rect.height / 2) / cam.zoom;
      let best: ParsedPassive | null = null;
      let bestD = Infinity;
      for (const nd of parsedNodes) {
        if (nd.kind === 4) continue;
        const r = getRadius(nd.kind) + 3.5 / Math.max(cam.zoom, 0.3);
        const d = Math.hypot(nd.x - wx, nd.y - wy);
        if (d <= r && d < bestD) {
          best = nd;
          bestD = d;
        }
      }
      return best ? { node: best, sx, sy } : null;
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
    const d = dragRef.current;
    if (d.active) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) > 4) d.moved = true;
      cameraRef.current = {
        ...cameraRef.current,
        x: d.camX - dx / cameraRef.current.zoom,
        y: d.camY - dy / cameraRef.current.zoom
      };
      setTick((t) => t + 1);
      return;
    }
    setHovered(hitTest(e.clientX, e.clientY));
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    if (moved) return;
    const hit = hitTest(e.clientX, e.clientY);
    if (!hit || hit.node.kind === 4 || hit.node.id === classStartId) return;

    if (allocatedSet.has(hit.node.id)) {
      const next = computeAfterRefund(hit.node.id);
      const nextSet = new Set(next);
      setWeaponSet1Ids((prev) => new Set([...prev].filter((id) => nextSet.has(id))));
      setWeaponSet2Ids((prev) => new Set([...prev].filter((id) => nextSet.has(id))));
      onAllocatedChange(next);
    } else {
      const addPath = computeShortestPath(hit.node.id);
      if (addPath.length === 0) return;
      if (weaponSetMode === 'set1') {
        setWeaponSet1Ids((prev) => new Set([...prev, ...addPath]));
      } else if (weaponSetMode === 'set2') {
        setWeaponSet2Ids((prev) => new Set([...prev, ...addPath]));
      }
      onAllocatedChange([...allocatedSet, ...addPath]);
    }
  };

  const allocatedStats = useMemo(() => {
    const out: string[] = [];
    for (const id of allocatedSet) {
      const nd = nodeById.get(id);
      if (nd) out.push(...nd.stats);
    }
    return out;
  }, [allocatedSet, nodeById]);

  if (loading) {
    return (
      <div className="h-[580px] rounded-2xl border border-slate-800 bg-[#070a12] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
        <span className="text-xs font-mono">Loading Official PoE 2 Passive Skill Tree (5,152 Nodes)...</span>
      </div>
    );
  }

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[80] bg-[#070a12] flex flex-col'
          : 'rounded-2xl border border-slate-800 bg-[#070a12] overflow-hidden flex flex-col shadow-2xl'
      }
    >
      {/* Top Toolbar */}
      <div className="px-3.5 py-2.5 bg-slate-950/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 5,152 PoE 2 passives..."
              className="pl-8 pr-7 py-1.5 w-52 sm:w-64 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/60"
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
          {searchQuery && (
            <span className="text-[11px] font-mono text-amber-300">{searchMatches.size} matches</span>
          )}
          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-xs font-mono font-bold text-cyan-200">
            {selectedClass}: {allocatedSet.size} / 123 pts
          </span>
        </div>

        {/* Weapon Set Allocation Mode + Camera Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setWeaponSetMode('main')}
              className={`px-2 py-1 rounded cursor-pointer ${
                weaponSetMode === 'main' ? 'bg-amber-500/25 text-amber-200 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Main
            </button>
            <button
              type="button"
              onClick={() => setWeaponSetMode('set1')}
              className={`px-2 py-1 rounded cursor-pointer ${
                weaponSetMode === 'set1' ? 'bg-rose-500/25 text-rose-200 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Set I ({weaponSet1Ids.size})
            </button>
            <button
              type="button"
              onClick={() => setWeaponSetMode('set2')}
              className={`px-2 py-1 rounded cursor-pointer ${
                weaponSetMode === 'set2' ? 'bg-emerald-500/25 text-emerald-200 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Set II ({weaponSet2Ids.size})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowStats((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ListChecks className="w-3.5 h-3.5 text-cyan-400" />
            <span>Stats ({allocatedStats.length})</span>
          </button>

          <button
            type="button"
            onClick={centerOnClassStart}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title={`Center on ${selectedClass} Start`}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              cameraRef.current = { ...cameraRef.current, zoom: Math.min(cameraRef.current.zoom * 1.25, 4.2) };
              setTick((t) => t + 1);
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              cameraRef.current = { ...cameraRef.current, zoom: Math.max(cameraRef.current.zoom / 1.25, 0.14) };
              setTick((t) => t + 1);
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              cameraRef.current = { x: 0, y: 0, zoom: 0.28 };
              setTick((t) => t + 1);
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="View Whole Tree"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {allocatedSet.size > 0 && (
            <button
              type="button"
              onClick={() => {
                setWeaponSet1Ids(new Set());
                setWeaponSet2Ids(new Set());
                onAllocatedChange([]);
              }}
              className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 cursor-pointer"
              title="Reset Tree"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Canvas + Optional Stats Drawer */}
      <div className={`relative flex flex-col lg:flex-row ${isFullscreen ? 'flex-1 min-h-0' : 'h-[620px]'}`}>
        <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              dragRef.current.active = false;
              setHovered(null);
            }}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />

          <div className="pointer-events-none absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800/80 text-[10px] font-mono text-slate-400">
            Official PoE 2 Passive Tree (5,152 nodes) • Click to auto-path/refund • Scroll to zoom
          </div>

          {hovered && (
            <div
              className="pointer-events-none absolute z-30 w-72 rounded-xl border border-cyan-500/45 bg-[#0b0f1c]/95 backdrop-blur-md p-3 shadow-2xl space-y-1.5"
              style={{
                left: Math.min(hovered.sx + 18, (canvasRef.current?.clientWidth || 600) - 300),
                top: Math.max(10, Math.min(hovered.sy - 12, (canvasRef.current?.clientHeight || 500) - 180))
              }}
            >
              <div className="flex items-start gap-2.5">
                {hovered.node.icon && (
                  <img
                    src={hovered.node.icon}
                    alt=""
                    className="w-9 h-9 rounded-full border border-cyan-500/40 bg-slate-950 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-200 leading-snug">
                    {hovered.node.name || 'Passive Node'}
                  </div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    {hovered.node.ascName ? `${hovered.node.ascName} • ` : ''}
                    {KIND_LABELS[hovered.node.kind] || 'Passive'}
                  </div>
                </div>
              </div>
              {hovered.node.stats.length > 0 && (
                <ul className="space-y-1 border-t border-slate-800 pt-1.5">
                  {hovered.node.stats.map((st, i) => (
                    <li key={i} className="text-[11px] text-sky-200 leading-snug">
                      {st}
                    </li>
                  ))}
                </ul>
              )}
              {hovered.node.id !== classStartId && (
                <div className="border-t border-slate-800 pt-1 text-[10px] font-mono">
                  {allocatedSet.has(hovered.node.id) ? (
                    <span className="text-rose-300">Click to refund</span>
                  ) : hoverPreview.size > 0 ? (
                    <span className="text-emerald-300">Click to path (+{hoverPreview.size} pts)</span>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>

        {showStats && (
          <aside className="lg:w-72 shrink-0 bg-[#0a0e18] border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col max-h-[260px] lg:max-h-none">
            <div className="px-3 py-2 border-b border-slate-800 text-xs font-bold text-white">
              Allocated Passive Modifiers ({allocatedStats.length})
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {allocatedStats.length === 0 ? (
                <div className="text-xs text-slate-500 italic">Click nodes on the tree to see modifiers.</div>
              ) : (
                allocatedStats.map((line, i) => (
                  <div key={i} className="text-[11px] text-sky-200 bg-slate-900/70 border border-slate-800 rounded-lg px-2 py-1">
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
