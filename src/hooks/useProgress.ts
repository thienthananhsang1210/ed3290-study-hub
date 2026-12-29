import { useCallback, useEffect, useRef, useState } from 'react'
import { initialProgress, parseProgress, STORAGE_KEY, type Progress } from '../utils/progress'

function read() {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? parseProgress(saved) : initialProgress()
}

export type UpdateProgress = (update: (state: Progress) => Progress) => void

export function useProgress() {
  const [state, setState] = useState(() => {
    try { return read() } catch { return initialProgress() }
  })
  const [storageError, setStorageError] = useState('')
  const latest = useRef(state)
  const memoryOnly = useRef(false)
  const update: UpdateProgress = useCallback((change) => {
    let current = latest.current
    if (!memoryOnly.current) {
      try { current = read() } catch { /* Continue from memory if browser storage is unavailable. */ }
    }
    const next = change(current)
    if (next === current && next === latest.current) return
    latest.current = next
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      memoryOnly.current = false
      setStorageError('')
    } catch {
      memoryOnly.current = true
      setStorageError('Không lưu được vào trình duyệt. Hãy xuất tiến độ trước khi đóng trang.')
    }
  }, [])
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || memoryOnly.current) return
      try {
        latest.current = read()
        setState(latest.current)
      } catch { /* Keep the current valid state. */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  return { state, update, storageError }
}
