import { useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, BookCopy, ChevronLeft, ChevronRight, ClipboardList, Clock3, Layers3, RotateCw, Search } from 'lucide-react'
import { chapters } from '../data/lessons'
import { bankQuestions, flashcards, kindLabels, questionsById } from '../data/bank'
import { caseQuestions } from '../data/written'
import type { Difficulty, QuestionKind } from '../types/study'
import type { UpdateProgress } from '../hooks/useProgress'
import { schedule, type Progress, type Rating } from '../utils/progress'
import { ObjectiveBox, WrittenBox } from '../components/QuestionBox'
import { chapterLabel, Empty, href, LinkButton, PageTitle, References, vnDate } from '../components/ui'

export function ChapterSelect({ value, onChange, label = 'Chương' }: { value: string; onChange: (v: string) => void; label?: string }) {
  return <label className="filter-field">{label}<select value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">Tất cả chương</option>{chapters.map((c) => <option key={c.id} value={c.id}>Chương {c.id} · {c.short}</option>)}
  </select></label>
}

type Scope = 'due' | 'all' | 'again' | 'near' | 'known'
const ratingLabels: Record<Rating, string> = { again: 'Chưa nhớ', near: 'Gần nhớ', known: 'Đã nhớ' }

export function Flashcards({ state, update }: { state: Progress; update: UpdateProgress }) {
  const [chapter,setChapter] = useState('')
  const [scope,setScope] = useState<Scope>('due')
  const [active,setActive] = useState('')
  const [flipped,setFlipped] = useState(false)
  const [now,setNow] = useState(Date.now)
  const [last,setLast] = useState('')
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()),15000)
    return () => window.clearInterval(timer)
  }, [])
  const selected = flashcards.filter((c) => !chapter || c.chapter === Number(chapter))
  const due = selected.filter((c) => state.cards[c.id] && state.cards[c.id].due <= now).length
  const fresh = selected.filter((c) => !state.cards[c.id]).length
  const stack = selected.filter((c) => {
    const card = state.cards[c.id]
    if (scope === 'all') return true
    if (scope === 'due') return !card || card.due <= now
    return card?.rating === scope
  }).sort((a,b) => (state.cards[a.id]?.due ?? now) - (state.cards[b.id]?.due ?? now))
  const index = Math.max(0,stack.findIndex((c) => c.id === active))
  const card = stack[index]
  const reset = () => { setFlipped(false); setActive(''); setLast('') }
  const move = (distance: number) => { setFlipped(false); setActive(stack[(index + distance + stack.length) % stack.length].id) }
  return <div className="view">
    <PageTitle title="Flashcards" intro="Đọc câu hỏi, tự nhớ lại, rồi lật thẻ và chọn mức độ ghi nhớ."/>
    <div className="filters panel"><ChapterSelect value={chapter} onChange={(v) => { setChapter(v); reset() }}/>
      <label className="filter-field">Nhóm thẻ<select value={scope} onChange={(e) => { setScope(e.target.value as Scope); reset() }}>
        <option value="due">Đến hạn và thẻ mới</option><option value="all">Tất cả thẻ</option>
        {Object.entries(ratingLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
      </select></label>
      <div className="flash-count"><Clock3 size={18}/><span>{due} đến hạn · {fresh} thẻ mới</span></div>
    </div>
    {!card ? <Empty action={<button className="button secondary" onClick={() => { setScope('all'); reset() }}>Xem tất cả thẻ</button>}>
      Không có thẻ trong nhóm này.
    </Empty> : <div className="flash-area">
      <div className="flash-toolbar"><span className="tag">{chapterLabel(card.chapter)}</span><span>{index+1}/{stack.length} thẻ</span></div>
      <button className={flipped ? 'flash-card flipped' : 'flash-card'} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Lật về câu hỏi' : 'Lật xem đáp án'}>
        <Layers3 size={29}/><span className="flash-side">{flipped ? 'Đáp án' : 'Câu hỏi'}</span>
        <strong>{flipped ? card.back : card.front}</strong><span className="flash-turn"><RotateCw size={16}/>Lật thẻ</span>
      </button>
      <div className="rating-row">{(Object.keys(ratingLabels) as Rating[]).map((rating) => <button className={`button rating-${rating}`} key={rating} disabled={!flipped} onClick={() => {
        const at = Date.now()
        const review = schedule(state.cards[card.id],rating,at)
        update((p) => ({ ...p, cards: { ...p.cards, [card.id]: schedule(p.cards[card.id],rating,at) } }))
        setLast(`Đã ghi ${ratingLabels[rating].toLocaleLowerCase('vi')}. Lần ôn tiếp theo ${vnDate(review.due)}.`)
        setNow(at)
        move(1)
      }}>{ratingLabels[rating]}</button>)}</div>
      <div className="flash-toolbar"><button className="button secondary" disabled={stack.length < 2} onClick={() => move(-1)} aria-label="Thẻ trước"><ChevronLeft size={18}/>Trước</button>
        <button className="button secondary" disabled={stack.length < 2} onClick={() => move(1)}>Thẻ tiếp<ChevronRight size={18}/></button></div>
      <References refs={card.refs}/>
    </div>}
    {last && <p className="note" role="status">{last}</p>}
  </div>
}

export function Bank({ id, state, update }: { id: string; state: Progress; update: UpdateProgress }) {
  const [chapter,setChapter] = useState(/^\d$/.test(id) ? id : '')
  const [kind,setKind] = useState<QuestionKind | ''>('')
  const [difficulty,setDifficulty] = useState<Difficulty | ''>('')
  const [status,setStatus] = useState('')
  const [search,setSearch] = useState('')
  const [page,setPage] = useState(0)
  const open = questionsById[id]
  const label = (q: typeof bankQuestions[number]) => kindLabels[q.kind]
  if (open) return <div className="view article-view">
    <a href={href('cau-hoi',String(open.chapter))} className="back-link"><ArrowLeft size={16}/>Ngân hàng câu hỏi</a>
    <PageTitle title={label(open)} intro={`${chapterLabel(open.chapter)} · ${open.difficulty}`}/>
    <section className="panel article-panel">{'choices' in open ? <ObjectiveBox key={open.id} question={open} update={update}/> : <WrittenBox key={open.id} question={open} text={state.writtenDrafts?.[open.id]} saved={state.ai?.[open.id]} update={update}/>}</section>
  </div>
  const filtered = bankQuestions.filter((q) => (!chapter || q.chapter === Number(chapter)) && (!kind || q.kind === kind) &&
    (!difficulty || q.difficulty === difficulty) && (!status || (status === 'done' ? state.practices[q.id] : !state.practices[q.id])) &&
    (!search.trim() || q.prompt.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'))))
  const size = 12
  const last = Math.max(0,Math.ceil(filtered.length/size)-1)
  const current = Math.min(page,last)
  return <div className="view"><PageTitle title="Ngân hàng câu hỏi" intro="Luyện theo chương, dạng câu hỏi và mức độ. Mỗi câu có giải thích và nguồn đối chiếu."/>
    <div className="filters panel">
      <ChapterSelect value={chapter} onChange={(v) => { setChapter(v);setPage(0) }}/>
      <label className="filter-field">Loại câu hỏi<select value={kind} onChange={(e) => { setKind(e.target.value as QuestionKind);setPage(0) }}><option value="">Tất cả loại</option>
        {Object.entries(kindLabels).map(([key,label]) => <option value={key} key={key}>{label}</option>)}</select></label>
      <label className="filter-field">Độ khó<select value={difficulty} onChange={(e) => { setDifficulty(e.target.value as Difficulty);setPage(0) }}><option value="">Mọi mức</option>
        {['Cơ bản','Trung bình','Nâng cao'].map((d) => <option key={d}>{d}</option>)}</select></label>
      <label className="filter-field">Trạng thái<select value={status} onChange={(e) => { setStatus(e.target.value);setPage(0) }}><option value="">Tất cả trạng thái</option>
        <option value="done">Đã làm</option><option value="new">Chưa làm</option></select></label>
      <label className="filter-field search-field"><span>Tìm nội dung</span><span className="input-icon"><Search size={17}/><input value={search} onChange={(e) => { setSearch(e.target.value);setPage(0) }} placeholder="Ví dụ: mô phỏng" /></span></label>
    </div>
    <div className="section-head"><h2>{filtered.length} câu hỏi</h2>{filtered.length > size && <span>Trang {current+1}/{last+1}</span>}</div>
    {filtered.length ? <ul className="panel question-list">{filtered.slice(current*size,(current+1)*size).map((q) =>
      <li key={q.id}><a href={href('cau-hoi',q.id)}><div><div className="tag-row"><span className="tag">Chương {q.chapter}</span><span>{label(q)} · {q.difficulty}</span>
        {state.practices[q.id] && <span className="done-label">Đã làm</span>}</div><p>{q.prompt}</p></div><ArrowRight size={19}/></a></li>)}</ul>
    : <Empty action={<button className="button secondary" onClick={() => { setChapter('');setKind('');setDifficulty('');setStatus('');setSearch('');setPage(0) }}>Xóa bộ lọc</button>}>Không tìm thấy câu hỏi phù hợp.</Empty>}
    {filtered.length > size && <div className="action-row pagination"><button className="button secondary" onClick={() => setPage(current-1)} disabled={!current}><ChevronLeft size={18}/>Trang trước</button>
      <button className="button secondary" onClick={() => setPage(current+1)} disabled={current===last}>Trang sau<ChevronRight size={18}/></button></div>}
  </div>
}

export function Cases({ id,state,update }: { id: string; state: Progress; update: UpdateProgress }) {
  const [chapter,setChapter] = useState('')
  const active = caseQuestions.find((q) => q.id === id)
  const priority = ['10','04','05','06','12','23']
  const list = [...caseQuestions].sort((a,b) => {
    const p = (x: string) => priority.includes(x.slice(-2)) ? priority.indexOf(x.slice(-2)) : 99
    return p(a.id)-p(b.id)
  }).filter((q) => !chapter || q.chapter === Number(chapter))
  if (active) return <div className="view article-view">
    <a href={href('tinh-huong')} className="back-link"><ArrowLeft size={16}/>Phòng tình huống</a>
    <PageTitle title={active.topic} intro={chapterLabel(active.chapter)}/>
    <section className="panel article-panel"><WrittenBox key={active.id} question={active} text={state.writtenDrafts?.[active.id]} saved={state.ai?.[active.id]} update={update}/></section>
  </div>
  return <div className="view">
    <PageTitle title="Phòng tình huống" intro="Phân tích học liệu, công cụ, cách trình diễn và hiệu quả qua các kịch bản dạy học."/>
    <div className="filters panel"><ChapterSelect value={chapter} onChange={setChapter}/></div>
    <div className="case-grid">{list.map((q) => <a className="panel case-card" key={q.id} href={href('tinh-huong',q.id)}>
      <span className={`chapter-icon ch${q.chapter}`}><BookCopy size={20}/></span>
      <div className="tag-row"><span>Chương {q.chapter}</span></div><h2>{q.topic}</h2><p>{q.prompt}</p>
      <span className="text-link">Phân tích tình huống <ArrowRight size={17}/></span></a>)}</div>
  </div>
}

export function Mistakes({ state }: { state: Progress }) {
  const [chapter,setChapter] = useState('')
  const [onlyUnfixed,setOnlyUnfixed] = useState(false)
  const list = bankQuestions.flatMap((q) => {
    const log = state.practices[q.id]
    if (!('choices' in q) || !log?.wrong || (onlyUnfixed && log.correct) || (chapter && q.chapter !== Number(chapter))) return []
    return [{ q, log }]
  }).sort((a,b) => b.log.wrong-a.log.wrong || b.log.at-a.log.at)
  return <div className="view"><PageTitle title="Sổ tay lỗi sai" intro="Xem lại lỗi đã mắc, hiểu đáp án và làm lại để củng cố."/>
    <div className="filters panel"><ChapterSelect value={chapter} onChange={setChapter}/><label className="toggle-field"><input type="checkbox" checked={onlyUnfixed} onChange={(e) => setOnlyUnfixed(e.target.checked)}/>Chỉ xem câu chưa sửa đúng</label></div>
    {!list.length && <Empty action={<LinkButton to={href('cau-hoi')} secondary>Luyện câu hỏi</LinkButton>}>Không có câu sai trong bộ lọc này.</Empty>}
    <div className="stack">{list.map(({q,log}) => <section className="panel article-panel" key={q.id}>
      <div className="tag-row"><ClipboardList size={17}/><span>{chapterLabel(q.chapter)} · Sai {log.wrong} lần</span>
        {log.correct && <span className="done-label">Đã làm đúng lại</span>}</div>
      <h3>{q.prompt}</h3>
      {log.lastWrong !== null && <p><strong>Lần chọn sai gần nhất:</strong> {q.choices[log.lastWrong]?.text}</p>}
      <p><strong>Đáp án đúng:</strong> {q.choices[q.answer].text}</p><p>{q.explanation}</p>
      <LinkButton to={href('cau-hoi',q.id)} secondary>Luyện lại</LinkButton><References refs={q.refs}/>
    </section>)}</div>
  </div>
}
