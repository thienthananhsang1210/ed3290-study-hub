import { useEffect, useState } from 'react'
import { ArrowLeft, Clock3, Save } from 'lucide-react'
import { historyIds, historyQuestions, type HistoryId } from '../data/history'
import { GradingPanel } from '../components/GradingPanel'
import { Empty, LinkButton, PageTitle, vnDate } from '../components/ui'
import type { UpdateHistory } from '../hooks/useHistoryProgress'
import { MAX_ESSAY_LENGTH } from '../utils/grading'
import { historyLink, saveAttempt, shuffled, submitMock, type Attempt, type HistoryProgress, type MockDraft } from '../utils/history-progress'
import { FullAnswer, formatClock, wordCount } from './HistoryStudy'
import { SelfReviewForm } from './HistoryReview'

export function HistoryExams({ state, update, id }: { state: HistoryProgress; update: UpdateHistory; id: string }) {
  const [selected, setSelected] = useState<HistoryId[]>([])
  const [mode, setMode] = useState<'manual' | 'random'>('manual')
  const [count, setCount] = useState('2')
  const [minutes, setMinutes] = useState('45')
  const draft = state.mock
  const result = state.exams.find((item) => item.id === id)
  useEffect(() => {
    if (id && result && !draft) window.location.replace(historyLink('ket-qua', id))
  }, [id, result, draft])
  if (draft && id === draft.id) return <ActiveMock draft={draft} update={update}/>
  if (id && result) return <Empty action={<LinkButton to={historyLink('ket-qua', id)}>Xem bài đã nộp</LinkButton>}>Phiên thi đã kết thúc.</Empty>
  if (id) return <Empty action={<LinkButton to={historyLink('thi')}>Mở danh sách</LinkButton>}>Không tìm thấy lượt thi trên thiết bị này.</Empty>
  const start = (event: React.FormEvent) => {
    event.preventDefault()
    const size = Number(count)
    const time = Number(minutes)
    if (draft || !Number.isInteger(time) || time < 1 || time > 180 || (mode === 'random' && (!Number.isInteger(size) || size < 1 || size > historyIds.length))) return
    const questions = mode === 'manual' ? selected : shuffled(historyIds).slice(0, size)
    if (questions.length === 0) return
    const now = Date.now()
    const created: MockDraft = { id: crypto.randomUUID(), questions, started: now, deadline: now + time * 60_000,
      answers: questions.map(() => ''), current: 0 }
    update((p) => p.mock ? p : { ...p, mock: created })
    window.location.hash = historyLink('thi', created.id)
  }
  return <div className="view article-view"><PageTitle title="Thi thử tự luận" intro="Đề luyện tùy chỉnh từ 8 câu hiện có trong đề cương."/>
    {draft ? <div className="panel resume"><div><h2>Bài đang làm</h2><p>{draft.questions.length} câu · Hạn nộp {vnDate(draft.deadline)}</p></div>
      <LinkButton to={historyLink('thi', draft.id)}>Tiếp tục bài thi</LinkButton></div> :
      <form className="panel article-panel" onSubmit={start}><h2>Tạo lượt thi thử</h2>
        <div className="action-row">
          <label className="filter-field">Cách chọn câu<select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
            <option value="manual">Tự chọn từ đề cương</option><option value="random">Bốc ngẫu nhiên</option></select></label>
          <label className="filter-field">Thời lượng (phút)<input type="number" required min={1} max={180} value={minutes} onChange={(event) => setMinutes(event.target.value)}/></label>
          {mode === 'random' && <label className="filter-field">Số câu<input type="number" required min={1} max={historyIds.length} value={count} onChange={(event) => setCount(event.target.value)}/></label>}
        </div>
        {mode === 'manual' && <fieldset className="mock-options"><legend>Câu muốn luyện</legend>{historyQuestions.map((question) => <label className="toggle-field" key={question.id}>
          <input type="checkbox" checked={selected.includes(question.id)} onChange={() => setSelected((items) =>
            items.includes(question.id) ? items.filter((item) => item !== question.id) : [...items, question.id])}/>
          Câu {question.id} · {question.title}
        </label>)}</fieldset>}
        <div><button className="button primary" disabled={mode === 'manual' && !selected.length}>Bắt đầu thi thử</button></div>
      </form>}
    <h2>Lịch sử thi thử</h2>
    {state.exams.length ? <ul className="panel question-list">{state.exams.map((item) => <li key={item.id}><a href={historyLink('ket-qua', item.id)}>
      <div><strong>{vnDate(item.submitted)}</strong><p>{item.questions.length} câu · {item.reason === 'timeout' ? 'Tự nộp khi hết giờ' : 'Đã nộp'}</p></div>
      <span className="text-link">Xem kết quả</span>
    </a></li>)}</ul> : <Empty>Chưa có bài thi đã nộp.</Empty>}
  </div>
}

