import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  port: Number(process.env.PORT ?? 3001),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  bcryptCost: Number(process.env.BCRYPT_COST ?? 10),
  dbFile: path.resolve(process.env.DB_FILE ?? './data/lingualearn.db'),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:8100',
};
