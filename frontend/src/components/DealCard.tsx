import { Clock, MapPin, Star, Sparkles } from 'lucide-react'
import type { Listing } from '../types'
import { formatINR, formatTimeRemaining } from '../lib/format'
import { getFoodImageUrl } from '../lib/foodImages'
import { VegBadge } from './StatusBadge'
import { FoodImage } from './ui/FoodImage'
import { Button } from './ui/Button'

export function DealCard({
  listing,
  onSelect,
  featured = false,
}: {
  listing: Listing
  onSelect: (listing: Listing) => void
  featured?: boolean
}) {
  const { label: timeLabel, urgent } = formatTimeRemaining(listing.expires_at)
  const isSoldOut = listing.status !== 'ACTIVE' || listing.quantity_remaining <= 0
  const imgUrl = listing.image_url || getFoodImageUrl(listing.title, listing.category)

  return (
    <article
      onClick={() => onSelect(listing)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(listing)
        }
      }}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-200 cursor-pointer hover:border-[#A8BDA5] hover:shadow-[0_10px_24px_-14px_rgba(23,63,53,0.18)] focus:outline-none focus:ring-2 focus:ring-[#173F35]/30 ${
        featured ? 'border-[#E8CBB9]' : 'border-[#E0D9CA]'
      }`}
    >
      {/* Food Photography */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE8DC]">
        <FoodImage
          src={imgUrl}
          alt={listing.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Top badges */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-[#173F35] px-2 py-1 text-[11px] font-bold tracking-wide text-[#F5F1E8] tabular-nums">
              {listing.discount_percent}% OFF
            </span>
            {featured && (
              <span className="inline-flex items-center rounded-md bg-[#C47C5A] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Featured
              </span>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold tabular-nums ${
              urgent
                ? 'bg-[#C47C5A] text-white'
                : 'border border-[#E0D9CA] bg-white/95 text-[#142620]'
            }`}
          >
            <Clock className="h-3 w-3" />
            {timeLabel}
          </span>
        </div>

        {/* Bottom overlay tags */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md border border-[#E0D9CA] bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#4B5B54]">
            {listing.category}
          </span>
          {listing.is_surprise_bag && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#E8CBB9] bg-[#FBF1EB] px-2 py-0.5 text-[10px] font-semibold text-[#9A5536]">
              <Sparkles className="h-3 w-3" />
              Surprise Bag
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Restaurant & rating */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-semibold text-[#4B5B54]">
            {listing.restaurant_name}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#142620] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#173F35] text-[#173F35]" />
            {listing.restaurant_rating.toFixed(1)}
          </span>
        </div>

        {/* Location line */}
        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#6B7B73]">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {listing.restaurant_zone} • {listing.restaurant_walk_minutes} min walk
          </span>
        </p>

        {/* Title & Veg indicator */}
        <div className="mt-2.5 flex items-start gap-2">
          <div className="mt-[3px]">
            <VegBadge isVeg={listing.is_veg} />
          </div>
          <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-snug text-[#142620]">
            {listing.title}
          </h3>
        </div>

        {/* Collection window pill */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#F5F1E8] border border-[#E6DFD1] px-2 py-0.5 text-[#4B5B54]">
            <Clock className="h-3 w-3 text-[#C47C5A]" />
            Pickup {listing.pickup_start}–{listing.pickup_end}
          </span>
          {listing.is_available_now && !isSoldOut && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF3EC] px-2 py-0.5 text-[#173F35] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#173F35]" />
              Available now
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-end justify-between border-t border-[#E6DFD1] pt-3.5 mt-4">
          <div>
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-lg font-bold text-[#142620]">
                {formatINR(listing.discounted_price)}
              </span>
              <span className="text-xs font-medium text-[#6B7B73] line-through">
                {formatINR(listing.original_price)}
              </span>
            </div>
            <p
              className={`text-[11px] font-semibold ${
                isSoldOut
                  ? 'text-[#6B7B73]'
                  : listing.quantity_remaining <= 3
                    ? 'text-[#A3422E]'
                    : 'text-[#4B5B54]'
              }`}
            >
              {isSoldOut
                ? 'Sold out'
                : `${listing.quantity_remaining} left`}
            </p>
          </div>
          <Button
            size="sm"
            variant={isSoldOut ? 'outline' : 'accent'}
            disabled={isSoldOut}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(listing)
            }}
          >
            {isSoldOut ? 'Sold Out' : 'Reserve Meal'}
          </Button>
        </div>
      </div>
    </article>
  )
}
