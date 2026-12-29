import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, FilePenLine, Layers3, LocateFixed, MoveUpRight, ArrowUpRight, Workflow } from 'lucide-react'
import { chapters, lessons } from '../data/lessons'
import { flashcards } from '../data/bank'
import { chapterAccuracy, type Progress } from '../utils/progress'
import { href, ProgressBar } from '../components/ui'

export function Dashboard({ state }: { state: Progress }) {
  const percent = Math.round(state.completed.length / lessons.length * 100)
  const last = lessons.find((l) => l.id === state.lastLesson)
  const next = (last && !state.completed.includes(last.id) ? last : lessons.find((l) => !state.completed.includes(l.id))) ?? lessons[0]
  const weak = chapters.map((chapter) => ({ ...chapter, ...chapterAccuracy(state,chapter.id) }))
    .filter((c) => c.checked && c.checked > c.correct).sort((a,b) => a.correct/a.checked - b.correct/b.checked)[0]
  const due = flashcards.filter((c) => state.cards[c.id] && state.cards[c.id].due <= Date.now()).length
  const metrics = [
    { label: 'Bài học hoàn thành', value: `${state.completed.length}/${lessons.length}`, icon: BookOpen, color: 'green', route: href('chuong') },
    { label: 'Câu đã luyện', value: Object.keys(state.practices).length, icon: ClipboardCheck, color: 'gold', route: href('cau-hoi') },
    { label: 'Thẻ đến hạn', value: due, icon: Layers3, color: 'purple', route: href('the') },
    { label: 'Bài thi đã nộp', value: state.history.length, icon: FilePenLine, color: 'blue', route: href('thi') },
  ]

  return <div className="dashboard view">
    <section className="hero">
      <div className="hero-text">
        <span className="course-label">ED3290 · ĐẠI HỌC BÁCH KHOA HÀ NỘI</span>
        <h1>Công nghệ dạy học</h1>
        <p>Hiểu khái niệm, phân tích tình huống và luyện cách viết bài tự luận có căn cứ.</p>
        <div className="hero-actions">
          <a className="button hero-primary" href={href('chuong',next.id)}>{last ? 'Tiếp tục học' : 'Bắt đầu học'}<ArrowRight size={18}/></a>
          <a className="button hero-secondary" href={href('thi')}><FilePenLine size={18}/>Vào thi thử</a>
        </div>
      </div>
      <div className="hero-steps" aria-label="Các bước học tập">
        <a href={href('chuong')}><BookOpen size={20}/><span>Hiểu kiến thức</span><ArrowUpRight size={16}/></a>
        <a href={href('tinh-huong')}><Workflow size={20}/><span>Vận dụng tình huống</span><ArrowUpRight size={16}/></a>
        <a href={href('thi')}><FilePenLine size={20}/><span>Luyện bài tự luận</span><ArrowUpRight size={16}/></a>
      </div>
    </section>
    <section className="dashboard-progress" aria-label="Tiến độ toàn môn">
      <div><strong>Tiến độ toàn môn</strong><span>{percent}%</span></div><ProgressBar value={percent} label="Tiến độ toàn môn"/>
    </section>
    <section className="metrics" aria-label="Thống kê học tập">{metrics.map(({ label,value,icon:Icon,color,route }) =>
      <a className="metric panel" key={label} href={route}><span className={`metric-icon ${color}`}><Icon size={22}/></span><div><strong>{value}</strong><span>{label}</span></div><MoveUpRight size={15} className="metric-arrow"/></a>)}</section>
    <div className="dashboard-bottom">
      <section>
        <div className="section-head"><h2>Lộ trình theo chương</h2><a href={href('so-do')}>Xem sơ đồ <ArrowRight size={16}/></a></div>
        <div className="panel chapter-list">{chapters.map((c) => {
          const list = lessons.filter((l) => l.chapter === c.id)
          const done = list.filter((l) => state.completed.includes(l.id)).length
          return <a href={href('chuong',String(c.id))} className="chapter-row" key={c.id}>
            <span className={`chapter-icon ch${c.id}`}>{String(c.id).padStart(2,'0')}</span>
            <div><strong>{c.title}</strong><small>{c.summary}</small></div>
            <span className="lesson-count">{done}/{list.length} bài</span><ArrowRight size={16}/>
          </a>
        })}</div>
      </section>
      <aside className="dashboard-side" aria-label="Gợi ý học tập">
        <div className="section-head"><h2>Học tiếp</h2></div>
        <div className="panel next-panel">
          <span className="metric-icon gold"><LocateFixed size={22}/></span>
          <small>CHƯƠNG {next.chapter}</small><h3>{next.title}</h3>
          <p>{last && last.id !== next.id ? `Gần nhất: ${last.title}` : next.goals[0]}</p>
          <a href={href('chuong',next.id)} className="text-link">Mở bài học <ArrowRight size={16}/></a>
        </div>
        <div className="panel skill-summary"><CheckCircle2 size={21}/><div><strong>{weak ? `Nên ôn lại Chương ${weak.id}` : 'Đánh giá chương còn yếu'}</strong>
          <p>{weak ? `${weak.correct}/${weak.checked} câu khách quan đúng ở lượt gần nhất.` : 'Kết quả sẽ hiện khi bạn luyện câu khách quan.'}</p>
          <a href={href('cau-hoi', weak ? String(weak.id) : undefined)}>Luyện câu hỏi <ArrowRight size={15}/></a>
        </div></div>
      </aside>
    </div>
  </div>
}
