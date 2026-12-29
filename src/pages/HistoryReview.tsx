import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { getRubric } from '../data/grading'
import { historyCards, historyQuestions, type HistoryQuestion } from '../data/history'
import { GradeDetails } from '../components/GradingPanel'
import { Empty, LinkButton, PageTitle, vnDate } from '../components/ui'
import type { UpdateHistory } from '../hooks/useHistoryProgress'
import { historyLink, parseHistory, priority, selfTotal, type Attempt, type HistoryProgress } from '../utils/history-progress'

export function SelfReviewForm({ question, essay, onSave }: {
  question: HistoryQuestion; essay: string; onSave: (attempt: Attempt) => void
}) {
  const [marks, setMarks] = useState<Record<string, number>>({})
  const [saved, setSaved] = useState('')
  const total = selfTotal(question.id, marks)
  return <fieldset className="rubric stack">
    <legend>Tự đối chiếu rubric</legend>
    <p>Đọc từng luận điểm và chọn mức phù hợp với bài đã viết. Các ý bổ sung không tính điểm.</p>
    {question.points.map(({ id, label, detail, weight }) => <label key={id}>
      <span><strong>{label} · {weight}%</strong><small>{detail}</small></span>
      <select aria-label={label} value={marks[id] ?? ''} onChange={(event) => {
        setSaved('')
        const value = event.target.value
        setMarks((previous) => {
          const next = { ...previous }
          if (value === '') delete next[id]
          else next[id] = Number(value)
          return next
        })
      }}><option value="">Chọn mức</option><option value="0">Còn thiếu hoặc sai</option><option value="0.5">Có một phần</option><option value="1">Đủ ý</option></select>
    </label>)}
    <div className="action-row"><button className="button primary" disabled={!essay.trim() || Object.keys(marks).length !== question.points.length || saved === essay}
      onClick={() => { onSave({ id: crypto.randomUUID(), method: 'self', essay, at: Date.now(), total, marks }); setSaved(essay) }}>
      Lưu điểm tự đánh giá</button>{saved === essay && <span role="status">Đã lưu · {total}/10</span>}</div>
  </fieldset>
}

export function AttemptHistory({ question, attempts }: { question: HistoryQuestion; attempts: Attempt[] }) {
  if (!attempts.length) return null
  const rubric = getRubric('lich-su', question.id)!
  return <section className="panel article-panel"><h2>Tiến bộ qua các lần viết</h2>
    <div className="score-chart" aria-label="Biểu đồ điểm theo thứ tự nộp">{attempts.slice(-12).map((entry, index, latest) =>
      <div className="chart-row" key={entry.id}><span>Lần {attempts.length - latest.length + index + 1} · {entry.method === 'ai' ? 'AI' : 'Tự đánh giá'}</span>
        <meter min={0} max={10} value={entry.total} aria-label={`Điểm lần ${attempts.length - latest.length + index + 1}`}/><strong>{entry.total}/10</strong></div>)}</div>
    <div className="outline-grid">{[...attempts].reverse().map((entry) => <details key={entry.id}>
      <summary>{vnDate(entry.at)} · {entry.method === 'ai' ? 'AI' : 'Tự đánh giá'} · {entry.total}/10</summary>
      <div className="stack"><details><summary>Bài đã nộp</summary><p className="preserve-lines">{entry.essay}</p></details>
        {entry.method === 'ai' ? <GradeDetails rubric={rubric} grade={entry.grade}/> : <ul>
          {question.points.map(({ id, label }) => <li key={id}>{label} · {entry.marks[id] === 1 ? 'Đủ ý' : entry.marks[id] === 0.5 ? 'Một phần' : 'Thiếu hoặc sai'}</li>)}
        </ul>}</div>
    </details>)}</div>
  </section>
}

