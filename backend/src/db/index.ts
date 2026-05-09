import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });

export const db = new Database(config.dbFile);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