function ActiveMock({ draft, update }: { draft: MockDraft; update: UpdateHistory }) {
  const [now, setNow] = useState(Date.now)
  const [confirm, setConfirm] = useState(false)
  const left = Math.max(0, Math.ceil((draft.deadline - now) / 1000))
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [])
  const question = historyQuestions.find(({ id }) => id === draft.questions[draft.current])!
  const text = draft.answers[draft.current]
  return <div className="view article-view">
    <PageTitle title="Đang thi thử" intro="Bản nháp tự lưu. Bài sẽ tự nộp khi đến hạn." action={<div className="mock-clock" role="timer" aria-label="Thời gian còn lại"><Clock3 size={18}/><span>{formatClock(left)}</span></div>}/>
    <nav aria-label="Chọn câu thi" className="history-tabs">{draft.questions.map((id, index) => <button key={id} className="button secondary" aria-pressed={index === draft.current}
      onClick={() => update((p) => p.mock?.id === draft.id ? { ...p, mock: { ...p.mock, current: index } } : p)}>
      Câu {id}{draft.answers[index].trim() ? ' ✓' : ''}
    </button>)}</nav>
    <section className="panel article-panel"><h2>Câu {question.id}</h2><p className="written-prompt">{question.prompt}</p>
      <label htmlFor="mock-answer" className="field-label">Bài làm</label>
      <textarea id="mock-answer" key={question.id} disabled={!left} rows={13} maxLength={MAX_ESSAY_LENGTH} value={text} onChange={(event) => {
        const value = event.target.value
        update((p) => {
          if (p.mock?.id !== draft.id) return p
          if (Date.now() >= p.mock.deadline) return submitMock(p, draft.id, Date.now())
          return { ...p, mock: { ...p.mock, answers: p.mock.answers.map((answer, index) => index === draft.current ? value : answer) } }
        })
      }}/>
      <p className="save-line"><Save size={15}/> Tự lưu · {wordCount(text)} từ</p>
    </section>
    {confirm ? <section className="panel article-panel"><h2>Xác nhận nộp bài</h2><p>Đã viết {draft.answers.filter((answer) => answer.trim()).length}/{draft.questions.length} câu.</p>
      <div className="action-row"><button className="button secondary" onClick={() => setConfirm(false)}>Làm tiếp</button>
        <button className="button primary" onClick={() => {
          update((p) => submitMock(p, draft.id, Date.now()))
          window.location.hash = historyLink('ket-qua', draft.id)
        }}>Xác nhận nộp</button></div>
    </section> : <div><button className="button primary" onClick={() => setConfirm(true)}>Nộp bài</button></div>}
  </div>
}

export function HistoryResults({ id, state, update }: { id: string; state: HistoryProgress; update: UpdateHistory }) {
  const result = state.exams.find((item) => item.id === id)
  if (!result) return <Empty action={<LinkButton to={historyLink('thi')}>Mở thi thử</LinkButton>}>Không tìm thấy bài thi đã nộp.</Empty>
  return <div className="view article-view">
    <a className="back-link" href={historyLink('thi')}><ArrowLeft size={17}/>Lịch sử thi thử</a>
    <PageTitle title="Kết quả thi thử tự luận" intro={`${result.reason === 'timeout' ? 'Tự nộp khi hết giờ' : 'Đã nộp'} · ${vnDate(result.submitted)}`}/>
    {result.questions.map((id, index) => {
      const question = historyQuestions.find((q) => q.id === id)!
      const answer = result.answers[index]
      const reviews = result.reviews[id] ?? []
      const latestAi = [...reviews].reverse().find((attempt) => attempt.method === 'ai')
      const latestSelf = [...reviews].reverse().find((attempt) => attempt.method === 'self')
      const save = (attempt: Attempt) => update((p) => saveAttempt(p, id, attempt, result.id))
      return <section className="panel article-panel" key={id}>
        <h2>Câu {id} · {question.title}</h2><p>{question.prompt}</p>
        <div className="tag-row">{latestAi && <span className="tag">AI · {latestAi.total}/10</span>}
          {latestSelf && <span className="tag">Tự đánh giá · {latestSelf.total}/10</span>}
          {!latestAi && !latestSelf && <span>{answer.trim() ? 'Chưa đánh giá' : 'Để trống'}</span>}</div>
        <details className="submitted-answer"><summary>Bài làm của bạn</summary><p>{answer || 'Câu này để trống.'}</p></details>
        <details className="submitted-answer"><summary>Đáp án đầy đủ</summary><FullAnswer question={question}/></details>
        {answer.trim() && <><details className="submitted-answer"><summary>Tự đối chiếu rubric</summary>
          <SelfReviewForm question={question} essay={answer} onSave={save}/></details>
          <GradingPanel course="lich-su" id={id} essay={answer} saved={latestAi}
            onSave={(entry) => save({ ...entry, method: 'ai', total: entry.grade.total })}/></>}
      </section>
    })}
  </div>
}
