import { useAppStore } from '@/lib/store'
import { Canvas, Image } from 'fabric'
import { useCallback, useRef } from 'react'

export const useCanvasInitialization = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const fabricCanvasRef = useRef<Canvas | null>(null)
  const isInitializedRef = useRef(false)

  const { canvas, setCanvas } = useAppStore()

  const initializeCanvas = useCallback(() => {
    if (!canvasRef.current || isInitializedRef.current) return

    const canvasElement = canvasRef.current

    // Clean up any existing canvas wrapper
    const existingWrapper = canvasElement.parentElement?.querySelector(
      '[data-fabric="wrapper"]'
    )
    if (existingWrapper) {
      existingWrapper.remove()
    }

    // Create Fabric.js canvas
    const fabricCanvas = new Canvas(canvasElement, {
      backgroundColor: canvas.backgroundColor,
      selection: true,
      preserveObjectStacking: true,
      renderOnAddRemove: true,
      skipTargetFind: false,
      selectable: true,
      evented: true,
      fireRightClick: true,
      fireMiddleClick: true,
      stopContextMenu: true,
      enableRetinaScaling: true,
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
      allowTouchScrolling: false,
      isDrawingMode: false,
      freeDrawingBrush: null,
      skipOffscreen: false,
      // Enable multi-selection
      selectionKey: 'shiftKey', // Hold Shift to select multiple objects
      altSelectionKey: 'altKey', // Hold Alt for alternative selection
    })

    // Set canvas dimensions
    fabricCanvas.setDimensions({
      width: canvas.dimensions.width,
      height: canvas.dimensions.height,
    })

    // Ensure proper positioning of canvas elements
    if (fabricCanvas.lowerCanvasEl) {
      fabricCanvas.lowerCanvasEl.style.position = 'relative'
      fabricCanvas.lowerCanvasEl.style.left = '0px'
      fabricCanvas.lowerCanvasEl.style.top = '0px'
      fabricCanvas.lowerCanvasEl.style.backgroundColor = 'transparent'
    }
    if (fabricCanvas.upperCanvasEl) {
      fabricCanvas.upperCanvasEl.style.position = 'absolute'
      fabricCanvas.upperCanvasEl.style.left = '0px'
      fabricCanvas.upperCanvasEl.style.top = '0px'
      fabricCanvas.upperCanvasEl.style.backgroundColor = 'transparent'
    }

    fabricCanvasRef.current = fabricCanvas
    isInitializedRef.current = true

    fabricCanvas.renderAll()
  }, [canvas.dimensions, canvas.backgroundColor])

  const loadBackgroundImage = useCallback(
    (imageUrl: string | null) => {
      if (!fabricCanvasRef.current || !imageUrl) return

      const fabricCanvas = fabricCanvasRef.current
      const img = new window.Image()

      img.onload = () => {
        // Calculate maximum canvas size that fits in viewport
        const maxCanvasWidth = 800
        const maxCanvasHeight = 600

        let canvasWidth = img.width
        let canvasHeight = img.height
        let scale = 1

        // Scale down if image is too large
        if (img.width > maxCanvasWidth || img.height > maxCanvasHeight) {
          const scaleX = maxCanvasWidth / img.width
          const scaleY = maxCanvasHeight / img.height
          scale = Math.min(scaleX, scaleY)
          canvasWidth = Math.round(img.width * scale)
          canvasHeight = Math.round(img.height * scale)
        }

        // Create Fabric.js image with scaled dimensions
        const fabricImg = new Image(img, {
          left: 0,
          top: 0,
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
          lockMovementX: true,
          lockMovementY: true,
          lockRotation: true,
          lockScalingX: true,
          lockScalingY: true,
          hasControls: false,
          hasBorders: false,
        })

        // Set background image first
        fabricCanvas.backgroundImage = fabricImg
        fabricCanvas.backgroundColor = 'transparent'

        // Set canvas dimensions after background image is set
        try {
          fabricCanvas.setDimensions({
            width: canvasWidth,
            height: canvasHeight,
          })
        } catch (error) {
          // If setDimensions fails, just render the canvas as is
          console.warn('Could not set canvas dimensions:', error)
        }

        fabricCanvas.renderAll()

        // Update store with scaled dimensions
        setCanvas({
          dimensions: {
            width: canvasWidth,
            height: canvasHeight,
            aspectRatio: canvasWidth / canvasHeight,
          },
        })
      }

      img.onerror = () => {
        console.error('Failed to load image from URL:', imageUrl)
      }

      img.src = imageUrl
    },
    [setCanvas]
  )

  const cleanup = useCallback(() => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.dispose()
      fabricCanvasRef.current = null
    }
    isInitializedRef.current = false

    // Clean up any Fabric.js canvas wrappers
    if (canvasRef.current?.parentElement) {
      const wrappers = canvasRef.current.parentElement.querySelectorAll(
        '[data-fabric="wrapper"]'
      )
      wrappers.forEach((wrapper) => wrapper.remove())
    }
  }, [])

  return {
    canvasRef,
    fabricCanvasRef,
    isInitializedRef,
    initializeCanvas,
    loadBackgroundImage,
    cleanup,
  }
}
