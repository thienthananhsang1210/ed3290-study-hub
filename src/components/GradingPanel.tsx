import { useEffect, useState } from 'react'
import { getRubric, type CourseId, type Rubric } from '../data/grading'
import { isObject, MAX_ESSAY_LENGTH, statusLabels, validateGrade, type Grade, type SavedGrade } from '../utils/grading'

const endpoint = (() => {
  try {
    const url = new URL(import.meta.env.VITE_GRADING_API_URL ?? '')
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) return ''
    return url.origin
  } catch { return '' }
})()
let connection: Promise<boolean> | undefined
let session: { token: string; expires: number } | undefined

const failure: Record<number, string> = {
  400: 'Bài làm hoặc câu hỏi chưa hợp lệ.',
  401: 'Mã truy cập chưa đúng hoặc phiên AI đã hết hạn.',
  413: 'Bài làm quá dài.',
  429: 'Bạn đã đạt giới hạn sử dụng AI. Hãy thử lại sau.',
  502: 'AI chưa trả về kết quả đủ căn cứ để hiển thị.',
  503: 'Dịch vụ AI hiện chưa sẵn sàng.',
}
async function request(path: string, data: unknown, token?: string) {
  const response = await fetch(endpoint + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(data), signal: AbortSignal.timeout(40_000),
  })
  if (!response.ok) {
    if (response.status === 401) session = undefined
    throw new Error(failure[response.status] ?? 'Không kết nối được với dịch vụ AI.')
  }
  return await response.json() as unknown
}

export function GradeDetails({ rubric, grade }: { rubric: Rubric; grade: Grade }) {
  return <div className="grade-details stack">
    <div className="grade-total"><strong>{grade.total.toLocaleString('vi')}/10</strong><span>Điểm AI luyện tập tham khảo</span></div>
    <p>{grade.feedback}</p>
    <details><summary>Điểm từng tiêu chí</summary><ul>{rubric.criteria.map(({ id, label }) => {
      const item = grade.criteria.find((entry) => entry.id === id)!
      return <li key={id}><strong>{label} · {item.score}/100</strong> {item.note}</li>
    })}</ul></details>
    <details open><summary>Nhận xét từng luận điểm</summary><ul>{rubric.points.map(({ id, label, weight }) => {
      const item = grade.points.find((entry) => entry.id === id)!
      return <li key={id}><strong>{label} · {statusLabels[item.status]} · {item.score}/100</strong> <small>(trọng số {weight})</small>
        <p>{item.note}</p>{item.evidence && <blockquote>“{item.evidence}”</blockquote>}</li>
    })}</ul></details>
    <details><summary>Gợi ý viết lại và nội dung cần ôn</summary><ol>{grade.rewrite.map((item, index) => <li key={index}>{item}</li>)}</ol>
      <p><strong>Ôn tiếp</strong></p><ul>{grade.next.map((item, index) => <li key={index}>{item}</li>)}</ul></details>
    {grade.uncertainty && <p className="status warning">Lưu ý về kết quả · {grade.uncertainty}</p>}
  </div>
}

export function GradingPanel({ course, id, essay, onSave, saved }: {
  course: CourseId; id: string; essay: string; onSave: (result: SavedGrade) => void; saved?: SavedGrade
}) {
  const rubric = getRubric(course, id)
  const [available, setAvailable] = useState<boolean | null>(endpoint ? null : false)
  const [open, setOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [user, setUser] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [result, setResult] = useState<SavedGrade>()
  const selected = result?.essay === essay ? result : saved?.essay === essay ? saved : undefined
  const authenticated = Boolean(session && session.expires > Date.now())
  useEffect(() => {
    if (!endpoint) return
    let active = true
    connection ??= fetch(endpoint + '/health', { signal: AbortSignal.timeout(7000) })
      .then(async (response) => response.ok && (await response.json()).ready === true)
      .catch(() => false)
    void connection.then((ready) => { if (active) setAvailable(ready); if (!ready) connection = undefined })
    return () => { active = false }
  }, [])
  if (!rubric) return null
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!rubric || busy || !consent || !essay.trim() || essay.length > MAX_ESSAY_LENGTH) return
    const submitted = essay
    setBusy(true)
    setNotice('')
    try {
      if (!session || session.expires <= Date.now()) {
        const auth = await request('/session', { user: user.trim(), code: code.trim() })
        if (!isObject(auth) || typeof auth.token !== 'string' || typeof auth.expires !== 'number') throw new Error('Không nhận được phiên AI.')
        session = { token: auth.token, expires: auth.expires }
        setCode('')
      }
      const response = await request('/grade', { course, id, essay: submitted }, session.token)
      const grade = isObject(response) ? validateGrade(response.grade, rubric, submitted) : null
      if (!grade) throw new Error('Kết quả AI không qua kiểm tra.')
      const entry = { id: crypto.randomUUID(), at: Date.now(), essay: submitted, grade }
      setResult(entry)
      onSave(entry)
      setNotice('Đã lưu kết quả AI cho bài vừa gửi.')
    } catch (error) {
      setNotice(`${error instanceof Error ? error.message : 'Dịch vụ AI tạm thời gặp lỗi.'} Bạn có thể tự đối chiếu rubric.`)
    } finally {
      setConsent(false)
      setBusy(false)
    }
  }
  return <section className="grading stack">
    <h3>Chấm bài bằng AI</h3>
    {available !== true ? <p className="note" role="status">{available === null ? 'Đang kiểm tra kết nối dịch vụ AI.' :
      'AI chưa sẵn sàng trên bản này. Bạn có thể dùng dàn ý và rubric để tự đánh giá.'}</p> :
      <>
        <div><button type="button" className="button secondary" aria-expanded={open} onClick={() => setOpen(!open)}
          disabled={!essay.trim() || essay.length > MAX_ESSAY_LENGTH || busy}>{open ? 'Đóng phần gửi bài' : 'Gửi bài để AI chấm'}</button></div>
        {essay.length > MAX_ESSAY_LENGTH && <p className="note">AI nhận tối đa {MAX_ESSAY_LENGTH.toLocaleString('vi')} ký tự.</p>}
        {open && <form onSubmit={submit} className="stack">
          <p>Study Hub sẽ gửi bài đang hiển thị, câu hỏi và rubric tới dịch vụ AI của OpenAI. Hãy xóa thông tin cá nhân khỏi bài trước khi gửi. Điểm chỉ dùng để luyện tập.</p>
          {!authenticated && <div className="filters">
            <label className="filter-field">Tên tài khoản<input autoComplete="username" required maxLength={40} value={user} onChange={(event) => setUser(event.target.value)}/></label>
            <label className="filter-field">Mã truy cập AI<input type="password" autoComplete="off" required maxLength={160} value={code} onChange={(event) => setCode(event.target.value)}/></label>
          </div>}
          <label className="toggle-field"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)}/>Tôi đồng ý gửi bài làm này để AI đánh giá.</label>
          <div><button className="button primary" type="submit" disabled={!consent || !essay.trim() || busy}>{busy ? 'Đang chấm…' : 'Xác nhận gửi bài'}</button></div>
        </form>}
      </>}
    {notice && <p className="note" role="status">{notice}</p>}
    {selected && <GradeDetails rubric={rubric} grade={selected.grade}/>}
  </section>
}
