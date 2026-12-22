import type { ReactNode } from 'react'
import { Card } from './Card'

export function StatCard({
  label,
  value,
  subtext,
  icon,
  tone = 'neutral',
}: {
  label: string
  value: string | number
  subtext?: string
  icon?: ReactNode
  tone?: 'neutral' | 'brand' | 'positive' | 'warning'
}) {
  const iconTone = {
    neutral: 'bg-[#EDE8DC] text-[#4B5B54]',
    brand: 'bg-[#FBF1EB] text-[#C47C5A]',
    positive: 'bg-[#EEF3EC] text-[#173F35]',
    warning: 'bg-[#FFFBEB] text-[#B45309]',
  }[tone]

  return (
    <Card padding="md" className="flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6B7B73]">
          {label}
        </span>
        {icon && (
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <div className="font-display text-2xl font-bold tracking-tight text-[#142620] tabular-nums sm:text-[28px]">
          {value}
        </div>
        {subtext && <p className="mt-1 text-xs font-medium text-[#4B5B54]">{subtext}</p>}
      </div>
    </Card>
  )
}
