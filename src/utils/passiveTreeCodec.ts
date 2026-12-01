import { deflate } from 'pako';
import { decodePoBCode, parsePoBXml } from './pobDecoder';
import { resolvePobUrl } from '../services/cloudSync';

export const POE1_CLASSES = [
  { id: 0, name: 'Scion' },
  { id: 1, name: 'Marauder' },
  { id: 2, name: 'Ranger' },
  { id: 3, name: 'Witch' },
  { id: 4, name: 'Duelist' },
  { id: 5, name: 'Templar' },
  { id: 6, name: 'Shadow' }
] as const;

export function getClassIdFromName(className: string): number {
  const lower = className.trim().toLowerCase();
  const match = POE1_CLASSES.find((c) => c.name.toLowerCase() === lower);
  return match ? match.id : 1; // Default Marauder
}

export function getClassNameFromId(classId: number): string {
  const match = POE1_CLASSES.find((c) => c.id === classId);
  return match ? match.name : 'Marauder';
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(token: string): Uint8Array {
  let b64 = token.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Encodes a PoE 1 passive tree into the official GGG binary v6 URL accepted by
 * pathofexile.com and Path of Building's Passive Tree URL importer.
 */
export function encodePoeTreeUrl(className: string, nodeIds: number[]): string {
  const cleanIds = Array.from(new Set(nodeIds.filter((n) => Number.isInteger(n) && n > 0 && n <= 65535))).slice(0, 255);
  const classId = getClassIdFromName(className);
  // v6 header: 4 bytes version (6) + 1 byte classId + 1 byte ascendancyId + 1 byte nodeCount + N*2 bytes + 1 byte clusterCount + 1 byte masteryCount
  const buf = new Uint8Array(7 + cleanIds.length * 2 + 2);
  const view = new DataView(buf.buffer);
  view.setUint32(0, 6, false); // version 6 big-endian
  view.setUint8(4, classId);
  view.setUint8(5, 0); // ascendancyId
  view.setUint8(6, cleanIds.length);
  let offset = 7;
  for (const id of cleanIds) {
    view.setUint16(offset, id, false);
    offset += 2;
  }
  view.setUint8(offset, 0); // cluster nodes
  view.setUint8(offset + 1, 0); // mastery effects
  return `https://www.pathofexile.com/passive-skill-tree/${bytesToBase64Url(buf)}`;
}

/**
 * Decodes an official pathofexile.com/passive-skill-tree/... URL (v4/v5/v6 binary format).
 */
export function decodePoeTreeUrl(urlOrToken: string): { className: string; allocatedHashes: number[] } | null {
  try {
    let token = urlOrToken.trim();
    if (!token) return null;
    const match = token.match(/passive-skill-tree\/(?:[\d.]+\/)?([A-Za-z0-9_-]+)/i);
    if (match) {
      token = match[1];
    } else if (/^https?:\/\//i.test(token)) {
      return null;
    }
    const bytes = base64UrlToBytes(token);
    if (bytes.length < 7) return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const version = view.getUint32(0, false);
    if (version < 3 || version > 7) return null;
    const classId = view.getUint8(4);
    const className = getClassNameFromId(classId);

    const hashes: number[] = [];
    if (version >= 6) {
      const nodeCount = view.getUint8(6);
      let offset = 7;
      for (let i = 0; i < nodeCount && offset + 1 < bytes.length; i++) {
        hashes.push(view.getUint16(offset, false));
        offset += 2;
      }
    } else {
      // v4/v5: nodes start at byte 7 until end of buffer
      const start = version >= 4 ? 7 : 6;
      for (let offset = start; offset + 1 < bytes.length; offset += 2) {
        hashes.push(view.getUint16(offset, false));
      }
    }
    return { className, allocatedHashes: Array.from(new Set(hashes)) };
  } catch {
    return null;
  }
}

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a valid zlib+Base64URL Path of Building export code containing the passive tree
 * so it can be pasted straight into Path of Building's "Import/Export Build" panel.
 */
export function encodePassiveTreeToPobCode(name: string, className: string, nodeIds: number[]): string {
  const cleanIds = Array.from(new Set(nodeIds.filter((n) => Number.isInteger(n) && n > 0)));
  const classId = getClassIdFromName(className);
  const title = escapeXml(name.trim() || `${className} Passive Tree`);
  const safeClass = escapeXml(getClassNameFromId(classId));
  const treeUrl = encodePoeTreeUrl(safeClass, cleanIds);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<PathOfBuilding>
  <Build level="90" targetVersion="3_0" className="${safeClass}" ascendClassName="None" mainSocketGroup="1" viewMode="TREE" />
  <Tree activeSpec="1">
    <Spec title="${title}" treeVersion="3_26" classId="${classId}" ascendClassId="0" nodes="${cleanIds.join(',')}">
      <URL>${treeUrl}</URL>
    </Spec>
  </Tree>
  <Notes>Exported from Exile SSF Passive Tree Planner (${cleanIds.length} nodes allocated).</Notes>
</PathOfBuilding>`;

  const compressed = deflate(new TextEncoder().encode(xml));
  return bytesToBase64Url(compressed);
}

/**
 * Imports a passive tree from any of:
 * 1) Official pathofexile.com/passive-skill-tree/... URL
 * 2) pobb.in/... URL
 * 3) Raw Path of Building export code
 */
export async function importPassiveTreeFromAny(rawInput: string): Promise<{
  name: string;
  className: string;
  allocatedHashes: number[];
  sourceLabel: string;
}> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste a PoB code, pobb.in link, or official PoE passive tree URL first.');
  }

  // 1. Official PoE Skill Tree URL
  if (/pathofexile\.com\/passive-skill-tree/i.test(trimmed)) {
    const decoded = decodePoeTreeUrl(trimmed);
    if (!decoded) {
      throw new Error('Could not decode that Path of Exile passive skill tree URL.');
    }
    return {
      name: `${decoded.className} Imported Tree`,
      className: decoded.className,
      allocatedHashes: decoded.allocatedHashes,
      sourceLabel: 'Official PoE Tree URL'
    };
  }

  // 2. pobb.in URL or raw PoB code
  let code = trimmed;
  if (/^https?:\/\//i.test(trimmed) || /pobb\.in/i.test(trimmed)) {
    const resolved = await resolvePobUrl(trimmed);
    if (resolved.status !== 'ok' || !resolved.code) {
      throw new Error(resolved.error || 'Could not resolve pobb.in link.');
    }
    code = resolved.code;
  }

  const parsed = parsePoBXml(decodePoBCode(code));
  if (!parsed.allocatedHashes || parsed.allocatedHashes.length === 0) {
    throw new Error('No passive tree nodes were found in that PoB export.');
  }

  return {
    name: parsed.characterName || `${parsed.ascendClassName || parsed.className} PoB Tree`,
    className: parsed.className || 'Marauder',
    allocatedHashes: [...parsed.allocatedHashes],
    sourceLabel: 'Path of Building'
  };
}
