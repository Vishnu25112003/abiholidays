import type { UploadApiResponse } from 'cloudinary';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';

export const uploadFolders = ['packages', 'destinations', 'tours', 'vehicles', 'content', 'general'] as const;
export type UploadFolder = (typeof uploadFolders)[number];

function ensureConfigured() {
  if (!isCloudinaryConfigured) {
    throw new ApiError(
      503,
      'Image upload is not configured. Add the Cloudinary keys to server/.env and restart the server.',
    );
  }
}

export async function uploadImage(file: Express.Multer.File, folder: UploadFolder) {
  ensureConfigured();
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `abiholidays/${folder}`,
        resource_type: 'image',
        // Keep originals at a sensible size; delivery format/quality is chosen per request.
        transformation: [{ width: 2400, height: 2400, crop: 'limit' }],
      },
      (error, res) => (error || !res ? reject(error ?? new Error('Upload failed')) : resolve(res)),
    );
    stream.end(file.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

/** Deletes images from Cloudinary. Failures are logged, never thrown. */
export async function deleteImages(publicIds: (string | null | undefined)[]) {
  const ids = [...new Set(publicIds.filter((id): id is string => Boolean(id)))];
  if (!ids.length || !isCloudinaryConfigured) return;
  await Promise.all(
    ids.map((id) =>
      cloudinary.uploader
        .destroy(id)
        .catch((err: unknown) => console.warn('Cloudinary delete failed', id, err)),
    ),
  );
}

/** publicIds that were in `before` but are no longer in `after`. */
export function removedIds(before: (string | null)[], after: (string | null | undefined)[]) {
  const keep = new Set(after.filter(Boolean));
  return before.filter((id): id is string => Boolean(id) && !keep.has(id));
}

/** Collects every "...PublicId" / "publicId" value inside a JSON value. */
export function collectPublicIds(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => collectPublicIds(v, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (/publicid$/i.test(k) && typeof v === 'string' && v) out.push(v);
      else collectPublicIds(v, out);
    }
  }
  return out;
}
