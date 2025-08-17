import { useAppStore } from '@/lib/store'
import type { TextLayer } from '@/types'
import { useCallback, useEffect, useState } from 'react'

interface PropertyPanelState {
  localText: string
  localColor: string
}

interface TypographyConfig {
  fontWeights: Array<{ value: string; label: string }>
  fontFamilies: string[]
}

export const usePropertyPanel = () => {
  const [state, setState] = useState<PropertyPanelState>({
    localText: '',
    localColor: '#000000',
  })

  const {
    layers,
    selectedLayerId,
    updateTextLayer,
    toggleLayerVisibility,
    lockLayer,
  } = useAppStore()

  const selectedLayer = layers.layers.find(
    (layer) => layer.id === selectedLayerId
  ) as TextLayer | undefined

  // Typography configuration
  const typographyConfig: TypographyConfig = {
    fontWeights: [
      { value: '100', label: 'Thin' },
      { value: '200', label: 'Extra Light' },
      { value: '300', label: 'Light' },
      { value: '400', label: 'Regular' },
      { value: '500', label: 'Medium' },
      { value: '600', label: 'Semi Bold' },
      { value: '700', label: 'Bold' },
      { value: '800', label: 'Extra Bold' },
      { value: '900', label: 'Black' },
    ],
    fontFamilies: [
      'Inter',
      'Arial',
      'Helvetica',
      'Times New Roman',
      'Georgia',
      'Verdana',
      'Roboto',
      'Open Sans',
      'Lato',
      'Poppins',
    ],
  }

  // Update local state when selected layer changes
  useEffect(() => {
    if (selectedLayer) {
      setState({
        localText: selectedLayer.text,
        localColor: selectedLayer.color,
      })
    }
  }, [selectedLayer])

  /**
   * Handle text content changes
   */
  const handleTextChange = useCallback(
    (value: string) => {
      setState((prev) => ({ ...prev, localText: value }))
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, { text: value })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle color changes
   */
  const handleColorChange = useCallback(
    (color: string) => {
      setState((prev) => ({ ...prev, localColor: color }))
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, { color })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle font family changes
   */
  const handleFontFamilyChange = useCallback(
    (fontFamily: string) => {
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, { fontFamily })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle font size changes
   */
  const handleFontSizeChange = useCallback(
    (value: number[]) => {
      if (selectedLayer && value[0] !== undefined) {
        updateTextLayer(selectedLayer.id, { fontSize: value[0] })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle font weight changes
   */
  const handleFontWeightChange = useCallback(
    (fontWeight: string) => {
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, { fontWeight: parseInt(fontWeight) })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle opacity changes
   */
  const handleOpacityChange = useCallback(
    (value: number[]) => {
      if (selectedLayer && value[0] !== undefined) {
        updateTextLayer(selectedLayer.id, { opacity: value[0] / 100 })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle text alignment changes
   */
  const handleAlignmentChange = useCallback(
    (alignment: 'left' | 'center' | 'right') => {
      if (selectedLayer) {
        updateTextLayer(selectedLayer.id, { alignment })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle line height changes
   */
  const handleLineHeightChange = useCallback(
    (value: number[]) => {
      if (selectedLayer && value[0] !== undefined) {
        updateTextLayer(selectedLayer.id, { lineHeight: value[0] / 100 })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle letter spacing changes
   */
  const handleLetterSpacingChange = useCallback(
    (value: number[]) => {
      if (selectedLayer && value[0] !== undefined) {
        updateTextLayer(selectedLayer.id, { letterSpacing: value[0] })
      }
    },
    [selectedLayer, updateTextLayer]
  )

  /**
   * Handle rotation changes
   */
  const handleRotationChange = useCallback(
    (value: number[]) => {
      if (selectedLayer && value[0] !== undefined) {
        updateTextLayer(selectedLayer.id, { rotation: value[0] })
      }
    },
    [selectedLayer, updateTextLayer]
  )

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

  /**
   * Check if panel should show empty state
   */
  const shouldShowEmptyState = useCallback(() => {
    return !selectedLayer
  }, [selectedLayer])

  return {
    // State
    state,
    selectedLayer,
    typographyConfig,

    // Handlers
    handleTextChange,
    handleColorChange,
    handleFontFamilyChange,
    handleFontSizeChange,
    handleFontWeightChange,
    handleOpacityChange,
    handleAlignmentChange,
    handleLineHeightChange,
    handleLetterSpacingChange,
    handleRotationChange,
    handlePositionChange,
    handleVisibilityToggle,
    handleLockToggle,

    // Utilities
    getLayerInfo,
    shouldShowEmptyState,
  }
}
