import type { TextLayer } from '@/types'
import { useCallback } from 'react'

interface LayerOperationsHandlers {
  handleVisibilityToggle: () => void
  handleLockToggle: () => void
  handlePositionChange: (axis: 'x' | 'y', value: number) => void
  getLayerInfo: () => {
    id: string
    createdAt: string
    updatedAt: string
    dimensions: { width: number; height: number }
  } | null
}

export const useLayerOperations = (
  selectedLayer: TextLayer | undefined,
  toggleLayerVisibility: (id: string) => void,
  lockLayer: (id: string, locked: boolean) => void,
  updateTextLayer: (id: string, updates: Partial<TextLayer>) => void
): LayerOperationsHandlers => {
  /**
   * Handle visibility toggle
   */
  const handleVisibilityToggle = useCallback(() => {
    if (selectedLayer) {
      toggleLayerVisibility(selectedLayer.id)
    }
  }, [selectedLayer, toggleLayerVisibility])

  /**
   * Handle lock toggle
   */
  const handleLockToggle = useCallback(() => {
    if (selectedLayer) {
      lockLayer(selectedLayer.id, !selectedLayer.isLocked)
    }
  }, [selectedLayer, lockLayer])

  /**
   * Handle position changes
   */
  const handlePositionChange = useCallback(
    (axis: 'x' | 'y', value: number) => {
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, {
          position: {
            ...selectedLayer.position,
            [axis]: value,
          },
        })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Get formatted layer info
   */
  const getLayerInfo = useCallback(() => {
    if (!selectedLayer) return null

    return {
      id: `${selectedLayer.id.slice(0, 8)}...`,
      createdAt: new Date(selectedLayer.createdAt).toLocaleDateString(),
      updatedAt: new Date(selectedLayer.updatedAt).toLocaleDateString(),
      dimensions: {
        width: Math.round(selectedLayer.dimensions.width),
        height: Math.round(selectedLayer.dimensions.height),
      },
    }
  }, [selectedLayer])

  return {
    handleVisibilityToggle,
    handleLockToggle,
    handlePositionChange,
    getLayerInfo,
  }
}
