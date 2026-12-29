import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Compass, Lightbulb, Waypoints } from 'lucide-react'
import { chapters, lessons } from '../data/lessons'
import { conceptById } from '../data/concepts'
import { questionsById } from '../data/bank'
import type { Objective, Written } from '../types/study'
import { CompareTable, Empty, href, LinkButton, PageTitle, References } from '../components/ui'
import { ObjectiveBox, WrittenBox } from '../components/QuestionBox'
import type { Guided, Progress } from '../utils/progress'
import type { UpdateProgress } from '../hooks/useProgress'

function LessonIndex({ id, state, mode }: { id: string; state: Progress; mode: 'chuong' | 'gia-su' }) {
  const visible = chapters.filter((c) => !id || String(c.id) === id)
  return <div className="view">
    <PageTitle title={mode === 'chuong' ? 'Bài học theo chương' : 'Gia sư hướng dẫn'} intro={mode === 'chuong'
      ? 'Đi từ khái niệm đến phân tích và luyện tự luận qua năm chương.'
      : 'Mỗi lần một câu. Nếu gặp lỗi, xem phản hồi và thử lại trước khi chuyển sang câu vận dụng.'}/>
    {mode === 'gia-su' && <p className="note">Gia sư sử dụng phản hồi biên soạn sẵn từ tài liệu học.</p>}
    <div className="filter-pills"><a href={href(mode)} aria-current={!id ? 'page' : undefined}>Tất cả</a>
      {chapters.map((c) => <a href={href(mode,String(c.id))} aria-current={String(c.id) === id ? 'page' : undefined} key={c.id}>Chương {c.id}</a>)}</div>
    {!visible.length && <Empty>Chương này không có trong lộ trình.</Empty>}
    <div className="lessons-list">{visible.map((chapter) => <section key={chapter.id} className="panel lesson-group">
      <div className="group-heading"><span className={`chapter-icon ch${chapter.id}`}>0{chapter.id}</span><div><h2>{chapter.title}</h2><p>{chapter.summary}</p></div></div>
      {lessons.filter((l) => l.chapter === chapter.id).map((l) => {
        const done = mode === 'chuong' ? state.completed.includes(l.id) : state.guides[l.id]?.done
        return <a className="lesson-link" key={l.id} href={href(mode,l.id)}>{done ? <Check size={18}/> : <BookOpen size={18}/>}
          <span>{l.title}</span>{done && <small>Đã hoàn thành</small>}<ChevronRight size={17}/></a>
      })}
    </section>)}</div>
  </div>
}

export function Learning({ id, state, update }: { id: string; state: Progress; update: UpdateProgress }) {
  const lesson = lessons.find((item) => item.id === id)
  useEffect(() => {
    if (lesson) update((p) => p.lastLesson === lesson.id ? p : { ...p, lastLesson: lesson.id })
  }, [lesson,update])
  if (!lesson) return <LessonIndex id={id} state={state} mode="chuong"/>
  const first = conceptById[lesson.conceptIds[0]]
  const question = questionsById[`mc-${first.id}-know`] as Objective
  const written = questionsById[lesson.writtenId] as Written
  const following = lessons[lessons.indexOf(lesson)+1]
  const complete = state.completed.includes(lesson.id)
  return <article className="view article-view">
    <a className="back-link" href={href('chuong',String(lesson.chapter))}><ArrowLeft size={16}/>Chương {lesson.chapter}</a>
    <PageTitle title={lesson.title} intro={chapters[lesson.chapter].title}/>
    <div className="article-top">
      <section className="panel"><h2><Compass size={21}/>Mục tiêu</h2><ul>{lesson.goals.map((g) => <li key={g}>{g}</li>)}</ul></section>
      <section className="panel example-panel"><h2><Lightbulb size={20}/>Ví dụ thực tế</h2><p>{lesson.example}</p></section>
    </div>
    <section className="panel article-panel"><h2>Hiểu từ cơ bản</h2>{lesson.explanation.map((p) => <p key={p}>{p}</p>)}
      <h3>Định nghĩa cần nhớ</h3><dl className="definitions">{lesson.conceptIds.map((key) => <div key={key}><dt>{conceptById[key].title}</dt><dd>{conceptById[key].meaning}</dd></div>)}</dl>
    </section>
    <section className="panel article-panel"><h2><Waypoints size={22}/>Sơ đồ phân tích</h2><ol className="flow">{lesson.diagram.map((step) => <li key={step}>{step}</li>)}</ol>
      <h3>Bảng so sánh</h3><CompareTable rows={lesson.comparison}/></section>
    <section className="panel article-panel"><h2>Lỗi thường gặp</h2><ul>{lesson.pitfalls.map((p) => <li key={p}>{p}</li>)}</ul><References refs={lesson.refs} open/></section>
    <section className="panel article-panel"><h2>Kiểm tra nhanh</h2><ObjectiveBox key={question.id} question={question} update={update}/></section>
    <section className="panel article-panel"><h2>Tự luận liên quan</h2><WrittenBox key={written.id} question={written} text={state.writtenDrafts?.[written.id]} saved={state.ai?.[written.id]} update={update}/></section>
    <div className="action-row"><button className={complete ? 'button secondary' : 'button primary'} onClick={() => update((p) => ({
      ...p, completed: complete ? p.completed.filter((i) => i !== lesson.id) : [...new Set([...p.completed,lesson.id])],
    }))}><Check size={17}/>{complete ? 'Đã hoàn thành · Bỏ đánh dấu' : 'Đánh dấu hoàn thành'}</button>
      <LinkButton to={href('gia-su',lesson.id)} secondary>Học từng bước</LinkButton>
      {following && <LinkButton to={href('chuong',following.id)} secondary>Bài tiếp theo</LinkButton>}</div>
  </article>
}

