import { useState } from 'react'
import { ArrowRight, Lightbulb, RotateCcw } from 'lucide-react'
import type { Objective, Written } from '../types/study'
import type { UpdateProgress } from '../hooks/useProgress'
import { logPractice, saveEdGrade } from '../utils/progress'
import { MAX_ESSAY_LENGTH, type SavedGrade } from '../utils/grading'
import { GradingPanel } from './GradingPanel'
import { ModelAnswer, References, Status } from './ui'

export function ObjectiveBox({ question, update, guided = false, onCorrect, onMiss, showMoreHint = false, continueLabel = 'Tiếp theo' }: {
  question: Objective; update: UpdateProgress; guided?: boolean; onCorrect?: () => void
  onMiss?: () => void; showMoreHint?: boolean; continueLabel?: string
}) {
  const [chosen,setChosen] = useState<number | null>(null)
  const [checked,setChecked] = useState(false)
  const [hint,setHint] = useState(false)
  const correct = checked && chosen === question.answer
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (chosen === null || checked) return
    update((progress) => logPractice(progress,question,chosen))
    setChecked(true)
    if (chosen !== question.answer) onMiss?.()
  }
  return <div className="question-box">
    <form onSubmit={submit}>
      <fieldset>
        <legend>{question.prompt}</legend>
        <div className="choice-list">
          {question.choices.map((option,i) => <label key={option.text}
            className={checked && (chosen === i || (!guided && i === question.answer)) ? `choice ${i === question.answer ? 'right-choice' : 'wrong-choice'}` : 'choice'}>
            <input type="radio" name={question.id} value={i} checked={chosen === i} disabled={checked}
              onChange={() => setChosen(i)}/>
            <span>{option.text}</span>
          </label>)}
        </div>
      </fieldset>
      <div className="action-row">
        {!checked && <button className="button primary" type="submit" disabled={chosen === null}>Kiểm tra <ArrowRight size={17}/></button>}
        {checked && (!correct || !guided) && <button className="button secondary" type="button" onClick={() => { setChecked(false); setChosen(null) }}><RotateCcw size={16}/>Làm lại</button>}
        {checked && correct && onCorrect && <button className="button primary" type="button" onClick={onCorrect}>{continueLabel} <ArrowRight size={17}/></button>}
        <button className="button secondary" type="button" onClick={() => setHint(!hint)} aria-expanded={hint}><Lightbulb size={16}/>{hint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</button>
      </div>
    </form>
    {(hint || (guided && checked && !correct)) && <div className="hint"><Lightbulb size={18}/><div><strong>Gợi ý</strong><p>{question.hint}</p>{showMoreHint && <p>Đọc phần khái niệm của bài, so vai trò đang xét với từng lựa chọn rồi thử lại.</p>}</div></div>}
    {checked && chosen !== null && <Status correct={correct}><strong>{correct ? 'Chính xác' : 'Chưa chính xác'}</strong>
      <p>{!correct && guided && question.kind !== 'tf' ? question.choices[chosen].reason : question.explanation}</p>
    </Status>}
    {checked && !guided && <details className="option-rationales" open><summary>Giải thích các phương án</summary>
      <ul>{question.choices.map((option, i) => <li key={option.text}><strong>{option.text}{i === question.answer ? ' · Đáp án đúng' : ''}</strong><p>{option.reason}</p></li>)}</ul>
    </details>}
    <References refs={question.refs} label="Nguồn câu hỏi và phản hồi"/>
  </div>
}

export function WrittenBox({ question, update, onDone, saved, text = '' }: {
  question: Written; update: UpdateProgress; onDone?: () => void; saved?: SavedGrade[]; text?: string
}) {
  const [revealed,setRevealed] = useState(false)
  const write = (value: string) => update((p) => ({ ...p, writtenDrafts: { ...p.writtenDrafts, [question.id]: value } }))
  return <div className="written-box">
    <p className="written-prompt">{question.prompt}</p>
    <label className="field-label" htmlFor={`outline-${question.id}`}>Dàn ý của bạn</label>
    <textarea id={`outline-${question.id}`} rows={6} value={text} maxLength={MAX_ESSAY_LENGTH} onChange={(e) => write(e.target.value)} placeholder="Bắt đầu bằng khái niệm, sau đó viết luận điểm, minh chứng và kết luận…" />
    {text && <p className="save-line">Bản nháp được lưu trên thiết bị này.</p>}
    <div className="action-row">
      <button className="button primary" onClick={() => {
        if (!revealed) { update((p) => logPractice(p,question,null)); setRevealed(true) }
      }} disabled={revealed || (Boolean(onDone) && !text.trim())}>Đối chiếu dàn ý <ArrowRight size={17}/></button>
      {!revealed && <details className="inline-hint"><summary>Gợi ý</summary><p>{question.hint}</p></details>}
    </div>
    {revealed ? <><ModelAnswer question={question}/>
      <fieldset className="writing-check"><legend>Checklist tự rà</legend>{question.rubric.map(({ label }) => <label key={label}><input type="checkbox"/> {label}</label>)}</fieldset>
      {onDone && <button className="button primary" onClick={onDone}>Hoàn thành bài <ArrowRight size={17}/></button>}</>
      : <References refs={question.refs}/>}
    <GradingPanel course="ed3290" id={question.id} essay={text} saved={saved && [...saved].reverse().find((entry) => entry.essay === text)}
      onSave={(entry) => update((p) => saveEdGrade(p, question.id, entry))}/>
    {!!saved?.length && !text && <details className="inline-hint"><summary>Bài đã chấm AI gần nhất</summary>
      <p>Điểm luyện tập · {saved.at(-1)?.grade.total}/10</p>
      <button className="button secondary" onClick={() => write(saved.at(-1)?.essay ?? '')}>Mở bài đã chấm</button></details>}
  </div>
}
