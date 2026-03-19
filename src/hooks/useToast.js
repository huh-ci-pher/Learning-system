import { useState, useCallback } from 'react'
import { genId } from '../utils/idUtils.js'

export const useToast = () => {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'success', duration = 3000) => {
    const id = genId('toast')
    setToasts((p) => [...p, { id, message, type }])
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), duration)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((p) => p.filter((t) => t.id !== id))
  }, [])

  return { toasts, toast, dismiss }
}
