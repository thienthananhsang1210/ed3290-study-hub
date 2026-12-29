import { useCallback, useEffect, useRef, useState } from 'react'
import { HISTORY_KEY, initialHistory, parseHistory, submitMock, type HistoryProgress } from '../utils/history-progress'

export type UpdateHistory = (change: (state: HistoryProgress) => HistoryProgress) => void
function read() {
  const raw = localStorage.getItem(HISTORY_KEY)
  return raw ? parseHistory(raw) : initialHistory()
}
export function useHistoryProgress() {
  const [state, setState] = useState(() => {
    try { return read() } catch { return initialHistory() }
  })
  const [error, setError] = useState('')
  const latest = useRef(state)
  const memoryOnly = useRef(false)
  const update: UpdateHistory = useCallback((change) => {
    let current = latest.current
    if (!memoryOnly.current) {
      try { current = read() } catch { /* Keep the last valid state. */ }
    }
    const next = change(current)
    if (next === latest.current) return
    latest.current = next
    setState(next)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
      memoryOnly.current = false
      setError('')
    } catch {
      memoryOnly.current = true
      setError('Không lưu được tiến độ Lịch sử Đảng trên thiết bị. Hãy xuất dữ liệu trước khi đóng trang.')
    }
  }, [])
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== HISTORY_KEY || memoryOnly.current) return
      try { latest.current = read(); setState(latest.current) } catch { /* Keep the last valid state. */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  const id = state.mock?.id
  const deadline = state.mock?.deadline
  useEffect(() => {
    if (!id || !deadline) return
    const expire = () => { if (Date.now() >= deadline) update((previous) => submitMock(previous, id, Date.now())) }
    expire()
    const timer = window.setTimeout(expire, Math.max(0, deadline - Date.now()))
    document.addEventListener('visibilitychange', expire)
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', expire) }
  }, [deadline, id, update])
  return { state, update, error }
}
