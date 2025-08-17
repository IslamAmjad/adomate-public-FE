import { useCallback, useRef } from 'react'

interface TransformState {
  angle: number
  scaleX: number
  scaleY: number
  left: number
  top: number
  fontSize: number
}

export const useCanvasTransformState = () => {
  const transformStateRef = useRef<Map<string, TransformState>>(new Map())

  const storeTransformState = useCallback((obj: any) => {
    if (obj.data?.layerId) {
      transformStateRef.current.set(obj.data.layerId, {
        angle: obj.angle || 0,
        scaleX: obj.scaleX || 1,
        scaleY: obj.scaleY || 1,
        left: obj.left || 0,
        top: obj.top || 0,
        fontSize: obj.fontSize || 24,
      })
    }
  }, [])

  const restoreTransformState = useCallback((obj: any) => {
    if (obj.data?.layerId) {
      const storedState = transformStateRef.current.get(obj.data.layerId)
      if (storedState) {
        // Only restore angle, not position or scale
        obj.set({
          angle: storedState.angle,
        })
        return true
      }
    }
    return false
  }, [])

  const getEffectiveFontSize = useCallback((obj: any, baseFontSize: number) => {
    const scaleX = obj.scaleX || 1
    const scaleY = obj.scaleY || 1
    const maxScale = Math.max(scaleX, scaleY)
    return Math.round(baseFontSize * maxScale)
  }, [])

  const debugRotationScaling = useCallback((obj: any, context: string) => {
    console.log(`🔧 [ROTATION/SCALING DEBUG] ${context}:`, {
      layerId: obj.data?.layerId,
      angle: obj.angle,
      scaleX: obj.scaleX,
      scaleY: obj.scaleY,
      left: obj.left,
      top: obj.top,
      fontSize: obj.fontSize,
      width: obj.width,
      height: obj.height,
    })
  }, [])

  const debugTransformOperation = useCallback(
    (operation: string, before: any, after: any) => {
      console.log(`🔄 [TRANSFORM DEBUG] ${operation}:`, {
        before: {
          angle: before.angle,
          scaleX: before.scaleX,
          scaleY: before.scaleY,
          left: before.left,
          top: before.top,
          fontSize: before.fontSize,
        },
        after: {
          angle: after.angle,
          scaleX: after.scaleX,
          scaleY: after.scaleY,
          left: after.left,
          top: after.top,
          fontSize: after.fontSize,
        },
      })
    },
    []
  )

  return {
    storeTransformState,
    restoreTransformState,
    getEffectiveFontSize,
    debugRotationScaling,
    debugTransformOperation,
  }
}
