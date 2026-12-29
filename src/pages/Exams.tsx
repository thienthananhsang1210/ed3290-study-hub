import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, FileText, History, Save } from 'lucide-react'
import { exams } from '../data/exams'
import type { Exam } from '../types/study'
import { Empty, href, LinkButton, ModelAnswer, PageTitle, References, vnDate } from '../components/ui'
import { GradingPanel } from '../components/GradingPanel'
import { saveEdGrade } from '../utils/progress'
import type { UpdateProgress } from '../hooks/useProgress'
import { finishExam, remaining, type Draft, type Progress } from '../utils/progress'

const countdown = (seconds: number) => `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`
const examType = (exam: Exam) => exam.kind === 'archive' ? 'Đề cũ từ bản scan' : 'Đề luyện tự biên soạn'

export function useExamExpiration(draft: Draft | null, update: UpdateProgress) {
  useEffect(() => {
    if (!draft) return
    const check = () => {
      if (Date.now() >= draft.deadline) {
        update((state) => finishExam(state,draft.id))
        if (window.location.hash === href('thi',draft.examId)) window.location.hash = href('ket-qua',draft.id)
      }
    }
    check()
    const interval = window.setInterval(check,700)
    window.addEventListener('focus',check)
    document.addEventListener('visibilitychange',check)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus',check)
      document.removeEventListener('visibilitychange',check)
    }
  }, [draft,update])
}

export function Exams({ id, state, update }: { id: string; state: Progress; update: UpdateProgress }) {
  const active = exams.find((e) => e.id === id)
  if (active) return <ExamSession exam={active} state={state} update={update}/>
  return <div className="view">
    <PageTitle title="Thi thử tự luận" intro="Làm bài trong thời gian quy định, sau đó đối chiếu dàn ý và tự đánh giá."/>
    {state.draft && <section className="panel resume"><div><h2>Bài thi đang làm</h2><p>Bài của bạn được lưu trên trình duyệt. Thời gian vẫn tính khi rời màn hình thi.</p></div>
      <LinkButton to={href('thi',state.draft.examId)}>Tiếp tục làm bài</LinkButton></section>}
    {(['archive','practice'] as const).map((kind) => <section key={kind}>
      <div className="section-head"><h2>{kind === 'archive' ? 'Đề thi cũ' : 'Đề luyện tự biên soạn'}</h2></div>
      <div className="exam-list">{exams.filter((e) => e.kind === kind).map((exam) => <a className="panel exam-card" href={href('thi',exam.id)} key={exam.id}>
        <span className={`metric-icon ${kind === 'archive' ? 'green' : 'gold'}`}><FileText size={23}/></span><h3>{exam.title}</h3>
        <p>{exam.description}</p><div className="exam-meta"><Clock3 size={16}/>{exam.minutes} phút <span>· 3 câu · 10 điểm</span></div>
        <span className="text-link">Mở đề <ArrowRight size={17}/></span>
      </a>)}</div>
    </section>)}
    <section><div className="section-head"><h2><History size={21}/>Lịch sử thi thử</h2></div>
      {state.history.length ? <ul className="panel result-list">{state.history.map((r) => <li key={r.id}><a href={href('ket-qua',r.id)}><div>
        <strong>{exams.find((e) => e.id === r.examId)?.title}</strong><small>{vnDate(r.submitted)} · {r.reason === 'timeout' ? 'Hết giờ' : 'Đã nộp'}</small></div><ArrowRight size={18}/></a></li>)}</ul>
      : <Empty>Lịch sử xuất hiện sau khi bạn nộp bài thi đầu tiên.</Empty>}
    </section>
  </div>
}

