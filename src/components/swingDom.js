// Renderer DOM dla emulacji Swinga (TeaVM spike).
// Konsumuje strumień komend tekstowych generowany przez java.awt.UiBridge:
//   create|id|kind   add|p|c   remove|p|c   bounds|id|x|y|w|h
//   prop|id|name|value   focus|id   dispose|id   dialog|...   exit|0
// Eventy DOM odsyła przez sendEvent(id, type, data).

const FRAME_TOP = 30;   // tytuł 23px + górny border okna ~7px — jak insets JDK (30,7,7,7)
const FRAME_SIDE = 7;
let stylesInjected = false;
let zCounter = 100;

function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'swing-dom-styles';
  style.textContent = `
.swing-stage { position: relative; overflow: hidden; background: #404040; }
.swing-stage * { box-sizing: border-box; }
.swing-comp { position: absolute; margin: 0; padding: 0; font-family: "Segoe UI", Tahoma, Arial, sans-serif; font-size: 12px; color: #000; }
.swing-frame { position: absolute; background: #f0f0f0; border: 1px solid #454545; box-shadow: 0 4px 18px rgba(0,0,0,.45); }
.swing-frame-title { position: absolute; left: 0; top: 0; right: 0; height: ${FRAME_TOP - FRAME_SIDE}px; background: #f0f0f0; color: #222; font-size: 12px; display: flex; align-items: center; padding: 0 0 0 9px; user-select: none; }
.swing-frame-title-text { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.swing-frame-close { width: 44px; height: 22px; border: 0; background: transparent; color: #222; font-size: 14px; line-height: 1; padding: 0; cursor: pointer; }
.swing-frame-close:hover { background: #e81123; color: #fff; }
.swing-frame-content { position: absolute; left: ${FRAME_SIDE}px; top: ${FRAME_TOP}px; right: ${FRAME_SIDE}px; bottom: ${FRAME_SIDE}px; overflow: hidden; background: #f0f0f0; border: 1px solid #adadad; }
.swing-panel, .swing-box, .swing-rootpane, .swing-viewport, .swing-component, .swing-filler { background: transparent; }
.swing-viewport { overflow: visible; }
.swing-scrollpane { overflow: auto; background: #fff; border: 1px solid #7a7a7a; }
.swing-scrollpane.swing-v-never { overflow-y: hidden; }
.swing-scrollpane.swing-v-always { overflow-y: scroll; }
.swing-scrollpane.swing-h-never { overflow-x: hidden; }
.swing-scrollpane.swing-h-always { overflow-x: scroll; }
.swing-label { display: flex; align-items: center; overflow: hidden; white-space: nowrap; }
.swing-label img { margin-right: 4px; max-width: 100%; max-height: 100%; }
.swing-btn { font: inherit; background: #e1e1e1; border: 1px solid #adadad; padding: 0 10px; cursor: default; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: flex; align-items: center; justify-content: center; }
.swing-btn:hover:not(:disabled) { background: #e5f1fb; border-color: #0078d7; }
.swing-btn:active:not(:disabled) { background: #cce4f7; border-color: #005499; }
.swing-btn:disabled { color: #999; background: #f4f4f4; }
.swing-btn img { margin-right: 4px; max-width: 16px; max-height: 16px; }
.swing-btn.swing-default { border-color: #0078d7; }
.swing-btn.swing-toggle { }
.swing-btn.swing-toggle.swing-selected { background: #cce4f7; border-color: #005499; }
.swing-check { display: flex; align-items: center; gap: 4px; overflow: hidden; font: inherit; white-space: nowrap; }
.swing-check input { margin: 0; flex-shrink: 0; width: 13px; height: 13px; }
.swing-input { font: inherit; border: 1px solid #7a7a7a; background: #fff; padding: 1px 3px; }
.swing-input:disabled { background: #f0f0f0; color: #888; border-color: #bfbfbf; }
textarea.swing-input { resize: none; overflow: auto; }
.swing-select { font: inherit; border: 1px solid #7a7a7a; background: #fff; }
.swing-list { font: inherit; border: 1px solid #7a7a7a; background: #fff; overflow: auto; }
.swing-slider { accent-color: #4a6ea9; }
.swing-progress { position: absolute; border: 1px solid #7f7f7f; background: #fff; overflow: hidden; }
.swing-progress-fill { position: absolute; left: 0; top: 0; bottom: 0; background: #a9c9a0; }
.swing-progress-text { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #000; }
.swing-sep-h { border-top: 1px solid #9c9c9c; border-bottom: 1px solid #fff; height: 2px; }
.swing-sep-v { border-left: 1px solid #9c9c9c; border-right: 1px solid #fff; width: 2px; }
.swing-titled-title { position: absolute; top: -9px; left: 8px; background: inherit; padding: 0 4px; font-size: 12px; z-index: 1; pointer-events: none; }
.swing-comp.swing-disabled { opacity: .55; }
.swing-dialog-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.swing-dialog { min-width: 240px; max-width: 80%; background: #ececec; border: 1px solid #555; box-shadow: 0 8px 30px rgba(0,0,0,.5); }
.swing-dialog-title { background: linear-gradient(#4a6ea9, #3d5d96); color: #fff; font-size: 12px; font-weight: 600; padding: 4px 8px; }
.swing-dialog-body { padding: 14px 16px; font-size: 13px; display: flex; gap: 12px; align-items: flex-start; }
.swing-dialog-input { margin-top: 8px; }
.swing-dialog-input input, .swing-dialog-input select { width: 100%; font: inherit; border: 1px solid #999; padding: 2px 4px; }
.swing-dialog-buttons { display: flex; gap: 6px; justify-content: flex-end; padding: 0 14px 12px; }
.swing-dialog-buttons button { font: inherit; font-size: 13px; padding: 2px 16px; background: #e1e1e1; border: 1px solid #adadad; border-radius: 3px; }
`;
  document.head.appendChild(style);
}

