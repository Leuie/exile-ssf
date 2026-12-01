// Universal Live Visual DOM Editor Engine for Exile SSF
// Allows authenticated admins to click and edit any text, card, heading, badge, or image on any page,
// persisting changes globally via /api/admin/site-overrides and re-applying them safely for all visitors.

export interface UniversalDomEdit {
  id: string;
  kind: 'text' | 'image';
  tag: string;
  selector: string;
  originalText?: string;
  newText?: string;
  originalSrc?: string;
  newSrc?: string;
  posX?: number;
  posY?: number;
  zoom?: number;
  hidden?: boolean;
  updatedAt: number;
}

export interface EditableTarget {
  element: HTMLElement;
  kind: 'text' | 'image';
  tag: string;
  currentText: string;
  currentSrc: string;
}

const EDITABLE_TEXT_TAGS = new Set([
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'LI',
  'SPAN',
  'A',
  'BUTTON',
  'STRONG',
  'EM',
  'B',
  'I',
  'LABEL',
  'TD',
  'TH',
  'DT',
  'DD',
  'BLOCKQUOTE',
  'FIGCAPTION',
  'SMALL',
  'DIV'
]);

const SKIP_TAGS = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'SVG',
  'PATH',
  'CANVAS',
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'VIDEO',
  'AUDIO'
]);

const INLINE_ONLY_CHILDREN = new Set([
  'STRONG',
  'EM',
  'B',
  'I',
  'SPAN',
  'SMALL',
  'CODE',
  'MARK',
  'BR',
  'SUP',
  'SUB'
]);

export function normalizeTextFingerprint(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function sanitizeSafeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizeUniversalImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const imgurMatch = trimmed.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]+)(?:\/)?$/i);
  if (imgurMatch) {
    return `https://i.imgur.com/${imgurMatch[1]}.jpg`;
  }
  return sanitizeSafeUrl(trimmed);
}

export function getUniversalEditsKey(selectedGame: 'poe1' | 'poe2', activeTab: string): string {
  return `universal_dom_edits:${selectedGame}:${activeTab}`;
}

export function extractEditableText(el: HTMLElement): string {
  // If element has child elements (e.g. a button with an SVG icon + text), check direct text nodes first
  if (el.children.length === 0) {
    return (el.textContent || '').trim();
  }
  const directText = Array.from(el.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent || '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (directText.length > 0) return directText;

  // Otherwise if it only contains simple inline formatting elements (no icons/layout blocks), return full text
  const allInline = Array.from(el.children).every((c) => INLINE_ONLY_CHILDREN.has(c.tagName));
  if (allInline) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }
  return '';
}

function isSimpleEditableTextElement(el: HTMLElement): boolean {
  const tag = el.tagName;
  if (!EDITABLE_TEXT_TAGS.has(tag)) return false;

  // Never select giant layout wrappers
  if (tag === 'DIV') {
    if (el.children.length > 4) return false;
    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
    );
    const allInline =
      el.children.length > 0 && Array.from(el.children).every((c) => INLINE_ONLY_CHILDREN.has(c.tagName));
    if (!hasDirectText && !allInline) return false;
  }

  const text = extractEditableText(el);
  if (!text || text.length > 2000) return false;

  // Skip empty/tiny invisible elements
  const rect = el.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) return false;

  return true;
}

export function findEditableTarget(rawTarget: EventTarget | null, root: HTMLElement): EditableTarget | null {
  if (!(rawTarget instanceof Element)) return null;
  if (!root.contains(rawTarget)) return null;
  if (rawTarget.closest('[data-admin-ui="true"]')) return null;

  // Direct image hit (skip images inside SeasonMechanicsView's dedicated drag/resize frame)
  if (rawTarget.tagName === 'IMG') {
    if (rawTarget.closest('[data-season-art-frame="true"]')) return null;
    const img = rawTarget as HTMLImageElement;
    return {
      element: img,
      kind: 'image',
      tag: 'IMG',
      currentText: img.alt || '',
      currentSrc: img.currentSrc || img.getAttribute('src') || ''
    };
  }

  // Skip interactive form controls / SVG internals
  if (SKIP_TAGS.has(rawTarget.tagName)) {
    // If clicking an SVG inside a button/a, walk up to the button/a
    const parentBtn = rawTarget.closest('button, a');
    if (parentBtn instanceof HTMLElement && root.contains(parentBtn) && !parentBtn.closest('[data-admin-ui="true"]')) {
      const text = extractEditableText(parentBtn);
      if (text) {
        return {
          element: parentBtn,
          kind: 'text',
          tag: parentBtn.tagName,
          currentText: text,
          currentSrc: ''
        };
      }
    }
    return null;
  }

  // Walk up up to 4 levels to find the tightest editable text element
  let cur: HTMLElement | null = rawTarget instanceof HTMLElement ? rawTarget : rawTarget.parentElement;
  for (let depth = 0; depth < 4 && cur && cur !== root; depth++) {
    if (cur.dataset?.adminUi === 'true') return null;
    if (isSimpleEditableTextElement(cur)) {
      return {
        element: cur,
        kind: 'text',
        tag: cur.tagName,
        currentText: extractEditableText(cur),
        currentSrc: ''
      };
    }
    cur = cur.parentElement;
  }

  return null;
}

export function buildRelativeSelector(el: HTMLElement, root: HTMLElement): string {
  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && cur !== root && cur.parentElement) {
    const tag = cur.tagName.toLowerCase();
    const parent: HTMLElement = cur.parentElement;
    let index = 1;
    let sibling = cur.previousElementSibling;
    while (sibling) {
      if (sibling.tagName === cur.tagName) index++;
      sibling = sibling.previousElementSibling;
    }
    parts.unshift(`${tag}:nth-of-type(${index})`);
    cur = parent;
  }
  return parts.join(' > ');
}

