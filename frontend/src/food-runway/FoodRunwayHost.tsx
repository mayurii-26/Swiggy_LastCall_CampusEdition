import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import OriginalFoodRunwayApp from './App.jsx'
import './runway.css'

interface FoodRunwayHostProps {
  onBack: () => void
}

/**
 * Mounts the original standalone Food Runway application intact,
 * preserving its exact UI, styling, components, onboarding, navigation,
 * calculations, animations, and localStorage state persistence.
 *
 * Styles are scoped inside `.food-runway-root` via `runway.css` so
 * neither application's design system interferes with the other.
 */
export function FoodRunwayHost({ onBack }: FoodRunwayHostProps) {
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Runway — Your AI Food Budget Copilot'
    return () => {
      document.title = prevTitle
    }
  }, [])

  return (
    <div className="food-runway-root">
      <OriginalFoodRunwayApp />

      {/* Non-intrusive return navigation back to unified LastCall Student Dashboard */}
      <button
        type="button"
        onClick={onBack}
        className="fixed bottom-20 md:bottom-6 left-3 md:left-6 z-50 inline-flex items-center gap-1.5 rounded-full bg-[#1B1B1F] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] border border-white/15 transition-all hover:bg-[#2D2D35] hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        aria-label="Back to LastCall Dashboard"
        title="Return to LastCall – Campus Edition (your Food Runway progress is saved)"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
        <span>Back to LastCall</span>
      </button>
    </div>
  )
}
