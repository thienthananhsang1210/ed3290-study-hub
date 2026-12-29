import { GraduationCap, Moon, Sun } from 'lucide-react'
import { courses } from '../data/courses'
import { LinkButton, ProgressBar } from '../components/ui'
import type { UpdateProgress } from '../hooks/useProgress'
import type { Progress } from '../utils/progress'
import { historyLink, type HistoryProgress } from '../utils/history-progress'

export function CourseHub({ ed, history, update }: { ed: Progress; history: HistoryProgress; update: UpdateProgress }) {
  const progress = {
    ed3290: { amount: new Set(ed.completed).size, resume: ed.lastLesson ? `#/chuong/${ed.lastLesson}` : '' },
    'lich-su': { amount: history.completed.length, resume: history.last ? historyLink('cau', history.last) : '' },
  }
  return <div className="hub">
    <header className="hub-header"><a href="#/" className="hub-brand"><span className="brand-icon"><GraduationCap size={25}/></span><strong>Study Hub</strong></a>
      <button className="icon-button" aria-label={ed.theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
        onClick={() => update((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}>{ed.theme === 'dark' ? <Sun size={20}/> : <Moon size={20}/>}</button>
    </header>
    <main className="hub-main">
      <h1>Môn học của bạn</h1>
      <div className="course-grid">{courses.map(({ id, name, description, total, color, path, label, unit, icon: Icon }) => {
        const { amount, resume } = progress[id]
        return <article className="panel subject-card" data-course={color} key={id}>
          <div className="subject-banner"><Icon size={37} strokeWidth={1.5}/><span>{label}</span></div>
          <div className="subject-content"><h2>{name}</h2><p>{description}</p>
            <div className="subject-progress"><span>{amount}/{total} {unit} đã hoàn thành</span><strong>{Math.round(amount / total * 100)}%</strong></div>
            <ProgressBar value={amount / total * 100} label={`Tiến độ ${name}`}/>
            <div className="action-row"><LinkButton to={resume || path}>{resume ? 'Tiếp tục học' : 'Vào môn học'}</LinkButton>
              {resume && <LinkButton to={path} secondary>Tổng quan</LinkButton>}</div>
          </div>
        </article>
      })}</div>
    </main>
  </div>
}
