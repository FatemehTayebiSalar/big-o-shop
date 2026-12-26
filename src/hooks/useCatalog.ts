import { useEffect } from "react"
import { create } from "zustand"
import { loadShopState } from "../api/loadState"
import type { Catalog, LoadState } from "../types"

type CatalogResult = {
  state: LoadState<Catalog>
  retry: () => void
}

type CatalogState = {
  state: LoadState<Catalog>
  requested: boolean
  load: () => void
  retry: () => void
}

const useCatalogStore = create<CatalogState>()((set, get) => ({
  state: { status: "loading" },
  requested: false,
  load: () => {
    if (get().requested) return
    set({ requested: true })
    loadShopState().then((next) => set({ state: next }))
  },
  retry: () => {
    if (get().state.status !== "error") return
    set({ state: { status: "loading" }, requested: false })
    get().load()
  },
}))

export function useCatalog(): CatalogResult {
  const state = useCatalogStore((s) => s.state)
  const load = useCatalogStore((s) => s.load)
  const retry = useCatalogStore((s) => s.retry)

  useEffect(() => {
    load()
  }, [load])

  return { state, retry }
}
