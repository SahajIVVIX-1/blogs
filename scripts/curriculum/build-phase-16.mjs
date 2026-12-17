// node scripts/curriculum/build-phase-16.mjs
// Builds the Phase 16 study posts from phase-16.md, running each Python snippet and embedding its real output.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadStudy, studyDiagram } from '../diagrams/study.mjs';
import { slugify } from '../lib/post.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const NAME = 'Inference Systems & Efficient AI';
const FIRST = Date.parse('2026-11-28T00:00:00Z');
const DAYS = 21; // 28 Nov to 18 Dec

const lessons = fs.readFileSync(path.join(import.meta.dirname, 'phase-16.md'), 'utf8').replace(/\r/g, '')
  .split(/^@@@ /m).filter((x) => x.trim()).map((chunk) => {
    const [head, ...rest] = chunk.split('\n');
    const [title, tags, arxiv, paper] = head.split('|').map((s) => s.trim());
    return { title, tags: tags.split(','), arxiv, paper, body: rest.join('\n').trim() };
  });

const study = loadStudy();
const dates = lessons.map((_, i) => new Date(FIRST + Math.floor((i * DAYS) / lessons.length) * 864e5).toISOString().slice(0, 10));

lessons.forEach((l, i) => {
  const step = i + 1, date = dates[i];
  const code = l.body.match(/```python\n([\s\S]*?)```/);
  if (!code) throw new Error('no code: ' + l.title);
  const output = execFileSync('python', ['-c', code[1]], { encoding: 'utf8' }).replace(/\r/g, '').trimEnd();
  const diagram = studyDiagram(study, { phase: 16, step, title: l.title });
  if (!diagram) throw new Error('no diagram for 16.' + step);
  const body = l.body
    .replace(code[0], () => `## Runnable example\n\n${code[0]}\n\nOutput:\n\n\`\`\`text\n${output}\n\`\`\``)
    .replace('**Pitfall:**', `## How it fits together\n\n\`\`\`mermaid\n${diagram}\n\`\`\`\n\n## What goes wrong\n\n**Pitfall:**`);
  const q = JSON.stringify;
  const fm = [
    '---',
    `title: ${q(`${NAME} · ${l.title}`)}`,
    `date: ${q(date)}`,
    'categories: ["study"]',
    `tags: ${q([...l.tags, 'phase-16'])}`,
    `summary: ${q(`${l.title}: the idea, a small runnable Python example with its real output, a flowchart and the main pitfall.`)}`,
    'sources:',
    `  - title: ${q(l.paper)}`,
    `    url: "https://arxiv.org/abs/${l.arxiv}"`,
    '    publisher: "arXiv"',
    'phase: 16',
    `step: ${step}`,
    'draft: false',
    '---',
  ].join('\n');
  const dir = path.join(ROOT, 'src/content/posts', date.slice(0, 4), date.slice(5, 7));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${date}-inference-${step}-${slugify(l.title)}.md`), `${fm}\n\n# ${l.title}\n\n${body}\n`);
});

const lpFile = path.join(ROOT, 'src/data/learning-path.json');
const lp = JSON.parse(fs.readFileSync(lpFile, 'utf8')).filter((p) => p.n !== 16);
lp.push({ n: 16, name: NAME, from: dates[0], to: dates.at(-1), topics: lessons.map((l) => l.title) });
fs.writeFileSync(lpFile, JSON.stringify(lp, null, 2) + '\n');
console.log(`phase 16: ${lessons.length} lessons, ${dates[0]} to ${dates.at(-1)}`);
