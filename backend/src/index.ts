import express from 'express';
import cors from 'cors';
import { config } from './config';
import { authRouter } from './routes/auth';
import { lessonsRouter } from './routes/lessons';
import { progressRouter } from './routes/progress';
import { flashcardsRouter } from './routes/flashcards';
import { usersRouter } from './routes/users';
import { adminRouter } from './routes/admin';

const app = express();

app.use(cors({ origin: config.corsOrigin.split(',').map(s => s.trim()), credentials: false }));
app.use(express.json({ limit: '64kb' }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'lingualearn-api' }));

app.use('/api/auth', authRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/progress', progressRouter);
app.use('/api/flashcards', flashcardsRouter);
app.use('/api/users', usersRouter);
app.use('/api/admin', adminRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[error]', err);
  res.status(500).json({ error: 'internal_error' });
});

app.listen(config.port, () => {
  console.log(`[lingualearn-api] listening on :${config.port}`);
});
