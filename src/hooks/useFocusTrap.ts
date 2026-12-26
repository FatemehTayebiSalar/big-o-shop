import { useEffect } from "react"
import type { RefObject } from "react"

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])"

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
}

export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const current = ref.current
    if (!active || current === null) return
    const container: HTMLElement = current
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    focusables(container)[0]?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Tab") return
      const items = focusables(container)
      const first = items[0]
      const last = items[items.length - 1]
      if (first === undefined || last === undefined) {
        event.preventDefault()
        return
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    container.addEventListener("keydown", handleKeyDown)
    return () => {
      container.removeEventListener("keydown", handleKeyDown)
      opener?.focus()
    }
  }, [ref, active])
}
