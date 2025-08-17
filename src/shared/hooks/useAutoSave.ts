import { useAppStore } from '@/lib/store'
import { debounce } from '@/shared/utils'
import { useEffect, useRef } from 'react'

export function useAutoSave() {
  const { settings, saveDesign } = useAppStore()
  const saveTimeoutRef = useRef<NodeJS.Timeout>()

  // Debounced save function
  const debouncedSave = useRef(
    debounce(() => {
      console.log('🚀 ~ useAutoSave ~ debounced save triggered')
      saveDesign()
    }, 1000)
  ).current

  useEffect(() => {
    if (settings.autoSave) {
      // Set up auto-save interval
      const interval = setInterval(() => {
        console.log('🚀 ~ useAutoSave ~ interval save triggered')
        saveDesign()
      }, settings.autoSaveInterval)

      return () => {
        clearInterval(interval)
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current)
        }
      }
    }
    return undefined
  }, [settings.autoSave, settings.autoSaveInterval, saveDesign])

  // Return the debounced save function for manual triggers
  return debouncedSave
}
