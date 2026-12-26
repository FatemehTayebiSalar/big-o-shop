type SavingsNoteProps = {
  amount: number
}

export default function SavingsNote({ amount }: SavingsNoteProps) {
  if (amount <= 0) return null
  return <p className="savings-note">سود شما از این خرید: {amount.toLocaleString("fa-IR")} تومان</p>
}
