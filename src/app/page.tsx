'use client'

import { ImageTextComposer } from '@/features/image-text-composer/components/ImageTextComposer'
import { SimpleToaster } from '@/shared/components/ui/toaster'
import { useEffect } from 'react'

export default function HomePage() {
  useEffect(() => {
    // Prevent context menu on canvas
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    // Prevent drag and drop on body
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('dragover', handleDragOver)
    document.addEventListener('drop', handleDrop)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('dragover', handleDragOver)
      document.removeEventListener('drop', handleDrop)
    }
  }, [])

  return (
    <main className="min-h-screen bg-background">
      <ImageTextComposer />
      <SimpleToaster />
    </main>
  )
}