export function HistoryMistakes({ state }: { state: HistoryProgress }) {
  const weaknesses = historyQuestions.map((question) => {
    const last = state.attempts[question.id]?.at(-1)
    const weak = question.points.filter(({ id }) => last?.method === 'ai' ?
      last.grade.points.some((point) => point.id === id && point.status !== 'achieved') : last?.method === 'self' && last.marks[id] !== 1)
    const cards = historyCards.filter((card) => card.question === question.id && state.cards[card.id]?.rating === 'again')
    const cloze = question.cards.filter((card) => state.drills[`cloze-${card.id}`] === false)
    return { question, last, weak, cards, cloze, outline: state.drills[`outline-${question.id}`] === false }
  }).filter(({ weak, cards, cloze, outline }) => weak.length || cards.length || cloze.length || outline)
    .sort((a, b) => priority(state, b.question.id) - priority(state, a.question.id))
  return <div className="view article-view"><PageTitle title="Sổ tay lỗi sai" intro="Ôn lại luận điểm còn yếu trong lần chấm gần nhất, thẻ chưa nhớ và bài tập chưa đúng."/>
    {!weaknesses.length && state.drills.timeline !== false && <Empty action={<LinkButton to={historyLink()}>Mở đề cương</LinkButton>}>Chưa có lỗi cần ôn lại.</Empty>}
    {weaknesses.map(({ question, last, weak, cards, cloze, outline }) => <section className="panel article-panel" key={question.id}>
      <h2>Câu {question.id}. {question.title}</h2>
      {!!weak.length && <ul>{weak.map(({ id, label, detail }) => <li key={id}><strong>{label}</strong><p>
        {last?.method === 'ai' ? last.grade.points.find((point) => point.id === id)?.note : detail}</p></li>)}</ul>}
      {!!cards.length && <p><strong>Thẻ chưa nhớ</strong> · {cards.map((card) => card.front).join(' ')}</p>}
      {!!cloze.length && <p><strong>Điền từ khóa</strong> · {cloze.map((card) => card.answer).join(', ')}</p>}
      {outline && <p>Sắp xếp lại dàn ý tham khảo của câu này.</p>}
      <LinkButton to={historyLink('cau', question.id)} secondary>Học và viết lại</LinkButton>
    </section>)}
    {state.drills.timeline === false && <section className="panel article-panel"><h2>Thứ tự sự kiện</h2>
      <LinkButton to={historyLink('dong-thoi-gian')} secondary>Luyện lại dòng thời gian</LinkButton></section>}
  </div>
}

export function HistoryData({ state, update }: { state: HistoryProgress; update: UpdateHistory }) {
  const [pending, setPending] = useState<HistoryProgress | null>(null)
  const [message, setMessage] = useState('')
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `lich-su-dang-tien-do-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Đã xuất tiến độ Lịch sử Đảng.')
  }
  return <div className="view article-view"><PageTitle title="Dữ liệu học tập" intro="Sao lưu hoặc khôi phục tiến độ môn Lịch sử Đảng."/>
    <section className="panel article-panel"><h2>Sao lưu tiến độ</h2>
      <p>Tệp gồm câu đã học, lịch ôn thẻ, bản nháp, bài thi và kết quả. Tệp có chứa bài tự luận của bạn.</p>
      <div className="action-row"><button className="button primary" onClick={download}><Download size={17}/>Xuất tiến độ</button>
        <label className="button secondary file-input"><Upload size={17}/>Chọn tệp nhập<input type="file" accept=".json,application/json" onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          setPending(null)
          try {
            if (file.size > 12_000_000) throw new Error('Tệp quá lớn. Giới hạn nhập là 12 MB.')
            setPending(parseHistory(await file.text()))
            setMessage('Tệp hợp lệ. Xem tóm tắt trước khi thay thế dữ liệu.')
          } catch (error) { setMessage(error instanceof Error ? error.message : 'Không đọc được tệp.') }
        }}/></label></div>
      {message && <p className="note" role="status">{message}</p>}
      {pending && <div className="import-preview"><strong>{pending.completed.length} câu đã học · {Object.keys(pending.drafts).length} bản nháp · {pending.exams.length} bài thi</strong>
        <div className="action-row"><button className="button secondary" onClick={() => { setPending(null); setMessage('Đã hủy nhập.') }}>Hủy</button>
          <button className="button primary" onClick={() => { update(() => pending); setPending(null); setMessage('Đã khôi phục tiến độ.') }}>Xác nhận thay thế</button></div></div>}
    </section>
    <section className="panel article-panel"><h2>Tài liệu biên soạn</h2>
      <ul><li>Đề cương ôn thi Lịch sử Đảng do người học cung cấp.</li><li>Ảnh đáp án Câu 14 do người học cung cấp.</li>
        <li>Văn kiện Đảng, tư liệu bảo tàng và nguồn Chính phủ được liên kết trong từng câu.</li></ul></section>
  </div>
}
