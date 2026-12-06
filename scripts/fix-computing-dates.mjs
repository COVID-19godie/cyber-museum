import fs from 'node:fs';
import path from 'node:path';

const FILES = [
  'ingest/internet-protocols-ai-wave4.json',
  'ingest/internet-protocols-ai-wave5.json',
  'ingest/internet-protocols-ai-wave7.json',
];

const PLACEHOLDER_YEARS = new Set([1880, 1900, 1950, 1985]);

const CURATED_YEARS = {
  'smg-co8103383': 1995, // Turnpike internet software
  'smg-co8400611': 2008, // Asus Eee 900 series netbook
  'wd-q115564437': 2022, // ChatGPT
  'wd-q137401468': 2025, // GPT-5.2
  'wd-q23016184': 2016, // AlphaGo vs Lee Sedol
  'wd-q187899': 1997, // Deep Blue
  'wd-q979607': 1996, // Deep Blue vs Kasparov 1996
  'wd-q2631085': 1997, // Deep Blue vs Kasparov 1997
  'wd-q2551624': 1998, // IPv6
  'wd-q8024461': 1994, // IPng
  'wd-q178995': 1994, // HTTP Cookie
  'wd-q17084460': 1989, // Convolutional Neural Network
  'wd-q25104379': 2014, // Generative Adversarial Network
  'wd-q20722857': 2013, // Deep Q-Network
  'wd-q124062585': 2018, // DeepLab V3+
  'wd-q142019509': 2020, // Liquid Neural Network
  'wd-q16831193': 1993, // Siamese neural network
  'wd-q131630254': 2023, // YandexART
  'wd-q136281925': 2022, // BirdNET v2
  'wd-q6368': 1990, // Web browser
  'wd-q11288': 1990, // Web server
  'wd-q4182287': 1990, // Search engine
  'wd-q11189': 1994, // Proxy server
  'wd-q8803': 1974, // TCP
  'wd-q11103': 1981, // IPv4
  'wd-q81414': 1974, // Internet protocol suite
  'wd-q11135': 1981, // IP address
  'wd-q11182': 1994, // NAT
  'wd-q79984': 1973, // Ethernet
  'wd-q2474721': 2002, // 10 Gigabit Ethernet
  'wd-q831858': 2003, // Power over Ethernet
  'wd-q166936': 1986, // IMAP
  'wd-q160470': 1969, // Telnet
  'wd-q186224': 1999, // WAP
  'wd-q81945': 1995, // VoIP
  'wd-q50826096': 2018, // DNS over HTTPS
  'wd-q1089478': 2011, // IPv4 address exhaustion
  'wd-q215179': 1990, // Point-to-Point Protocol
  'wd-q32867': 1983, // Root name server
};

function extractYearFromClaims(claims) {
  for (const prop of ['P571', 'P577', 'P585', 'P580']) {
    const arr = claims?.[prop];
    if (!Array.isArray(arr)) continue;
    for (const stmt of arr) {
      const time = stmt?.mainsnak?.datavalue?.value?.time;
      if (typeof time === 'string') {
        const m = time.match(/^([+-]?\d{4})/);
        if (m) {
          const y = parseInt(m[1], 10);
          if (y >= 1800 && y <= 2026) return y;
        }
      }
    }
  }
  return null;
}

async function fetchWikidataYears(qids) {
  const result = {};
  for (let i = 0; i < qids.length; i += 50) {
    const batch = qids.slice(i, i + 50);
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${batch.join('|')}&props=claims&format=json`;
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'CyberMuseumBot/1.0 (https://github.com/COVID-19godie/cyber-museum)' },
      });
      if (!res.ok) continue;
      const data = await res.json();
      for (const [qid, entity] of Object.entries(data.entities || {})) {
        const y = extractYearFromClaims(entity.claims);
        if (y) result[qid] = y;
      }
    } catch (e) {
      console.error('Wikidata batch error:', e.message);
    }
  }
  return result;
}

async function main() {
  const qidsNeeded = new Set();
  const datasets = [];
  for (const rel of FILES) {
    const full = path.resolve(rel);
    const items = JSON.parse(fs.readFileSync(full, 'utf-8'));
    datasets.push({ rel, full, items });
    for (const it of items) {
      if (PLACEHOLDER_YEARS.has(it.year) && !CURATED_YEARS[it.id] && it.id.startsWith('wd-q')) {
        qidsNeeded.add(it.id.replace('wd-q', 'Q'));
      }
    }
  }

  console.log(`Querying Wikidata for ${qidsNeeded.size} items with placeholder years...`);
  const wdYears = await fetchWikidataYears([...qidsNeeded]);
  console.log(`Resolved ${Object.keys(wdYears).length} years from Wikidata.`);

  let updated = 0;
  for (const { rel, full, items } of datasets) {
    for (const it of items) {
      if (CURATED_YEARS[it.id]) {
        const y = CURATED_YEARS[it.id];
        if (it.year !== y) {
          it.year = y;
          it.yearLabel = String(y);
          updated++;
        }
      } else if (PLACEHOLDER_YEARS.has(it.year) && it.id.startsWith('wd-q')) {
        const qid = it.id.replace('wd-q', 'Q');
        if (wdYears[qid] && wdYears[qid] !== it.year) {
          it.year = wdYears[qid];
          it.yearLabel = String(wdYears[qid]);
          updated++;
        }
      }
    }
    fs.writeFileSync(full, JSON.stringify(items, null, 2) + '\n', 'utf-8');
    console.log(`Saved ${rel}`);
  }
  console.log(`Total updated items: ${updated}`);
}

main();
