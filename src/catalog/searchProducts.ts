import type { Category, Product } from "../types"

export function normalizeText(text: string): string {
  return text
    .replace(/\u200c/g, " ")
    .replace(/\u064a/g, "\u06cc")
    .replace(/\u0643/g, "\u06a9")
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

export function toSearchQuery(value: unknown): string {
  if (typeof value === "string") return value
  if (typeof value === "number") return String(value)
  return ""
}

function toWords(text: string): string[] {
  return normalizeText(text).split(" ").filter((word) => word !== "")
}

export function searchProducts(products: Product[], categories: Category[], query: string): Product[] {
  const words = toWords(query)
  if (words.length === 0) return []
  return products.filter((product) => {
    const category = categories.find((item) => item.id === product.categoryId)
    const nameWords = toWords(product.name)
    const categoryWords = category === undefined ? [] : toWords(category.name)
    return words.every(
      (word) => nameWords.some((nameWord) => nameWord.startsWith(word)) || categoryWords.includes(word),
    )
  })
}
