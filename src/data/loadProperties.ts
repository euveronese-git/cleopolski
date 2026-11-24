import type { Property } from '../types';

const modules = import.meta.glob('../../content/properties/*.json', {
  eager: true,
}) as Record<string, { default: Property }>;

function flattenImages(images: unknown): string[] {
  const out: string[] = [];
  const walk = (item: unknown) => {
    if (!item) return;
    if (Array.isArray(item)) {
      item.forEach(walk);
      return;
    }
    if (typeof item === 'string' && item.trim()) out.push(item.trim());
  };
  walk(images);
  return [...new Set(out)];
}

function toOptionalNumber(value: unknown): number | undefined {
  if (value === '' || value == null || value === false) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function normalizeProperty(raw: Property, filePath: string): Property {
  const fileId = filePath.split(/[/\\]/).pop()?.replace(/\.json$/i, '') || raw.id;
  const bathrooms = typeof raw.bathrooms === 'number' && raw.bathrooms < 0 ? 0 : (raw.bathrooms ?? 0);

  return {
    ...raw,
    id: raw.id || fileId,
    images: flattenImages(raw.images),
    features: Array.isArray(raw.features) ? raw.features.filter(Boolean) : [],
    bathrooms,
    condoFee: toOptionalNumber(raw.condoFee),
    iptuAnnual: toOptionalNumber(raw.iptuAnnual),
  };
}

export const INITIAL_PROPERTIES: Property[] = Object.entries(modules)
  .map(([filePath, mod]) => normalizeProperty(mod.default, filePath))
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
