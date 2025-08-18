import { useAppStore } from '@/lib/store'
import { useCallback } from 'react'

export const useSnappingKeyboardShortcuts = () => {
  const { canvas, setCanvas } = useAppStore()

  /**
   * Toggle grid visibility with keyboard shortcut
   */
  const toggleGridVisibility = useCallback(() => {
    const newShowGrid = !canvas.showGrid
    setCanvas({ ...canvas, showGrid: newShowGrid })
  }, [canvas, setCanvas])

  /**
   * Toggle grid snapping with keyboard shortcut
   */
  const toggleGridSnapping = useCallback(() => {
    const newSnapToGrid = !canvas.snapToGrid
    setCanvas({ ...canvas, snapToGrid: newSnapToGrid })
  }, [canvas, setCanvas])

  /**
   * Toggle center snapping with keyboard shortcut
   */
  const toggleCenterSnapping = useCallback(() => {
    const newSnapToCenter = !canvas.snapToCenter
    setCanvas({ ...canvas, snapToCenter: newSnapToCenter })
  }, [canvas, setCanvas])

  /**
   * Get keyboard shortcuts configuration
   */
  const getKeyboardShortcuts = useCallback(
    () => ({
      'Ctrl+G': toggleGridVisibility,
      'Ctrl+Shift+G': toggleGridSnapping,
      'Ctrl+Shift+C': toggleCenterSnapping,
    }),
    [toggleGridVisibility, toggleGridSnapping, toggleCenterSnapping]
  )

  /**
   * Get keyboard shortcuts help text
   */
  const getKeyboardShortcutsHelp = useCallback(
    () => ({
      'Ctrl+G': 'Toggle grid visibility',
      'Ctrl+Shift+G': 'Toggle grid snapping',
      'Ctrl+Shift+C': 'Toggle center snapping',
    }),
    []
  )

  return {
    toggleGridVisibility,
    toggleGridSnapping,
    toggleCenterSnapping,
    getKeyboardShortcuts,
    getKeyboardShortcutsHelp,
  }
}
