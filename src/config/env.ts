import 'dotenv/config';
import { join } from 'node:path';
import { toBoolean, toNumber } from '../lib/utils';
import { DataSourceOptions } from 'typeorm';

export const env = {
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT || 3000,
  database: {
    type: process.env.TYPEORM_TYPE || 'postgres',
    url: process.env.TYPEORM_URL,
    synchronize: toBoolean(process.env.TYPEORM_SYNCHRONIZE, false),
    poolSize: toNumber(process.env.TYPEORM_POOL_MAX, 10),
    migrationsRun: toBoolean(process.env.TYPEORM_MIGRATION_RUN, true),
    extra: {
      min: toNumber(process.env.TYPEORM_POOL_MIN, 2),
      idleTimeoutMillis: toNumber(process.env.TYPEORM_IDLE_TIMEOUT, 30000),
      connectionTimeoutMillis: toNumber(process.env.TYPEORM_CONNECTION_TIMEOUT, 2000)
    },
    entities: [join(__dirname, '../apis/entities/**/*{.js,.ts}')],
    migrations: [join(__dirname, '../db/migrations/**/*{.js,.ts}')],
  } as DataSourceOptions,
};