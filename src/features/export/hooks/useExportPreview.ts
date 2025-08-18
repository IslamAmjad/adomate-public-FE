import { useAppStore } from '@/lib/store'
import type { ExportOptions } from '@/types'
import { useCallback, useEffect, useState } from 'react'

export function useExportPreview() {
  const [previewCanvas, setPreviewCanvas] = useState<HTMLCanvasElement | null>(
    null
  )
  const { canvas, imageUpload, layers } = useAppStore()

  // Callback ref to know when canvas is mounted
  const setCanvasRef = useCallback((element: HTMLCanvasElement | null) => {
    setPreviewCanvas(element)
  }, [])

  const renderPreview = useCallback(
    (exportOptions: ExportOptions) => {
      if (!previewCanvas || !imageUpload.uploadedImage) {
        return
      }

      const canvasElement = previewCanvas
      const ctx = canvasElement.getContext('2d')

      if (!ctx) {
        return
      }

      // Set canvas dimensions
      canvasElement.width = canvas.dimensions.width
      canvasElement.height = canvas.dimensions.height

      // Clear canvas
      ctx.clearRect(0, 0, canvasElement.width, canvasElement.height)

      // Set background color
      ctx.fillStyle = exportOptions.backgroundColor
      ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height)

      // Load and draw background image
      const backgroundImg = new Image()
      backgroundImg.crossOrigin = 'anonymous'

      backgroundImg.onload = () => {
        // Draw background image
        ctx.drawImage(
          backgroundImg,
          0,
          0,
          previewCanvas.width,
          previewCanvas.height
        )

        // Draw text layers
        const sortedLayers = [...layers.layers].sort((a, b) => {
          const aIndex = layers.layerOrder.indexOf(a.id)
          const bIndex = layers.layerOrder.indexOf(b.id)
          return aIndex - bIndex
        })

        for (const layer of sortedLayers) {
          if (!layer.isVisible) continue

          ctx.save()

          // Set text properties
          ctx.font = `${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`
          ctx.fillStyle = layer.color
          ctx.globalAlpha = layer.opacity
          ctx.textAlign = layer.alignment as CanvasTextAlign

          // Apply transformations
          ctx.translate(layer.position.x, layer.position.y)
          ctx.rotate((layer.rotation * Math.PI) / 180)

          // Handle line height and letter spacing
          const lines = layer.text.split('\n')
          const lineHeight = layer.fontSize * layer.lineHeight

          lines.forEach((line, index) => {
            let x = 0
            if (layer.alignment === 'center') {
              x = 0
            } else if (layer.alignment === 'right') {
              x = 0
            }

            // Apply letter spacing
            if (layer.letterSpacing !== 0) {
              let currentX = x
              for (let i = 0; i < line.length; i++) {
                ctx.fillText(line[i]!, currentX, index * lineHeight)
                currentX +=
                  ctx.measureText(line[i]!).width + layer.letterSpacing
              }
            } else {
              ctx.fillText(line, x, index * lineHeight)
            }
          })

          ctx.restore()
        }
      }

      backgroundImg.src = imageUpload.uploadedImage
    },
    [
      canvas.dimensions,
      imageUpload.uploadedImage,
      layers.layers,
      layers.layerOrder,
    ]
  )

  // Auto-render preview when dependencies change
  useEffect(() => {
    // Add a small delay to ensure the canvas element is rendered
    const timer = setTimeout(() => {
      if (previewCanvas && imageUpload.uploadedImage) {
        const defaultOptions: ExportOptions = {
          format: 'png',
          quality: 0.9,
          scale: 1.0,
          backgroundColor: '#ffffff',
          includeBackground: true,
          filename: 'adomate-design',
        }

        renderPreview(defaultOptions)
      } else {
      }
    }, 100) // 100ms delay

    return () => clearTimeout(timer)
  }, [
    imageUpload.uploadedImage,
    layers.layers,
    layers.layerOrder,
    canvas.dimensions,
    renderPreview,
    previewCanvas, // Add previewCanvas to dependencies
  ])

  // Auto-render when canvas is mounted
  useEffect(() => {
    if (previewCanvas && imageUpload.uploadedImage) {
      // Use setTimeout to ensure the canvas is fully ready
      const timer = setTimeout(() => {
        const defaultOptions: ExportOptions = {
          format: 'png',
          quality: 0.9,
          scale: 1.0,
          backgroundColor: '#ffffff',
          includeBackground: true,
          filename: 'adomate-design',
        }

        // Call renderPreview directly with the current canvas element
        if (previewCanvas && imageUpload.uploadedImage) {
          const ctx = previewCanvas.getContext('2d')
          if (!ctx) return

          // Set canvas dimensions
          previewCanvas.width = canvas.dimensions.width
          previewCanvas.height = canvas.dimensions.height

          // Clear canvas
          ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height)

          // Set background color
          ctx.fillStyle = defaultOptions.backgroundColor
          ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height)

          // Load and draw background image
          const backgroundImg = new Image()
          backgroundImg.crossOrigin = 'anonymous'

          backgroundImg.onload = () => {
            // Draw background image
            ctx.drawImage(
              backgroundImg,
              0,
              0,
              previewCanvas.width,
              previewCanvas.height
            )

            // Draw text layers
            const sortedLayers = [...layers.layers].sort((a, b) => {
              const aIndex = layers.layerOrder.indexOf(a.id)
              const bIndex = layers.layerOrder.indexOf(b.id)
              return aIndex - bIndex
            })

            for (const layer of sortedLayers) {
              if (!layer.isVisible) continue

              ctx.save()

              // Set text properties
              ctx.font = `${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`
              ctx.fillStyle = layer.color
              ctx.globalAlpha = layer.opacity
              ctx.textAlign = layer.alignment as CanvasTextAlign

              // Apply transformations
              ctx.translate(layer.position.x, layer.position.y)
              ctx.rotate((layer.rotation * Math.PI) / 180)

              // Handle line height and letter spacing
              const lines = layer.text.split('\n')
              const lineHeight = layer.fontSize * layer.lineHeight

              lines.forEach((line, index) => {
                let x = 0
                if (layer.alignment === 'center') {
                  x = 0
                } else if (layer.alignment === 'right') {
                  x = 0
                }

                // Apply letter spacing
                if (layer.letterSpacing !== 0) {
                  let currentX = x
                  for (let i = 0; i < line.length; i++) {
                    ctx.fillText(line[i]!, currentX, index * lineHeight)
                    currentX +=
                      ctx.measureText(line[i]!).width + layer.letterSpacing
                  }
                } else {
                  ctx.fillText(line, x, index * lineHeight)
                }
              })

              ctx.restore()
            }
          }

          backgroundImg.src = imageUpload.uploadedImage
        }
      }, 50) // Small delay to ensure canvas is ready

      return () => clearTimeout(timer)
    }
  }, [
    previewCanvas,
    imageUpload.uploadedImage,
    canvas.dimensions,
    layers.layers,
    layers.layerOrder,
  ])

  return {
    previewCanvasRef: previewCanvas, // Return the canvas element as previewCanvasRef
    setCanvasRef,
    renderPreview,
  }
}
