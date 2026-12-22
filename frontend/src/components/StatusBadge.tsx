import type { ListingStatus, OrderStatus } from '../types'

export function VegBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${
        isVeg ? 'border-[#173F35]' : 'border-[#A3422E]'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${isVeg ? 'bg-[#173F35]' : 'bg-[#A3422E]'}`}
      />
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'bg-[#FBF1EB] text-[#9A5536] border-[#E8CBB9]',
    CONFIRMED: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    COLLECTED: 'bg-[#EEF3EC] text-[#173F35] border-[#C7D6C4]',
    CANCELLED: 'bg-[#EDE8DC] text-[#4B5B54] border-[#E0D9CA]',
    EXPIRED: 'bg-[#FBF1EB] text-[#A3422E] border-[#E6C5BA]',
  }
  const labels: Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'Awaiting Payment',
    CONFIRMED: 'Ready for Pickup',
    COLLECTED: 'Collected',
    CANCELLED: 'Cancelled',
    EXPIRED: 'Expired',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
        styles[status] || styles.CANCELLED
      }`}
    >
      {labels[status] || status}
    </span>
  )
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const styles: Record<ListingStatus, string> = {
    ACTIVE: 'bg-[#EEF3EC] text-[#173F35] border-[#C7D6C4]',
    PAUSED: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    SOLD_OUT: 'bg-[#FBF1EB] text-[#A3422E] border-[#E6C5BA]',
  }
  const labels: Record<ListingStatus, string> = {
    ACTIVE: 'Live',
    PAUSED: 'Paused',
    SOLD_OUT: 'Sold Out',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {labels[status]}
    </span>
  )
}
