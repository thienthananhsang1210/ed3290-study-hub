import assert from 'node:assert/strict'
import test from 'node:test'
import { handleGrader, type Services, type Settings } from '../server/grader'
import { getRubric, type Rubric } from '../src/data/grading'
import { historyIds, historyQuestions, missingHistoryIds, timeline } from '../src/data/history'
import { gradeTotal, validateGrade, type GradeStatus } from '../src/utils/grading'
import { initialHistory, parseHistory, priority, saveAttempt, selfTotal, submitMock, type HistoryProgress } from '../src/utils/history-progress'

const origin = 'https://example.test'
const accessCode = 'A'.repeat(35)
const settings: Settings = {
  OPENAI_API_KEY: 'test-backend-only-credential', OPENAI_MODEL: 'test-model',
  SESSION_SECRET: 'S'.repeat(45), GRADER_USERS_JSON: JSON.stringify({ reader: accessCode }),
  ALLOWED_ORIGINS: origin, DAILY_GRADES_PER_USER: '3', DAILY_GRADES: '5',
}
const rubric = getRubric('lich-su', '14')!
const valid = 'Đại hội XIII đề ra mục tiêu phát triển và ba nhóm đột phá.'
const fixture = (rules: Rubric, evidence: string, levels: GradeStatus[]) => ({
  criteria: rules.criteria.map(({ id }) => ({ id, score: levels.every((status) => status === 'wrong' || status === 'missing') ? 0 : 80, note: 'Nhận xét tiêu chí.' })),
  points: rules.points.map(({ id }, index) => {
    const status = levels[index]
    return { id, status, score: status === 'achieved' ? 100 : status === 'partial' ? 45 : 0, note: 'Nhận xét luận điểm.', evidence: status === 'missing' ? '' : evidence }
  }),
  feedback: 'Đối chiếu các luận điểm trong rubric.',
  rewrite: ['Tách mục tiêu và từng đột phá.'],
  next: ['Ôn luận điểm còn yếu.'],
  uncertainty: '',
})
function harness() {
  let time = 1_700_000_000_000
  let providerCalls = 0
  let reply = fixture(rubric, valid, rubric.points.map(() => 'achieved'))
  let providerMode = 'success'
  const counts = new Map<string, number>()
  const service: Services = {
    now: () => time,
    consume: async (limits) => {
      if (limits.some(({ key, max }) => (counts.get(key) ?? 0) >= max)) return false
      for (const { key } of limits) counts.set(key, (counts.get(key) ?? 0) + 1)
      return true
    },
    fetch: async (input, init) => {
      providerCalls++
      assert.equal(input, 'https://api.openai.com/v1/responses')
      const headers = new Headers(init?.headers)
      assert.equal(headers.get('Authorization'), `Bearer ${settings.OPENAI_API_KEY}`)
      const body = JSON.parse(String(init?.body))
      assert.equal(body.model, settings.OPENAI_MODEL)
      assert.equal(body.store, false)
      assert.equal(body.text.format.strict, true)
      assert.equal(body.input[0].role, 'developer')
      assert.equal(body.input[1].role, 'user')
      assert.deepEqual(Object.keys(JSON.parse(body.input[1].content)), ['essay'])
      assert.ok(!JSON.stringify(body.input).includes(settings.OPENAI_API_KEY!))
      if (providerMode === 'error') return new Response(null, { status: 503 })
      if (providerMode === 'timeout') throw new DOMException('test timeout', 'TimeoutError')
      if (providerMode === 'refusal') return Response.json({ status: 'completed',
        output: [{ type: 'message', content: [{ type: 'refusal' }] }] })
      return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(reply) }] }] })
    },
  }
  const call = (path: string, body?: unknown, token?: string, requestOrigin = origin, env = settings) => handleGrader(
    new Request(origin + path, { method: body === undefined ? 'GET' : 'POST', headers: { Origin: requestOrigin,
      'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body) }), env, service)
  return {
    call,
    time: (ms: number) => { time += ms },
    calls: () => providerCalls,
    reply: (value: typeof reply) => { reply = value },
    mode: (value: string) => { providerMode = value },
    login: async () => {
      const response = await call('/session', { user: 'reader', code: accessCode })
      assert.equal(response.status, 200)
      return (await response.json() as { token: string }).token
    },
  }
}

test('History uses the original eight IDs, complete sections, scoped rubrics and sorted events', () => {
  assert.deepEqual(historyIds, ['2', '3', '5', '6', '8', '11', '14', '15'])
  assert.deepEqual(missingHistoryIds, [1, 4, 7, 9, 10, 12, 13])
  for (const q of historyQuestions) {
    assert.ok(q.sections.every((section) => section.body.length > 0))
    assert.equal(q.points.reduce((sum, point) => sum + point.weight, 0), 100)
    assert.ok(q.cards.length > 1)
    assert.ok(q.references.every(([, url]) => url.startsWith('https://')))
  }
  assert.match(rubric.prompt, /XIII/)
  assert.match(getRubric('lich-su', '3')!.scope, /Bỏ so sánh/)
  assert.match(getRubric('lich-su', '15')!.scope, /phần bổ sung/)
  assert.equal(getRubric('lich-su', '1'), undefined)
  assert.deepEqual(timeline.map((event) => event.date), timeline.map((event) => event.date).sort())
})

test('History persistence, independent drafts, valid self review and idempotent expiry', () => {
  const marks = Object.fromEntries(rubric.points.map(({ id }) => [id, 0.5]))
  const start = 1_700_000_000_000
  const draft: HistoryProgress = {
    ...initialHistory(), drafts: { '14': { text: valid, seconds: 15 } },
    mock: { id: 'exam-1', questions: ['14'], started: start, deadline: start + 60_000, current: 0, answers: [valid] },
  }
  assert.deepEqual(parseHistory(JSON.stringify(draft)), draft)
  const expired = submitMock(draft, 'exam-1', start + 61_000)
  assert.equal(expired.exams[0].reason, 'timeout')
  assert.equal(expired.exams[0].submitted, start + 60_000)
  assert.equal(submitMock(expired, 'exam-1', start + 62_000), expired)
  const attempt = { id: 'try-1', method: 'self' as const, at: start + 62_000, marks, essay: valid, total: selfTotal('14', marks) }
  const next = saveAttempt(expired, '14', attempt, 'exam-1')
  assert.deepEqual(parseHistory(JSON.stringify(next)), next)
  assert.equal(next.attempts['14']?.[0].total, 5)
  assert.equal(next.exams[0].reviews['14']?.[0].essay, valid)
  assert.throws(() => parseHistory(JSON.stringify({ ...next, completed: ['1'] })))
  assert.ok(priority(next, '2', start) > priority(next, '14', start))
})

test('Grading accepts mock feedback for correct, partial, wrong and paraphrased answers', async () => {
  const scenarios: { essay: string; levels: GradeStatus[] }[] = [
    { essay: valid, levels: rubric.points.map(() => 'achieved') },
    { essay: 'Đại hội XIII có đột phá về hạ tầng.', levels: ['missing', 'missing', 'missing', 'missing', 'partial'] },
    { essay: 'Đại hội XVIII diễn ra vào năm 1930.', levels: ['wrong', 'missing', 'missing', 'missing', 'missing'] },
    { essay: 'Hội nghị toàn quốc lần thứ mười ba đặt trọng tâm vào luật lệ, con người và cơ sở vật chất.', levels: ['missing', 'missing', 'achieved', 'partial', 'achieved'] },
  ]
  for (const { essay, levels } of scenarios) {
    const mock = harness()
    const token = await mock.login()
    const grade = fixture(rubric, essay, levels)
    mock.reply(grade)
    const response = await mock.call('/grade', { course: 'lich-su', id: '14', essay }, token)
    assert.equal(response.status, 200)
    const received = await response.json()
    assert.equal(received.grade.total, gradeTotal(rubric, grade.criteria, grade.points))
    assert.ok(!JSON.stringify(received).includes(settings.OPENAI_API_KEY!))
  }
})

test('The provider route builds a separate, trusted ED3290 rubric', async () => {
  const { essayQuestions } = await import('../src/data/written')
  const id = essayQuestions[0].id
  const ed = getRubric('ed3290', id)!
  const essay = 'Ví dụ dạy học minh họa được đối chiếu với tiêu chí.'
  const mock = harness()
  mock.reply(fixture(ed, essay, ed.points.map(() => 'partial')))
  const token = await mock.login()
  assert.equal((await mock.call('/grade', { course: 'ed3290', id, essay }, token)).status, 200)
  assert.notDeepEqual(ed.points, rubric.points)
})

test('Invalid essay, unknown ID, oversize stream, origin, expired token and missing settings do not call AI', async () => {
  const mock = harness()
  assert.equal((await mock.call('/health', undefined, undefined, 'https://other.test')).status, 403)
  assert.deepEqual(await (await mock.call('/health', undefined, undefined, origin, {})).json(), { error: 'origin' })
  assert.deepEqual(await (await mock.call('/health', undefined, undefined, origin, { ALLOWED_ORIGINS: origin })).json(), { ready: false })
  assert.equal((await mock.call('/session', { user: 'reader', code: 'W'.repeat(35) })).status, 401)
  const token = await mock.login()
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '14', essay: '  ' }, token)).status, 400)
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '1', essay: valid }, token)).status, 400)
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '14', essay: 'x'.repeat(14_001) }, token)).status, 400)
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '14', essay: 'x'.repeat(87_000) }, token)).status, 413)
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '14', essay: valid, rubric: 'request-controlled' }, token)).status, 400)
  mock.time(46 * 60_000)
  assert.equal((await mock.call('/grade', { course: 'lich-su', id: '14', essay: valid }, token)).status, 401)
  assert.equal(mock.calls(), 0)
})

test('Provider fault, timeout, refusal, rate limit and malformed evidence fail without issuing a grade', async () => {
  const mock = harness()
  const token = await mock.login()
  const data = { course: 'lich-su', id: '14', essay: valid }
  for (const mode of ['error', 'timeout', 'refusal']) {
    mock.mode(mode)
    const response = await mock.call('/grade', data, token)
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { error: 'provider' })
  }
  assert.equal((await mock.call('/grade', data, token)).status, 429)
  assert.equal(mock.calls(), 3)
  const invalid = fixture(rubric, 'A quote absent from the essay', rubric.points.map(() => 'achieved'))
  const intended = fixture(rubric, valid, rubric.points.map(() => 'achieved'))
  assert.equal(validateGrade({ ...invalid, total: 9.4 }, rubric, valid), null)
  assert.equal(validateGrade({ ...intended, total: 10 }, rubric, valid), null)
  assert.ok(validateGrade({ ...intended, total: 9.4 }, rubric, valid))
  assert.equal(validateGrade({ ...intended, total: 9.4, points: [intended.points[0], ...intended.points.slice(0, -1)] }, rubric, valid), null)
})
