import { useAppStore } from '@/lib/store'
import { CANVAS_CONFIG } from '@/shared/constants'
import { snapToGrid } from '@/shared/utils'
import { Canvas, Object, Point } from 'fabric'
import { useCallback } from 'react'

interface SnappingResult {
  left: number
  top: number
  wasSnapped: boolean
}

interface CenterSnappingResult {
  wasSnapped: boolean
  distance: number
  threshold: number
}

export const useCanvasSnapping = () => {
  const { canvas } = useAppStore()

  /**
   * Apply grid snapping to an object's position
   */
  const applyGridSnapping = useCallback(
    (
      target: Object,
      originalLeft: number,
      originalTop: number
    ): SnappingResult => {
      if (!canvas.snapToGrid || !target.set) {
        return {
          left: originalLeft,
          top: originalTop,
          wasSnapped: false,
        }
      }

      const snappedLeft = snapToGrid(originalLeft, CANVAS_CONFIG.gridSize)
      const snappedTop = snapToGrid(originalTop, CANVAS_CONFIG.gridSize)
      const wasSnapped =
        snappedLeft !== originalLeft || snappedTop !== originalTop

      if (wasSnapped) {
        console.log('🧲 [SNAP DEBUG] Grid snapping applied:', {
          layerId: (target as any).data?.layerId,
          original: { left: originalLeft, top: originalTop },
          snapped: { left: snappedLeft, top: snappedTop },
        })
      }

      return {
        left: snappedLeft,
        top: snappedTop,
        wasSnapped,
      }
    },
    [canvas.snapToGrid]
  )

  /**
   * Apply center snapping to an object
   */
  const applyCenterSnapping = useCallback(
    (target: Object, fabricCanvas: Canvas): CenterSnappingResult => {
      if (
        !canvas.snapToCenter ||
        !target.getCenterPoint ||
        !target.setPositionByOrigin
      ) {
        return {
          wasSnapped: false,
          distance: 0,
          threshold: CANVAS_CONFIG.snapThreshold,
        }
      }

      const canvasCenter = fabricCanvas.getCenter()
      const objectCenter = target.getCenterPoint()
      const distance = Math.sqrt(
        Math.pow(objectCenter.x - canvasCenter.left, 2) +
          Math.pow(objectCenter.y - canvasCenter.top, 2)
      )

      const wasSnapped = distance < CANVAS_CONFIG.snapThreshold

      if (wasSnapped) {
        console.log('🎯 [SNAP DEBUG] Center snapping applied:', {
          layerId: (target as any).data?.layerId,
          distance,
          threshold: CANVAS_CONFIG.snapThreshold,
          canvasCenter: { left: canvasCenter.left, top: canvasCenter.top },
        })

        target.setPositionByOrigin(
          new Point(canvasCenter.left, canvasCenter.top),
          'center',
          'center'
        )
      }

      return {
        wasSnapped,
        distance,
        threshold: CANVAS_CONFIG.snapThreshold,
      }
    },
    [canvas.snapToCenter]
  )

  /**
   * Apply all snapping rules to an object during movement
   */
  const applySnapping = useCallback(
    (target: Object, fabricCanvas: Canvas): void => {
      const originalLeft = target.left || 0
      const originalTop = target.top || 0

      // Apply grid snapping first
      const gridResult = applyGridSnapping(target, originalLeft, originalTop)

      if (gridResult.wasSnapped) {
        target.set({ left: gridResult.left, top: gridResult.top })
      }

      // Apply center snapping
      applyCenterSnapping(target, fabricCanvas)
    },
    [applyGridSnapping, applyCenterSnapping]
  )

  /**
   * Check if snapping is enabled
   */
  const isSnappingEnabled = useCallback((): boolean => {
    return canvas.snapToGrid || canvas.snapToCenter
  }, [canvas.snapToGrid, canvas.snapToCenter])

  /**
   * Get snapping configuration
   */
  const getSnappingConfig = useCallback(
    () => ({
      snapToGrid: canvas.snapToGrid,
      snapToCenter: canvas.snapToCenter,
      gridSize: CANVAS_CONFIG.gridSize,
      snapThreshold: CANVAS_CONFIG.snapThreshold,
    }),
    [canvas.snapToGrid, canvas.snapToCenter]
  )

  return {
    applyGridSnapping,
    applyCenterSnapping,
    applySnapping,
    isSnappingEnabled,
    getSnappingConfig,
  }
}
