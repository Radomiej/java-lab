import { readFileSync } from 'node:fs';
import { engineGuide } from '../src/data/engineGuide.js';
import { gameGenreGuides } from '../src/data/gameGenreGuides.js';

const textSources = [
  { path: '../shared/lab-game-v2/SKILLS.md', source: 'shared/lab-game-v2/SKILLS.md' },
  { path: '../shared/lab-game-v2/MOTION.md', source: 'shared/lab-game-v2/MOTION.md' },
  { path: '../shared/lab-game-v2/EFFECTS.md', source: 'shared/lab-game-v2/EFFECTS.md' },
  { path: '../shared/lab-game-v2/UI.md', source: 'shared/lab-game-v2/UI.md' },
  { path: '../docs/game-genres.md', source: 'docs/game-genres.md' },
  { path: '../docs/game-engine.md', source: 'docs/game-engine.md' },
  { path: '../docs/playground-przewodnik.md', source: 'docs/playground-przewodnik.md' },
  { path: '../docs/gamedev-learning-path-v3.md', source: 'docs/gamedev-learning-path-v3.md' },
  { path: '../docs/gamedev-lekcje-tresc.md', source: 'docs/gamedev-lekcje-tresc.md' },
  { path: '../shared/lab-game-v2/API.md', source: 'shared/lab-game-v2/API.md' },
  { path: '../shared/lab-game-v2/INPUT.md', source: 'shared/lab-game-v2/INPUT.md' },
  { path: '../shared/lab-game-v2/AUDIO.md', source: 'shared/lab-game-v2/AUDIO.md' },
];
const engineGuideSource = '../src/data/engineGuide.js';
const catalogSource = '../shared/lab-game-v2/editor/api-catalog.json';
const catalogRaw = readFileSync(new URL(catalogSource, import.meta.url), 'utf8');
const catalog = JSON.parse(catalogRaw);
const docs = [];

function addDocument(source, title, text) {
  const content = String(text ?? '').trim();
  if (!content) return;
  docs.push({ source, title, text: content });
}

function splitLongText(text, maxChars = 1600) {
  const chunks = [];
  let remaining = text.trim();
  while (remaining.length > maxChars) {
    let end = remaining.lastIndexOf('\n', maxChars);
    if (end < maxChars * 0.6) end = remaining.lastIndexOf(' ', maxChars);
    if (end < maxChars * 0.6) end = maxChars;
    chunks.push(remaining.slice(0, end).trim());
    remaining = remaining.slice(end).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

function indexMarkdown({ path, source }) {
  const markdown = readFileSync(new URL(path, import.meta.url), 'utf8');
  let heading = source;
  let sectionLines = [];
  let sectionIndex = 0;
  const flush = () => {
    const section = sectionLines.join('\n').trim();
    sectionLines = [];
    if (!section) return;
    for (const chunk of splitLongText(section)) {
      sectionIndex += 1;
      addDocument(source, sectionIndex === 1 ? heading : `${heading} (${sectionIndex})`, `${heading}\n${chunk}`);
    }
  };
  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(/^\s{0,3}#{1,6}\s+(.+)/);
    if (match) {
      flush();
      heading = match[1].trim();
      sectionIndex = 0;
    } else {
      sectionLines.push(line);
    }
  }
  flush();
}

for (const entry of engineGuide) {
  addDocument(
    'src/data/engineGuide.js',
    `${entry.name} · ${entry.group}`,
    `${entry.name}\n${entry.description}\nElementy API: ${entry.fields}\nPrzykład:\n${entry.example}`,
  );
}

for (const [name, entry] of Object.entries(catalog)) {
  const members = (entry.members ?? []).map(member => member.signature || member.name).join('\n');
  addDocument(
    'shared/lab-game-v2/editor/api-catalog.json',
    `Sygnatury API · ${name}`,
    `${name}\nRodzice: ${(entry.parents ?? []).join(', ') || 'brak'}\n${members}`,
  );
}

for (const guide of gameGenreGuides) {
  for (const step of guide.steps) addDocument('src/data/gameGenreGuides.js', `${guide.title} · ${step.title}`, `${guide.description}\n${step.text}\n${step.code ?? ''}\nEfekt: ${step.effect}`);
}
for (const source of textSources) indexMarkdown(source);

function tokenize(value) {
  const normalized = String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
  // Keep full API identifiers for exact searches, while also indexing their
  // punctuation- and camel-case-separated parts (e.g. controller.jump).
  const identifiers = normalized.match(/[\p{L}\p{N}_$#.]+/gu) ?? [];
  return identifiers.flatMap(identifier => {
    const separated = identifier
      .replace(/([a-z\p{N}])([A-Z])/gu, '$1 $2')
      .replace(/([A-Z])([A-Z][a-z])/gu, '$1 $2')
      .replace(/[.$#]+/g, ' ');
    return [identifier.toLocaleLowerCase('pl'), ...(separated.match(/[\p{L}\p{N}_]+/gu) ?? []).map(term => term.toLocaleLowerCase('pl'))];
  });
}

const indexedDocs = docs.map(doc => {
  const tokens = tokenize(`${doc.title}\n${doc.text}`);
  const termFrequencies = new Map();
  for (const term of tokens) termFrequencies.set(term, (termFrequencies.get(term) ?? 0) + 1);
  return { ...doc, tokens, termFrequencies, length: tokens.length, titleTerms: new Set(tokenize(doc.title)) };
});
const documentFrequency = new Map();
for (const doc of indexedDocs) {
  for (const term of doc.termFrequencies.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
}
const averageLength = indexedDocs.reduce((sum, doc) => sum + doc.length, 0) / Math.max(1, indexedDocs.length);

const sourceFiles = [
  { path: '../src/data/gameGenreGuides.js', source: 'src/data/gameGenreGuides.js' },
  { path: engineGuideSource, source: 'src/data/engineGuide.js' },
  { path: catalogSource, source: 'shared/lab-game-v2/editor/api-catalog.json' },
  ...textSources,
];
export const tutorDocsStats = Object.freeze({
  chunks: indexedDocs.length,
  sources: sourceFiles.length,
  bytes: sourceFiles.reduce((sum, file) => sum + Buffer.byteLength(readFileSync(new URL(file.path, import.meta.url))), 0),
});

export function searchJavaDocs(query, { limit = 6 } = {}) {
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return [];
  const count = Math.max(1, Math.min(8, Number(limit) || 6));
  const k1 = 1.2;
  const b = 0.75;
  const ranked = indexedDocs.map(doc => {
    let score = 0;
    for (const term of terms) {
      const frequency = doc.termFrequencies.get(term) ?? 0;
      if (!frequency) continue;
      const df = documentFrequency.get(term) ?? 0;
      const idf = Math.log(1 + (indexedDocs.length - df + 0.5) / (df + 0.5));
      const normalizedFrequency = (frequency * (k1 + 1))
        / (frequency + k1 * (1 - b + b * doc.length / Math.max(1, averageLength)));
      score += idf * normalizedFrequency * (doc.titleTerms.has(term) ? 1.5 : 1);
    }
    return { doc, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);

  return ranked.slice(0, count).map(({ doc, score }) => ({
    source: doc.source,
    title: doc.title,
    // Chunks are capped at 1600 chars when indexed; preserve the complete
    // chunk so signatures and the end of code examples are not cut off.
    excerpt: doc.text,
    score: Math.round(score * 1000) / 1000,
  }));
}