function setElementTextSafely(el: HTMLElement, nextText: string): void {
  if (el.children.length === 0) {
    if (el.textContent !== nextText) {
      el.textContent = nextText;
    }
    return;
  }

  const textNodes = Array.from(el.childNodes).filter(
    (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
  );
  if (textNodes.length > 0) {
    if (textNodes[0].textContent !== nextText) {
      textNodes[0].textContent = nextText;
    }
    for (let i = 1; i < textNodes.length; i++) {
      if (textNodes[i].textContent !== '') textNodes[i].textContent = '';
    }
    return;
  }

  const allInline = Array.from(el.children).every((c) => INLINE_ONLY_CHILDREN.has(c.tagName));
  if (allInline && el.textContent !== nextText) {
    el.textContent = nextText;
  }
}

export function findMatchingElement(root: HTMLElement, edit: UniversalDomEdit): HTMLElement | null {
  // 1. Already stamped with this edit ID
  const stamped = root.querySelector(`[data-exile-edit-id="${CSS.escape(edit.id)}"]`);
  if (stamped instanceof HTMLElement) return stamped;

  // 2. Try exact structural selector first
  if (edit.selector) {
    try {
      const candidate = root.querySelector(edit.selector);
      if (candidate instanceof HTMLElement && candidate.tagName === edit.tag) {
        if (edit.kind === 'image') {
          const img = candidate as HTMLImageElement;
          const src = img.dataset.exileOrigSrc || img.getAttribute('src') || img.currentSrc || '';
          if (!edit.originalSrc || src === edit.originalSrc || src === edit.newSrc) {
            return candidate;
          }
        } else {
          const current = normalizeTextFingerprint(
            candidate.dataset.exileOrigText || extractEditableText(candidate)
          );
          if (
            !edit.originalText ||
            current === edit.originalText ||
            current === normalizeTextFingerprint(edit.newText || '')
          ) {
            return candidate;
          }
        }
      }
    } catch {
      // Ignore malformed selector
    }
  }

  // 3. Resilient fallback: match by tag + originalText/originalSrc fingerprint
  const candidates = root.querySelectorAll(edit.tag.toLowerCase());
  for (const node of Array.from(candidates)) {
    if (!(node instanceof HTMLElement)) continue;
    if (node.closest('[data-admin-ui="true"]')) continue;
    if (edit.kind === 'image') {
      const img = node as HTMLImageElement;
      const src = img.dataset.exileOrigSrc || img.getAttribute('src') || img.currentSrc || '';
      if (edit.originalSrc && src === edit.originalSrc) return node;
    } else if (edit.originalText) {
      const fp = normalizeTextFingerprint(node.dataset.exileOrigText || extractEditableText(node));
      if (fp === edit.originalText) return node;
    }
  }

  return null;
}

export function applySingleEdit(el: HTMLElement, edit: UniversalDomEdit): void {
  el.dataset.exileEditId = edit.id;

  if (edit.hidden) {
    if (el.dataset.exileOrigDisplay === undefined) {
      el.dataset.exileOrigDisplay = el.style.display || '';
    }
    el.style.display = 'none';
    return;
  } else if (el.dataset.exileOrigDisplay !== undefined) {
    el.style.display = el.dataset.exileOrigDisplay;
  }

  if (edit.kind === 'text' && typeof edit.newText === 'string') {
    if (el.dataset.exileOrigText === undefined) {
      el.dataset.exileOrigText = extractEditableText(el);
    }
    setElementTextSafely(el, edit.newText);
  } else if (edit.kind === 'image' && el.tagName === 'IMG') {
    const img = el as HTMLImageElement;
    if (img.dataset.exileOrigSrc === undefined) {
      img.dataset.exileOrigSrc = img.getAttribute('src') || img.currentSrc || '';
    }
    if (edit.newSrc && img.getAttribute('src') !== edit.newSrc) {
      img.src = edit.newSrc;
    }
    if (typeof edit.posX === 'number' && typeof edit.posY === 'number') {
      img.style.objectPosition = `${edit.posX}% ${edit.posY}%`;
    }
    if (typeof edit.zoom === 'number' && edit.zoom !== 1) {
      img.style.transform = `scale(${edit.zoom})`;
      img.style.transformOrigin = 'center center';
    } else if (edit.zoom === 1) {
      img.style.transform = '';
    }
  }
}

export function revertSingleEdit(root: HTMLElement, edit: UniversalDomEdit): void {
  const el = findMatchingElement(root, edit);
  if (!el) return;

  if (el.dataset.exileOrigDisplay !== undefined) {
    el.style.display = el.dataset.exileOrigDisplay;
    delete el.dataset.exileOrigDisplay;
  }

  if (edit.kind === 'text' && el.dataset.exileOrigText !== undefined) {
    setElementTextSafely(el, el.dataset.exileOrigText);
    delete el.dataset.exileOrigText;
  } else if (edit.kind === 'image' && el.tagName === 'IMG') {
    const img = el as HTMLImageElement;
    if (img.dataset.exileOrigSrc !== undefined) {
      img.src = img.dataset.exileOrigSrc;
      delete img.dataset.exileOrigSrc;
    }
    img.style.objectPosition = '';
    img.style.transform = '';
  }

  delete el.dataset.exileEditId;
}

export function applyUniversalEdits(root: HTMLElement, edits: UniversalDomEdit[]): void {
  if (!Array.isArray(edits) || edits.length === 0) return;
  for (const edit of edits) {
    const target = findMatchingElement(root, edit);
    if (target) {
      applySingleEdit(target, edit);
    }
  }
}
