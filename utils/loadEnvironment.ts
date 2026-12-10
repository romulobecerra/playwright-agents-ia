import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

const profiles = new Set(['qa', 'dev']);
let loadedProfile: string | undefined;

export function loadEnvironment(): string {
  const profile = process.env.APP_ENV?.trim().toLowerCase() || 'qa';
  if (!profiles.has(profile)) {
    throw new Error('APP_ENV must be one of: qa, dev.');
  }

  if (loadedProfile === profile) {
    return profile;
  }

  const fileName = `.env.${profile}`;
  const filePath = resolve(process.cwd(), fileName);
  if (!existsSync(filePath)) {
    throw new Error(`Environment profile file not found: ${fileName}`);
  }

  process.env.APP_ENV = profile;
  // The selected profile must win over variables injected by Docker Compose
  // (for example, `.env` being loaded through `env_file`).
  const result = dotenv.config({ path: filePath, override: true });
  if (result.error) {
    throw result.error;
  }

  loadedProfile = profile;
  return profile;
}
