import type { ComponentType } from 'react';
import type { ArchiveManifest, CurationManifest, ResolvedArchive } from '../types/archive';

// Pluggable Auto-Discovery via Vite import.meta.glob
// Contributors drop files into archives/<branch>/<id>/archive.json (+ optional essay.md, widget.tsx)
// and curations/<id>/curation.json — zero central registry edits needed!

const archiveModules = import.meta.glob('../../archives/**/archive.json', {
  eager: true,
  import: 'default',
}) as Record<string, ArchiveManifest>;

const essayModules = import.meta.glob('../../archives/**/essay.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const widgetModules = import.meta.glob('../../archives/**/widget.tsx', {
  eager: true,
  import: 'default',
}) as Record<string, ComponentType<{ archive: ResolvedArchive }>>;

const curationModules = import.meta.glob('../../curations/**/curation.json', {
  eager: true,
  import: 'default',
}) as Record<string, CurationManifest>;

function folderKey(filePath: string): string {
  const parts = filePath.split('/');
  parts.pop();
  return parts.join('/');
}

export function loadMuseumCatalog(): {
  archives: ResolvedArchive[];
  byId: Map<string, ResolvedArchive>;
  curations: CurationManifest[];
} {
  const essayByFolder = new Map<string, string>();
  for (const [p, raw] of Object.entries(essayModules)) {
    essayByFolder.set(folderKey(p), raw);
  }

  const widgetByFolder = new Map<string, ComponentType<{ archive: ResolvedArchive }>>();
  for (const [p, comp] of Object.entries(widgetModules)) {
    widgetByFolder.set(folderKey(p), comp);
  }

  const resolvedList: ResolvedArchive[] = [];
  const byId = new Map<string, ResolvedArchive>();

  for (const [path, manifest] of Object.entries(archiveModules)) {
    const folder = folderKey(path);
    const item: ResolvedArchive = {
      ...manifest,
      essayMarkdown: essayByFolder.get(folder),
      WidgetComponent: widgetByFolder.get(folder),
      resolvedFollows: [],
      resolvedPrecedes: [],
    };
    resolvedList.push(item);
    byId.set(item.id, item);
  }

  // Build bidirectional causal lineage graph automatically
  const followsMap = new Map<string, Set<string>>();
  const precedesMap = new Map<string, Set<string>>();

  for (const item of resolvedList) {
    followsMap.set(item.id, new Set(item.lineage?.follows ?? []));
    precedesMap.set(item.id, new Set(item.lineage?.precedes ?? []));
  }

  for (const item of resolvedList) {
    for (const prevId of followsMap.get(item.id) ?? []) {
      precedesMap.get(prevId)?.add(item.id);
    }
    for (const nextId of precedesMap.get(item.id) ?? []) {
      followsMap.get(nextId)?.add(item.id);
    }
  }

  for (const item of resolvedList) {
    item.resolvedFollows = [...(followsMap.get(item.id) ?? [])]
      .map((id) => byId.get(id))
      .filter((x): x is ResolvedArchive => Boolean(x))
      .sort((a, b) => a.year - b.year);

    item.resolvedPrecedes = [...(precedesMap.get(item.id) ?? [])]
      .map((id) => byId.get(id))
      .filter((x): x is ResolvedArchive => Boolean(x))
      .sort((a, b) => a.year - b.year);
  }

  resolvedList.sort((a, b) => a.year - b.year);

  const curations = Object.values(curationModules).sort((a, b) =>
    a.id.localeCompare(b.id)
  );

  return { archives: resolvedList, byId, curations };
}
