export function makeOrderNumber(time: number, random: number): string {
  const tail = Math.floor(random * 900) + 100
  return `BO-${String(time).slice(-6)}${tail}`
}
