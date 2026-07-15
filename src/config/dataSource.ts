import { DataSource } from "typeorm";
import { env } from "./env";

export const AppDataSource = new DataSource({
    ...env.database,
    logging: env.nodeEnv === 'development' ? ['query', 'error'] : ['error'],
});