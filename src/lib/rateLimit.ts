/**
 * src/lib/rateLimit.ts
 *
 * Rate limiting simples em memória para proteger rotas de autenticação.
 * Impede ataques de força bruta: max 10 tentativas por IP por minuto.
 *
 * Em produção com múltiplos workers, use Redis. Para um servidor único (VPS),
 * a memória do processo é suficiente.
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

const MAX_REQUESTS = 10      // Máx. de tentativas
const WINDOW_MS = 60 * 1000 // Janela de 1 minuto

/**
 * Verifica e incrementa o contador de requisições para um identificador (IP).
 * @returns `true` se a requisição está dentro do limite, `false` se excedeu
 */
export function checkRateLimit(identifier: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const entry = store.get(identifier)

  if (!entry || now > entry.resetAt) {
    // Primeira requisição ou janela expirada — reseta o contador
    store.set(identifier, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true }
  }

  if (entry.count >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
    return { allowed: false, retryAfter }
  }

  entry.count++
  return { allowed: true }
}

/**
 * Extrai o IP da requisição de forma segura.
 * Leva em conta proxies reversos (Traefik, Nginx, Cloudflare).
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') ?? 'unknown'
}
