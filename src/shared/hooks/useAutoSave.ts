import { useAppStore } from '@/lib/store'
import { debounce } from '@/shared/utils'
import { useEffect, useRef } from 'react'

export function useAutoSave() {
  const { settings, saveDesign, layers, canvas, imageUpload } = useAppStore()
  const saveTimeoutRef = useRef<NodeJS.Timeout>()

  // Debounced save function
  const debouncedSave = useRef(
    debounce(() => {
      console.log('🚀 ~ useAutoSave ~ debounced save triggered')
      saveDesign()
    }, 1000)
  ).current

  // Trigger save when important state changes
  useEffect(() => {
    if (settings.autoSave) {
      console.log('🚀 ~ useAutoSave ~ state change detected, triggering save')
      debouncedSave()
    }
  }, [
    layers.layers,
    layers.layerOrder,
    canvas.dimensions,
    imageUpload.uploadedImage,
    settings.autoSave,
    debouncedSave,
  ])

  useEffect(() => {
    if (settings.autoSave) {
      // Set up auto-save interval as backup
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
