/**
 * 鉴权路由：登录 / 获取当前用户
 * 登录前需通过 Altcha 人机验证（challenge 端点 + 登录接口校验 payload）
 */
import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../db.js';
import { generateToken, authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { create, CappedMap, randomInt } from 'altcha-lib/frameworks/express';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

const router = Router();

// ===== Altcha 人机验证 =====
// HMAC 密钥：优先用独立环境变量，缺省时复用 JWT_SECRET（不新增配置负担）
const ALTCHA_HMAC_SECRET = process.env.ALTCHA_HMAC_SECRET || process.env.JWT_SECRET || 'vault-altcha-secret';
// 内存 store 防止同一 challenge payload 被重放
const altchaStore = new CappedMap<string, boolean>({ maxSize: 5_000 });

const altcha = create({
  hmacSignatureSecret: ALTCHA_HMAC_SECRET,
  // challenge 参数：PBKDF2/SHA-256 工作量证明，10 分钟有效
  // counter 是"解"：浏览器要从 0 暴力搜到这个值，范围越大求解越久。
  // 之前 randomInt(5000, 10000) 导致浏览器要算几十秒甚至几分钟，一直卡在验证中；
  // 改为 0-100，平均约 50 次 PBKDF2（cost=5000），浏览器 1~3 秒可解出。
  createChallengeParameters: () => ({
    algorithm: 'PBKDF2/SHA-256',
    cost: 5_000,
    counter: randomInt(0, 100),
    expiresAt: new Date(Date.now() + 600_000), // 10 minutes
  }),
  deriveKey,
  store: altchaStore,
});

/**
 * GET /api/auth/challenge
 * 供前端 <altcha-widget> 拉取人机验证 challenge
 */
router.get('/challenge', altcha.challengeHandler);

/**
 * POST /api/auth/login
 * 1. 校验 Altcha 人机验证 payload（字段名 altcha）
 * 2. 校验本地 admin 账号密码
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body as { username: string; password: string };

  // Altcha 人机验证
  const { error: altchaError } = await altcha.verify(
    req.body.altcha,
    deriveKey,
    ALTCHA_HMAC_SECRET,
    undefined,
    altchaStore,
  );
  if (altchaError) {
    res.status(403).json({ error: '人机验证未通过，请重试 / Verification failed' });
    return;
  }

  if (!username || !password) {
    res.status(400).json({ error: '请输入账号密码 / Username and password required' });
    return;
  }
  const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username) as
    | { id: number; username: string; password_hash: string }
    | undefined;
  if (admin && bcrypt.compareSync(password, admin.password_hash)) {
    const token = generateToken(admin.id, admin.username);
    res.json({ token });
    return;
  }

  res.status(401).json({ error: '账号或密码错误 / Invalid credentials' });
});

/**
 * GET /api/auth/me
 */
router.get('/me', authMiddleware, (req: AuthRequest, res: Response): void => {
  res.json({ id: req.adminId, username: req.adminUsername });
});

export default router;
