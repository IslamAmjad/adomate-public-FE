import { useAppStore } from '@/lib/store'
import { Canvas } from 'fabric'
import { useEffect } from 'react'
import { useCanvasEvents } from './useCanvasEvents'
import { useCanvasSync } from './useCanvasSync'

export const useCanvasEffects = (
  fabricCanvasRef: React.MutableRefObject<Canvas | null>,
  isInitializedRef: React.MutableRefObject<boolean>,
  initializeCanvas: () => void,
  loadBackgroundImage: (imageUrl: string | null) => void,
  cleanup: () => void
) => {
  const { canvas, layers, imageUpload, history } = useAppStore()
  const { syncLayersToCanvas } = useCanvasSync(fabricCanvasRef)
  const { setupAllEvents } = useCanvasEvents(fabricCanvasRef)

  // Initialize canvas on mount
  useEffect(() => {
    initializeCanvas()
  }, [initializeCanvas])

  // Load background image when image is uploaded
  useEffect(() => {
    if (
      isInitializedRef.current &&
      imageUpload.uploadedImage &&
      imageUpload.dimensions
    ) {
      loadBackgroundImage(imageUpload.uploadedImage)
    }
  }, [
    imageUpload.uploadedImage,
    imageUpload.dimensions,
    loadBackgroundImage,
    isInitializedRef,
  ])

  // Sync layers when they change
  useEffect(() => {
    console.log('🚀 ~ CanvasEditor ~ layers useEffect triggered')
    console.log(
      '🚀 ~ CanvasEditor ~ isInitializedRef.current:',
      isInitializedRef.current
    )
    console.log(
      '🚀 ~ CanvasEditor ~ fabricCanvasRef.current:',
      !!fabricCanvasRef.current
    )
    console.log(
      '🚀 ~ CanvasEditor ~ layers.layers.length:',
      layers.layers.length
    )
    console.log(
      '🚀 ~ CanvasEditor ~ layers.layerOrder.length:',
      layers.layerOrder.length
    )

    if (isInitializedRef.current && fabricCanvasRef.current) {
      console.log(
        '🚀 ~ CanvasEditor ~ calling syncLayersToCanvas from useEffect'
      )
      syncLayersToCanvas()
    } else {
      console.log(
        '🚀 ~ CanvasEditor ~ skipping syncLayersToCanvas - not initialized or no canvas'
      )
    }
  }, [layers.layers, layers.layerOrder, syncLayersToCanvas, isInitializedRef])

  // Ensure canvas selection matches store state (for lock/unlock scenarios)
  useEffect(() => {
    if (!fabricCanvasRef.current) return

    // If store indicates no selection at all, ensure canvas is deselected
    if (!layers.selectedLayerId && layers.multiSelect.length === 0) {
      const activeObject = fabricCanvasRef.current.getActiveObject()
      if (activeObject) {
        console.log(
          '🔧 [LOCK DEBUG] Store indicates no selection. Clearing canvas selection.',
          {
            activeObjectType: activeObject.type,
            activeObjectLayerId: activeObject.data?.layerId,
            selectedLayerId: layers.selectedLayerId,
            multiSelectLength: layers.multiSelect.length,
          }
        )
        fabricCanvasRef.current.discardActiveObject()
        fabricCanvasRef.current.renderAll()
      }
    }
  }, [layers.selectedLayerId, layers.multiSelect, fabricCanvasRef])

  // Sync canvas selection when selectedLayerId changes (from sidebar)
  useEffect(() => {
    console.log(
      '🚀 ~ CanvasEditor ~ selectedLayerId changed:',
      layers.selectedLayerId
    )

    if (!fabricCanvasRef.current) return

    // If no layer is selected, clear canvas selection
    if (!layers.selectedLayerId) {
      console.log('🚀 ~ CanvasEditor ~ clearing canvas selection')
      fabricCanvasRef.current.discardActiveObject()
      fabricCanvasRef.current.renderAll()
      return
    }

    const fabricCanvas = fabricCanvasRef.current
    const selectedLayerId = layers.selectedLayerId

    // Find the object on canvas that corresponds to the selected layer
    const canvasObject = fabricCanvas
      .getObjects()
      .find((obj) => obj.data?.layerId === selectedLayerId)

    if (canvasObject) {
      console.log(
        '🚀 ~ CanvasEditor ~ selecting object on canvas for layer:',
        selectedLayerId
      )
      fabricCanvas.setActiveObject(canvasObject)
      fabricCanvas.renderAll()
    } else {
      console.log(
        '🚀 ~ CanvasEditor ~ no canvas object found for layer:',
        selectedLayerId
      )
    }
  }, [layers.selectedLayerId, fabricCanvasRef])

  // Sync canvas when history changes (undo/redo)
  useEffect(() => {
    console.log('🚀 ~ CanvasEditor ~ history changed, syncing canvas')

    if (!fabricCanvasRef.current) {
      console.log('🚀 ~ CanvasEditor ~ no fabric canvas, skipping history sync')
      return
    }

    // Force sync the canvas with the current layer state
    console.log(
      '🚀 ~ CanvasEditor ~ calling syncLayersToCanvas from history change'
    )
    syncLayersToCanvas()
  }, [history.currentIndex, history.steps.length, syncLayersToCanvas])

  // Setup events after initialization
  useEffect(() => {
    if (isInitializedRef.current) {
      const cleanupEvents = setupAllEvents()
      return cleanupEvents
    }
  }, [setupAllEvents, isInitializedRef])

  // Update canvas properties when they change
  useEffect(() => {
    console.log('🚀 ~ CanvasEditor ~ canvas properties useEffect triggered')
    console.log(
      '🚀 ~ CanvasEditor ~ fabricCanvasRef.current:',
      !!fabricCanvasRef.current
    )
    console.log(
      '🚀 ~ CanvasEditor ~ canvas properties:',
      JSON.stringify(
        {
          dimensions: canvas.dimensions,
          backgroundColor: canvas.backgroundColor,
          zoom: canvas.zoom,
          viewportTransform: canvas.viewportTransform,
        },
        null,
        2
      )
    )

    // Add zoom-specific debugging
    if (canvas.zoom !== undefined) {
      console.log('🔍 [ZOOM DEBUG] Zoom change detected:', {
        newZoom: canvas.zoom,
        timestamp: new Date().toISOString(),
      })
    }

    if (!fabricCanvasRef.current) {
      console.log('🚀 ~ CanvasEditor ~ no fabric canvas, returning')
      return
    }

    const fabricCanvas = fabricCanvasRef.current

    // Don't update dimensions if we have a background image
    if (fabricCanvas.backgroundImage) {
      console.log(
        '🚀 ~ CanvasEditor ~ has background image, skipping dimension update'
      )
      // Still apply zoom even with background image
      console.log('🚀 ~ CanvasEditor ~ applying zoom:', canvas.zoom)
      const beforeZoom = fabricCanvas.getZoom()
      fabricCanvas.setZoom(canvas.zoom)
      const afterZoom = fabricCanvas.getZoom()
      console.log('🔍 [ZOOM DEBUG] Zoom applied:', {
        requestedZoom: canvas.zoom,
        beforeZoom,
        afterZoom,
        success: Math.abs(afterZoom - canvas.zoom) < 0.01,
      })

      // Update viewport transform to center the zoom
      const center = fabricCanvas.getCenter()
      fabricCanvas.setViewportTransform([
        canvas.zoom,
        0,
        0,
        canvas.zoom,
        center.left - center.left * canvas.zoom,
        center.top - center.top * canvas.zoom,
      ])

      fabricCanvas.renderAll()
      return
    }

    console.log('🚀 ~ CanvasEditor ~ updating canvas dimensions and properties')
    fabricCanvas.setDimensions({
      width: canvas.dimensions.width,
      height: canvas.dimensions.height,
    })

    fabricCanvas.backgroundColor = canvas.backgroundColor
    console.log('🚀 ~ CanvasEditor ~ applying zoom:', canvas.zoom)
    const beforeZoom = fabricCanvas.getZoom()
    fabricCanvas.setZoom(canvas.zoom)
    const afterZoom = fabricCanvas.getZoom()
    console.log('🔍 [ZOOM DEBUG] Zoom applied:', {
      requestedZoom: canvas.zoom,
      beforeZoom,
      afterZoom,
      success: Math.abs(afterZoom - canvas.zoom) < 0.01,
    })

    // Update viewport transform to center the zoom
    const center = fabricCanvas.getCenter()
    fabricCanvas.setViewportTransform([
      canvas.zoom,
      0,
      0,
      canvas.zoom,
      center.left - center.left * canvas.zoom,
      center.top - center.top * canvas.zoom,
    ])
    fabricCanvas.renderAll()
    console.log('🚀 ~ CanvasEditor ~ canvas properties updated')
  }, [
    canvas.dimensions,
    canvas.backgroundColor,
    canvas.zoom,
    canvas.viewportTransform,
    fabricCanvasRef,
  ])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])
}
