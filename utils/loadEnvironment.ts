import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

const profiles = new Set(['qa', 'prod', 'dev']);
let loadedProfile: string | undefined;

export function loadEnvironment(): string {
  const profile = process.env.APP_ENV?.trim() || 'qa';
  if (!profiles.has(profile)) {
    throw new Error('APP_ENV must be one of: qa, prod, dev.');
  }

  if (loadedProfile === profile) {
    return profile;
  }

  const fileName = profile === 'qa' ? '.env' : `.env.${profile}`;
  const filePath = resolve(process.cwd(), fileName);
  if (!existsSync(filePath)) {
    throw new Error(`Environment profile file not found: ${fileName}`);
  }

  const result = dotenv.config({ path: filePath });
  if (result.error) {
    throw result.error;
  }

  if (!process.env.APP_ENV) {
    process.env.APP_ENV = profile;
  }
  loadedProfile = profile;
  return profile;
}
