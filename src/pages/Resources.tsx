import { useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Download, Network, Upload } from 'lucide-react'
import { chapters, lessons } from '../data/lessons'
import { conceptById } from '../data/concepts'
import { ref, sourceNotes, sources } from '../data/sources'
import { archiveExams } from '../data/exams'
import type { Reference } from '../types/study'
import type { UpdateProgress } from '../hooks/useProgress'
import { parseProgress, type Progress } from '../utils/progress'
import { CompareTable, href, LinkButton, PageTitle, References } from '../components/ui'

export function Mindmap({ id }: { id: string }) {
  const [expanded,setExpanded] = useState<string[]>(id ? [id] : [])
  const [topics,setTopics] = useState<string[]>([])
  const [active,setActive] = useState('')
  const chapterList = chapters.filter((c) => !id || String(c.id) === id)
  const current = conceptById[active]
  const parent = current && lessons.find((l) => l.conceptIds.includes(current.id) && (!id || l.chapter === Number(id)))
  const toggle = (keys: string[],key: string) => keys.includes(key) ? keys.filter((k) => k !== key) : [...keys,key]
  return <div className="view">
    <PageTitle title="Sơ đồ tư duy" intro="Mở một nhánh để xem bài học và các khái niệm. Chọn một nút để xem định nghĩa và nguồn."/>
    <div className="filter-pills">
      <a href={href('so-do')} aria-current={!id ? 'page' : undefined}>Toàn môn</a>
      {chapters.map((c) => <a key={c.id} href={href('so-do',String(c.id))} aria-current={String(c.id)===id ? 'page' : undefined}>Chương {c.id}</a>)}
    </div>
    <div className="map-layout">
      <div className="map-board panel">
        <div className="map-root"><Network size={25}/>{id ? chapters[Number(id)]?.title : 'ED3290 · Công nghệ dạy học'}</div>
        <div className="map-branches">
          {chapterList.map((chapter) => {
            const key = String(chapter.id)
            const show = expanded.includes(key)
            return <section className="map-branch" key={key}>
              <button className={`map-chapter ch${key}`} aria-expanded={show} onClick={() => setExpanded(toggle(expanded,key))}>
                <span>{show ? '−' : '+'}</span><strong>Chương {chapter.id} · {chapter.short}</strong>
              </button>
              {show && <div className="map-leaves">{lessons.filter((l) => l.chapter === chapter.id).map((l) =>
                <div className="map-lesson" key={l.id}>
                  <div><button aria-expanded={topics.includes(l.id)} onClick={() => setTopics(toggle(topics,l.id))}>{topics.includes(l.id) ? '−' : '+'} {l.title}</button>
                    <a href={href('chuong',l.id)} aria-label={`Mở bài ${l.title}`}><ArrowRight size={16}/></a></div>
                  {topics.includes(l.id) && <ul>{l.conceptIds.map((conceptId) => <li key={conceptId}><button className={active === conceptId ? 'current-concept' : ''} onClick={() => setActive(conceptId)}>{conceptById[conceptId].title}</button></li>)}</ul>}
                </div>)}</div>}
            </section>
          })}
        </div>
      </div>
      <section className="panel article-panel map-inspector">
        <h2>{current?.title ?? 'Khái niệm trên sơ đồ'}</h2>
        {current ? <>
          <p>{current.meaning}</p><p>{current.application}</p>
          {parent && <LinkButton to={href('chuong',parent.id)} secondary>Mở bài học</LinkButton>}
          <References refs={current.refs}/>
        </> : <p>Chọn một khái niệm trong nhánh mô tả bài học.</p>}
        <References refs={[ref.map('00–03'),ref.lecture('Mục lục, tr. PDF 1–2; Chương 4, tr. PDF 76–87')]} label="Nguồn cấu trúc sơ đồ"/>
      </section>
    </div>
  </div>
}

