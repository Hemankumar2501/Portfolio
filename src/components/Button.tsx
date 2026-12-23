import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

type Variant =
  | 'white-on-cobalt'
  | 'pupil-on-iris'
  | 'iris-on-pupil'
  | 'outline-on-pupil'
  | 'pupil-on-white'

const VARIANT_CLASSES: Record<Variant, string> = {
  'white-on-cobalt': 'focus-visible:outline-iris',
  'pupil-on-iris': 'btn-pill-dark focus-visible:outline-pupil',
  'iris-on-pupil': 'btn-pill-iris btn-pill-on-dark focus-visible:outline-iris',
  'outline-on-pupil': 'btn-pill-on-dark focus-visible:outline-iris',
  'pupil-on-white': 'btn-pill-dark focus-visible:outline-cobalt',
}

const BASE_CLASSES = 'btn-pill px-6 min-h-[44px] text-[15px]'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
}

export function Button({
  variant = 'white-on-cobalt',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant
}

export function LinkButton({
  variant = 'white-on-cobalt',
  className = '',
  ...props
}: LinkButtonProps) {
  return (
    <a
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
