import { useState } from 'react'
import {
  AlertCircle,
  Clock,
  CreditCard,
  ShieldAlert,
  Smartphone,
  Wallet,
  Store,
} from 'lucide-react'
import type { Order, PaymentMethod } from '../types'
import { api } from '../lib/api'
import { formatINR } from '../lib/format'
import { Button } from './ui'

const METHODS: { id: PaymentMethod; label: string; desc: string; icon: typeof Smartphone }[] = [
  { id: 'DEMO_UPI', label: 'UPI', desc: 'Instant UPI approval (simulated)', icon: Smartphone },
  { id: 'DEMO_CARD', label: 'Card', desc: 'Debit or credit card (simulated)', icon: CreditCard },
  { id: 'DEMO_WALLET', label: 'Campus Wallet', desc: 'Student wallet balance (simulated)', icon: Wallet },
]

export function DemoCheckoutPanel({
  order,
  onPaid,
  onCancelHold,
}: {
  order: Order
  onPaid: (confirmed: Order) => void
  onCancelHold: (order: Order) => Promise<void>
}) {
  const [method, setMethod] = useState<PaymentMethod>('DEMO_UPI')
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [paying, setPaying] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')

  const originalTotal = order.original_unit_price * order.quantity

  async function handlePay() {
    setError('')
    setPaying(true)
    try {
      const confirmed = await api.payOrder(order.id, {
        payment_method: method,
        simulate_failure: simulateFailure,
      })
      onPaid(confirmed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please retry.')
    } finally {
      setPaying(false)
    }
  }

  async function handleCancel() {
    setCancelling(true)
    try {
      await onCancelHold(order)
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#C7D6C4] bg-[#EEF3EC] p-3.5 text-xs text-[#173F35]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#173F35]" />
        <p>
          <strong>Simulated payment:</strong> No real payment gateway is connected and no money is charged. Completing checkout confirms your reservation, issues your Pickup Pass, and logs this purchase <strong>once</strong> in your <strong>Food Runway</strong> budget.
        </p>
      </div>

      {/* Order Summary Card */}
      <div className="rounded-2xl border border-[#E0D9CA] bg-[#F5F1E8] p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-bold text-[#C47C5A]">
              {order.reservation_id} • HOLD ACTIVE
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-[#142620]">
              {order.listing_title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#4B5B54]">
              <Store className="h-3.5 w-3.5" />
              {order.restaurant_name} • Qty: {order.quantity}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-white border border-[#E0D9CA] px-3 py-2 text-xs font-semibold text-[#142620]">
          <Clock className="h-3.5 w-3.5 text-[#C47C5A]" />
          Pickup Window: {order.pickup_start} – {order.pickup_end}
        </div>

        <div className="space-y-1.5 border-t border-[#E0D9CA] pt-3 text-sm tabular-nums">
          <div className="flex justify-between text-[#4B5B54]">
            <span>Original amount ({order.quantity}×)</span>
            <span className="line-through">{formatINR(originalTotal)}</span>
          </div>
          <div className="flex justify-between font-semibold text-[#173F35]">
            <span>LastCall discount</span>
            <span>−{formatINR(order.savings_amount)}</span>
          </div>
          <div className="flex justify-between border-t border-[#E0D9CA] pt-2 font-display text-base font-extrabold text-[#142620]">
            <span>Total Payable</span>
            <span>{formatINR(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#6B7B73]">
          Choose Simulated Method
        </p>
        <div className="grid gap-2">
          {METHODS.map((m) => {
            const Icon = m.icon
            const selected = method === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                  selected
                    ? 'border-[#C47C5A] bg-[#FBF1EB]'
                    : 'border-[#E0D9CA] bg-white hover:bg-[#F5F1E8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      selected ? 'bg-[#C47C5A] text-white' : 'bg-[#EDE8DC] text-[#4B5B54]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#142620]">{m.label}</p>
                    <p className="text-[11px] text-[#4B5B54]">{m.desc}</p>
                  </div>
                </div>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    selected ? 'border-[#C47C5A] bg-[#C47C5A] shadow-[inset_0_0_0_2px_#fff]' : 'border-[#C7D6C4]'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Optional declined-payment simulation */}
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4B5B54]">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="accent-[#A3422E]"
          />
          Simulate declined payment
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#E6C5BA] bg-[#FBF1EB] px-3.5 py-2.5 text-xs font-semibold text-[#A3422E]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          size="lg"
          disabled={cancelling || paying}
          onClick={handleCancel}
          className="sm:w-44"
        >
          {cancelling ? 'Releasing...' : 'Cancel Hold'}
        </Button>
        <Button
          size="lg"
          disabled={paying || cancelling}
          onClick={handlePay}
          className="flex-1"
        >
          {paying ? 'Confirming Reservation...' : `Pay ${formatINR(order.total_amount)}`}
        </Button>
      </div>
      <p className="text-center text-[11px] text-[#6B7B73]">
        Simulated payment only — no actual charge occurs.
      </p>
    </div>
  )
}
