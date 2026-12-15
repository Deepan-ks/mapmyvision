import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger'

const styles: Record<Variant, string> = {
  primary: 'bg-cobalt text-white hover:bg-cobalt-deep disabled:bg-mist disabled:text-slate',
  secondary: 'bg-print text-ink border border-mist hover:border-ink disabled:text-slate disabled:opacity-60',
  quiet: 'bg-transparent text-ink hover:bg-ink/5 disabled:opacity-40',
  danger: 'bg-danger text-white hover:opacity-90 disabled:opacity-50',
}

/** 48px minimum height: comfortable for thumbs. */
export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...rest} className={`press inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-semibold ${styles[variant]} ${className}`} />
}

export function IconButton({ label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button {...rest} aria-label={label} className={`press inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-ink/10 disabled:opacity-30 ${className}`} />
}
