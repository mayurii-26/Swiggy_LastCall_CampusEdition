import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#173F35] text-[#F5F1E8] hover:bg-[#113028] active:bg-[#0C241E] border border-transparent shadow-[0_1px_2px_rgba(23,63,53,0.22)]',
  accent:
    'bg-[#C47C5A] text-white hover:bg-[#AE6848] active:bg-[#99593B] border border-transparent shadow-[0_1px_2px_rgba(196,124,90,0.28)]',
  secondary:
    'bg-[#142620] text-[#F5F1E8] hover:bg-[#1F3A31] border border-transparent',
  outline:
    'bg-white text-[#142620] border border-[#E0D9CA] hover:bg-[#F5F1E8] hover:border-[#A8BDA5]',
  ghost:
    'bg-transparent text-[#4B5B54] border border-transparent hover:bg-[#EDE8DC] hover:text-[#142620]',
  danger:
    'bg-white text-[#A3422E] border border-[#E6C5BA] hover:bg-[#FBF1EB]',
  success:
    'bg-[#173F35] text-[#F5F1E8] hover:bg-[#113028] border border-transparent',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-9.5 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
}

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  )
}
