import React, { useMemo, useRef, useState } from 'react';
import { deflate } from 'pako';
import {
  Shield,
  Swords,
  Sparkles,
  Plus,
  Trash2,
  ClipboardPaste,
  ExternalLink,
  Share2,
  Download,
  Upload,
  CheckCircle2,
  X,
  Flame
} from 'lucide-react';
import { KNOWN_AURA_NAMES, type parsePoBXml } from '../../utils/pobDecoder';
import { parsePoeClipboardTooltip } from '../../utils/poeItemParser';

export type PlannedPaperdollSlotKey =
  | 'Weapon'
  | 'Offhand'
  | 'Helm'
  | 'Amulet'
  | 'BodyArmour'
  | 'Ring1'
  | 'Ring2'
  | 'Gloves'
  | 'Belt'
  | 'Boots'
  | 'Flasks'
  | 'Jewels';

export interface PlannedItemSlot {
  name: string;
  baseType: string;
  rarity: 'Unique' | 'Rare' | 'Magic' | 'Normal';
  mods: string;
  notes: string;
}

export interface PlannedGemGroup {
  id: string;
  label: string;
  kind: 'active' | 'reservation';
  reservationCost?: number;
  gems: string[];
  notes: string;
}

export const PAPERDOLL_SLOT_META: Record<
  PlannedPaperdollSlotKey,
  { label: string; poe2Label?: string; pobSlot: string; short: string }
> = {
  Weapon: { label: 'Main Hand', pobSlot: 'Weapon 1', short: 'WPN 1' },
  Offhand: { label: 'Offhand / Shield', poe2Label: 'Offhand / Focus', pobSlot: 'Weapon 2', short: 'WPN 2' },
  Helm: { label: 'Helmet', pobSlot: 'Helmet', short: 'HELM' },
  Amulet: { label: 'Amulet', pobSlot: 'Amulet', short: 'AMUL' },
  BodyArmour: { label: 'Body Armour', pobSlot: 'Body Armour', short: 'BODY' },
  Ring1: { label: 'Left Ring', pobSlot: 'Ring 1', short: 'RING 1' },
  Ring2: { label: 'Right Ring', pobSlot: 'Ring 2', short: 'RING 2' },
  Gloves: { label: 'Gloves', pobSlot: 'Gloves', short: 'GLOVE' },
  Belt: { label: 'Belt', pobSlot: 'Belt', short: 'BELT' },
  Boots: { label: 'Boots', pobSlot: 'Boots', short: 'BOOTS' },
  Flasks: { label: 'Flasks', poe2Label: 'Flasks & Charms', pobSlot: 'Flask 1', short: 'FLASK' },
  Jewels: { label: 'Jewels', pobSlot: 'Jewel 1', short: 'JEWEL' }
};

const RARITY_STYLES: Record<PlannedItemSlot['rarity'], { border: string; text: string; bg: string }> = {
  Unique: { border: 'border-amber-500/70', text: 'text-amber-300', bg: 'bg-amber-950/25' },
  Rare: { border: 'border-yellow-400/60', text: 'text-yellow-200', bg: 'bg-yellow-950/20' },
  Magic: { border: 'border-sky-400/60', text: 'text-sky-200', bg: 'bg-sky-950/20' },
  Normal: { border: 'border-slate-500/60', text: 'text-slate-200', bg: 'bg-slate-900/70' }
};

