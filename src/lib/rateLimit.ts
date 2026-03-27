// Simple in-memory rate limiter — max 5 attempts per IP per 15 minutes
// NOTE: This resets on server restart. For production, use Redis.

const attempts = new Map<string, { count: number; resetAt: number }>()

const MAX = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now()
  const entry = attempts.get(ip)

  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, remaining: MAX - 1, resetIn: WINDOW_MS }
  }

  if (entry.count >= MAX) {
    const resetIn = Math.ceil((entry.resetAt - now) / 1000)
    return { allowed: false, remaining: 0, resetIn }
  }

  entry.count += 1
  return { allowed: true, remaining: MAX - entry.count, resetIn: Math.ceil((entry.resetAt - now) / 1000) }
}

export function getClientIP(req: Request): string {
  const xff = req.headers.get("x-forwarded-for")
  if (xff) return xff.split(",")[0].trim()
  return "unknown"
}