const stages = ['Hiểu khái niệm', 'Phân biệt', 'Vận dụng', 'Tự luận'] as const
export function GuidedLearning({ id, state, update }: { id: string; state: Progress; update: UpdateProgress }) {
  const lesson = lessons.find((item) => item.id === id)
  if (!lesson) return <LessonIndex id={id} state={state} mode="gia-su"/>
  const progress: Guided = state.guides[id] ?? { step: 0, misses: 0, done: false }
  const concept = lesson.conceptIds[0]
  const nextConcept = lesson.conceptIds[1] ?? concept
  const ids = [`mc-${concept}-know`,`tf-${nextConcept}`,`mc-${nextConcept}-apply`,lesson.writtenId]
  const remedialId = progress.step === 0 ? `mc-${nextConcept}-know` : `mc-${concept}-know`
  const question = questionsById[progress.remedial ? remedialId : ids[progress.step]]
  const setGuide = (patch: Partial<Guided>) => update((p) => ({
    ...p, guides: { ...p.guides, [id]: { ...(p.guides[id] ?? progress), ...patch } },
    ...(patch.done ? { completed: [...new Set([...p.completed,id])], lastLesson: id } : {}),
  }))
  return <div className="view article-view">
    <a className="back-link" href={href('gia-su',String(lesson.chapter))}><ArrowLeft size={16}/>Chọn phiên gia sư</a>
    <PageTitle title={lesson.title} intro="Học từng bước với phản hồi biên soạn sẵn."/>
    <ol className="stepper">{stages.map((stage,i) => <li key={stage} aria-current={progress.step === i ? 'step' : undefined}>
      <span>{progress.done || i < progress.step ? <Check size={17}/> : i+1}</span>{stage}</li>)}</ol>
    {progress.done ? <section className="panel empty"><Check size={29}/><h2>Đã hoàn thành phiên học</h2><p>Bài đã được đánh dấu hoàn thành trong lộ trình.</p>
      <div className="action-row"><LinkButton to={href('gia-su')}>Chọn bài khác</LinkButton><button className="button secondary" onClick={() => setGuide({ step: 0, misses: 0, done: false, remedial: false })}>Học lại</button></div>
    </section> : <section className="panel article-panel">
      <h2>{progress.remedial ? 'Nhánh củng cố kiến thức' : stages[progress.step]} <span className="tag">Bước {progress.step+1}/4</span></h2>
      {'choices' in question ? <ObjectiveBox key={question.id} question={question} update={update} guided showMoreHint={progress.misses > 1}
        continueLabel={progress.remedial ? 'Quay lại câu chính' : 'Tiếp theo'}
        onMiss={() => setGuide({ misses: progress.misses+1 })}
        onCorrect={() => setGuide(progress.remedial ? { remedial: false, misses: 0 } : { step: progress.step+1, misses: 0 })}/>
        : <WrittenBox key={question.id} question={question} text={state.writtenDrafts?.[question.id]} saved={state.ai?.[question.id]} update={update} onDone={() => setGuide({ done: true })}/>}
      {'choices' in question && !progress.remedial && progress.misses >= 2 &&
        <div className="hint"><Lightbulb size={18}/><div><p>Hãy thử một câu cơ sở liên quan trước khi quay lại câu này.</p>
          <button className="button secondary" onClick={() => setGuide({ remedial: true, misses: 0 })}>Mở câu củng cố</button></div></div>}
    </section>}
    {!progress.done && <a className="text-link" href={href('chuong',lesson.id)}>Đọc lại bài học <ArrowRight size={16}/></a>}
  </div>
}
