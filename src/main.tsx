import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import './styles.css'
import { Layout } from './components/Layout'
import { Empty, href, LinkButton } from './components/ui'
import { useProgress } from './hooks/useProgress'
import { useRoute } from './hooks/useRoute'
import { Dashboard } from './pages/Dashboard'
import { GuidedLearning, Learning } from './pages/Learning'
import { Bank, Cases, Flashcards, Mistakes } from './pages/Practice'
import { Exams, Results, useExamExpiration } from './pages/Exams'
import { DataSettings, Mindmap, RapidReview } from './pages/Resources'

function App() {
  const { route,id } = useRoute()
  const { state,update,storageError } = useProgress()
  useExamExpiration(state.draft,update)
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', state.theme === 'dark' ? '#151e1a' : '#f4f7f5')
  }, [state.theme])
  const views = {
    '': <Dashboard state={state}/>,
    chuong: <Learning id={id} state={state} update={update}/>,
    'gia-su': <GuidedLearning id={id} state={state} update={update}/>,
    the: <Flashcards state={state} update={update}/>,
    'cau-hoi': <Bank id={id} state={state} update={update}/>,
    'tinh-huong': <Cases id={id} update={update}/>,
    thi: <Exams id={id} state={state} update={update}/>,
    'ket-qua': <Results id={id} state={state} update={update}/>,
    'so-do': <Mindmap id={id}/>,
    'loi-sai': <Mistakes state={state}/>,
    'cap-toc': <RapidReview/>,
    'du-lieu': <DataSettings state={state} update={update}/>,
  }
  return <Layout route={route} state={state} update={update}>
    {storageError && <div className="status warning" role="alert">{storageError}</div>}
    <div key={`${route}/${id}`}>{views[route as keyof typeof views] ?? <Empty action={<LinkButton to={href()}>Về tổng quan</LinkButton>}>Đường dẫn này không còn tồn tại.</Empty>}</div>
  </Layout>
}

createRoot(document.getElementById('root')!).render(<App/>)
