'use client'

import { useAppStore } from '@/lib/store'

export function HistoryIndicator() {
  const { history } = useAppStore()

  return (
    <div className="history-indicator">
      <span className="text-xs text-muted-foreground">
        {history.currentIndex + 1} / {history.maxSteps}
      </span>
    </div>
  )
}
