'use client'

import { useAppStore } from '@/lib/store'
import { CANVAS_CONFIG } from '@/shared/constants'
import { forwardRef } from 'react'
import {
  useCanvasEffects,
  useCanvasInitialization,
} from '../hooks'

interface CanvasEditorProps {
  className?: string
}

export const CanvasEditor = forwardRef<HTMLCanvasElement, CanvasEditorProps>(
  ({ className }, ref) => {
    const { canvas } = useAppStore()

    // Initialize canvas and get all necessary refs and functions
    const {
      canvasRef,
      fabricCanvasRef,
      isInitializedRef,
      initializeCanvas,
      loadBackgroundImage,
      cleanup
    } = useCanvasInitialization()

    // Setup all effects and event handlers
    useCanvasEffects(
      fabricCanvasRef,
      isInitializedRef,
      initializeCanvas,
      loadBackgroundImage,
      cleanup
    )

    // Debug grid state
    console.log('🔍 [GRID DEBUG] showGrid state:', canvas.showGrid)

    return (
      <div className={`relative ${className || ''}`}>
        <canvas
          ref={(node) => {
            canvasRef.current = node
            if (typeof ref === 'function') {
              ref(node)
            } else if (ref) {
              ref.current = node
            }
          }}
          className="bg-canvas shadow-lg"
          style={{
            cursor: 'default',
            width: `${canvas.dimensions.width}px`,
            height: `${canvas.dimensions.height}px`,
            minWidth: '200px',
            minHeight: '200px',
            maxWidth: '100%',
            maxHeight: '100%',
            position: 'relative',
            zIndex: 1,
          }}
        />

        {/* Canvas overlay for additional UI elements */}
        <div className="pointer-events-none absolute inset-0">
          {/* Grid overlay (when enabled) */}
          {canvas.showGrid && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(rgba(0,0,0,0.2) 1px, transparent 1px),
                                   linear-gradient(90deg, rgba(0,0,0,0.2) 1px, transparent 1px)`,
                backgroundSize: `${CANVAS_CONFIG.gridSize}px ${CANVAS_CONFIG.gridSize}px`,
                zIndex: 10,
              }}
            />
          )}
        </div>
      </div>
    )
  }
)

CanvasEditor.displayName = 'CanvasEditor'