const POB_SLOT_TO_KEY: Record<string, PlannedPaperdollSlotKey> = {
  'weapon 1': 'Weapon',
  'weapon 2': 'Offhand',
  helmet: 'Helm',
  amulet: 'Amulet',
  'body armour': 'BodyArmour',
  'ring 1': 'Ring1',
  'ring 2': 'Ring2',
  gloves: 'Gloves',
  belt: 'Belt',
  boots: 'Boots',
  'flask 1': 'Flasks',
  'jewel 1': 'Jewels'
};

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodePlannedBuildToPobCode(opts: {
  game: 'poe1' | 'poe2';
  name: string;
  className: string;
  ascendancy: string;
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
  notes: string;
}): string {
  const rootTag = opts.game === 'poe2' ? 'PathOfBuilding2' : 'PathOfBuilding';
  const itemsXml: string[] = [];
  const slotsXml: string[] = [];
  let itemId = 1;

  for (const [slotKey, item] of Object.entries(opts.paperdoll || {}) as Array<
    [PlannedPaperdollSlotKey, PlannedItemSlot]
  >) {
    if (!item || (!item.name.trim() && !item.baseType.trim())) continue;
    const pobSlot = PAPERDOLL_SLOT_META[slotKey]?.pobSlot;
    if (!pobSlot) continue;
    const rawLines = [
      `Rarity: ${item.rarity.toUpperCase()}`,
      item.name.trim() || item.baseType.trim(),
      ...(item.baseType.trim() && item.baseType.trim() !== item.name.trim() ? [item.baseType.trim()] : []),
      ...(item.mods
        ? item.mods
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
        : [])
    ];
    itemsXml.push(`    <Item id="${itemId}">${escapeXml(rawLines.join('\n'))}</Item>`);
    slotsXml.push(`      <Slot name="${escapeXml(pobSlot)}" itemId="${itemId}" />`);
    itemId++;
  }

  const skillsXml: string[] = [];
  for (const grp of opts.gemGroups || []) {
    if (!grp.gems || grp.gems.length === 0) continue;
    const gemsInner = grp.gems
      .map(
        (g) =>
          `        <Gem nameSpec="${escapeXml(g)}" level="20" quality="20" enabled="true" />`
      )
      .join('\n');
    skillsXml.push(
      `      <Skill label="${escapeXml(grp.label)}" enabled="true">\n${gemsInner}\n      </Skill>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<${rootTag}>
  <Build level="90" className="${escapeXml(opts.className)}" ascendClassName="${escapeXml(opts.ascendancy)}" />
  <Skills>
    <SkillSet id="1">
${skillsXml.join('\n')}
    </SkillSet>
  </Skills>
  <Items activeItemSet="1">
${itemsXml.join('\n')}
    <ItemSet id="1">
${slotsXml.join('\n')}
    </ItemSet>
  </Items>
  <Notes>${escapeXml(opts.notes || opts.name)}</Notes>
</${rootTag}>`;

  const compressed = deflate(new TextEncoder().encode(xml));
  return uint8ToBase64Url(compressed);
}

export function extractPaperdollAndGemsFromPob(parsed: ReturnType<typeof parsePoBXml>): {
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
} {
  const paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>> = {};
  const flaskLines: string[] = [];
  const jewelLines: string[] = [];

  for (const item of parsed.items || []) {
    const slotLower = String(item.slot || '').trim().toLowerCase();
    const rarityRaw = String(item.rarity || 'Rare').toLowerCase();
    const rarity: PlannedItemSlot['rarity'] =
      rarityRaw.includes('unique')
        ? 'Unique'
        : rarityRaw.includes('magic')
        ? 'Magic'
        : rarityRaw.includes('normal')
        ? 'Normal'
        : 'Rare';

    const itemBase = String((item as any).baseName || (item as any).baseType || '');
    if (slotLower.startsWith('flask')) {
      flaskLines.push(`${item.name}${itemBase && itemBase !== item.name ? ` (${itemBase})` : ''}`);
      continue;
    }
    if (slotLower.includes('jewel')) {
      jewelLines.push(`${item.name}${itemBase && itemBase !== item.name ? ` (${itemBase})` : ''}`);
      continue;
    }

    const mappedKey = POB_SLOT_TO_KEY[slotLower];
    if (!mappedKey) continue;
    paperdoll[mappedKey] = {
      name: item.name || itemBase || '',
      baseType: itemBase || '',
      rarity,
      mods: (item.explicitMods || []).slice(0, 8).join('\n'),
      notes: ''
    };
  }

  if (flaskLines.length > 0) {
    paperdoll.Flasks = {
      name: `${flaskLines.length} Planned Flasks`,
      baseType: 'Flask Setup',
      rarity: 'Magic',
      mods: flaskLines.join('\n'),
      notes: ''
    };
  }
  if (jewelLines.length > 0) {
    paperdoll.Jewels = {
      name: `${jewelLines.length} Planned Jewels`,
      baseType: 'Jewel Setup',
      rarity: 'Rare',
      mods: jewelLines.join('\n'),
      notes: ''
    };
  }

  const auraLowerSet = new Set(KNOWN_AURA_NAMES.map((a) => a.toLowerCase()));
  const gemGroups: PlannedGemGroup[] = [];
  (parsed.skillGroups || []).forEach((sg, idx) => {
    const gemNames = (sg.gems || []).map((g) => g.name).filter(Boolean);
    if (gemNames.length === 0) return;
    const isRes = gemNames.some(
      (n) =>
        auraLowerSet.has(n.toLowerCase()) ||
        /herald of|purity of|blasphemy|cast on |grim feast|wind dancer|archmage|ghost dance|combat frenzy/i.test(n)
    );
    gemGroups.push({
      id: `pob-grp-${Date.now()}-${idx}`,
      label: sg.label || (isRes ? 'Auras / Reservations' : idx === 0 ? 'Main Skill Setup' : `Skill Group ${idx + 1}`),
      kind: isRes ? 'reservation' : 'active',
      reservationCost: isRes ? 30 : 0,
      gems: gemNames,
      notes: ''
    });
  });

  return { paperdoll, gemGroups };
}

interface BuildPaperdollEditorProps {
  game: 'poe1' | 'poe2';
  buildName: string;
  className: string;
  ascendancy: string;
  notes: string;
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
  onChangePaperdoll: (next: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>) => void;
  onChangeGemGroups: (next: PlannedGemGroup[]) => void;
  onExportJsonFile: () => void;
  onImportJsonFile: (file: File) => void;
  onCopyPobCode: () => void;
}

export const BuildPaperdollEditor: React.FC<BuildPaperdollEditorProps> = ({
  game,
  paperdoll,
  gemGroups,
  onChangePaperdoll,
  onChangeGemGroups,
  onExportJsonFile,
  onImportJsonFile,
  onCopyPobCode
}) => {
  const [selectedSlot, setSelectedSlot] = useState<PlannedPaperdollSlotKey>('Weapon');
  const [pasteBox, setPasteBox] = useState<string>('');
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);
  const [newGemDrafts, setNewGemDrafts] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeItem: PlannedItemSlot = paperdoll[selectedSlot] || {
    name: '',
    baseType: '',
    rarity: 'Rare',
    mods: '',
    notes: ''
  };

  const updateSlot = (patch: Partial<PlannedItemSlot>) => {
    onChangePaperdoll({
      ...paperdoll,
      [selectedSlot]: { ...activeItem, ...patch }
    });
  };

  const clearSlot = () => {
    const next = { ...paperdoll };
    delete next[selectedSlot];
    onChangePaperdoll(next);
  };

  const handleParseClipboardItem = () => {
    if (!pasteBox.trim()) return;
    const parsed = parsePoeClipboardTooltip(pasteBox);
    if (!parsed) {
      setPasteFeedback('Could not recognize PoE item text. Copy an item in-game with Ctrl+C and paste it here.');
      return;
    }
    const rLow = (parsed.rarity || 'Rare').toLowerCase();
    const rarity: PlannedItemSlot['rarity'] = rLow.includes('unique')
      ? 'Unique'
      : rLow.includes('magic')
      ? 'Magic'
      : rLow.includes('normal')
      ? 'Normal'
      : 'Rare';
    updateSlot({
      name: parsed.itemName || parsed.baseType || '',
      baseType: parsed.baseType || '',
      rarity,
      mods: (parsed.mods || []).join('\n')
    });
    setPasteBox('');
    setPasteFeedback(`Imported "${parsed.itemName || parsed.baseType}" into ${PAPERDOLL_SLOT_META[selectedSlot].label}!`);
    setTimeout(() => setPasteFeedback(null), 3000);
  };

  const totalReservation = useMemo(
    () =>
      gemGroups
        .filter((g) => g.kind === 'reservation')
        .reduce((sum, g) => sum + (Number(g.reservationCost) || 0), 0),
    [gemGroups]
  );

  const handleAddGemGroup = (kind: 'active' | 'reservation') => {
    onChangeGemGroups([
      ...gemGroups,
      {
        id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: kind === 'reservation' ? (game === 'poe2' ? 'Spirit Reservation' : 'Aura Setup') : 'Active Skill Setup',
        kind,
        reservationCost: kind === 'reservation' ? (game === 'poe2' ? 30 : 50) : 0,
        gems: [],
        notes: ''
      }
    ]);
  };

  const renderSlotButton = (slotKey: PlannedPaperdollSlotKey, sizeCls = 'h-20') => {
    const meta = PAPERDOLL_SLOT_META[slotKey];
    const label = game === 'poe2' && meta.poe2Label ? meta.poe2Label : meta.label;
    const item = paperdoll[slotKey];
    const hasItem = Boolean(item && (item.name.trim() || item.baseType.trim()));
    const style = hasItem && item ? RARITY_STYLES[item.rarity] : null;
    const isSel = selectedSlot === slotKey;

    return (
      <button
        key={slotKey}
        type="button"
        onClick={() => setSelectedSlot(slotKey)}
        className={`w-full ${sizeCls} p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
          isSel ? 'ring-2 ring-amber-400/80 shadow-lg shadow-amber-500/15' : ''
        } ${
          hasItem && style
            ? `${style.bg} ${style.border}`
            : 'bg-slate-950/75 border-slate-800 border-dashed hover:border-slate-600'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            {meta.short}
          </span>
          {hasItem && item && (
            <span className={`text-[9px] font-mono ${style?.text}`}>{item.rarity}</span>
          )}
        </div>
        <div className="min-w-0">
          {hasItem && item ? (
            <>
              <div className={`text-[11px] font-bold truncate leading-tight ${style?.text}`}>
                {item.name || item.baseType}
              </div>
              {item.baseType && item.baseType !== item.name && (
                <div className="text-[10px] text-slate-400 truncate">{item.baseType}</div>
              )}
            </>
          ) : (
            <div className="text-[10px] text-slate-500 truncate">+ Plan {label}</div>
          )}
        </div>
      </button>
    );
  };

  const wikiBase = game === 'poe2' ? 'https://www.poe2wiki.net/wiki/' : 'https://www.poewiki.net/wiki/';

  return (
    <div className="space-y-5 pt-3 border-t border-slate-800">
      {/* Top Paperdoll & File / PoB Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" />
          <h3 className="font-cinzel font-bold text-sm sm:text-base text-white">
            Interactive Build Paperdoll &amp; Skill Loadout ({game === 'poe2' ? 'PoE 2' : 'PoE 1'})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyPobCode}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Export this paperdoll + skill groups as a Path of Building import code"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export PoB Code</span>
          </button>

          <button
            type="button"
            onClick={onExportJsonFile}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Download complete build plan as .json file"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export File</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Load a saved .json build plan file"
          >
            <Upload className="w-3.5 h-3.5 text-sky-400" />
            <span>Import File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJsonFile(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Paperdoll Grid + Active Slot Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Visual ARPG Paperdoll */}
        <div className="xl:col-span-7 p-4 rounded-2xl border border-slate-800 bg-[#080c15] space-y-2.5">
          <div className="grid grid-cols-3 gap-2.5 items-stretch">
            {/* Col 1: Weapon 1, Ring 1, Gloves */}
            <div className="space-y-2.5 flex flex-col">
              {renderSlotButton('Weapon', 'h-28')}
              {renderSlotButton('Ring1', 'h-16')}
              {renderSlotButton('Gloves', 'h-20')}
            </div>

            {/* Col 2: Helmet, Amulet, Body Armour, Belt */}
            <div className="space-y-2.5 flex flex-col">
              {renderSlotButton('Helm', 'h-20')}
              {renderSlotButton('Amulet', 'h-14')}
              {renderSlotButton('BodyArmour', 'h-24')}
              {renderSlotButton('Belt', 'h-14')}
            </div>

            {/* Col 3: Offhand, Ring 2, Boots */}
            <div className="space-y-2.5 flex flex-col">
              {renderSlotButton('Offhand', 'h-28')}
              {renderSlotButton('Ring2', 'h-16')}
              {renderSlotButton('Boots', 'h-20')}
            </div>
          </div>

          {/* Bottom Row: Flasks/Charms & Jewels */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-slate-800/80">
            {renderSlotButton('Flasks', 'h-16')}
            {renderSlotButton('Jewels', 'h-16')}
          </div>
        </div>

        {/* Right: Selected Slot Editor + Ctrl+C Paste Importer */}
        <div className="xl:col-span-5 p-4 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Editing Slot</span>
              <h4 className="text-sm font-bold text-white">
                {game === 'poe2' && PAPERDOLL_SLOT_META[selectedSlot].poe2Label
                  ? PAPERDOLL_SLOT_META[selectedSlot].poe2Label
                  : PAPERDOLL_SLOT_META[selectedSlot].label}
              </h4>
            </div>
            <div className="flex items-center gap-1.5">
              {activeItem.rarity === 'Unique' && activeItem.name.trim() && (
                <a
                  href={`${wikiBase}${encodeURIComponent(activeItem.name.trim().replace(/ /g, '_'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-amber-300 inline-flex items-center gap-1"
                >
                  <span>Wiki</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
              {(activeItem.name || activeItem.baseType || activeItem.mods) && (
                <button
                  type="button"
                  onClick={clearSlot}
                  className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 cursor-pointer"
                  title="Clear Slot"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Item Name</span>
              <input
                type="text"
                value={activeItem.name}
                onChange={(e) => updateSlot({ name: e.target.value })}
                placeholder={activeItem.rarity === 'Unique' ? 'e.g. Cloak of Flame' : 'e.g. Life/Suppress Chest'}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Base Type</span>
              <input
                type="text"
                value={activeItem.baseType}
                onChange={(e) => updateSlot({ baseType: e.target.value })}
                placeholder="e.g. Conquest Lamellar"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            {(['Unique', 'Rare', 'Magic', 'Normal'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => updateSlot({ rarity: r })}
                className={`flex-1 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                  activeItem.rarity === r
                    ? `${RARITY_STYLES[r].bg} ${RARITY_STYLES[r].border} ${RARITY_STYLES[r].text}`
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <label className="space-y-1 block">
            <span className="text-[10px] font-mono uppercase text-sky-300 font-bold">
              Target Mods / Stats (1 per line)
            </span>
            <textarea
              rows={3}
              value={activeItem.mods}
              onChange={(e) => updateSlot({ mods: e.target.value })}
              placeholder="+120 to maximum Life&#10;+40% to Fire Resistance&#10;+14% chance to Suppress Spell Damage"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sky-200 font-mono text-[11px]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
              Crafting / SSF Acquisition Notes
            </span>
            <input
              type="text"
              value={activeItem.notes}
              onChange={(e) => updateSlot({ notes: e.target.value })}
              placeholder="e.g. Essence of Greed on fractured res base, or Rog craft"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200"
            />
          </label>

          {/* Paste In-Game Ctrl+C Item */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-emerald-300 font-bold">
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste In-Game Item (Ctrl+C)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={pasteBox}
                onChange={(e) => setPasteBox(e.target.value)}
                placeholder="Paste Ctrl+C item tooltip here..."
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
              />
              <button
                type="button"
                onClick={handleParseClipboardItem}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
              >
                Fill Slot
              </button>
            </div>
            {pasteFeedback && (
              <div className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>{pasteFeedback}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Skills & Spirit / Aura Reservation Gem Groups */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/75 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-indigo-400" />
            <h4 className="font-cinzel font-bold text-sm text-white">
              Active Skills &amp; {game === 'poe2' ? 'Spirit Reservation' : 'Aura / Reservation'} Gems
            </h4>
            {totalReservation > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-bold text-amber-300">
                Total Reserved: {totalReservation} {game === 'poe2' ? 'Spirit' : '% Mana'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAddGemGroup('active')}
              className="px-2.5 py-1 rounded-lg bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Active Group</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddGemGroup('reservation')}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{game === 'poe2' ? 'Spirit Group' : 'Aura Group'}</span>
            </button>
          </div>
        </div>

        {gemGroups.length === 0 ? (
          <div className="text-xs text-slate-500 italic py-2">
            No gem groups planned yet. Click &quot;+ Active Group&quot; or &quot;+ {game === 'poe2' ? 'Spirit' : 'Aura'} Group&quot;, or import a Path of Building code above to auto-fill all your gem links.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {gemGroups.map((grp) => {
              const draft = newGemDrafts[grp.id] || '';
              return (
                <div
                  key={grp.id}
                  className={`p-3 rounded-xl border space-y-2 ${
                    grp.kind === 'reservation'
                      ? 'border-amber-500/35 bg-amber-950/10'
                      : 'border-indigo-500/30 bg-slate-900/75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      {grp.kind === 'reservation' ? (
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      ) : (
                        <Flame className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      )}
                      <input
                        type="text"
                        value={grp.label}
                        onChange={(e) =>
                          onChangeGemGroups(
                            gemGroups.map((g) => (g.id === grp.id ? { ...g, label: e.target.value } : g))
                          )
                        }
                        className="flex-1 min-w-0 bg-transparent text-xs font-bold text-white focus:outline-none border-b border-transparent focus:border-slate-600"
                      />
                    </div>
                    {grp.kind === 'reservation' && (
                      <div className="flex items-center gap-1 text-[10px] font-mono text-amber-300 shrink-0">
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={grp.reservationCost ?? 0}
                          onChange={(e) =>
                            onChangeGemGroups(
                              gemGroups.map((g) =>
                                g.id === grp.id ? { ...g, reservationCost: Number(e.target.value) || 0 } : g
                              )
                            )
                          }
                          className="w-12 px-1.5 py-0.5 rounded bg-slate-950 border border-amber-500/40 text-center"
                        />
                        <span>{game === 'poe2' ? 'Sp' : '%'}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => onChangeGemGroups(gemGroups.filter((g) => g.id !== grp.id))}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Gem Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {grp.gems.map((gem, idx) => (
                      <span
                        key={`${gem}-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-[11px] text-slate-200"
                      >
                        <span>{gem}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeGemGroups(
                              gemGroups.map((g) =>
                                g.id === grp.id ? { ...g, gems: g.gems.filter((_, i) => i !== idx) } : g
                              )
                            )
                          }
                          className="text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Add Gem input */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setNewGemDrafts((prev) => ({ ...prev, [grp.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && draft.trim()) {
                          e.preventDefault();
                          onChangeGemGroups(
                            gemGroups.map((g) =>
                              g.id === grp.id ? { ...g, gems: [...g.gems, draft.trim()] } : g
                            )
                          );
                          setNewGemDrafts((prev) => ({ ...prev, [grp.id]: '' }));
                        }
                      }}
                      placeholder="Add gem name + Enter..."
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!draft.trim()) return;
                        onChangeGemGroups(
                          gemGroups.map((g) =>
                            g.id === grp.id ? { ...g, gems: [...g.gems, draft.trim()] } : g
                          )
                        );
                        setNewGemDrafts((prev) => ({ ...prev, [grp.id]: '' }));
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>

                  <input
                    type="text"
                    value={grp.notes}
                    onChange={(e) =>
                      onChangeGemGroups(
                        gemGroups.map((g) => (g.id === grp.id ? { ...g, notes: e.target.value } : g))
                      )
                    }
                    placeholder="Group note (e.g. Swap Conc Effect for Pinnacle Bosses)"
                    className="w-full px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] text-slate-400"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
