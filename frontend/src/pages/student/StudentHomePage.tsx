import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Compass,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import type { Order, RunwaySummary, User } from '../../types'
import type { CampusOption } from '../../lib/navigation'
import { api } from '../../lib/api'
import { formatINR, formatRelativeDate } from '../../lib/format'
import { HERO_FOOD_IMAGE } from '../../lib/foodImages'
import { MealDetailModal } from '../../components/MealDetailModal'
import { OrderStatusBadge, VegBadge } from '../../components/StatusBadge'
import { Button, Card, EmptyState, ErrorState, FoodImage, LoadingState } from '../../components/ui'

interface StudentHomePageProps {
  currentUser: User
  campus: CampusOption
  onNavigate: (route: string) => void
  notify: (type: 'success' | 'error', text: string) => void
  onDataChange: () => void
}

export function StudentHomePage({
  currentUser,
  campus,
  onNavigate,
  notify,
  onDataChange,
}: StudentHomePageProps) {
  const [runway, setRunway] = useState<RunwaySummary | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedListingId, setSelectedListingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [rw, ords] = await Promise.all([
        api.getRunwaySummary(currentUser.id),
        api.getOrders({ user_id: currentUser.id }),
      ])
      setRunway(rw)
      setRecentOrders(ords.slice(0, 4))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [currentUser.id])

  useEffect(() => {
    load()
  }, [load])

  const firstName = currentUser.name.split(' ')[0]

  const statusTone =
    runway?.runway_status.status === 'ahead'
      ? 'bg-[#EEF3EC] text-[#173F35] border-[#A8BDA5]'
      : runway?.runway_status.status === 'behind'
        ? 'bg-[#FBF1EB] text-[#9A4E2F] border-[#E5BFA8]'
        : 'bg-[#F5F1E8] text-[#173F35] border-[#E0D9CA]'

  return (
    <div className="space-y-8">
      {/* Unified Welcome Header */}
      <section className="rounded-3xl border border-[#E0D9CA] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#C47C5A]">
              {campus.name} • LastCall – Campus Edition
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#142620] sm:text-4xl">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[#4C5F58]">
              Good food. Better prices. Less waste. Manage your food budget and rescue campus meals from one place.
            </p>
          </div>
          {runway && (
            <div className={`inline-flex items-center gap-2 self-start rounded-full border px-3.5 py-1.5 text-xs font-bold ${statusTone}`}>
              <TrendingUp className="h-3.5 w-3.5" />
              Day {runway.day_of_month}/{runway.days_in_month} • {runway.runway_status.label}
            </div>
          )}
        </div>

        {/* Two EQUALLY Prominent Primary Module Cards */}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {/* Module A: LastCall Marketplace */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E0D9CA] bg-[#FBF1EB] p-6 transition hover:border-[#C47C5A]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C47C5A] text-white">
                  <Compass className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#9A4E2F] border border-[#E5BFA8]">
                  Module 1
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#142620]">
                LastCall Marketplace
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4C5F58]">
                Discover affordable surplus meals near your campus. Reserve before closing time, pay at checkout, and collect with a QR Pickup Pass.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#E5BFA8]/60">
              <span className="text-xs font-semibold text-[#9A4E2F]">
                {runway ? `${runway.budget_friendly_meals.filter((m) => m.fits_daily_allowance).length} meals fit today’s budget` : 'Live surplus drops'}
              </span>
              <Button
                variant="accent"
                onClick={() => onNavigate('discover')}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Marketplace
              </Button>
            </div>
          </div>

          {/* Module B: Food Runway */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C7D6C4] bg-[#EEF3EC] p-6 transition hover:border-[#173F35]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173F35] text-white">
                  <Wallet className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#173F35] border border-[#A8BDA5]">
                  Module 2
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#142620]">
                Food Runway
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4C5F58]">
                Plan your meals, manage your food budget and stay on track throughout the month with daily allowance tracking and smart insights.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#A8BDA5]/60">
              <span className="text-xs font-semibold text-[#173F35]">
                {runway ? `${formatINR(runway.daily_allowance)}/day allowance • ${runway.days_left}d left` : 'Monthly food budget'}
              </span>
              <Button
                variant="primary"
                onClick={() => onNavigate('runway')}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Open Food Runway
              </Button>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading || !runway ? (
        <LoadingState label="Syncing budget and marketplace..." />
      ) : (
        <>
          {/* Shared Monthly Budget Snapshot */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#72827B]">
                Monthly Food Budget
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#142620] tabular-nums">
                {formatINR(runway.monthly_budget)}
              </p>
              <p className="mt-1 text-xs text-[#4C5F58]">
                {runway.days_left} days left in cycle
              </p>
            </Card>
            <Card>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#72827B]">
                Amount Spent
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#C47C5A] tabular-nums">
                {formatINR(runway.spent_so_far)}
              </p>
              <p className="mt-1 text-xs text-[#4C5F58]">
                {runway.spent_percent}% used ({formatINR(runway.lastcall_spent)} via LastCall)
              </p>
            </Card>
            <Card>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#72827B]">
                Remaining Balance
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#173F35] tabular-nums">
                {formatINR(runway.remaining_budget)}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EDE8DC]">
                <div
                  className="h-full rounded-full bg-[#173F35] transition-all"
                  style={{ width: `${Math.max(4, 100 - runway.spent_percent)}%` }}
                />
              </div>
            </Card>
            <Card>
              <div className="flex items-start justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#72827B]">
                  Daily Allowance
                </p>
                <PiggyBank className="h-4 w-4 text-[#173F35]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#173F35] tabular-nums">
                {formatINR(runway.daily_allowance)}
                <span className="text-sm font-medium text-[#72827B]">/day</span>
              </p>
              <p className="mt-1 text-xs text-[#4C5F58]">
                Treat Fund: <strong className="text-[#173F35]">{formatINR(runway.treat_fund)}</strong>
              </p>
            </Card>
          </section>

          {/* Budget-Friendly LastCall Recommendations (Food Runway → LastCall) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#173F35]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C47C5A]" />
                  Connected to your {formatINR(runway.daily_allowance)}/day allowance
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#142620] sm:text-2xl">
                  Budget-Friendly LastCall Recommendations
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('discover')}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                See all meals
              </Button>
            </div>

            {runway.budget_friendly_meals.length === 0 ? (
              <EmptyState
                icon={<ShoppingBag className="h-6 w-6" />}
                title="No active LastCall meals match your preference right now"
                description="Update your dietary filter or browse the full marketplace."
                actionLabel="Open Marketplace"
                onAction={() => onNavigate('discover')}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {runway.budget_friendly_meals.slice(0, 4).map((meal) => (
                  <button
                    key={meal.id}
                    onClick={() => setSelectedListingId(meal.id)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E0D9CA] bg-white text-left transition hover:border-[#173F35] hover:shadow-md cursor-pointer"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE8DC]">
                      <FoodImage
                        src={meal.image_url || HERO_FOOD_IMAGE}
                        alt={meal.title}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span
                        className={`absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          meal.fits_daily_allowance
                            ? 'bg-[#173F35] text-white'
                            : 'bg-[#FBF1EB] text-[#9A4E2F] border border-[#E5BFA8]'
                        }`}
                      >
                        {meal.budget_badge}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                      <p className="truncate text-[11px] font-semibold text-[#72827B]">
                        {meal.restaurant_name}
                      </p>
                      <div className="mt-1 flex items-start gap-1.5">
                        <div className="mt-0.5">
                          <VegBadge isVeg={meal.is_veg} />
                        </div>
                        <p className="line-clamp-2 font-display text-sm font-bold leading-snug text-[#142620]">
                          {meal.title}
                        </p>
                      </div>
                      <div className="mt-auto flex items-baseline justify-between border-t border-[#EFECE4] pt-2.5 mt-3 tabular-nums">
                        <div>
                          <span className="font-display text-base font-extrabold text-[#173F35]">
                            {formatINR(meal.discounted_price)}
                          </span>
                          <span className="ml-1.5 text-xs text-[#72827B] line-through">
                            {formatINR(meal.original_price)}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-[#C47C5A]">
                          {meal.discount_percent}% off
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Bottom Split: Recent Orders + Upcoming Meal Plans */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#142620]">
                  Recent Reservations
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('reservations')}
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  My Reservations
                </Button>
              </div>
              {recentOrders.length === 0 ? (
                <EmptyState
                  title="No reservations yet"
                  description="Reserve a meal from LastCall Marketplace to see it here."
                />
              ) : (
                <div className="divide-y divide-[#EFECE4]">
                  {recentOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#142620]">
                          {o.listing_title}
                        </p>
                        <p className="text-xs text-[#72827B]">
                          {o.restaurant_name} • {formatRelativeDate(o.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-xs font-bold text-[#142620] tabular-nums">
                          {formatINR(o.total_amount)}
                        </span>
                        <OrderStatusBadge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#173F35]" />
                  <h2 className="font-display text-base font-bold text-[#142620]">
                    Upcoming Meal Plan
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('runway')}
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Manage Plan
                </Button>
              </div>
              {runway.meal_plan.length === 0 ? (
                <EmptyState
                  title="No meals planned yet"
                  description="Plan Breakfast, Lunch, or Dinner inside Food Runway."
                />
              ) : (
                <div className="divide-y divide-[#EFECE4]">
                  {runway.meal_plan.slice(0, 4).map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <VegBadge isVeg={m.is_veg} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#142620]">
                            {m.meal_name}
                          </p>
                          <p className="text-xs text-[#72827B]">
                            {m.day_label} • {m.slot}
                            {m.restaurant_name ? ` • ${m.restaurant_name}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#173F35] tabular-nums">
                        {formatINR(m.estimated_cost)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {selectedListingId !== null && (
        <MealDetailModal
          listingId={selectedListingId}
          userId={currentUser.id}
          onClose={() => setSelectedListingId(null)}
          onOrderUpdated={() => {
            load()
            onDataChange()
          }}
          notify={notify}
        />
      )}
    </div>
  )
}
