/** Move the item at `from` to position `to` (both clamped). Returns a new array. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || from >= items.length) return items
  const t = Math.min(items.length - 1, Math.max(0, to))
  if (t === from) return items
  const out = items.slice()
  const [x] = out.splice(from, 1)
  out.splice(t, 0, x)
  return out
}
