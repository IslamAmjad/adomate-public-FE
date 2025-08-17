import { useEffect } from 'react'

interface KeyboardShortcuts {
  [key: string]: (event: KeyboardEvent) => void
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return
      }

      // Build the key combination string
      const keys: string[] = []

      if (event.ctrlKey || event.metaKey) keys.push('Ctrl')
      if (event.altKey) keys.push('Alt')
      if (event.shiftKey) keys.push('Shift')

      // Add the main key
      if (
        event.key !== 'Control' &&
        event.key !== 'Alt' &&
        event.key !== 'Shift' &&
        event.key !== 'Meta'
      ) {
        keys.push(event.key)
      }

      const keyCombination = keys.join('+')

      // Check if we have a handler for this combination
      const handler = shortcuts[keyCombination]
      if (handler) {
        event.preventDefault()
        handler(event)
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [shortcuts])
}
