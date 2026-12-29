import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Clock3, RotateCcw, Save } from 'lucide-react'
import { historyCards, historyQuestions, missingHistoryIds, phases, timeline, type HistoryQuestion } from '../data/history'
import { Empty, LinkButton, PageTitle, ProgressBar, Status } from '../components/ui'
import { GradingPanel } from '../components/GradingPanel'
import type { UpdateHistory } from '../hooks/useHistoryProgress'
import { MAX_ESSAY_LENGTH } from '../utils/grading'
import { historyLink, normalizeHistory, priority, shuffled, type Attempt, type HistoryProgress } from '../utils/history-progress'
import { schedule, type Rating } from '../utils/progress'
import { SelfReviewForm, AttemptHistory } from './HistoryReview'

export function formatClock(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
}
export const wordCount = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length
const ratings: Record<Rating, string> = { again: 'Chưa nhớ', near: 'Gần nhớ', known: 'Đã nhớ' }

export function HistoryIndex({ state }: { state: HistoryProgress }) {
  const [search, setSearch] = useState('')
  const [phase, setPhase] = useState('')
  const [mode, setMode] = useState('all')
  const visible = historyQuestions.filter((q) => (!phase || q.phase === Number(phase))
    && normalizeHistory(`Câu ${q.id} ${q.title} ${q.prompt} ${q.points.map(({ label, detail }) => label + ' ' + detail).join(' ')}`).includes(normalizeHistory(search))
    && (mode !== 'fresh' || !state.completed.includes(q.id)))
  if (mode === 'priority') visible.sort((a, b) => priority(state, b.id) - priority(state, a.id))
  return <div className="view">
    <PageTitle title="Đề cương tự luận" intro="Lịch sử Đảng Cộng sản Việt Nam" action={state.last && <LinkButton to={historyLink('cau', state.last)}>Tiếp tục Câu {state.last}</LinkButton>}/>
    <section className="panel dashboard-progress"><div><strong>Tiến độ học</strong><span>{state.completed.length}/{historyQuestions.length} câu đã hoàn thành</span></div>
      <ProgressBar value={state.completed.length / historyQuestions.length * 100} label="Tiến độ Lịch sử Đảng"/></section>
    <div className="filters panel">
      <label className="filter-field search-field">Tìm câu tự luận<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tên chủ đề, số câu, từ khóa…"/></label>
      <label className="filter-field">Giai đoạn<select value={phase} onChange={(e) => setPhase(e.target.value)}>
        <option value="">Tất cả giai đoạn</option>{phases.map((label, index) => <option key={label} value={index}>{label}</option>)}</select></label>
      <label className="filter-field">Chế độ xem<select value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="all">Theo số câu</option><option value="priority">Ưu tiên ôn lại</option><option value="fresh">Chưa hoàn thành</option></select></label>
    </div>
    {visible.length ? <ul className="panel question-list">{visible.map((q) => {
      const attempt = state.attempts[q.id]?.at(-1)
      return <li key={q.id}><a href={historyLink('cau', q.id)}><div><div className="tag-row">
        <span className="tag">Câu {q.id}</span><span>{phases[q.phase]}</span>{state.completed.includes(q.id) && <span className="done-label">Đã học</span>}
      </div><p>{q.title}</p>{attempt && <small>Lần gần nhất · {attempt.total}/10 · {attempt.method === 'ai' ? 'AI' : 'Tự đánh giá'}</small>}</div><ArrowRight size={18}/></a></li>
    })}</ul> : <Empty>Không tìm thấy câu phù hợp.</Empty>}
    <p className="note">Đề cương hiện có 8 câu. Đang chờ tài liệu cho các câu {missingHistoryIds.join(', ')}.</p>
  </div>
}

