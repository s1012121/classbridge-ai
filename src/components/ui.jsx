import { avatarColor } from '../content'

export function Avatar({ student, size = 'md' }) {
  const dimension = size === 'sm' ? 'h-9 w-9 text-sm' : 'h-11 w-11 text-base'
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${dimension}`}
      style={{ backgroundColor: avatarColor(student.id) }}
      aria-hidden="true"
    >
      {student.en.slice(0, 1)}
    </span>
  )
}

export function StatusPill({ meta }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${meta.chip}`}>
      {meta.label}
    </span>
  )
}

export function Card({ children, className = '' }) {
  return (
    <section className={`rounded-3xl border border-[#E6DFD4] shadow-[0_1px_2px_rgba(60,42,20,0.04)] ${className}`}>
      {children}
    </section>
  )
}
