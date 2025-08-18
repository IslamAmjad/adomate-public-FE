'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/shared/components/ui/button'
import {
  APP_CONFIG,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
} from '@/shared/constants'
import { fileToBase64, getImageDimensions, validateImageFile } from '@/shared/utils'
import {
  AlertCircle,
  CheckCircle,
  Image as ImageIcon,
  Upload,
} from 'lucide-react'
import React, { useCallback, useRef, useState } from 'react'

export function ImageUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [dragError, setDragError] = useState<string | null>(null)

  const { imageUpload, setImageUploadState } = useAppStore()

  const handleFileSelect = useCallback(
    async (file: File) => {
      try {
        // Validate file
        const validation = validateImageFile(file)
        if (!validation.isValid) {
          setDragError(validation.error || 'Invalid file')
          return
        }

        // Update upload state
        setImageUploadState({
          isUploading: true,
          progress: 0,
          error: null,
          uploadedImage: null,
        })

        // Simulate upload progress
        const progressInterval = setInterval(() => {
          const currentProgress = imageUpload.progress
          setImageUploadState({
            progress: Math.min(currentProgress + 10, 90),
          })
        }, 100)

        // Get image dimensions
        const dimensions = await getImageDimensions(file)

        // Convert file to base64
        const base64Data = await fileToBase64(file)

        // Complete upload
        clearInterval(progressInterval)
        setImageUploadState({
          isUploading: false,
          progress: 100,
          error: null,
          uploadedImage: base64Data, // Store base64 data instead of object URL
          base64Data, // Store base64 data for persistence
          dimensions: {
            ...dimensions,
            aspectRatio: dimensions.width / dimensions.height,
          },
        })

        // Clear any drag errors
        setDragError(null)

        console.log('Image uploaded successfully:', {
          file: {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          },
          dimensions,
          base64Data: `${base64Data.substring(0, 100)}...`, // Log first 100 chars for debugging
          aspectRatio: dimensions.width / dimensions.height
        })
      } catch (error) {
        console.error('Error uploading image:', error)
        setImageUploadState({
          isUploading: false,
          progress: 0,
          error:
            error instanceof Error
              ? error.message
              : ERROR_MESSAGES.uploadFailed,
          uploadedImage: null,
        })
        setDragError(ERROR_MESSAGES.uploadFailed)
      }
    },
    [setImageUploadState]
  )

  const handleFileInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect]
  )

  const handleDragEnter = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(true)
    setDragError(null)
  }, [])

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
  }, [])

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      event.stopPropagation()
      setDragActive(false)

      const files = event.dataTransfer.files
      if (files.length > 0) {
        const file = files[0]
        handleFileSelect(file!)
      }
    },
    [handleFileSelect]
  )

  const handleClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handleClick()
      }
    },
    [handleClick]
  )

  const isUploading = imageUpload.isUploading
  const hasError = imageUpload.error || dragError

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center p-8">
      {/* Upload Area */}
      <div
        className={`relative flex h-64 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-all duration-200 ease-in-out ${dragActive
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50 hover:bg-muted/50'
          } ${hasError ? 'border-destructive bg-destructive/5' : ''} ${isUploading ? 'pointer-events-none opacity-75' : 'cursor-pointer'} `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label="Upload image"
      >
        {/* Upload Icon */}
        <div className="flex flex-col items-center space-y-4">
          {isUploading ? (
            <div className="relative">
              <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Upload className="h-6 w-6 text-primary" />
              </div>
            </div>
          ) : hasError ? (
            <AlertCircle className="h-16 w-16 text-destructive" />
          ) : (
            <div className="relative">
              <ImageIcon className="h-16 w-16 text-muted-foreground" />
              <Upload className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-background p-1 text-primary" />
            </div>
          )}

          {/* Upload Text */}
          <div className="space-y-2 text-center">
            {isUploading ? (
              <>
                <h3 className="text-lg font-semibold text-foreground">
                  Uploading Image...
                </h3>
                <p className="text-sm text-muted-foreground">
                  {imageUpload.progress}% complete
                </p>
              </>
            ) : hasError ? (
              <>
                <h3 className="text-lg font-semibold text-destructive">
                  Upload Failed
                </h3>
                <p className="text-sm text-destructive/80">
                  {imageUpload.error || dragError}
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-foreground">
                  Upload Image
                </h3>
                <p className="text-sm text-muted-foreground">
                  Drag and drop your image here, or click to browse
                </p>
              </>
            )}
          </div>

          {/* File Requirements */}
          {!isUploading && !hasError && (
            <div className="space-y-1 text-center text-xs text-muted-foreground">
              <p>Supported formats: PNG, JPEG, JPG</p>
              <p>
                Maximum size:{' '}
                {(APP_CONFIG.maxFileSize / (1024 * 1024)).toFixed(1)}MB
              </p>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {isUploading && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="h-2 w-full rounded-full bg-muted">
              <div
                className="h-2 rounded-full bg-primary transition-all duration-300 ease-out"
                style={{ width: `${imageUpload.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Success Indicator */}
        {imageUpload.uploadedImage && !isUploading && !hasError && (
          <div className="absolute right-4 top-4">
            <CheckCircle className="h-6 w-6 text-green-500" />
          </div>
        )}
      </div>

      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        onChange={handleFileInputChange}
        className="hidden"
        disabled={isUploading}
      />

      {/* Action Buttons */}
      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
        <Button
          onClick={handleClick}
          disabled={isUploading}
          className="flex-1"
          variant={hasError ? 'destructive' : 'default'}
        >
          {hasError ? 'Try Again' : 'Choose File'}
        </Button>

        {hasError && (
          <Button
            onClick={() => {
              setImageUploadState({
                isUploading: false,
                progress: 0,
                error: null,
                uploadedImage: null,
              })
              setDragError(null)
            }}
            variant="outline"
            className="flex-1"
          >
            Clear Error
          </Button>
        )}
      </div>

      {/* Error Display */}
      {hasError && (
        <div className="mt-4 rounded-md border border-destructive/20 bg-destructive/10 p-3">
          <div className="flex items-start space-x-2">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
            <div className="text-sm text-destructive">
              <p className="font-medium">Upload Error</p>
              <p className="text-destructive/80">
                {imageUpload.error || dragError}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {imageUpload.uploadedImage && !isUploading && !hasError && (
        <div className="mt-4 rounded-md border border-green-500/20 bg-green-500/10 p-3">
          <div className="flex items-start space-x-2">
            <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
            <div className="text-sm text-green-700 dark:text-green-400">
              <p className="font-medium">Upload Successful!</p>
              <p className="text-green-600/80 dark:text-green-400/80">
                {SUCCESS_MESSAGES.imageUploaded}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
