import fs from 'fs';
import path from 'path';
import { db } from './index';

const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(sql);
console.log('[migrate] schema applied');
