import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const router = Router();

// In-memory demo store (replace with DB integration)
const users = [
  { id: 1, email: 'admin@yashrestinn.com', passwordHash: '$2b$10$Y96c3d7S9xOa9eD8kC6yJuQGZcR1xFvLQnC0kz2I9H0kqUq5g4Dve', role: 'admin' } // password: admin123
];

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const accessToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET || 'dev', { expiresIn: '15m' });
    const refreshToken = jwt.sign({ sub: user.id }, process.env.JWT_REFRESH_SECRET || 'dev', { expiresIn: '7d' });
    res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } });
  } catch (e) { next(e); }
});

router.post('/refresh', (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'dev');
    const accessToken = jwt.sign({ sub: payload.sub }, process.env.JWT_ACCESS_SECRET || 'dev', { expiresIn: '15m' });
    res.json({ accessToken });
  } catch (e) { next(e); }
});

export default router;


