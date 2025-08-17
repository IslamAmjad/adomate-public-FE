import type { TextLayer } from '@/types'
import { useCallback } from 'react'

interface TypographyConfig {
  fontWeights: Array<{ value: string; label: string }>
  fontFamilies: string[]
  fontSizeRange: { min: number; max: number; step: number }
  lineHeightRange: { min: number; max: number; step: number }
  letterSpacingRange: { min: number; max: number; step: number }
  opacityRange: { min: number; max: number; step: number }
  rotationRange: { min: number; max: number; step: number }
}

interface TypographyHandlers {
  handleFontFamilyChange: (fontFamily: string) => void
  handleFontSizeChange: (value: number[]) => void
  handleFontWeightChange: (fontWeight: string) => void
  handleLineHeightChange: (value: number[]) => void
  handleLetterSpacingChange: (value: number[]) => void
  handleOpacityChange: (value: number[]) => void
  handleAlignmentChange: (alignment: 'left' | 'center' | 'right') => void
  handleRotationChange: (value: number[]) => void
}

export const useTypographyControls = (
  selectedLayer: TextLayer | undefined,
  updateTextLayer: (id: string, updates: Partial<TextLayer>) => void
): { config: TypographyConfig; handlers: TypographyHandlers } => {
  // Typography configuration
  const config: TypographyConfig = {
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
    fontSizeRange: { min: 8, max: 200, step: 1 },
    lineHeightRange: { min: 50, max: 300, step: 5 },
    letterSpacingRange: { min: -5, max: 20, step: 0.5 },
    opacityRange: { min: 0, max: 100, step: 1 },
    rotationRange: { min: -180, max: 180, step: 1 },
  }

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

  const handlers: TypographyHandlers = {
    handleFontFamilyChange,
    handleFontSizeChange,
    handleFontWeightChange,
    handleLineHeightChange,
    handleLetterSpacingChange,
    handleOpacityChange,
    handleAlignmentChange,
    handleRotationChange,
  }

  return { config, handlers }
}