const revision: { heading: string; chapter: string; exam: string; question: number; lesson: string; example: string }[] = [
  { heading:'Phân biệt phương tiện, công cụ và sự trình diễn', chapter:'Chương 1', exam:'de-cu-3',question:0,lesson:'ba-vai-tro',example:'Canva tạo slide → tệp slide lưu nội dung → giảng viên dừng để nhóm giải thích.' },
  { heading:'Phân loại video và chức năng minh họa', chapter:'Chương 1–2', exam:'de-cu-2',question:1,lesson:'phan-loai',example:'Clip MP4 có lời và hình. Xét hai công đoạn thiết bị, hình thức lưu và cách dùng trong giờ.' },
  { heading:'Phân loại khóa học trên LMS', chapter:'Chương 1–2', exam:'de-cu-3',question:1,lesson:'lms-tong-hop',example:'Tách khóa học đã lưu nội dung khỏi hệ thống ghi danh và điều phối tiến độ.' },
  { heading:'Vai trò mô phỏng và trợ giúp của máy tính', chapter:'Chương 2', exam:'de-cu-2',question:0,lesson:'minh-hoa-mo-phong',example:'Thay chiều dài con lắc trong phần mềm rồi quan sát chu kỳ, ghi giả định mô hình.' },
  { heading:'Căn cứ lựa chọn phương tiện', chapter:'Chương 3', exam:'de-cu-2',question:2,lesson:'phat-trien-lua-chon',example:'Rà mục tiêu và cấu hình phòng trước khi chọn mô phỏng. Chuẩn bị dữ liệu ngoại tuyến.' },
  { heading:'Vì sao thử nghiệm và đánh giá', chapter:'Chương 3', exam:'de-cu-3',question:2,lesson:'danh-gia',example:'Rà clip qua checklist trước, quan sát bài vận dụng ở hai nhóm sau.' },
  { heading:'Hai thuộc tính cơ bản và chức năng sư phạm', chapter:'Chương 1', exam:'de-cu-4',question:0,lesson:'ky-hieu',example:'Sơ đồ có cấu trúc đã lưu được chọn chủ động để giải thích và tạo thảo luận.' },
  { heading:'Dạy học kết hợp', chapter:'Chương 3', exam:'de-cu-4',question:1,lesson:'blended-learning',example:'Nộp dự đoán online, kiểm nghiệm trong lab, phản biện số liệu sau lab.' },
  { heading:'Kiến tạo trong thiết kế chương trình', chapter:'Chương 2', exam:'de-cu-4',question:2,lesson:'ly-thuyet',example:'Thu giả thuyết đầu, bản sửa sau thử nghiệm và lý do điều chỉnh.' },
]
export function RapidReview() {
  return <div className="view article-view">
    <PageTitle title="Ôn thi cấp tốc" intro="Ôn trọng tâm từ đề scan, rồi thử viết dàn ý trước khi mở lời giải."/>
    <section className="panel article-panel"><h2>Khung viết bài tự luận</h2>
      <ol className="flow">{['Gạch động từ trong đề','Nêu khái niệm và tiêu chí','Phân tích theo dấu hiệu','Ví dụ kèm minh chứng','Kết luận có điều kiện'].map((s) => <li key={s}>{s}</li>)}</ol>
      <p>Với câu phân loại, nêu rõ đối tượng được xét và kịch bản sử dụng. Nếu dữ liệu đề chưa đủ, ghi giả định trước khi chọn nhãn.</p>
      <CompareTable rows={[
        ['Công cụ / PTDH / trình diễn','Tạo / nội dung lưu / cách dùng','PowerPoint / tệp slide / chiếu và hỏi'],
        ['Minh họa / mô phỏng','Quan sát / thực nghiệm trên mô hình','Xem video / thay tham số và đọc kết quả'],
        ['Điều khiển bên ngoài / tự điều khiển','Ai chọn bước đi và chiến lược?','Quiz buộc qua bước / dự án chọn lộ trình'],
        ['Đánh giá hình thức / kinh nghiệm','Rà tiêu chí / đối chiếu kết quả học','Chạy thử / đo và so sánh nhóm'],
        ['Khả thi / hiệu quả','Có triển khai được / đạt mục tiêu đến mức nào','Mở được tệp / giải được bài vận dụng'],
      ]}/><References refs={[ref.lecture('tr. PDF 4–5, 17–19, 31–46, 66–69'),ref.sheet23('Chương 1–3'),ref.sheet25('tr. PDF 1–4')]}/>
    </section>
    <section className="stack">
      <div className="section-head"><h2>Chủ đề xuất hiện trong ba đề cũ</h2></div>
      {revision.map((topic) => {
        const exam = archiveExams.find((e) => e.id === topic.exam)!
        const item = exam.questions[topic.question]
        return <details key={topic.heading} className="panel rapid-item">
          <summary><strong>{topic.heading}</strong><span>{topic.chapter} · {exam.title}, câu {topic.question+1}</span></summary>
          <div><ol>{item.question.model.map((m) => <li key={m}>{m}</li>)}</ol><p><strong>Ví dụ vận dụng:</strong> {topic.example}</p>
            <div className="action-row"><LinkButton to={href('chuong',topic.lesson)} secondary>Mở bài liên quan</LinkButton>
              <LinkButton to={href('thi',topic.exam)} secondary>Mở đề cũ</LinkButton></div>
            <References refs={item.question.refs}/></div>
        </details>
      })}
    </section>
    <section className="panel article-panel"><h2>Phần Chương 4 trong bài giảng</h2>
      <p>Ôn biến đổi nghề nghiệp, đào tạo tiếp tục, hạ tầng bền vững và cách thế hệ phương tiện mới kế thừa công cụ cũ.</p>
      <LinkButton to={href('chuong','4')} secondary>Ôn Chương 4</LinkButton>
      <References refs={[ref.lecture('tr. PDF 76–87')]}/></section>
  </div>
}

