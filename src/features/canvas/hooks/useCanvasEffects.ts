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
    if (isInitializedRef.current && fabricCanvasRef.current) {
      // Small delay to ensure canvas is ready
      setTimeout(() => {
        syncLayersToCanvas()
      }, 10)
    }
  }, [layers.layers, layers.layerOrder, syncLayersToCanvas, isInitializedRef])

  // Ensure canvas selection matches store state (for lock/unlock scenarios)
  useEffect(() => {
    if (!fabricCanvasRef.current) return

    // If store indicates no selection at all, ensure canvas is deselected
    if (!layers.selectedLayerId && layers.multiSelect.length === 0) {
      const activeObject = fabricCanvasRef.current.getActiveObject()
      if (activeObject) {
        fabricCanvasRef.current.discardActiveObject()
        fabricCanvasRef.current.renderAll()
      }
    }
  }, [layers.selectedLayerId, layers.multiSelect, fabricCanvasRef])

  // Sync canvas selection when selectedLayerId changes (from sidebar)
  useEffect(() => {
    if (!fabricCanvasRef.current) return

    // If no layer is selected, clear canvas selection
    if (!layers.selectedLayerId) {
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
      fabricCanvas.setActiveObject(canvasObject)
      fabricCanvas.renderAll()
    }
  }, [layers.selectedLayerId, fabricCanvasRef])

  // Sync canvas when history changes (undo/redo)
  useEffect(() => {
    if (!fabricCanvasRef.current) return

    // Force sync the canvas with the current layer state
    syncLayersToCanvas()
  }, [history.currentIndex, history.steps.length, syncLayersToCanvas])

  // Setup events after initialization
  useEffect(() => {
    if (isInitializedRef.current) {
      const cleanupEvents = setupAllEvents()
      return cleanupEvents
    }
    // Return empty cleanup function when not initialized
    return () => {}
  }, [setupAllEvents, isInitializedRef])

  // Update canvas properties when they change
  useEffect(() => {
    if (!fabricCanvasRef.current) return

    const fabricCanvas = fabricCanvasRef.current

    // Don't update dimensions if we have a background image
    if (fabricCanvas.backgroundImage) {
      fabricCanvas.setZoom(canvas.zoom)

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

    fabricCanvas.setDimensions({
      width: canvas.dimensions.width,
      height: canvas.dimensions.height,
    })

    fabricCanvas.backgroundColor = canvas.backgroundColor
    fabricCanvas.setZoom(canvas.zoom)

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
