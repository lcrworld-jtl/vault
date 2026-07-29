/**
 * 本地/生产服务器入口
 */
import app from './app.js';
import { checkpointDatabase, closeDatabase } from './db.js';

const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 3000 : 3001);

const server = app.listen(PORT, () => {
  console.log(`Server ready on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
});

// 优雅退出：先停止接收新连接 → WAL checkpoint 落盘 → 关闭数据库
function gracefulShutdown(signal: string) {
  console.log(`${signal} received, shutting down...`);
  server.close(() => {
    console.log('HTTP server closed');
    checkpointDatabase();
    closeDatabase();
    console.log('Database checkpointed and closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;