function unesc(s) {
  return String(s ?? '').replace(/%0A/g, '\n').replace(/%0D/g, '\r').replace(/%7C/g, '|').replace(/%25/g, '%');
}
function esc(s) {
  return String(s ?? '').replace(/%/g, '%25').replace(/\|/g, '%7C').replace(/\n/g, '%0A').replace(/\r/g, '%0D');
}

const GENERIC_FONTS = {
  dialog: 'sans-serif', dialoginput: 'monospace', sansserif: 'sans-serif',
  serif: 'serif', monospaced: 'monospace',
};

function cssFont(v) {
  const m = /(italic\s+)?(bold\s+)?(\d+)px\s+(.+)/i.exec(v);
  if (!m) return null;
  const family = GENERIC_FONTS[m[4].trim().toLowerCase()] || m[4];
  return `${m[1] || ''}${m[2] || ''}${m[3]}px ${family}`;
}

export function createSwingDom(stage, { sendEvent, onExit, onOutput } = {}) {
  injectStyles();
  stage.classList.add('swing-stage');
  const els = new Map();
  let disposed = false;
  let defaultButtonId = null;

  const emit = (id, type, data) => { if (!disposed) sendEvent?.(id, type, data); };

  function wireMouse(entry) {
    const el = entry.el;
    const coords = (e) => {
      const r = el.getBoundingClientRect();
      return `${Math.round(e.clientX - r.left)}|${Math.round(e.clientY - r.top)}`;
    };
    const btn = (e) => (e.button === 0 ? 1 : e.button === 1 ? 2 : e.button === 2 ? 3 : 0);
    el.addEventListener('mousedown', (e) => emit(entry.id, 'mouse', `501|${btn(e)}|${coords(e)}|1|0`));
    el.addEventListener('mouseup', (e) => emit(entry.id, 'mouse', `502|${btn(e)}|${coords(e)}|1|0`));
    el.addEventListener('click', (e) => emit(entry.id, 'mouse', `500|${btn(e)}|${coords(e)}|${e.detail}|0`));
    el.addEventListener('mouseenter', (e) => emit(entry.id, 'mouse', `504|0|${coords(e)}|0|0`));
    el.addEventListener('mouseleave', (e) => emit(entry.id, 'mouse', `505|0|${coords(e)}|0|0`));
    el.addEventListener('mousemove', (e) => emit(entry.id, 'mouse', `503|0|${coords(e)}|0|0`));
    el.addEventListener('wheel', (e) => emit(entry.id, 'mouse', `507|0|${coords(e)}|0|${e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0}`));
  }

  function wireFocus(entry) {
    const el = entry.input || entry.el;
    el.addEventListener('focus', () => emit(entry.id, 'focus', ''));
    el.addEventListener('blur', () => emit(entry.id, 'blur', ''));
    el.addEventListener('keydown', (e) => emit(entry.id, 'key', `401|${e.keyCode || 0}|${e.key && e.key.length === 1 ? e.key[0] : ''}`));
    el.addEventListener('keyup', (e) => emit(entry.id, 'key', `402|${e.keyCode || 0}|`));
    el.addEventListener('keypress', (e) => emit(entry.id, 'key', `400|0|${e.key && e.key.length === 1 ? e.key[0] : ''}`));
  }

  function makeElement(id, kind) {
    const entry = { id, kind, el: null, input: null, content: null, selected: false, titleEl: null };
    let el;
    switch (kind) {
      case 'frame': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-frame';
        const title = document.createElement('div');
        title.className = 'swing-frame-title';
        const text = document.createElement('span');
        text.className = 'swing-frame-title-text';
        const close = document.createElement('button');
        close.className = 'swing-frame-close';
        close.textContent = '×';
        close.tabIndex = -1;
        close.addEventListener('click', () => emit(id, 'closing', ''));
        title.append(text, close);
        const content = document.createElement('div');
        content.className = 'swing-frame-content';
        el.append(title, content);
        entry.titleEl = text;
        entry.content = content;
        // Przeciąganie okna za pasek tytułu — przesuwa tylko DOM (bounds Javy nie zmieniają się, jak w prawdziwym oknie).
        title.addEventListener('mousedown', (e) => {
          if (e.target === close) return;
          e.preventDefault();
          const rect = el.getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const offX = e.clientX - rect.left, offY = e.clientY - rect.top;
          const move = (ev) => {
            el.style.left = `${ev.clientX - stageRect.left - offX}px`;
            el.style.top = `${ev.clientY - stageRect.top - offY}px`;
          };
          const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
          document.addEventListener('mousemove', move);
          document.addEventListener('mouseup', up);
        });
        break;
      }
      case 'scrollpane': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-scrollpane';
        break;
      }
      case 'viewport': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-viewport';
        break;
      }
      case 'label': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-label';
        const span = document.createElement('span');
        span.style.overflow = 'hidden';
        span.style.textOverflow = 'ellipsis';
        el.appendChild(span);
        entry.input = span;
        break;
      }
      case 'button': case 'toggle': {
        el = document.createElement('button');
        el.type = 'button';
        el.className = `swing-comp swing-btn${kind === 'toggle' ? ' swing-toggle' : ''}`;
        const span = document.createElement('span');
        el.appendChild(span);
        entry.input = span;
        if (kind === 'button') el.addEventListener('click', () => emit(id, 'action', ''));
        else el.addEventListener('click', () => { entry.selected = !entry.selected; emit(id, 'item', entry.selected ? '1' : '0'); });
        break;
      }
      case 'checkbox': case 'radio': {
        el = document.createElement('label');
        el.className = 'swing-comp swing-check';
        const input = document.createElement('input');
        input.type = kind === 'radio' ? 'radio' : 'checkbox';
        const span = document.createElement('span');
        el.append(input, span);
        entry.input = input;
        entry.span = span;
        input.addEventListener('change', () => emit(id, 'item', input.checked ? '1' : '0'));
        break;
      }
      case 'textfield': case 'password': {
        el = document.createElement('input');
        el.type = kind === 'password' ? 'password' : 'text';
        el.className = 'swing-comp swing-input';
        entry.input = el;
        el.addEventListener('input', () => emit(id, 'text', esc(el.value)));
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter') emit(id, 'action', ''); });
        break;
      }
      case 'textarea': {
        el = document.createElement('textarea');
        el.className = 'swing-comp swing-input';
        entry.input = el;
        el.addEventListener('input', () => emit(id, 'text', esc(el.value)));
        break;
      }
      case 'combobox': {
        el = document.createElement('select');
        el.className = 'swing-comp swing-select';
        entry.input = el;
        el.addEventListener('change', () => emit(id, 'select', String(el.selectedIndex)));
        break;
      }
      case 'list': {
        el = document.createElement('select');
        el.className = 'swing-comp swing-list';
        el.multiple = true;
        entry.input = el;
        el.addEventListener('change', () => {
          const idx = [...el.options].filter((o) => o.selected).map((o) => o.index).join(',');
          emit(id, 'select', idx);
        });
        break;
      }
      case 'slider': {
        el = document.createElement('input');
        el.type = 'range';
        el.className = 'swing-comp swing-slider';
        entry.input = el;
        el.addEventListener('input', () => emit(id, 'value', el.value));
        break;
      }
      case 'progressbar': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-progress';
        const fill = document.createElement('div');
        fill.className = 'swing-progress-fill';
        const text = document.createElement('div');
        text.className = 'swing-progress-text';
        el.append(fill, text);
        entry.fillEl = fill;
        entry.input = text;
        entry.min = 0; entry.max = 100; entry.value = 0; entry.string = null; entry.stringPainted = false;
        break;
      }
      case 'separator': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-sep-h';
        break;
      }
      case 'box': case 'rootpane': {
        el = document.createElement('div');
        el.className = `swing-comp swing-${kind === 'box' ? 'box' : 'rootpane'}`;
        break;
      }
      case 'filler': {
        el = document.createElement('div');
        el.className = 'swing-comp swing-filler';
        break;
      }
      case 'panel': case 'component': default: {
        el = document.createElement('div');
        el.className = 'swing-comp swing-panel';
        break;
      }
    }
    entry.el = el;
    entry.content = entry.content || el;
    el.dataset.swingId = id;
    el.dataset.swingKind = kind;
    wireMouse(entry);
    wireFocus(entry);
    els.set(id, entry);
    if (kind === 'frame') stage.appendChild(el); // okna top-level nie dostają komendy add
    return entry;
  }

  function applyBorderDesc(entry, desc) {
    const el = entry.el;
    const parts = String(desc).split('|');
    const kind = parts[0];
    el.style.border = '';
    el.style.outline = '';
    entry.titleEl?.remove();
    entry.titleEl = null;
    switch (kind) {
      case 'empty': break;
      case 'line':
        el.style.border = `${Number(parts[2]) || 1}px solid ${parts[1] || '#000'}`;
        if (parts[3] === '1') el.style.borderRadius = '6px';
        break;
      case 'matte':
        el.style.borderStyle = 'solid';
        el.style.borderWidth = `${parts[1] || 0}px ${parts[4] || 0}px ${parts[3] || 0}px ${parts[2] || 0}px`;
        el.style.borderColor = parts[5] || '#808080';
        break;
      case 'etched':
        el.style.border = `2px ${parts[1] === '0' ? 'ridge' : 'groove'} #ececec`;
        break;
      case 'bevel':
        el.style.border = `2px ${parts[1] === '0' ? 'outset' : 'inset'} #ececec`;
        break;
      case 'titled': {
        el.style.border = '2px groove #ececec';
        const title = document.createElement('span');
        title.className = 'swing-titled-title';
        title.textContent = parts[1] || '';
        if (parts[2]) title.style.color = parts[2];
        title.style.background = getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)' ? getComputedStyle(el).backgroundColor : '#ececec';
        el.appendChild(title);
        entry.titleEl = title;
        break;
      }
      case 'compound': {
        const [outer, inner] = String(desc).slice(desc.indexOf('|') + 1).split('>');
        if (outer) applyBorderDesc(entry, outer.replace(/!/g, '|'));
        if (inner && inner !== 'empty|0|0|0|0') {
          const ip = inner.replace(/!/g, '|').split('|');
          if (ip[0] === 'line' || ip[0] === 'matte') el.style.outline = `1px solid ${ip[1] && ip[0] === 'line' ? ip[1] : ip[5] || '#808080'}`;
        }
        break;
      }
      default: break;
    }
  }

  function setProgress(entry) {
    const { min, max, value, stringPainted, string } = entry;
    const frac = max > min ? (value - min) / (max - min) : 0;
    entry.fillEl.style.width = `${Math.round(frac * 100)}%`;
    const label = stringPainted ? (string ?? `${Math.round(frac * 100)}%`) : '';
    entry.input.textContent = label;
  }

  function applyProp(entry, name, rawValue) {
    const value = unesc(rawValue);
    const el = entry.el;
    switch (name) {
      case 'visible': el.style.display = value === '0' ? 'none' : ''; break;
      case 'enabled': {
        const target = entry.input && (entry.input.tagName === 'INPUT' || entry.input.tagName === 'SELECT' || entry.input.tagName === 'TEXTAREA' || entry.input.tagName === 'BUTTON') ? entry.input : (entry.el.tagName === 'BUTTON' ? entry.el : null);
        if (target) target.disabled = value === '0';
        el.classList.toggle('swing-disabled', value === '0');
        break;
      }
      case 'font': { const f = cssFont(value); if (f) el.style.font = f; break; }
      case 'fg': el.style.color = value || ''; break;
      case 'bg': el.style.background = value || ''; break;
      case 'tooltip': el.title = value; break;
      case 'opaque': if (value === '0') el.style.background = 'transparent'; break;
      case 'border': applyBorderDesc(entry, value); break;
      case 'halign': el.style.textAlign = value; el.style.justifyContent = value === 'center' ? 'center' : value === 'right' ? 'flex-end' : ''; if (entry.kind === 'textfield' || entry.kind === 'password') entry.input.style.textAlign = value; break;
      case 'valign': el.style.alignItems = value === 'top' ? 'flex-start' : value === 'bottom' ? 'flex-end' : 'center'; break;
      case 'title': if (entry.titleEl) entry.titleEl.textContent = value; break;
      case 'text': {
        if (entry.kind === 'label' || entry.kind === 'button' || entry.kind === 'toggle') entry.input.textContent = value;
        else if (entry.kind === 'checkbox' || entry.kind === 'radio') entry.span.textContent = value;
        else if (entry.input && 'value' in entry.input) { if (entry.input.value !== value) entry.input.value = value; }
        break;
      }
      case 'icon': {
        if (entry.kind === 'label' || entry.kind === 'button' || entry.kind === 'toggle') {
          el.querySelector('img')?.remove();
          if (value) {
            const img = document.createElement('img');
            img.src = value;
            img.alt = '';
            el.insertBefore(img, entry.input);
          }
        }
        break;
      }
      case 'selected': {
        entry.selected = value === '1';
        if (entry.input && (entry.input.type === 'checkbox' || entry.input.type === 'radio')) entry.input.checked = entry.selected;
        el.classList.toggle('swing-selected', entry.selected);
        break;
      }
      case 'editable': if (entry.input && 'readOnly' in entry.input) entry.input.readOnly = value !== '1'; break;
      case 'caret': if (entry.input?.setSelectionRange) { const p = Number(value) || 0; try { entry.input.setSelectionRange(p, p); } catch {} } break;
      case 'sel': { const [s, e] = value.split('|').map(Number); if (entry.input?.setSelectionRange) try { entry.input.setSelectionRange(s, e); } catch {} break; }
      case 'items': {
        if (entry.kind === 'combobox' || entry.kind === 'list') {
          const sel = new Set(entry.kind === 'list' ? [...entry.input.options].filter((o) => o.selected).map((o) => o.index) : []);
          entry.input.innerHTML = '';
          for (const line of value.split('\n')) {
            const opt = document.createElement('option');
            opt.textContent = line;
            entry.input.appendChild(opt);
          }
          if (entry.kind === 'list') for (const i of sel) if (entry.input.options[i]) entry.input.options[i].selected = true;
        }
        break;
      }
      case 'selIndex': if (entry.input) entry.input.selectedIndex = Number(value); break;
      case 'selIndices': {
        if (entry.input) {
          const wanted = new Set(value ? value.split(',').map(Number) : []);
          for (const o of entry.input.options) o.selected = wanted.has(o.index);
        }
        break;
      }
      case 'selMode': if (entry.kind === 'list') entry.input.multiple = value !== '0'; break;
      case 'scrollTo': if (entry.input?.options?.[Number(value)]) entry.input.options[Number(value)].scrollIntoView({ block: 'nearest' }); break;
      case 'min': entry.min = Number(value); if (entry.input) entry.input.min = value; if (entry.kind === 'progressbar') setProgress(entry); break;
      case 'max': entry.max = Number(value); if (entry.input) entry.input.max = value; if (entry.kind === 'progressbar') setProgress(entry); break;
      case 'value': entry.value = Number(value); if (entry.input && entry.kind === 'slider') entry.input.value = value; if (entry.kind === 'progressbar') setProgress(entry); break;
      case 'orientation': {
        const vertical = value === 'v';
        if (entry.kind === 'slider') { entry.input.style.writingMode = vertical ? 'vertical-lr' : ''; entry.input.style.direction = vertical ? 'rtl' : ''; }
        if (entry.kind === 'separator') el.className = `swing-comp ${vertical ? 'swing-sep-v' : 'swing-sep-h'}`;
        break;
      }
      case 'paintTicks': case 'paintLabels': case 'major': case 'minor': case 'paintTrack': case 'snap': break;
      case 'indeterminate': el.classList.toggle('swing-indeterminate', value === '1'); break;
      case 'string': entry.string = value; setProgress(entry); break;
      case 'stringPainted': entry.stringPainted = value === '1'; setProgress(entry); break;
      case 'vscroll': el.classList.toggle('swing-v-never', value === 'never'); el.classList.toggle('swing-v-always', value === 'always'); break;
      case 'hscroll': el.classList.toggle('swing-h-never', value === 'never'); el.classList.toggle('swing-h-always', value === 'always'); break;
      case 'wrap': if (entry.kind === 'textarea') entry.input.wrap = value === '1' ? 'soft' : 'off'; break;
      case 'wrapword': break;
      case 'tabsize': if (entry.input) entry.input.style.tabSize = value; break;
      case 'centered': if (entry.kind === 'frame' && value === '1') {
        const sr = stage.getBoundingClientRect();
        el.style.left = `${Math.max(0, (sr.width - el.offsetWidth) / 2)}px`;
        el.style.top = `${Math.max(0, (sr.height - el.offsetHeight) / 2)}px`;
        break;
      }
      case 'front': el.style.zIndex = String(++zCounter); break;
      case 'resizable': break;
      case 'defaultButton': { defaultButtonId = value ? Number(value) : null; for (const e of els.values()) e.el.classList.toggle('swing-default', e.id === defaultButtonId); break; }
      case 'cursor': el.style.cursor = value === 'hand' ? 'pointer' : value === 'wait' ? 'wait' : value === 'text' ? 'text' : value === 'move' ? 'move' : value === 'crosshair' ? 'crosshair' : 'default'; break;
      case 'dispose': removeEntry(entry); break;
      case 'echo': case 'maxrows': break;
      default: break;
    }
  }

  function removeEntry(entry) {
    if (!entry) return;
    for (const [cid, c] of els) if (c.content !== entry.content && (c.el.parentElement === entry.el || c.el.parentElement === entry.content)) removeEntry(c);
    // Usuń dzieci, których rodzicem jest ten komponent
    for (const c of [...els.values()]) {
      if (c !== entry && (c.el.parentElement === entry.el || c.el.parentElement === entry.content)) {
        c.el.remove();
        els.delete(c.id);
      }
    }
    entry.el.remove();
    els.delete(entry.id);
  }

  function applyFrame(text) {
    for (const line of String(text || '').split('\n')) {
      if (!line) continue;
      const parts = line.split('|');
      const op = parts[0];
      if (op === 'create') {
        const id = Number(parts[1]);
        makeElement(id, parts[2]);
        if (parts[2] === 'frame' && !metricsSent) { metricsSent = true; emitMetrics(); }
      } else if (op === 'add') {
        const parent = els.get(Number(parts[1]));
        const child = els.get(Number(parts[2]));
        if (parent && child) (parent.content || parent.el).appendChild(child.el);
      } else if (op === 'remove') {
        const child = els.get(Number(parts[2]));
        child?.el.remove();
      } else if (op === 'bounds') {
        const entry = els.get(Number(parts[1]));
        if (!entry) continue;
        const [x, y, w, h] = parts.slice(2, 6).map(Number);
        if (entry.kind === 'frame') {
          // Java podaje zewnętrzny rozmiar okna; pasek tytułu i border
          // są wewnątrz (content odejmuje TITLE_H + ramkę, jak insets Swinga).
          entry.el.style.left = `${x}px`;
          entry.el.style.top = `${y}px`;
          entry.el.style.width = `${w}px`;
          entry.el.style.height = `${h}px`;
        } else {
          entry.el.style.left = `${x}px`;
          entry.el.style.top = `${y}px`;
          entry.el.style.width = `${Math.max(0, w)}px`;
          entry.el.style.height = `${Math.max(0, h)}px`;
        }
      } else if (op === 'prop') {
        const entry = els.get(Number(parts[1]));
        if (entry) applyProp(entry, parts[2], parts.slice(3).join('|'));
      } else if (op === 'focus') {
        const entry = els.get(Number(parts[1]));
        (entry?.input || entry?.el)?.focus?.();
      } else if (op === 'dispose') {
        removeEntry(els.get(Number(parts[1])));
      } else if (op === 'dialog') {
        showDialog(parts.slice(1));
      } else if (op === 'exit') {
        onExit?.();
      }
    }
    fitStage();
  }

  // Sonda metryk: przeglądarka mierzy realną szerokość tekstu wzorcowego
  // w foncie komponentów i odsyła ją do Javy — UiBridge skaluje tabelę
  // charWidth, żeby preferred sizes zgadzały się z faktycznym renderem.
  let metricsSent = false;
  let metricCanvas = null;
  function emitMetrics() {
    try {
      metricCanvas ||= document.createElement('canvas');
      const ctx = metricCanvas.getContext('2d');
      ctx.font = '12px "Segoe UI", Tahoma, Arial, sans-serif';
      emit(-1, 'metrics', String(ctx.measureText('abcdefghijklmnopqrstuvwxyz').width.toFixed(1)));
    } catch { /* bez sondy — zostaje tabela heurystyczna */ }
  }

  // Skalowanie: gdy okno nie mieści się w stage'u, zmniejszamy całość
  // (transform nie zmienia boundsów Javy — tylko render, jak zoom systemu).
  function fitStage() {
    let maxX = 0, maxY = 0;
    for (const e of els.values()) {
      if (e.kind !== 'frame' || e.el.style.display === 'none') continue;
      maxX = Math.max(maxX, e.el.offsetLeft + e.el.offsetWidth);
      maxY = Math.max(maxY, e.el.offsetTop + e.el.offsetHeight);
    }
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const k = maxX > 0 && maxY > 0 && sw > 0 && sh > 0 ? Math.min(1, sw / maxX, sh / maxY) : 1;
    if (k < 0.999) { stage.style.transformOrigin = '0 0'; stage.style.transform = `scale(${k})`; }
    else stage.style.transform = '';
  }

  function showDialog(fields) {
    const kind = fields[0] || 'message';
    const message = unesc(fields[1] || '');
    const title = unesc(fields[2] || 'Wiadomość');
    const overlay = document.createElement('div');
    overlay.className = 'swing-dialog-overlay';
    const dlg = document.createElement('div');
    dlg.className = 'swing-dialog';
    const titleEl = document.createElement('div');
    titleEl.className = 'swing-dialog-title';
    titleEl.textContent = title || 'Wiadomość';
    const body = document.createElement('div');
    body.className = 'swing-dialog-body';
    const msg = document.createElement('div');
    msg.textContent = message;
    msg.style.whiteSpace = 'pre-wrap';
    body.appendChild(msg);
    const buttons = document.createElement('div');
    buttons.className = 'swing-dialog-buttons';
    const labels = kind === 'confirm' ? ['Tak', 'Nie', 'Anuluj'] : ['OK'];
    for (const label of labels) {
      const b = document.createElement('button');
      b.textContent = label;
      b.addEventListener('click', () => overlay.remove());
      buttons.appendChild(b);
    }
    dlg.append(titleEl, body, buttons);
    overlay.appendChild(dlg);
    stage.appendChild(overlay);
  }

  // Enter na elemencie nie-edycyjnym uruchamia domyślny przycisk ramki.
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || defaultButtonId == null) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    emit(defaultButtonId, 'action', '');
  };
  stage.addEventListener('keydown', onKeyDown);
  const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fitStage()) : null;
  resizeObs?.observe(stage);

  return {
    applyFrame,
    boundsDump() {
      const out = [];
      for (const [id, e] of els) {
        const r = e.el.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        out.push({ id, kind: e.kind, x: Math.round(r.left - sr.left), y: Math.round(r.top - sr.top), w: Math.round(r.width), h: Math.round(r.height) });
      }
      return out;
    },
    dispose() {
      disposed = true;
      resizeObs?.disconnect();
      stage.removeEventListener('keydown', onKeyDown);
      for (const e of els.values()) e.el.remove();
      els.clear();
    },
  };
}
