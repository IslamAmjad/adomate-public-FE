import { useAppStore } from '@/lib/store'
import { useCallback } from 'react'

export const useSnappingControls = () => {
  const { canvas, setCanvas } = useAppStore()

  /**
   * Toggle grid snapping
   */
  const toggleSnapToGrid = useCallback(() => {
    console.log(
      '🧲 [SNAP DEBUG] Toggle snap to grid, current:',
      canvas.snapToGrid
    )
    const newSnapToGrid = !canvas.snapToGrid
    setCanvas({ ...canvas, snapToGrid: newSnapToGrid })
    console.log('🧲 [SNAP DEBUG] Snap to grid toggled to:', newSnapToGrid)
  }, [canvas, setCanvas])

  /**
   * Toggle center snapping
   */
  const toggleSnapToCenter = useCallback(() => {
    console.log(
      '🎯 [SNAP DEBUG] Toggle snap to center, current:',
      canvas.snapToCenter
    )
    const newSnapToCenter = !canvas.snapToCenter
    setCanvas({ ...canvas, snapToCenter: newSnapToCenter })
    console.log('🎯 [SNAP DEBUG] Snap to center toggled to:', newSnapToCenter)
  }, [canvas, setCanvas])

  /**
   * Toggle grid visibility
   */
  const toggleGrid = useCallback(() => {
    console.log(
      '🚀 ~ Toolbar ~ handleToggleGrid called, current showGrid:',
      canvas.showGrid
    )
    const newShowGrid = !canvas.showGrid
    setCanvas({ ...canvas, showGrid: newShowGrid })
    console.log('🚀 ~ Toolbar ~ grid toggled to:', newShowGrid)
  }, [canvas, setCanvas])

  /**
   * Get snapping state
   */
  const getSnappingState = useCallback(
    () => ({
      snapToGrid: canvas.snapToGrid,
      snapToCenter: canvas.snapToCenter,
      showGrid: canvas.showGrid,
    }),
    [canvas.snapToGrid, canvas.snapToCenter, canvas.showGrid]
  )

  /**
   * Check if any snapping is enabled
   */
  const isAnySnappingEnabled = useCallback(() => {
    return canvas.snapToGrid || canvas.snapToCenter
  }, [canvas.snapToGrid, canvas.snapToCenter])

  /**
   * Enable all snapping modes
   */
  const enableAllSnapping = useCallback(() => {
    console.log('🔧 [SNAP DEBUG] Enabling all snapping modes')
    setCanvas({
      ...canvas,
      snapToGrid: true,
      snapToCenter: true,
      showGrid: true,
    })
  }, [canvas, setCanvas])

  /**
   * Disable all snapping modes
   */
  const disableAllSnapping = useCallback(() => {
    console.log('🔧 [SNAP DEBUG] Disabling all snapping modes')
    setCanvas({
      ...canvas,
      snapToGrid: false,
      snapToCenter: false,
      showGrid: false,
    })
  }, [canvas, setCanvas])

  return {
    toggleSnapToGrid,
    toggleSnapToCenter,
    toggleGrid,
    getSnappingState,
    isAnySnappingEnabled,
    enableAllSnapping,
    disableAllSnapping,
  }
}
