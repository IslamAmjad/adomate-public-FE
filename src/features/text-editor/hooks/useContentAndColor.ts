import type { TextLayer } from '@/types'
import { useCallback, useEffect, useState } from 'react'

interface ContentAndColorState {
  localText: string
  localColor: string
}

interface ContentAndColorHandlers {
  handleTextChange: (value: string) => void
  handleColorChange: (color: string) => void
  resetLocalState: () => void
}

export const useContentAndColor = (
  selectedLayer: TextLayer | undefined,
  updateTextLayer: (id: string, updates: Partial<TextLayer>) => void
): { state: ContentAndColorState; handlers: ContentAndColorHandlers } => {
  const [state, setState] = useState<ContentAndColorState>({
    localText: '',
    localColor: '#000000',
  })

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
   * Reset local state to match selected layer
   */
  const resetLocalState = useCallback(() => {
    if (selectedLayer) {
      setState({
        localText: selectedLayer.text,
        localColor: selectedLayer.color,
      })
    }
  }, [selectedLayer])

  const handlers: ContentAndColorHandlers = {
    handleTextChange,
    handleColorChange,
    resetLocalState,
  }

  return { state, handlers }
}
