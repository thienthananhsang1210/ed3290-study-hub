import { useEffect, useState } from 'react'

function current() {
  const path = window.location.hash.replace(/^#\/?/, '')
  const [route = '', id = ''] = path.split('/')
  return { route, id }
}

export function useRoute() {
  const [route, setRoute] = useState(current)
  useEffect(() => {
    const change = () => {
      setRoute(current())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return route
}
