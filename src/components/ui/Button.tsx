import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Tooltip } from './Tooltip'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'soft' | 'ghost' | 'danger'
  small?: boolean
  icon?: ReactNode
}
export const Button = ({ variant = 'soft', small, icon, className = '', children, type = 'button', ...rest }: ButtonProps) => (
  <button type={type} className={`btn btn--${variant} ${small ? 'btn--sm' : ''} ${className}`} {...rest}>
    {icon}
    {children}
  </button>
)

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  look?: 'default' | 'plain' | 'solid'
  small?: boolean
  tip?: 'above' | 'below' | 'end' | 'none'
}
export function IconButton({ label, look = 'default', small, tip = 'above', className = '', children, type = 'button', ...rest }: IconButtonProps) {
  const button = (
    <button type={type} aria-label={label} className={`icon-btn ${look !== 'default' ? `icon-btn--${look}` : ''} ${small ? 'icon-btn--sm' : ''} ${className}`} {...rest}>
      {children}
    </button>
  )
  return tip === 'none' ? button : <Tooltip text={label} place={tip}>{button}</Tooltip>
}
