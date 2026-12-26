import type { Shop } from "../types"
import { toLatinDigits } from "./digits"

export function hasText(value: string | undefined): value is string {
  return value !== undefined && value.trim() !== ""
}

export function telHref(phone: string): string {
  const latin = toLatinDigits(phone).trim()
  const digits = latin.replace(/[^0-9]/g, "")
  return `tel:${latin.startsWith("+") ? "+" : ""}${digits}`
}

export function scheduleLines(shop: Shop): string[] {
  const lines = (shop.schedule ?? [])
    .filter((entry) => hasText(entry.days) && hasText(entry.time))
    .map((entry) => `${entry.days.trim()}: ${entry.time.trim()}`)
  if (lines.length > 0 || shop.hours === undefined) return lines
  const { open, close } = shop.hours
  if (!hasText(open) || !hasText(close)) return []
  return [`هر روز: ${open.trim()} تا ${close.trim()}`]
}
