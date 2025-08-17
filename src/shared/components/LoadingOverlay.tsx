import { cn } from '@/shared/utils/cn'

interface LoadingOverlayProps {
  message?: string
  progress?: number
  className?: string
}

export function LoadingOverlay({
  message = 'Loading...',
  progress,
  className,
}: LoadingOverlayProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm',
        className
      )}
    >
      <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-card p-6 shadow-lg">
        <div className="loading-spinner h-8 w-8" />

        <div className="text-center">
          <p className="text-sm font-medium text-foreground">{message}</p>

          {progress !== undefined && (
            <div className="mt-2 w-48">
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {Math.round(progress)}%
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
