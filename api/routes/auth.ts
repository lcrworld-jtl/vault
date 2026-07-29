/**
 * 鉴权路由：登录 / 获取当前用户
 */
import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../db.js';
import { generateToken, authMiddleware, type AuthRequest } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/auth/login
 */
router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body as { username: string; password: string };
  if (!username || !password) {
    res.status(400).json({ error: '请输入账号密码 / Username and password required' });
    return;
  }
  const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username) as
    | { id: number; username: string; password_hash: string }
    | undefined;
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    res.status(401).json({ error: '账号或密码错误 / Invalid credentials' });
    return;
  }
  const token = generateToken(admin.id, admin.username);
  res.json({ token });
});

/**
 * GET /api/auth/me
 */
router.get('/me', authMiddleware, (req: AuthRequest, res: Response): void => {
  res.json({ id: req.adminId, username: req.adminUsername });
});

export default router;
