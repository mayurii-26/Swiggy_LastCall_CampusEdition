import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'

export function LoadingState({ label = 'Loading data...' }: { label?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#E0D9CA] bg-white p-10 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-[#C47C5A]" />
      <p className="text-sm font-medium text-[#4B5B54]">{label}</p>
    </div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-[#E0D9CA] bg-white"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-[#ECE7DF]" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-24 animate-pulse rounded bg-[#ECE7DF]" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#ECE7DF]" />
            <div className="h-3 w-full animate-pulse rounded bg-[#EDE8DC]" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-6 w-20 animate-pulse rounded bg-[#ECE7DF]" />
              <div className="h-8 w-24 animate-pulse rounded-lg bg-[#ECE7DF]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C7D6C4] bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDE8DC] text-[#6B7B73]">
        {icon || <Inbox className="h-6 w-6 stroke-[1.75]" />}
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-[#142620]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#4B5B54]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export function ErrorState({
  title = 'Unable to load this section',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E6C5BA] bg-[#FBF1EB] px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#A3422E] border border-[#E6C5BA]">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 font-display text-base font-bold text-[#7A271A]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#912018]">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="mt-4"
        >
          Try again
        </Button>
      )}
    </div>
  )
}
