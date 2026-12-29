import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import './styles.css'
import './courses.css'
import { Layout } from './components/Layout'
import { Empty, href, LinkButton } from './components/ui'
import { useProgress } from './hooks/useProgress'
import { useRoute } from './hooks/useRoute'
import { Dashboard } from './pages/Dashboard'
import { GuidedLearning, Learning } from './pages/Learning'
import { Bank, Cases, Flashcards, Mistakes } from './pages/Practice'
import { Exams, Results, useExamExpiration } from './pages/Exams'
import { DataSettings, Mindmap, RapidReview } from './pages/Resources'
import { useHistoryProgress } from './hooks/useHistoryProgress'
import { CourseHub } from './pages/CourseHub'
import { HistoryIndex, HistoryQuestionPage, HistoryFlashcards, HistoryTimeline } from './pages/HistoryStudy'
import { HistoryExams, HistoryResults } from './pages/HistoryExams'
import { HistoryData, HistoryMistakes } from './pages/HistoryReview'
import { historyQuestions } from './data/history'
import { historyLink } from './utils/history-progress'

function App() {
  const { route,id,detail } = useRoute()
  const { state,update,storageError } = useProgress()
  const history = useHistoryProgress()
  useExamExpiration(state.draft,update)
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', state.theme === 'dark' ? '#151e1a' : '#f4f7f5')
  }, [state.theme])
  if (!route) return <CourseHub ed={state} update={update} history={history.state}/>
  if (route === 'lich-su') {
    const question = historyQuestions.find((q) => q.id === detail)
    const historyViews = {
      '': <HistoryIndex state={history.state}/>,
      cau: question && <HistoryQuestionPage question={question} state={history.state} update={history.update}/>,
      the: <HistoryFlashcards id={detail} state={history.state} update={history.update}/>,
      'dong-thoi-gian': <HistoryTimeline update={history.update}/>,
      thi: <HistoryExams id={detail} state={history.state} update={history.update}/>,
      'ket-qua': <HistoryResults id={detail} state={history.state} update={history.update}/>,
      'loi-sai': <HistoryMistakes state={history.state}/>,
      'du-lieu': <HistoryData state={history.state} update={history.update}/>,
    }
    return <Layout key="lich-su" route={route} page={id} state={state} update={update}>
      {history.error && <div className="status warning" role="alert">{history.error}</div>}
      <div key={`${id}/${detail}`}>{historyViews[id as keyof typeof historyViews] ??
        <Empty action={<LinkButton to={historyLink()}>Mở đề cương</LinkButton>}>Không tìm thấy nội dung.</Empty>}</div>
    </Layout>
  }
  const views = {
    ed3290: <Dashboard state={state}/>,
    chuong: <Learning id={id} state={state} update={update}/>,
    'gia-su': <GuidedLearning id={id} state={state} update={update}/>,
    the: <Flashcards state={state} update={update}/>,
    'cau-hoi': <Bank id={id} state={state} update={update}/>,
    'tinh-huong': <Cases id={id} state={state} update={update}/>,
    thi: <Exams id={id} state={state} update={update}/>,
    'ket-qua': <Results id={id} state={state} update={update}/>,
    'so-do': <Mindmap id={id}/>,
    'loi-sai': <Mistakes state={state}/>,
    'cap-toc': <RapidReview/>,
    'du-lieu': <DataSettings state={state} update={update}/>,
  }
  return <Layout key="ed3290" route={route} state={state} update={update}>
    {storageError && <div className="status warning" role="alert">{storageError}</div>}
    <div key={`${route}/${id}`}>{views[route as keyof typeof views] ?? <Empty action={<LinkButton to={href()}>Về tổng quan</LinkButton>}>Đường dẫn này không còn tồn tại.</Empty>}</div>
  </Layout>
}

createRoot(document.getElementById('root')!).render(<App/>)
