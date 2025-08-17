import { useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { PERFORMANCE_THRESHOLDS } from '@/shared/constants'

export function usePerformanceMonitoring() {
  const { canvas, layers } = useAppStore()
  const lastUpdateRef = useRef<number>(Date.now())
  const frameCountRef = useRef<number>(0)

  useEffect(() => {
    let animationFrameId: number

    const measurePerformance = () => {
      const now = Date.now()
      const deltaTime = now - lastUpdateRef.current

      if (deltaTime >= 1000) {
        // Measure every second
        const fps = Math.round((frameCountRef.current * 1000) / deltaTime)
        const memoryUsage = (performance as any).memory?.usedJSHeapSize || 0
        const canvasObjects = layers.layers.length

        // Log performance metrics in development
        if (process.env.NODE_ENV === 'development') {
          console.log('Performance Metrics:', {
            fps,
            memoryUsage: `${Math.round(memoryUsage / 1024 / 1024)}MB`,
            canvasObjects,
            renderTime: deltaTime,
          })
        }

        // Warn if performance is poor
        if (fps < 30) {
          console.warn('Low FPS detected:', fps)
        }

        if (canvasObjects > PERFORMANCE_THRESHOLDS.maxCanvasObjects) {
          console.warn('Too many canvas objects:', canvasObjects)
        }

        // Reset counters
        frameCountRef.current = 0
        lastUpdateRef.current = now
      }

      frameCountRef.current++
      animationFrameId = requestAnimationFrame(measurePerformance)
    }

    if (canvas.fabricCanvas) {
      animationFrameId = requestAnimationFrame(measurePerformance)
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [canvas.fabricCanvas, layers.layers.length])

  // Monitor memory usage
  useEffect(() => {
    const memoryInterval = setInterval(() => {
      if ((performance as any).memory) {
        const memoryUsage = (performance as any).memory.usedJSHeapSize
        const memoryLimit = (performance as any).memory.jsHeapSizeLimit

        const usagePercentage = (memoryUsage / memoryLimit) * 100

        if (usagePercentage > 80) {
          console.warn(
            'High memory usage detected:',
            `${Math.round(usagePercentage)}%`
          )
        }
      }
    }, 5000) // Check every 5 seconds

    return () => clearInterval(memoryInterval)
  }, [])
}
