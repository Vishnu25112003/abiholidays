import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Loads environment files. Real environment variables (e.g. set in the Hostinger panel) always win.
 * 1. `<repo>/.env.local` – Neon database variables written by `neon init` / `neon env pull`.
 * 2. `server/.env`      – everything else (JWT, admin, Cloudinary…).
 * The first file to set a variable wins, so the Neon DATABASE_URL takes priority over server/.env.
 */
const here = path.dirname(fileURLToPath(import.meta.url)); // server/src/config or server/dist/config
const serverDir = path.resolve(here, '../..');

dotenv.config({ path: path.resolve(serverDir, '../.env.local'), quiet: true });
dotenv.config({ path: path.resolve(serverDir, '.env'), quiet: true });
