import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { db } from '../db';
import { config } from '../config';
import { getUserByEmail, getUserById, toPublic } from '../services/users';
import { requireAuth } from '../middleware/auth';

export const authRouter = Router();

const registerBody = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().max(254),
  password: z.string().min(6).max(200),
});

authRouter.post('/register', (req, res) => {
  const parsed = registerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body', issues: parsed.error.issues });

  const { name, email, password } = parsed.data;
  if (getUserByEmail(email)) return res.status(409).json({ error: 'email_taken' });

  const hash = bcrypt.hashSync(password, config.bcryptCost);
  const id = randomUUID();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)`
  ).run(id, email, hash, name);

  const token = jwt.sign({ sub: id, role: 'learner' }, config.jwtSecret, { expiresIn: config.jwtExpiresIn } as jwt.SignOptions);
  res.status(201).json({ token, user: toPublic(getUserById(id)!) });
});

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/login', (req, res) => {
  const parsed = loginBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const user = getUserByEmail(parsed.data.email);
  if (!user || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn } as jwt.SignOptions);
  res.json({ token, user: toPublic(user) });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const user = getUserById(req.user!.sub);
  if (!user) return res.status(404).json({ error: 'not_found' });
  res.json({ user: toPublic(user) });
});

const levelBody = z.object({ level: z.enum(['A1', 'A2', 'B1', 'B2']) });

authRouter.patch('/me/level', requireAuth, (req, res) => {
  const parsed = levelBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });
  db.prepare('UPDATE users SET level = ? WHERE id = ?').run(parsed.data.level, req.user!.sub);
  res.json({ user: toPublic(getUserById(req.user!.sub)!) });
});