export function DataSettings({ state, update }: { state: Progress; update: UpdateProgress }) {
  const [pending,setPending] = useState<Progress | null>(null)
  const [message,setMessage] = useState('')
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)], { type:'application/json;charset=utf-8' }))
    const link = document.createElement('a')
    link.href=url
    link.download=`ed3290-tien-do-${new Date().toISOString().slice(0,10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url),1000)
    setMessage('Đã xuất tiến độ.')
  }
  return <div className="view article-view">
    <PageTitle title="Dữ liệu học tập" intro="Xuất hoặc khôi phục tiến độ và xem các tài liệu dùng để biên soạn."/>
    <section className="panel article-panel">
      <h2>Sao lưu tiến độ</h2><p>Tệp JSON gồm tiến độ chương, lịch ôn thẻ, câu sai, bài thi nháp và lịch sử. Dữ liệu được lưu trên trình duyệt đang mở.</p>
      <div className="action-row">
        <button className="button primary" onClick={download}><Download size={17}/>Xuất tiến độ</button>
        <label className="button secondary file-input"><Upload size={17}/>Chọn tệp nhập<input type="file" accept=".json,application/json" onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          setPending(null)
          try {
            if (file.size > 12_000_000) throw new Error('Tệp quá lớn. Giới hạn nhập là 12 MB.')
            setPending(parseProgress(await file.text()))
            setMessage('Tệp hợp lệ. Kiểm tra tóm tắt rồi xác nhận nếu muốn thay thế dữ liệu hiện có.')
          } catch (error) { setMessage(error instanceof Error ? error.message : 'Không thể đọc tệp.') }
        }}/></label>
      </div>
      {message && <p className="note" role="status">{message}</p>}
      {pending && <div className="import-preview"><strong>{pending.completed.length} bài hoàn thành · {Object.keys(pending.practices).length} câu đã luyện · {pending.history.length} bài thi</strong>
        <div className="action-row"><button className="button secondary" onClick={() => { setPending(null);setMessage('Đã hủy nhập.') }}>Hủy</button>
          <button className="button primary" onClick={() => { update(() => pending);setPending(null);setMessage('Đã khôi phục tiến độ từ tệp.') }}><CheckCircle2 size={18}/>Xác nhận thay thế</button></div></div>}
    </section>
    <section className="panel article-panel"><h2><BookOpen size={22}/>Tài liệu học</h2>
      <ul className="bibliography">{Object.entries(sources).map(([id,source]) => <li key={id}><strong>{source.title}</strong><span>{source.role} · {source.pages} trang PDF</span></li>)}</ul>
    </section>
    <section className="panel article-panel"><h2>Lưu ý khi đối chiếu nguồn</h2><ul>{sourceNotes.map((note) => <li key={note}>{note}</li>)}</ul></section>
  </div>
}
