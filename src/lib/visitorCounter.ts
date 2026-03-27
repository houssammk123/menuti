// Simple in-memory visitor counter per slug
// Resets on server restart — for production, persist to DB

const hits = new Map<string, number>()

export function recordHit(slug: string) {
  hits.set(slug, (hits.get(slug) || 0) + 1)
}

export function getHits(): Record<string, number> {
  return Object.fromEntries(hits)
}

export function getTotalHits(): number {
  let total = 0
  hits.forEach(v => { total += v })
  return total
}
