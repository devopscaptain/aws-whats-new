import { monogram, serviceGradient } from '../utils/serviceStyle'

interface ServiceIconProps {
  name: string | undefined
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'h-6 w-6 rounded-md text-[9px]',
  md: 'h-11 w-11 rounded-xl text-[13px]',
  lg: 'h-14 w-14 rounded-2xl text-base',
}

export function ServiceIcon({ name, size = 'md' }: ServiceIconProps) {
  const label = name ?? 'AWS'
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center font-display font-bold tracking-tight text-[#040714] shadow-lg shadow-black/20 ${SIZES[size]}`}
      style={{ background: name ? serviceGradient(name) : 'linear-gradient(135deg, #cbd5e1, #94a3c4)' }}
    >
      {monogram(label)}
    </span>
  )
}
