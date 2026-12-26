import { toLatinDigits } from "../catalog/digits"
import type { CheckoutErrors, CheckoutValues } from "../types"

export function normalizeMobile(mobile: string): string {
  return toLatinDigits(mobile).replace(/[\s-]/g, "")
}

export function validateCheckout(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {}
  if (values.name.trim().length < 2) {
    errors.name = "نام باید دست‌کم ۲ حرف باشد."
  }
  if (!/^09[0-9]{9}$/.test(normalizeMobile(values.mobile))) {
    errors.mobile = "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد."
  }
  if (values.address.trim().length < 10) {
    errors.address = "نشانی باید دست‌کم ۱۰ حرف باشد."
  }
  return errors
}
