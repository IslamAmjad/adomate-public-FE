import type { ExportOptions } from '@/types'
import { useState } from 'react'

const defaultExportOptions: ExportOptions = {
  format: 'png',
  quality: 0.9,
  scale: 1.0,
  backgroundColor: '#ffffff',
  includeBackground: true,
  filename: 'adomate-design',
}

export function useExportOptions() {
  const [exportOptions, setExportOptions] =
    useState<ExportOptions>(defaultExportOptions)

  const updateExportOptions = (updates: Partial<ExportOptions>) => {
    setExportOptions((prev) => ({ ...prev, ...updates }))
  }

  const handleQualityChange = (value: number[]) => {
    updateExportOptions({ quality: value[0]! / 100 })
  }

  const handleScaleChange = (value: number[]) => {
    updateExportOptions({ scale: value[0]! / 100 })
  }

  const handleBackgroundColorChange = (color: string) => {
    updateExportOptions({ backgroundColor: color })
  }

  const handleFilenameChange = (filename: string) => {
    updateExportOptions({ filename })
  }

  const qualityPresets = [
    { label: 'Low', value: 0.5 },
    { label: 'Medium', value: 0.8 },
    { label: 'High', value: 0.9 },
    { label: 'Maximum', value: 1.0 },
  ]

  const scalePresets = [
    { label: '0.5x', value: 0.5 },
    { label: '1x', value: 1.0 },
    { label: '2x', value: 2.0 },
    { label: '4x', value: 4.0 },
  ]

  return {
    exportOptions,
    updateExportOptions,
    handleQualityChange,
    handleScaleChange,
    handleBackgroundColorChange,
    handleFilenameChange,
    qualityPresets,
    scalePresets,
  }
}
