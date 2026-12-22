import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Clock, Copy, MapPin, ShieldCheck, Store, X } from 'lucide-react'
import type { Order } from '../types'
import { cleanDisplayLabel, formatINR, formatTimeRemaining } from '../lib/format'
import { OrderStatusBadge, VegBadge } from './StatusBadge'
import { Button } from './ui'

export function QRPickupPassCard({
  order,
  compact = false,
}: {
  order: Order
  compact?: boolean
}) {
  const [copied, setCopied] = useState<'id' | 'token' | null>(null)
  const countdown = formatTimeRemaining(order.expires_at)

  function handleCopy(text: string, type: 'id' | 'token') {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(type)
    setTimeout(() => setCopied(null), 1800)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E0D9CA] bg-white">
      {/* Header strip */}
      <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#E0D9CA] bg-[#F5F1E8] px-5 py-3.5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B7B73]">
            Reservation ID
          </p>
          <div className="flex items-center gap-2">
            <p className="font-mono text-base font-extrabold text-[#142620]">
              {order.reservation_id}
            </p>
            <button
              onClick={() => handleCopy(order.reservation_id, 'id')}
              className="rounded p-1 text-[#6B7B73] hover:bg-white hover:text-[#142620] cursor-pointer"
              title="Copy Reservation ID"
            >
              {copied === 'id' ? (
                <Check className="h-3.5 w-3.5 text-[#173F35]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* QR Code block — encodes ONLY non-sensitive verification URI */}
      <div className="flex flex-col items-center px-5 py-6 text-center">
        <div className="rounded-2xl border border-[#E0D9CA] bg-white p-4 shadow-[0_2px_10px_rgba(20, 38, 32,0.06)]">
          <QRCodeSVG
            value={order.qr_payload}
            size={compact ? 168 : 196}
            level="M"
            includeMargin={false}
            fgColor="#142620"
          />
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EC] px-3 py-1 text-[11px] font-semibold text-[#173F35]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Non-PII verification token • Safe to scan
        </p>

        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6B7B73]">
          <span>Manual code:</span>
          <strong className="font-mono text-[#142620]">{order.pickup_code}</strong>
          <span className="text-[#C7D6C4]">•</span>
          <button
            onClick={() => handleCopy(order.qr_payload, 'token')}
            className="inline-flex items-center gap-1 font-semibold text-[#C47C5A] hover:underline cursor-pointer"
          >
            {copied === 'token' ? 'Token copied' : 'Copy QR token'}
          </button>
        </div>
      </div>

      {/* Order & Pickup details */}
      <div className="space-y-3 border-t border-[#E6DFD1] bg-[#F5F1E8]/60 px-5 py-4 text-left text-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <div className="mt-0.5">
              <VegBadge isVeg={order.is_veg} />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#142620]">
                {order.quantity}× {order.listing_title}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[#4B5B54]">
                <Store className="h-3.5 w-3.5 text-[#C47C5A]" />
                {order.restaurant_name}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[#6B7B73]">
                <MapPin className="h-3.5 w-3.5" />
                {cleanDisplayLabel(order.restaurant_address)}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <p className="font-display text-sm font-bold text-[#142620]">
              {formatINR(order.total_amount)}
            </p>
            <p className="text-[11px] font-semibold text-[#173F35]">
              Paid (Simulated)
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8CBB9] bg-[#FBF1EB] px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#142620]">
            <Clock className="h-3.5 w-3.5 text-[#C47C5A]" />
            Pickup Window: {order.pickup_start} – {order.pickup_end}
          </span>
          {order.status === 'CONFIRMED' && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                countdown.urgent
                  ? 'bg-[#A3422E] text-white'
                  : 'bg-white text-[#9A5536] border border-[#E8CBB9]'
              }`}
            >
              {countdown.label}
            </span>
          )}
        </div>

        <div className="rounded-xl border border-[#E0D9CA] bg-white px-3 py-2.5 text-[11px] leading-relaxed text-[#4B5B54]">
          <strong className="text-[#142620]">Pickup instructions:</strong> Present this QR pass (or Reservation ID <span className="font-mono font-bold">{order.reservation_id}</span>) at the counter before the deadline. Meals are valid for a single handover only.
          {order.payment_reference && (
            <span className="block mt-1 text-[#6B7B73]">
              Payment ref: <span className="font-mono">{order.payment_reference}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export function QRPickupPassModal({
  order,
  onClose,
}: {
  order: Order
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142620]/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-3xl bg-white p-4 shadow-2xl border border-[#E0D9CA]">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="font-display text-base font-bold text-[#142620]">QR Pickup Pass</h2>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E0D9CA] text-[#4B5B54] hover:bg-[#F5F1E8] cursor-pointer"
              aria-label="Close QR pass"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <QRPickupPassCard order={order} compact />
          <Button variant="secondary" className="mt-3 w-full" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
