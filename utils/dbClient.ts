import mysql from 'mysql2/promise';
import { loadEnvironment } from './loadEnvironment';

export async function executeQuery(sql: string, params: unknown[] = []) {
  loadEnvironment();

  const host = getRequiredEnvironmentVariable('DB_HOST');
  const user = getRequiredEnvironmentVariable('DB_USER');
  const password = getRequiredEnvironmentVariable('DB_PASSWORD', true);
  const database = getRequiredEnvironmentVariable('DB_NAME');
  const portValue = process.env.DB_PORT;
  let port: number | undefined;

  if (portValue !== undefined) {
    port = Number(portValue);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('Environment variable DB_PORT must be an integer between 1 and 65535.');
    }
  }

  const connection = await mysql.createConnection({
    host,
    user,
    password,
    database,
    ...(port === undefined ? {} : { port }),
  });

  try {
    return await connection.execute(
      sql,
      params as Parameters<typeof connection.execute>[1],
    );
  } finally {
    await connection.end();
  }
}

function getRequiredEnvironmentVariable(name: string, allowEmpty = false): string {
  const value = process.env[name];

  if (value === undefined || (!allowEmpty && !value.trim())) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}
