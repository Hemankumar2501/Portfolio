import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

type Variant =
  | 'white-on-cobalt'
  | 'pupil-on-iris'
  | 'iris-on-pupil'
  | 'outline-on-pupil'
  | 'pupil-on-white'

const VARIANT_CLASSES: Record<Variant, string> = {
  'white-on-cobalt':
    'bg-white text-cobalt hover:bg-iris hover:text-pupil focus-visible:outline-iris',
  'pupil-on-iris':
    'bg-pupil text-iris hover:bg-white hover:text-pupil focus-visible:outline-pupil',
  'iris-on-pupil':
    'bg-iris text-pupil hover:bg-white hover:text-pupil focus-visible:outline-iris',
  'outline-on-pupil':
    'bg-transparent text-white border border-white/35 hover:border-iris hover:text-iris focus-visible:outline-iris',
  'pupil-on-white':
    'bg-pupil text-white hover:bg-cobalt hover:text-white focus-visible:outline-cobalt',
}

const BASE_CLASSES =
  'inline-flex items-center justify-center rounded-[14px] px-6 min-h-[44px] text-[16px] font-medium transition-[background-color,color,border-color,transform] duration-[150ms] ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.98] cursor-pointer whitespace-nowrap'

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
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} no-underline ${className}`}
      {...props}
    />
  )
}
