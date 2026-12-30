// node scripts/curriculum/build-phase-17.mjs
// Builds the Phase 17 study posts from phase-17.md, running each Python snippet and embedding its real output.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadStudy, studyDiagram } from '../diagrams/study.mjs';
import { slugify } from '../lib/post.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const NAME = 'Reliable Agent Systems';
const FIRST = Date.parse('2026-12-19T00:00:00Z');
const DAYS = 13; // 19 to 31 Dec

const lessons = fs.readFileSync(path.join(import.meta.dirname, 'phase-17.md'), 'utf8').replace(/\r/g, '')
  .split(/^@@@ /m).filter((x) => x.trim()).map((chunk) => {
    const [head, ...rest] = chunk.split('\n');
    const [title, tags, arxiv, paper] = head.split('|').map((s) => s.trim());
    return { title, tags: tags.split(','), arxiv, paper, body: rest.join('\n').trim() };
  });

const study = loadStudy();
const dates = lessons.map((_, i) => new Date(FIRST + Math.floor((i * DAYS) / lessons.length) * 864e5).toISOString().slice(0, 10));

lessons.forEach((l, i) => {
  const step = i + 1, date = dates[i];
  const diagram = studyDiagram(study, { phase: 17, step, title: l.title });
  if (!diagram) throw new Error('no diagram for 17.' + step);
  const fence = '\x60\x60\x60';
  let runs = 0;
  const body = l.body
    .replace(/\x60{3}python\n([\s\S]*?)\x60{3}/g, (block, code) => {
      const output = execFileSync('python', ['-c', code], { encoding: 'utf8' }).replace(/\r/g, '').trimEnd();
      runs++;
      return `${block}\n\nOutput:\n\n${fence}text\n${output}\n${fence}`;
    })
    .replace('## Failure gallery', () => `## The control flow\n\n${fence}mermaid\n${diagram}\n${fence}\n\n## Failure gallery`);
  if (runs !== 2) throw new Error('expected 2 experiments in ' + l.title + ', ran ' + runs);
  const q = JSON.stringify;
  const fm = [
    '---',
    `title: ${q(`${NAME} · ${l.title}`)}`,
    `date: ${q(date)}`,
    'categories: ["study"]',
    `tags: ${q([...l.tags, 'phase-17'])}`,
    `summary: ${q(`${l.title}: a question to answer first, two runnable experiments with real output, a flowchart, a failure table and an exercise.`)}`,
    'sources:',
    `  - title: ${q(l.paper)}`,
    `    url: "https://arxiv.org/abs/${l.arxiv}"`,
    '    publisher: "arXiv"',
    'phase: 17',
    `step: ${step}`,
    'draft: false',
    '---',
  ].join('\n');
  const dir = path.join(ROOT, 'src/content/posts', date.slice(0, 4), date.slice(5, 7));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${date}-agents-${step}-${slugify(l.title)}.md`), `${fm}\n\n# ${l.title}\n\n${body}\n`);
});

const lpFile = path.join(ROOT, 'src/data/learning-path.json');
const lp = JSON.parse(fs.readFileSync(lpFile, 'utf8')).filter((p) => p.n !== 17);
lp.push({ n: 17, name: NAME, from: dates[0], to: dates.at(-1), topics: lessons.map((l) => l.title) });
fs.writeFileSync(lpFile, JSON.stringify(lp, null, 2) + '\n');
console.log(`phase 17: ${lessons.length} lessons, ${dates[0]} to ${dates.at(-1)}`);
