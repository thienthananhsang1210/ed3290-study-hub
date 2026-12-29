import { useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, BookCopy, BookOpen, BrainCircuit, ClipboardList, FileText,
  GraduationCap, LayoutDashboard, Layers3, ListChecks, Menu, Moon, Network,
  Search, SlidersHorizontal, Sun, X, Zap,
} from 'lucide-react'
import { href } from './ui'
import { lessons } from '../data/lessons'
import { exams } from '../data/exams'
import type { Progress } from '../utils/progress'
import type { UpdateProgress } from '../hooks/useProgress'
import { courses, historyNav, historySearch } from '../data/courses'
import { historyLink } from '../utils/history-progress'

const nav = [
  { title: 'HỌC TẬP', items: [
    ['ed3290', 'Tổng quan', LayoutDashboard], ['chuong','Bài học theo chương',BookOpen],
    ['gia-su','Gia sư hướng dẫn',BrainCircuit], ['the','Flashcards',Layers3], ['so-do','Sơ đồ tư duy',Network],
  ] },
  { title: 'LUYỆN THI', items: [
    ['cau-hoi','Ngân hàng câu hỏi',ListChecks], ['tinh-huong','Phòng tình huống',BookCopy], ['thi','Thi thử',FileText],
    ['loi-sai','Sổ tay lỗi sai',ClipboardList], ['cap-toc','Ôn thi cấp tốc',Zap],
  ] },
] as const

const findable = [
  ...lessons.map((l) => ({ title: l.title, category: `Bài học · Chương ${l.chapter}`, link: href('chuong',l.id) })),
  ...exams.map((e) => ({ title: e.title, category: `${e.description} · ${e.minutes} phút`, link: href('thi',e.id) })),
]
function normalize(s: string) {
  return s.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d')
}

export function Layout({ route, page = '', state, update, children }: { route: string; page?: string; state: Progress; update: UpdateProgress; children: ReactNode }) {
  const [expanded,setExpanded] = useState(false)
  const [search,setSearch] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const term = normalize(search.trim())
  const history = route === 'lich-su'
  const course = courses[history ? 1 : 0]
  const groups = history ? historyNav : nav
  const current = history ? page : route
  const content = history ? historySearch : findable
  const link = history ? historyLink : href
  const results = (term ? content.filter((item) => normalize(item.title + ' ' + item.category).includes(term)) : content).slice(0,12)
  const label = current === 'ket-qua' ? 'Kết quả thi thử' : current === 'cau' ? 'Ôn tự luận' : current === 'du-lieu' ? 'Dữ liệu học tập' :
    groups.map((group) => group.items.find(([key]) => key === current)?.[1]).find(Boolean) ?? course.label

  return <div className="app-shell" data-course={course.color}>
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>Đến nội dung chính</a>
    <aside className={expanded ? 'sidebar opened' : 'sidebar'}>
      <a className="brand" href={course.path} onClick={() => setExpanded(false)}>
        <span className="brand-icon"><GraduationCap size={24} strokeWidth={1.9}/></span>
        <span><strong>{course.label}</strong><small>STUDY HUB</small></span>
      </a>
      <button className="icon-button mobile-only sidebar-close" aria-label="Đóng điều hướng" onClick={() => setExpanded(false)}><X size={22}/></button>
      <nav aria-label="Điều hướng học tập">
        {groups.map((group) => <div className="nav-group" key={group.title}><div className="nav-label">{group.title}</div>
          {group.items.map(([key,title,Icon]) => <a key={key} href={link(key)} onClick={() => setExpanded(false)}
            aria-current={key === current || (key === 'thi' && current === 'ket-qua') ? 'page' : undefined}><Icon size={19} strokeWidth={1.8}/>{title}</a>)}
        </div>)}
      </nav>
      {!history && <a className="data-link" href={href('du-lieu')} onClick={() => setExpanded(false)} aria-current={route === 'du-lieu' ? 'page' : undefined}><SlidersHorizontal size={18}/>Dữ liệu học tập</a>}
    </aside>
    {expanded && <button className="mobile-shade" aria-label="Đóng điều hướng" onClick={() => setExpanded(false)}/>}
    <div className="workspace">
      <header className="topbar">
        <button className="icon-button mobile-only" aria-label="Mở điều hướng" aria-expanded={expanded} onClick={() => setExpanded(true)}><Menu size={22}/></button>
        <div className="breadcrumb"><span>{course.label}</span><span className="crumb-mark">/</span><strong>{label}</strong></div>
        <div className="top-controls">
          <a className="subject-switch" href={href()}><BookOpen size={16}/><span>Đổi môn</span></a>
          <button className="search-trigger" aria-label={history ? 'Tìm câu tự luận' : 'Tìm bài học hoặc đề thi'} onClick={() => { setSearch(''); dialog.current?.showModal() }}>
            <Search size={18}/><span>{history ? 'Tìm câu tự luận' : 'Tìm bài học, đề thi'}</span>
          </button>
          <button className="icon-button theme-button" aria-label={state.theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
            onClick={() => update((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}>
            {state.theme === 'dark' ? <Sun size={21}/> : <Moon size={20}/>}
          </button>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="main-content">{children}</main>
    </div>
    <dialog className="search-dialog" ref={dialog} aria-labelledby="search-title">
      <div className="dialog-head"><h2 id="search-title">Tìm nội dung</h2><button className="icon-button" aria-label="Đóng tìm kiếm" onClick={() => dialog.current?.close()}><X size={20}/></button></div>
      <label className="sr-only" htmlFor="search-content">{history ? 'Tên hoặc số câu tự luận' : 'Tên bài học hoặc đề thi'}</label>
      <input id="search-content" autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder={history ? 'Ví dụ: Câu 14, đổi mới…' : 'Ví dụ: mô phỏng, đề số 3…'} />
      <ul className="search-results">{results.map((item) => <li key={item.link}><a href={item.link} onClick={() => dialog.current?.close()}><div><strong>{item.title}</strong><small>{item.category}</small></div><ArrowUpRight size={18}/></a></li>)}</ul>
      {!results.length && <p>Không tìm thấy nội dung phù hợp.</p>}
    </dialog>
  </div>
}
