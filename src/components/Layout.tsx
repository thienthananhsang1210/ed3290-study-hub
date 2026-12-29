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

const nav = [
  { title: 'HỌC TẬP', items: [
    ['', 'Tổng quan', LayoutDashboard], ['chuong','Bài học theo chương',BookOpen],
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

export function Layout({ route, state, update, children }: { route: string; state: Progress; update: UpdateProgress; children: ReactNode }) {
  const [expanded,setExpanded] = useState(false)
  const [search,setSearch] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const term = normalize(search.trim())
  const results = (term ? findable.filter((item) => normalize(item.title + ' ' + item.category).includes(term)) : findable).slice(0,12)
  const label = route === 'ket-qua' ? 'Kết quả thi thử' : route === 'du-lieu' ? 'Dữ liệu học tập' : nav.flatMap((g) => [...g.items]).find(([key]) => key === route)?.[1] ?? 'ED3290 Study Hub'

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>Đến nội dung chính</a>
    <aside className={expanded ? 'sidebar opened' : 'sidebar'}>
      <a className="brand" href={href()} onClick={() => setExpanded(false)}>
        <span className="brand-icon"><GraduationCap size={24} strokeWidth={1.9}/></span>
        <span><strong>ED3290</strong><small>STUDY HUB</small></span>
      </a>
      <button className="icon-button mobile-only sidebar-close" aria-label="Đóng điều hướng" onClick={() => setExpanded(false)}><X size={22}/></button>
      <nav aria-label="Điều hướng học tập">
        {nav.map((group) => <div className="nav-group" key={group.title}><div className="nav-label">{group.title}</div>
          {group.items.map(([key,title,Icon]) => <a key={key} href={href(key)} onClick={() => setExpanded(false)}
            aria-current={key === route || (key === 'thi' && route === 'ket-qua') ? 'page' : undefined}><Icon size={19} strokeWidth={1.8}/>{title}</a>)}
        </div>)}
      </nav>
      <a className="data-link" href={href('du-lieu')} onClick={() => setExpanded(false)} aria-current={route === 'du-lieu' ? 'page' : undefined}><SlidersHorizontal size={18}/>Dữ liệu học tập</a>
    </aside>
    {expanded && <button className="mobile-shade" aria-label="Đóng điều hướng" onClick={() => setExpanded(false)}/>}
    <div className="workspace">
      <header className="topbar">
        <button className="icon-button mobile-only" aria-label="Mở điều hướng" aria-expanded={expanded} onClick={() => setExpanded(true)}><Menu size={22}/></button>
        <div className="breadcrumb"><span>ED3290</span><span className="crumb-mark">/</span><strong>{label}</strong></div>
        <div className="top-controls">
          <button className="search-trigger" aria-label="Tìm bài học hoặc đề thi" onClick={() => { setSearch(''); dialog.current?.showModal() }}>
            <Search size={18}/><span>Tìm bài học, đề thi</span>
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
      <label className="sr-only" htmlFor="search-content">Tên bài học hoặc đề thi</label>
      <input id="search-content" autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ví dụ: mô phỏng, đề số 3…" />
      <ul className="search-results">{results.map((item) => <li key={item.link}><a href={item.link} onClick={() => dialog.current?.close()}><div><strong>{item.title}</strong><small>{item.category}</small></div><ArrowUpRight size={18}/></a></li>)}</ul>
      {!results.length && <p>Không tìm thấy bài học hoặc đề thi phù hợp.</p>}
    </dialog>
  </div>
}
