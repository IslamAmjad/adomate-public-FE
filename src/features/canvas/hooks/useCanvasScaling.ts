import { useCallback, useRef } from 'react'

export const useCanvasScaling = () => {
  const isScalingRef = useRef<boolean>(false)
  const recentlyModifiedRef = useRef<Set<string>>(new Set())

  const setScalingFlag = useCallback((isScaling: boolean) => {
    const previousState = isScalingRef.current
    isScalingRef.current = isScaling
    console.log(
      `🔧 [SCALING DEBUG] Scaling flag changed: ${previousState} -> ${isScaling}`
    )

    // Safety timeout: if scaling is set to true, automatically clear it after 5 seconds
    // to prevent it from getting stuck and causing lag
    if (isScaling) {
      setTimeout(() => {
        if (isScalingRef.current) {
          console.log(
            `🔧 [SCALING DEBUG] Safety timeout: clearing stuck scaling flag`
          )
          isScalingRef.current = false
        }
      }, 5000)
    }
  }, [])

  const isScaling = useCallback(() => {
    return isScalingRef.current
  }, [])

  const markAsRecentlyModified = useCallback(
    (layerId: string, timeout: number = 1000) => {
      recentlyModifiedRef.current.add(layerId)
      setTimeout(() => {
        recentlyModifiedRef.current.delete(layerId)
      }, timeout)
    },
    []
  )

  const isRecentlyModified = useCallback((layerId: string) => {
    return recentlyModifiedRef.current.has(layerId)
  }, [])

  const clearRecentlyModified = useCallback(() => {
    recentlyModifiedRef.current.clear()
  }, [])

  return {
    setScalingFlag,
    isScaling,
    markAsRecentlyModified,
    isRecentlyModified,
    clearRecentlyModified,
  }
}
