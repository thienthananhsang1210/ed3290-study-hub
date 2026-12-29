import { handleGrader, type Services, type Settings } from './grader'

type Quota = Parameters<Services['consume']>[0]
type SqlStorage = { exec: (query: string, ...params: (string | number)[]) => Iterable<{ uses: number }> }
type QuotaState = { storage: { sql: SqlStorage; transactionSync: <T>(operation: () => T) => T } }
type QuotaNamespace = { idFromName: (name: string) => unknown; get: (id: unknown) => { fetch: (request: Request) => Promise<Response> } }
type Env = Settings & { QUOTA: QuotaNamespace }

export class GradingQuota {
  private readonly sql: SqlStorage
  constructor(private readonly state: QuotaState) {
    this.sql = state.storage.sql
    this.sql.exec('CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, uses INTEGER NOT NULL, expires INTEGER NOT NULL)')
  }
  async fetch(request: Request) {
    const limits = await request.json() as Quota
    const admitted = this.state.storage.transactionSync(() => {
      this.sql.exec('DELETE FROM counters WHERE expires <= ?', Date.now())
      for (const { key, max } of limits) {
        const current = [...this.sql.exec('SELECT uses FROM counters WHERE key = ?', key)][0]?.uses ?? 0
        if (current >= max) return false
      }
      for (const { key, until } of limits) {
        this.sql.exec('INSERT INTO counters (key, uses, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET uses = uses + 1', key, until)
      }
      return true
    })
    return Response.json({ admitted })
  }
}

export default {
  fetch(request: Request, env: Env) {
    return handleGrader(request, env, {
      fetch: globalThis.fetch.bind(globalThis),
      now: Date.now,
      consume: async (limits) => {
        const stub = env.QUOTA.get(env.QUOTA.idFromName('grading-v1'))
        const response = await stub.fetch(new Request('https://quota.internal/consume', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(limits),
        }))
        if (!response.ok) throw new Error('Quota unavailable')
        return (await response.json() as { admitted: boolean }).admitted
      },
    })
  },
}
