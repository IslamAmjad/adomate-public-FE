import { useAppStore } from '@/lib/store'
import type { ExportOptions } from '@/types'
import { saveAs } from 'file-saver'

export function useExportCanvas() {
  const { canvas, imageUpload, layers } = useAppStore()

  const exportCanvas = async (exportOptions: ExportOptions) => {
    if (!imageUpload.uploadedImage) {
      throw new Error('No image available for export')
    }

    // Get the main canvas element from the DOM
    // Look for the canvas inside the canvas-container div
    const canvasContainer = document.querySelector('.canvas-container')
    if (!canvasContainer) {
      throw new Error('Canvas container not found')
    }

    const canvasElement = canvasContainer.querySelector(
      'canvas'
    ) as HTMLCanvasElement
    if (!canvasElement) {
      throw new Error('Main canvas not found')
    }

    // Create a temporary canvas for export
    const exportCanvas = document.createElement('canvas')
    const ctx = exportCanvas.getContext('2d')

    if (!ctx) {
      throw new Error('Failed to get canvas context')
    }

    // Set canvas dimensions with scale
    const scaledWidth = canvas.dimensions.width * exportOptions.scale
    const scaledHeight = canvas.dimensions.height * exportOptions.scale
    exportCanvas.width = scaledWidth
    exportCanvas.height = scaledHeight

    // Set background color
    ctx.fillStyle = exportOptions.backgroundColor
    ctx.fillRect(0, 0, scaledWidth, scaledHeight)

    // Load and draw the background image
    if (imageUpload.uploadedImage) {
      return new Promise<Blob>((resolve, reject) => {
        const backgroundImg = new Image()
        backgroundImg.crossOrigin = 'anonymous'

        backgroundImg.onload = () => {
          try {
            // Scale the image to fit the export canvas
            ctx.drawImage(backgroundImg, 0, 0, scaledWidth, scaledHeight)

            // Draw text layers on top of the background
            ctx.save()
            ctx.scale(exportOptions.scale, exportOptions.scale)

            // Sort layers by their order
            const sortedLayers = [...layers.layers].sort((a, b) => {
              const aIndex = layers.layerOrder.indexOf(a.id)
              const bIndex = layers.layerOrder.indexOf(b.id)
              return aIndex - bIndex
            })

            // Draw each visible text layer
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

            ctx.restore()

            // Convert canvas to blob
            exportCanvas.toBlob(
              (blob: Blob | null) => {
                if (blob) {
                  resolve(blob)
                } else {
                  reject(new Error('Failed to create image blob'))
                }
              },
              `image/${exportOptions.format}`,
              exportOptions.quality
            )
          } catch (error) {
            reject(error)
          }
        }

        backgroundImg.onerror = () =>
          reject(new Error('Failed to load background image'))
        backgroundImg.src = imageUpload.uploadedImage!
      })
    } else {
      throw new Error('No background image available')
    }
  }

  const downloadCanvas = async (exportOptions: ExportOptions) => {
    try {
      const blob = await exportCanvas(exportOptions)

      // Generate filename with timestamp
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-')
        .slice(0, -5)
      const filename = `${exportOptions.filename}-${timestamp}.${exportOptions.format}`

      // Download the file
      saveAs(blob, filename)

      return { success: true, filename }
    } catch (error) {
      throw error
    }
  }

  return {
    exportCanvas,
    downloadCanvas,
  }
}
