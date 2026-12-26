import { create } from "zustand"

type CartPanelState = {
  open: boolean
  openPanel: () => void
  closePanel: () => void
}

export const useCartPanelStore = create<CartPanelState>()((set) => ({
  open: false,
  openPanel: () => set({ open: true }),
  closePanel: () => set({ open: false }),
}))