function ExamSession({ exam,state,update }: { exam: Exam; state: Progress; update: UpdateProgress }) {
  const draft = state.draft
  const [now,setNow] = useState(Date.now)
  const [confirm,setConfirm] = useState(false)
  const [at,setAt] = useState('')
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const playing = draft?.examId === exam.id
  useEffect(() => {
    if (!playing) return
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()),250)
    return () => window.clearInterval(timer)
  }, [playing])
  if (!draft || !playing) return <div className="view article-view">
    <a className="back-link" href={href('thi')}><ArrowLeft size={16}/>Danh sách đề</a>
    <PageTitle title={exam.title} intro={`${examType(exam)} · ${exam.description}`}/>
    <section className="panel article-panel">
      <div className="tag-row"><Clock3 size={20}/><strong>{exam.minutes} phút</strong><span>· 3 câu tự luận · 10 điểm</span></div>
      <p>{exam.instructions || 'Dành thời gian đọc đề, lập dàn ý, viết bài và rà soát trước khi nộp.'}</p>
      <ul>{exam.questions.map(({points},i) => <li key={i}>Câu {i+1} · {points} điểm</li>)}</ul>
      {exam.kind === 'archive' && <References refs={exam.refs}/>}
      <p>Bản nháp tự lưu. Khi bắt đầu, thời gian chạy liên tục kể cả khi tải lại hoặc đổi tab.</p>
      {draft ? <div className="action-row"><LinkButton to={href('thi',draft.examId)}>Quay lại bài đang làm</LinkButton></div>
        : <button className="button primary" onClick={() => update((p) => {
          if (p.draft) return p
          const started = Date.now()
          const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${started}-${Math.random().toString(36).slice(2)}`
          return { ...p, draft: { id, examId: exam.id, started, deadline: started+exam.minutes*60_000, answers: exam.questions.map(() => ''), current: 0 } }
        })}>Bắt đầu làm bài <ArrowRight size={18}/></button>}
    </section>
  </div>

  const seconds = remaining(draft,now)
  const current = draft.current
  const { question, points } = exam.questions[current]
  function move(i: number) {
    if (i < 0 || i >= exam.questions.length) return
    update((p) => p.draft?.id === draft?.id && p.draft ? { ...p,draft: { ...p.draft,current: i } } : p)
    questionHeading.current?.focus()
  }
  return <div className="view article-view exam-session">
    <a href={href('thi')} className="back-link"><ArrowLeft size={17}/>Danh sách đề</a>
    <PageTitle title={exam.title} intro={examType(exam)} action={<div className={seconds <= 300 ? 'timer danger' : 'timer'} role="timer" aria-label="Thời gian còn lại"><Clock3 size={22}/><strong>{countdown(seconds)}</strong></div>}/>
    <div className="exam-switch" aria-label="Các câu trong đề">{exam.questions.map(({ points },i) => <button key={i} type="button" aria-current={i === current ? 'step' : undefined}
      onClick={() => move(i)}>Câu {i+1}<span>{points} điểm</span>{draft.answers[i].trim() && <CheckCircle2 size={16} aria-label="Đã viết"/>}</button>)}</div>
    <section className="panel article-panel">
      <h2 ref={questionHeading} tabIndex={-1}>Câu {current+1} <span className="tag">{points} điểm</span></h2>
      <p className="written-prompt">{question.prompt}</p>
      <label className="field-label" htmlFor="exam-answer">Bài làm câu {current+1}</label>
      <textarea id="exam-answer" value={draft.answers[current]} rows={14} placeholder="Viết bài làm của bạn…" maxLength={24000} disabled={!seconds}
        onChange={(e) => {
          const value = e.target.value
          if (Date.now() >= draft.deadline) return
          update((p) => {
            if (p.draft?.id !== draft.id || Date.now() >= p.draft.deadline) return p
            const answers = [...p.draft.answers]
            answers[current] = value
            return { ...p, draft: { ...p.draft, answers } }
          })
          setAt(new Date().toLocaleTimeString('vi',{ hour:'2-digit',minute:'2-digit',second:'2-digit' }))
        }}/>
      <p className="save-line"><Save size={15}/>{at ? `Đã ghi bản nháp lúc ${at}` : 'Tự động ghi bản nháp trên thiết bị này'}</p>
      <div className="action-row"><button className="button secondary" disabled={current === 0} onClick={() => move(current-1)}><ArrowLeft size={17}/>Câu trước</button>
        <button className="button secondary" disabled={current === exam.questions.length-1} onClick={() => move(current+1)}>Câu sau<ArrowRight size={17}/></button></div>
    </section>
    {confirm ? <section className="panel resume"><div><h2>Xác nhận nộp bài</h2><p>Bạn đã viết {draft.answers.filter((s) => s.trim()).length}/{exam.questions.length} câu. Bài sẽ được lưu vào lịch sử.</p></div><div className="action-row">
      <button className="button secondary" onClick={() => setConfirm(false)}>Làm tiếp</button>
      <button className="button primary" onClick={() => { update((p) => finishExam(p,draft.id)); window.location.hash=href('ket-qua',draft.id) }}>Xác nhận nộp</button>
    </div></section> : <button className="button primary" onClick={() => setConfirm(true)}>Nộp bài <ArrowRight size={17}/></button>}
  </div>
}

export function Results({ id,state,update }: { id: string; state: Progress; update: UpdateProgress }) {
  const result = state.history.find((item) => item.id === id)
  const exam = exams.find((e) => e.id === result?.examId)
  if (!result || !exam) return <Empty action={<LinkButton to={href('thi')}>Mở thi thử</LinkButton>}>Không tìm thấy bài thi trên thiết bị này.</Empty>
  const score = exam.questions.reduce((sum,{ points,question },i) => {
    const maximum = question.rubric.reduce((n,c) => n+c.weight,0)
    return sum + points*question.rubric.reduce((n,c,j) => n+c.weight*result.rubric[i][j],0)/maximum
  },0)
  return <div className="view article-view">
    <a href={href('thi')} className="back-link"><ArrowLeft size={16}/>Danh sách và lịch sử</a>
    <PageTitle title={`Bài làm · ${exam.title}`} intro={`${result.reason === 'timeout' ? 'Tự nộp khi hết giờ' : 'Đã nộp'} · ${vnDate(result.submitted)}`}/>
    <div className="panel score-banner"><div><h2>Điểm tự đánh giá</h2><p>Điểm và dàn ý chỉ dùng để tham khảo. Website lưu mức bạn chọn cho từng tiêu chí.</p></div><strong>{score.toLocaleString('vi',{ maximumFractionDigits: 2 })}/10</strong></div>
    {exam.questions.map(({question,points},i) => <section className="panel article-panel" key={question.id}>
      <h2>Câu {i+1} <span className="tag">{points} điểm</span></h2>
      <p className="written-prompt">{question.prompt}</p>
      <details className="submitted-answer"><summary>Bài làm của bạn</summary><p>{result.answers[i] || 'Câu này để trống.'}</p></details>
      <ModelAnswer question={question}/>
      <fieldset className="rubric"><legend>Checklist tự đánh giá</legend>{question.rubric.map(({ label },j) => <label key={label}>
        <span>{label}</span>
        <select aria-label={`Câu ${i+1}, tiêu chí ${j+1}`} value={result.rubric[i][j]} onChange={(e) => {
          const mark = Number(e.target.value)
          update((p) => ({ ...p, history: p.history.map((r) => r.id !== id ? r : {
            ...r,rubric: r.rubric.map((marks,k) => k !== i ? marks : marks.map((m,l) => l === j ? mark : m)),
          }) }))
        }}><option value={0}>Chưa có</option><option value={0.5}>Có một phần</option><option value={1}>Đủ ý</option></select>
      </label>)}</fieldset>
      <GradingPanel course="ed3290" id={question.id} essay={result.answers[i]}
        saved={[...(state.ai?.[question.id] ?? [])].reverse().find((entry) => entry.essay === result.answers[i])}
        onSave={(entry) => update((p) => saveEdGrade(p, question.id, entry))}/>
    </section>)}
  </div>
}
