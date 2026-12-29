import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, X } from 'lucide-react'
import type { Reference, Written } from '../types/study'
import { sources } from '../data/sources'
import { chapters } from '../data/lessons'

export const href = (route = '', id?: string) => `#/${route}${id ? `/${id}` : ''}`
export const chapterLabel = (id: number) => chapters[id] ? `Chương ${id} · ${chapters[id].short}` : `Chương ${id}`
export const vnDate = (value: number) => new Intl.DateTimeFormat('vi', {
  dateStyle: 'short', timeStyle: 'short',
}).format(value)

export function PageTitle({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return <header className="page-title"><div><h1>{title}</h1>{intro && <p>{intro}</p>}</div>{action}</header>
}
export function LinkButton({ to, children, secondary = false }: { to: string; children: ReactNode; secondary?: boolean }) {
  return <a className={secondary ? 'button secondary' : 'button primary'} href={to}>{children}<ArrowRight size={17} aria-hidden="true" /></a>
}
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return <progress className="progress" aria-label={label} value={value} max={100} />
}
export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="panel empty"><CircleHelp aria-hidden="true" size={25}/><p>{children}</p>{action}</div>
}
export function References({ refs, open = false, label = 'Nguồn tham chiếu' }: { refs: Reference[]; open?: boolean; label?: string }) {
  const unique = [...new Map(refs.map((r) => [`${r.source}-${r.locator}`,r])).values()]
  return <details className="references" open={open || undefined}>
    <summary><BookOpen size={15} aria-hidden="true"/>{label}<ChevronDown size={15} aria-hidden="true"/></summary>
    <ul>{unique.map((r) => <li key={`${r.source}-${r.locator}`}>{sources[r.source].title} <span>· {r.locator}</span></li>)}</ul>
  </details>
}
export function CompareTable({ rows }: { rows: string[][] }) {
  return <div className="table-wrap"><table><thead><tr><th scope="col">Khía cạnh</th><th scope="col">Dấu hiệu</th><th scope="col">Ví dụ hoặc minh chứng</th></tr></thead>
    <tbody>{rows.map(([topic,compare,example]) => <tr key={topic}><th scope="row">{topic}</th><td>{compare}</td><td>{example}</td></tr>)}</tbody>
  </table></div>
}
export function ModelAnswer({ question }: { question: Written }) {
  return <div className="model">
    <h3>Dàn ý tham khảo</h3>
    <p>Đối chiếu lập luận và ví dụ của bạn với checklist. Đây là gợi ý ôn tập.</p>
    <ol>{question.model.map((item) => <li key={item}>{item}</li>)}</ol>
    <References refs={question.refs} label="Nguồn của câu hỏi và dàn ý"/>
  </div>
}
export function Status({ correct, children }: { correct: boolean; children: ReactNode }) {
  return <div className={correct ? 'status good' : 'status warning'} role="status">
    {correct ? <Check size={18}/> : <X size={18}/>}<div>{children}</div>
  </div>
}
