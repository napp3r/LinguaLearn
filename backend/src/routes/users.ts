import { Router } from 'express';
import { db } from '../db';
import { requireAuth } from '../middleware/auth';

export const usersRouter = Router();

/**
 * GDPR Article 17 — right to erasure. ON DELETE CASCADE on every FK referring
 * to users(id) ensures attempts, completions, flashcard state and achievements
 * are removed in the same transaction. Logs are append-only and contain only
 * the user_id (no PII), so they age out with retention rather than per-request
 * deletion. Backups follow the same retention policy and are documented in the
 * privacy notice.
 */
usersRouter.delete('/me', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.user!.sub);
  if (result.changes === 0) return res.status(404).json({ error: 'not_found' });
  res.status(204).send();
});
