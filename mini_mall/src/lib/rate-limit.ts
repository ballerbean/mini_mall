// 简单的内存速率限制器 — 适用于单实例部署
// 生产环境建议换 Redis（多实例共享状态）

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

// 定期清理过期条目，防止内存泄漏
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
}, 60_000); // 每分钟清理一次

/**
 * 检查是否超过速率限制
 * @returns { allowed: boolean; retryAfter?: number }
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000 // 默认：15分钟窗口
): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt <= now) {
    // 首次尝试或窗口已过期，重置
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  bucket.count++;

  if (bucket.count > maxAttempts) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }

  return { allowed: true };
}

/**
 * 成功后重置计数（防止无效的惩罚累加）
 */
export function resetRateLimit(key: string): void {
  store.delete(key);
}