export function FullAnswer({ question }: { question: HistoryQuestion }) {
  return <div className="history-answer stack">{question.sections.map(({ title, body }) => <section key={title} className="answer-section">
    <h3>{title}</h3>{body.map((paragraph, index) => <p key={index} className={paragraph.startsWith('• ') ? 'answer-indent' : undefined}>{paragraph}</p>)}
  </section>)}</div>
}
function Outline({ question }: { question: HistoryQuestion }) {
  return <div className="stack">
    <h2>Dàn ý bắt buộc</h2>
    <div className="outline-grid">{question.points.map(({ id, label, detail, weight }, index) => <details key={id}>
      <summary><span>{index + 1}. {label}</span><span className="tag">{weight}%</span></summary><p>{detail}</p>
    </details>)}</div>
    <h2>Ý bổ sung</h2>
    <div className="outline-grid">{question.additional.map(({ title, detail }) => <details key={title}>
      <summary>{title}</summary><p>{detail}</p>
    </details>)}</div>
    <h2>Kiến thức cần nhớ</h2>
    <div className="outline-grid">{question.cards.map(({ id, front, back }) => <details key={id}><summary>{front}</summary><p>{back}</p></details>)}</div>
  </div>
}
export function ReferencesHistory({ question }: { question: HistoryQuestion }) {
  return <details className="history-reference">
    <summary>Nguồn và ghi chú hiệu đính</summary>
    <p>{question.id === '14' ? 'Đáp án từ ảnh Câu 14 do người học cung cấp.' : 'Đáp án từ đề cương Word do người học cung cấp.'}</p>
    <ul>{question.edits.map((edit) => <li key={edit}>{edit}</li>)}</ul>
    <ul>{question.references.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul>
  </details>
}

const tabs = [
  ['outline', 'Dàn ý'], ['answer', 'Đáp án đầy đủ'], ['drill', 'Bài tập ghi nhớ'], ['write', 'Luyện viết'],
] as const
export function HistoryQuestionPage({ question, state, update }: { question: HistoryQuestion; state: HistoryProgress; update: UpdateHistory }) {
  const [tab, setTab] = useState<typeof tabs[number][0]>('outline')
  useEffect(() => { update((p) => p.last === question.id ? p : { ...p, last: question.id }) }, [question.id, update])
  const attempts = state.attempts[question.id] ?? []
  const done = state.completed.includes(question.id)
  return <div className="view article-view">
    <a href={historyLink()} className="back-link"><ArrowLeft size={17}/>Đề cương tự luận</a>
    <PageTitle title={`Câu ${question.id}. ${question.title}`} intro={question.prompt}/>
    <nav aria-label="Phần ôn tập" className="history-tabs">{tabs.map(([key, label]) => <button className="button secondary" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</nav>
    <section className="panel article-panel">
      {tab === 'outline' && <Outline question={question}/>}
      {tab === 'answer' && <FullAnswer question={question}/>}
      {tab === 'drill' && <HistoryDrills question={question} update={update}/>}
      <div hidden={tab !== 'write'}>{(tab === 'write' || state.drafts[question.id]) &&
        <HistoryWriting question={question} state={state} update={update} active={tab === 'write'}/>}</div>
      <ReferencesHistory question={question}/>
    </section>
    {tab === 'write' && <AttemptHistory question={question} attempts={attempts}/>}
    <div className="action-row">
      <button className={done ? 'button secondary' : 'button primary'} aria-pressed={done} onClick={() =>
        update((p) => ({ ...p, completed: p.completed.includes(question.id) ? p.completed.filter((id) => id !== question.id) : [...p.completed, question.id] }))}>
        <CheckCircle2 size={17}/>{done ? 'Đã học · Bỏ đánh dấu' : 'Đánh dấu đã học'}</button>
      <LinkButton to={historyLink('the', question.id)} secondary>Ôn flashcards của câu</LinkButton>
    </div>
  </div>
}

function HistoryWriting({ question, state, update, active }: {
  question: HistoryQuestion; state: HistoryProgress; update: UpdateHistory; active: boolean
}) {
  const [running, setRunning] = useState(false)
  const [answer, setAnswer] = useState(false)
  const [review, setReview] = useState(false)
  const draft = state.drafts[question.id] ?? { text: '', seconds: 0 }
  const write = (text: string) => update((p) => ({ ...p, drafts: { ...p.drafts, [question.id]: { text, seconds: p.drafts[question.id]?.seconds ?? 0 } } }))
  useEffect(() => {
    if (!active || !running) return
    let last = Date.now()
    const timer = window.setInterval(() => {
      const now = Date.now()
      const seconds = Math.floor((now - last) / 1000)
      if (seconds <= 0) return
      last += seconds * 1000
      update((p) => ({ ...p, drafts: { ...p.drafts, [question.id]: { text: p.drafts[question.id]?.text ?? '',
        seconds: (p.drafts[question.id]?.seconds ?? 0) + seconds } } }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [question.id, running, active, update])
  const previous = state.attempts[question.id] ?? []
  const save = (attempt: Attempt) => {
    update((p) => ({
      ...p,
      attempts: { ...p.attempts, [question.id]: [...(p.attempts[question.id] ?? []), attempt] },
    }))
    setRunning(false)
  }
  return <div className="stack">
    <div className="section-head"><h2>Bài tự luận của bạn</h2><span><Clock3 size={15}/> {formatClock(draft.seconds)}</span></div>
    <label className="field-label" htmlFor="history-draft">Bản nháp Câu {question.id}</label>
    <textarea id="history-draft" value={draft.text} maxLength={MAX_ESSAY_LENGTH} rows={12} onChange={(event) => write(event.target.value)}
      placeholder="Viết mở bài, triển khai các luận điểm và kết luận…" />
    <div className="save-line"><Save size={16}/> Tự động lưu trên thiết bị · {wordCount(draft.text)} từ</div>
    <div className="action-row">
      <button className="button secondary" onClick={() => setRunning(!running)}>{running ? 'Tạm dừng đồng hồ' : draft.seconds ? 'Tiếp tục bấm giờ' : 'Bắt đầu bấm giờ'}</button>
      <button className="button secondary" aria-expanded={answer} onClick={() => setAnswer(!answer)}>{answer ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
      <button className="button secondary" aria-expanded={review} onClick={() => setReview(!review)} disabled={!draft.text.trim()}>Tự đối chiếu rubric</button>
    </div>
    {answer && <FullAnswer question={question}/>}
    {review && <SelfReviewForm question={question} essay={draft.text} onSave={save}/>}
    <GradingPanel course="lich-su" id={question.id} essay={draft.text}
      saved={[...previous].reverse().find((attempt) => attempt.method === 'ai' && attempt.essay === draft.text) as Extract<Attempt, {method: 'ai'}> | undefined}
      onSave={(entry) => save({ ...entry, method: 'ai', total: entry.grade.total })}/>
  </div>
}

function Cloze({ card, update }: { card: typeof historyCards[number]; update: UpdateHistory }) {
  const [entry, setEntry] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  function check(event: React.FormEvent) {
    event.preventDefault()
    const clean = (input: string) => normalizeHistory(input).replace(/\s+/gu, ' ').replace(/\s*\/\s*/gu, '/')
    const match = [card.answer, ...card.aliases].some((answer) => clean(answer) === clean(entry))
    setResult(match)
    update((p) => ({ ...p, drills: { ...p.drills, [`cloze-${card.id}`]: match } }))
  }
  return <form className="drill-card stack" onSubmit={check}>
    <label htmlFor={card.id}>{card.cloze}</label>
    <div className="action-row"><input id={card.id} maxLength={150} value={entry} onChange={(e) => { setEntry(e.target.value); setResult(null) }} required placeholder="Nhập từ khóa"/>
      <button className="button secondary" type="submit" disabled={result !== null || !entry.trim()}>Kiểm tra</button></div>
    {result !== null && <Status correct={result}><strong>{result ? 'Chính xác' : `Đáp án gợi ý · ${card.answer}`}</strong><p>{card.back}</p></Status>}
  </form>
}
export function Ordering({ items, explanation, id, update }: { items: string[]; explanation: string; id: string; update: UpdateHistory }) {
  const make = () => {
    const result = shuffled(items.map((_, index) => index))
    return result.every((value, index) => value === index) ? [...result.slice(1), result[0]] : result
  }
  const [order, setOrder] = useState(make)
  const [checked, setChecked] = useState(false)
  const correct = order.every((value, index) => value === index)
  const move = (index: number, next: number) => {
    const updated = [...order]
    const item = updated[index]
    updated[index] = updated[next]
    updated[next] = item
    setOrder(updated)
    setChecked(false)
  }
  return <div className="drill-card stack"><ol className="ordering">
    {order.map((item, index) => <li key={item}><span>{items[item]}</span><div>
      <button className="icon-button" aria-label={`Đưa mục ${index + 1} lên`} disabled={index === 0} onClick={() => move(index, index - 1)}><ArrowUp size={17}/></button>
      <button className="icon-button" aria-label={`Đưa mục ${index + 1} xuống`} disabled={index === order.length - 1} onClick={() => move(index, index + 1)}><ArrowDown size={17}/></button></div></li>)}
  </ol><div className="action-row"><button className="button primary" disabled={checked} onClick={() => {
    setChecked(true)
    update((p) => ({ ...p, drills: { ...p.drills, [id]: correct } }))
  }}>Kiểm tra thứ tự</button><button className="button secondary" onClick={() => { setOrder(make()); setChecked(false) }}><RotateCcw size={16}/>Xáo lại</button></div>
  {checked && <Status correct={correct}><strong>{correct ? 'Đúng thứ tự' : 'Thứ tự tham khảo'}</strong><p>{explanation}</p>
    {!correct && <ol>{items.map((item) => <li key={item}>{item}</li>)}</ol>}</Status>}</div>
}
function HistoryDrills({ question, update }: { question: HistoryQuestion; update: UpdateHistory }) {
  return <div className="stack"><h2>Điền từ khóa</h2>
    {question.cards.map((card) => <Cloze key={card.id} card={card} update={update}/>)}
    <h2>Sắp xếp dàn ý</h2><p>Đưa các luận điểm về thứ tự trình bày trong dàn ý tham khảo.</p>
    <Ordering items={question.points.map(({ label }) => label)} explanation="Đây là thứ tự của dàn ý trên Study Hub. Khi viết, bạn có thể tổ chức lại các luận điểm nếu vẫn giữ mạch lập luận rõ ràng."
      id={`outline-${question.id}`} update={update}/>
  </div>
}

export function HistoryFlashcards({ state, update, id }: { state: HistoryProgress; update: UpdateHistory; id: string }) {
  const [question, setQuestion] = useState(id)
  const [scope, setScope] = useState('due')
  const [position, setPosition] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])
  const cards = historyCards.filter((card) => {
    const review = state.cards[card.id]
    return (!question || card.question === question) && (scope === 'all' || (scope === 'due' ? !review || review.due <= now : review?.rating === scope))
  }).sort((a, b) => (state.cards[a.id]?.due ?? 0) - (state.cards[b.id]?.due ?? 0))
  const index = cards.length ? position % cards.length : 0
  const card = cards[index]
  return <div className="view article-view"><PageTitle title="Flashcards Lịch sử Đảng" intro="Tự nhớ câu trả lời trước khi lật thẻ."/>
    <div className="panel filters"><label className="filter-field">Câu<select aria-label="Câu" value={question} onChange={(e) => { setQuestion(e.target.value); setPosition(0); setFlipped(false); setMessage('') }}>
      <option value="">Tất cả câu</option>{historyQuestions.map((q) => <option value={q.id} key={q.id}>Câu {q.id}</option>)}</select></label>
      <label className="filter-field">Lịch ôn<select value={scope} onChange={(e) => { setScope(e.target.value); setPosition(0); setFlipped(false); setMessage('') }}>
        <option value="due">Thẻ mới và đến hạn</option><option value="all">Tất cả thẻ</option>{Object.entries(ratings).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div>
    {card ? <section className="panel flashcard-section article-panel">
      <div className="section-head"><span>Thẻ {index + 1}/{cards.length}</span><a className="text-link" href={historyLink('cau', card.question)}>Câu {card.question}</a></div>
      <button type="button" className="history-flip" onClick={() => setFlipped(!flipped)} aria-pressed={flipped}>{flipped ? card.back : card.front}<small>{flipped ? 'Xem câu hỏi' : 'Lật thẻ'}</small></button>
      <div className="action-row">{flipped && Object.entries(ratings).map(([key, label]) => <button className="button secondary" key={key} onClick={() => {
        update((p) => ({ ...p, cards: { ...p.cards, [card.id]: schedule(p.cards[card.id], key as Rating) } }))
        setMessage(`Đã lưu · ${label}`)
        setFlipped(false)
        if (scope === 'all') setPosition(index + 1)
      }}>{label}</button>)}
      <button className="button secondary" onClick={() => { setPosition(index + 1); setFlipped(false); setMessage('') }}>Thẻ tiếp theo <ArrowRight size={17}/></button></div>
    </section> : <Empty>Không có thẻ trong nhóm đã chọn.</Empty>}
    {message && <p className="note" role="status">{message}</p>}
  </div>
}

export function HistoryTimeline({ update }: { update: UpdateHistory }) {
  const [phase, setPhase] = useState('')
  const chronology = timeline.filter((event) => !phase || event.phase === Number(phase))
  const drillEvents = timeline.filter((event) => ['1920-07', '1930-02-03', '1945-11-25', '1946-12-19', '1960-09', '1986-12', '2021-01'].includes(event.date))
  return <div className="view article-view"><PageTitle title="Dòng thời gian" intro="Xem mốc theo giai đoạn và mở câu tự luận liên quan."/>
    <div className="filters panel"><label className="filter-field">Giai đoạn<select value={phase} onChange={(e) => setPhase(e.target.value)}>
      <option value="">Tất cả giai đoạn</option>{phases.map((label, index) => <option key={label} value={index}>{label}</option>)}</select></label></div>
    <ol className="timeline">{chronology.map((event) => <li className="panel" key={event.date}>
      <time dateTime={event.date}>{event.label}</time><h2>{event.event}</h2>
      <div className="action-row">{event.questions.map((question) => <a className="tag text-link" href={historyLink('cau', question)} key={question}>Câu {question}</a>)}</div>
    </li>)}</ol>
    <section className="panel article-panel"><h2>Sắp xếp sự kiện theo thời gian</h2>
      <Ordering id="timeline" items={drillEvents.map(({ event }) => event)} explanation={`Trình tự mốc tương ứng: ${drillEvents.map(({ label }) => label).join(' → ')}.`} update={update}/>
    </section>
  </div>
}
