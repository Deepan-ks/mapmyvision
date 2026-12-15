import type { SVGProps } from 'react'

const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const ChevronLeft = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M15 18l-6-6 6-6" /></svg>
export const ChevronRight = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M9 18l6-6-6-6" /></svg>
export const Plus = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
export const Close = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const Check = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
export const Download = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
export const Warn = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M12 4l9 16H3L12 4zM12 10v4M12 17.5v.01" /></svg>
export const Eye = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
