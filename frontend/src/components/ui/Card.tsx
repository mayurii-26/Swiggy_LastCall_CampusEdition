import type { ReactNode } from 'react'

export function Card({
  children,
  className = '',
  padding = 'md',
}: {
  children: ReactNode
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}) {
  const pad =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-6 sm:p-7'
          : 'p-5'
  return (
    <div
      className={`rounded-2xl border border-[#E0D9CA] bg-white shadow-[0_1px_2px_rgba(20, 38, 32,0.03)] ${pad} ${className}`}
    >
      {children}
    </div>
  )
}
