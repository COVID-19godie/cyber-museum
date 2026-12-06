import { fetchJson, getBranchMeta, loadKnownDedupIds, parseCliArgs, parseYear, toTitleZh, writeOutput } from './_helpers.mjs';

const cli = parseCliArgs(process.argv.slice(2), {
  out: 'ingest/raw-wikidata-heritage.json',
  mode: 'default',
  limit: 500,
  branch: 'instruments',
  zone: 'optics-astronomy',
});
const outPath = cli.out;
const targetLimit = cli.limit;
const { knownIds } = await loadKnownDedupIds();

const DEFAULT_SPARQL_QUERIES = [
  {
    name: 'spacecraft-rockets',
    branch: 'aerospace',
    zone: 'rocketry-apollo',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        ?item wdt:P31/wdt:P279* wd:Q40218 .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P18 ?image . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 120
    `,
  },
  {
    name: 'early-computers',
    branch: 'computing',
    zone: 'ancient-mechanical-calc',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q178637 wd:Q185696 wd:Q569571 wd:Q216627 }
        ?item wdt:P31 ?type .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P18 ?image . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 150
    `,
  },
  {
    name: 'scientific-instruments',
    branch: 'instruments',
    zone: 'optics-astronomy',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q4213 wd:Q196839 wd:Q164992 wd:Q3099911 }
        ?item wdt:P31 ?type .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P18 ?image . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 150
    `,
  },
  {
    name: 'fossils-paleontology',
    branch: 'bioscience',
    zone: 'earth-paleontology',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        ?item wdt:P31 wd:Q40614 .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P575 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 120
    `,
  },
];

const WAVE2_SPARQL_QUERIES = [
  {
    name: 'botany-natural-history',
    branch: 'bioscience',
    zone: 'botany-natural-history',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q167346 wd:Q181916 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P571 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
  {
    name: 'earth-paleontology-wave2',
    branch: 'bioscience',
    zone: 'earth-paleontology',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q60186 wd:Q1121149 wd:Q213250 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P575 ?inception . }
        OPTIONAL { ?item wdt:P571 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
  {
    name: 'personal-computing-retro',
    branch: 'computing',
    zone: 'personal-computing-retro',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q473708 wd:Q16338 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P577 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
  {
    name: 'photography-cinema',
    branch: 'industrial',
    zone: 'photography-cinema',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q15328 wd:Q161408 wd:Q313600 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P577 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
  {
    name: 'rail-maritime-transport',
    branch: 'industrial',
    zone: 'rail-maritime-transport',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q171043 wd:Q128529 wd:Q178540 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P729 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
  {
    name: 'print-mechanics-power',
    branch: 'industrial',
    zone: 'print-mechanics-power',
    sparql: `
      SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
        VALUES ?type { wd:Q144334 wd:Q12760 wd:Q46335 }
        ?item wdt:P31 ?type .
        ?item wdt:P18 ?image .
        OPTIONAL { ?item wdt:P571 ?inception . }
        OPTIONAL { ?item wdt:P577 ?inception . }
        ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
        OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
      } LIMIT 100
    `,
  },
];

const SPARQL_QUERIES = cli.query
  ? cli.query
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((term) => {
        const escaped = term.replace(/["\\]/g, ' ');
        return {
          name: cli.zone || term,
          branch: cli.branch,
          zone: cli.zone,
          sparql: `
            SELECT DISTINCT ?item ?itemLabelEn ?itemLabelZh ?inception ?image WHERE {
              SERVICE wikibase:mwapi {
                bd:serviceParam wikibase:endpoint "www.wikidata.org" ;
                                wikibase:api "Search" ;
                                mwapi:srsearch "${escaped}" ;
                                mwapi:srnamespace "0" ;
                                mwapi:srlimit "40" .
                ?item wikibase:apiOutputItem mwapi:title .
              }
              FILTER NOT EXISTS { ?item wdt:P31 wd:Q13442814 }
              FILTER NOT EXISTS { ?item wdt:P31 wd:Q5 }
              OPTIONAL { ?item wdt:P571 ?inception . }
              ?item wdt:P18 ?image .
              ?item rdfs:label ?itemLabelEn . FILTER(LANG(?itemLabelEn) = "en")
              OPTIONAL { ?item rdfs:label ?itemLabelZh . FILTER(LANG(?itemLabelZh) = "zh") }
            } LIMIT 30
          `,
        };
      })
  : cli.mode === 'wave2'
    ? WAVE2_SPARQL_QUERIES
    : DEFAULT_SPARQL_QUERIES;

const items = [];
const seenQids = new Set();

console.log(`Fetching Wikidata SPARQL heritage batches (target=${targetLimit})...`);

for (const q of SPARQL_QUERIES) {
  if (items.length >= targetLimit) break;
  const branchMeta = getBranchMeta(q.branch);
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q.sparql)}`;
  let data;
  try {
    data = await fetchJson(url, {
      headers: {
        Accept: 'application/sparql-results+json',
        'User-Agent': 'CyberMuseumIngest/1.0 (https://github.com/COVID-19godie/cyber-museum)',
      },
    });
  } catch (e) {
    console.warn(`Wikidata query "${q.name}" error: ${e.message}`);
    continue;
  }

  for (const b of data?.results?.bindings || []) {
    if (items.length >= targetLimit) break;
    const uri = b.item?.value || '';
    const qid = uri.split('/').pop();
    if (!qid || !/^Q\d+$/.test(qid) || seenQids.has(qid) || knownIds.has(`wd-${qid.toLowerCase()}`)) continue;
    seenQids.add(qid);

    const enTitle = b.itemLabelEn?.value?.trim();
    if (!enTitle) continue;
    const zhTitle = b.itemLabelZh?.value?.trim() || toTitleZh(enTitle, `维基数据${branchMeta.archivePrefix}`);
    const year = parseYear(b.inception?.value, 1950);
    const image = b.image?.value ? b.image.value.replace(/^http:/, 'https:') : null;

    items.push({
      id: `wd-${qid.toLowerCase()}`,
      branch: q.branch,
      zone: q.zone,
      museumId: 'wikidata',
      provenanceType: 'authoritative',
      year,
      yearLabel: String(year),
      title: {
        zh: zhTitle,
        en: enTitle,
      },
      subtitle: {
        zh: `Wikidata 知识图谱结构化实体（${qid}）`,
        en: `Wikidata Structured Heritage Entity (${qid})`,
      },
      institutionName: 'Wikidata',
      wikidataQid: qid,
      mediaLayer: image ? 'native-image' : 'external-dossier',
      image,
      model3d: null,
      embedUrl: null,
      officialPage: `https://www.wikidata.org/wiki/${qid}`,
      license: 'CC0 (Wikidata)',
      summaryZh: `收录自 Wikidata 开放知识图谱（${qid}）的「${zhTitle}」结构化科技遗产条目，已关联多语言实体与开放知识库。`,
      tags: ['Wikidata', 'CC0', q.name, 'Batch-Ingest'],
    });
  }
  await new Promise((r) => setTimeout(r, 300));
}

writeOutput(outPath, items, cli.dryRun);
console.log(`✓ Fetched ${items.length} Wikidata items -> ${outPath}`);
