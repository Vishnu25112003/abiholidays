import { defaultSettings, settingKeys, type SettingKey } from '../config/defaultSettings.js';
import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
import { settingSchemas } from '../validators/settings.validator.js';
import { collectPublicIds, deleteImages, removedIds } from './image.service.js';

type Settings = { [K in SettingKey]: (typeof defaultSettings)[K] };

/** All website content blocks, with defaults filled in for anything missing. */
export async function getAll(): Promise<Settings> {
  const rows = await prisma.siteSetting.findMany();
  const stored = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const result = {} as Record<string, unknown>;
  for (const key of settingKeys) {
    const value = stored[key];
    result[key] =
      value && typeof value === 'object' && !Array.isArray(value)
        ? { ...defaultSettings[key], ...(value as object) }
        : defaultSettings[key];
  }
  return result as Settings;
}

export async function get<K extends SettingKey>(key: K): Promise<Settings[K]> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  const value = row?.value;
  return (
    value && typeof value === 'object' && !Array.isArray(value)
      ? { ...defaultSettings[key], ...(value as object) }
      : defaultSettings[key]
  ) as Settings[K];
}

export async function update(key: SettingKey, input: unknown) {
  const value = settingSchemas[key].parse(input) as Prisma.InputJsonValue;
  const before = await prisma.siteSetting.findUnique({ where: { key } });

  await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });

  // Remove replaced images from Cloudinary.
  await deleteImages(removedIds(collectPublicIds(before?.value), collectPublicIds(value)));
  return get(key);
}
