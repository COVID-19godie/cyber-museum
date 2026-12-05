import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const rl = readline.createInterface({ input, output });

const id = (await rl.question('Exhibit ID (kebab-case, e.g. apollo-11): ')).trim();
const branch = (await rl.question('Branch (aerospace|computing|instruments|industrial|bioscience): ')).trim();
const year = Number((await rl.question('Year (number, e.g. 1969): ')).trim());
const titleZh = (await rl.question('Title (zh): ')).trim();
const titleEn = (await rl.question('Title (en): ')).trim();
const institution = (await rl.question('Institution name: ')).trim();
const officialPage = (await rl.question('Official museum URL: ')).trim();
const image = (await rl.question('Image URL (optional): ')).trim();
const contributor = (await rl.question('Your GitHub handle: ')).trim() || 'contributor';

rl.close();

const dir = path.join('archives', branch, id);
fs.mkdirSync(dir, { recursive: true });

const manifest = {
  $schema: '../../../schemas/archive.schema.json',
  id,
  branch,
  year,
  yearLabel: String(year),
  title: { zh: titleZh, en: titleEn },
  subtitle: { zh: titleZh, en: titleEn },
  institution: { name: institution },
  license: 'CC0 / Public Domain',
  mediaLayer: 'native-image',
  links: {
    officialPage,
    image: image || null,
  },
  summary: {
    zh: '请补充至少 10 字的中文策展简介。',
    en: 'Please add an English curatorial summary of at least 10 characters.',
  },
  lineage: { follows: [], precedes: [] },
  tags: [],
  contributors: [contributor],
};

fs.writeFileSync(path.join(dir, 'archive.json'), JSON.stringify(manifest, null, 2));
console.log(`Created ${path.join(dir, 'archive.json')}`);
