import { useAppStore } from '@/lib/store'
import { useState } from 'react'

export function useExportDialog() {
  const { exportState, setExportState } = useAppStore()
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportSuccess, setExportSuccess] = useState(false)

  const isOpen = exportState.isExporting

  const handleClose = () => {
    setExportState({ isExporting: false, error: null })
    setExportError(null)
    setExportSuccess(false)
  }

  const handleOpen = () => {
    setExportState({ isExporting: true, error: null })
    setExportError(null)
    setExportSuccess(false)
  }

  return {
    isOpen,
    isExporting,
    exportError,
    exportSuccess,
    handleClose,
    handleOpen,
    setIsExporting,
    setExportError,
    setExportSuccess,
  }
}
