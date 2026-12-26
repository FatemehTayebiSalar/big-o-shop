import { useState } from "react"
import { validateCheckout } from "../checkout/validateCheckout"
import type { CheckoutErrors, CheckoutField, CheckoutValues } from "../types"

type CheckoutFormProps = {
  onConfirm: (values: CheckoutValues) => void
}

type FieldErrorProps = {
  field: CheckoutField
  message: string | undefined
}

const FIELDS: CheckoutField[] = ["name", "mobile", "address"]
const EMPTY: CheckoutValues = { name: "", mobile: "", address: "" }
const MOBILE_HINT_ID = "checkout-mobile-hint"

function fieldId(field: CheckoutField): string {
  return `checkout-${field}`
}

function FieldError({ field, message }: FieldErrorProps) {
  if (message === undefined) return null
  return <p id={`${fieldId(field)}-error`} className="checkout-error">{message}</p>
}

export default function CheckoutForm({ onConfirm }: CheckoutFormProps) {
  const [values, setValues] = useState<CheckoutValues>(EMPTY)
  const [errors, setErrors] = useState<CheckoutErrors>({})

  function fieldProps(field: CheckoutField, hintId?: string) {
    const error = errors[field]
    const describedBy = [hintId, error === undefined ? undefined : `${fieldId(field)}-error`]
      .filter((id) => id !== undefined)
      .join(" ")
    return {
      id: fieldId(field),
      name: field,
      value: values[field],
      "aria-invalid": error !== undefined,
      "aria-describedby": describedBy === "" ? undefined : describedBy,
      onChange: (event: { target: { value: string } }) => setValues({ ...values, [field]: event.target.value }),
    }
  }

  return (
    <form
      className="checkout-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const found = validateCheckout(values)
        setErrors(found)
        const first = FIELDS.find((field) => found[field] !== undefined)
        if (first !== undefined) {
          document.getElementById(fieldId(first))?.focus()
          return
        }
        onConfirm(values)
      }}
    >
      <h3>اطلاعات ارسال</h3>
      <div className="checkout-field">
        <label htmlFor={fieldId("name")}>نام و نام خانوادگی</label>
        <input type="text" autoComplete="name" {...fieldProps("name")} />
        <FieldError field="name" message={errors.name} />
      </div>
      <div className="checkout-field">
        <label htmlFor={fieldId("mobile")}>شماره موبایل</label>
        <input type="tel" inputMode="tel" autoComplete="tel" dir="ltr" {...fieldProps("mobile", MOBILE_HINT_ID)} />
        <p id={MOBILE_HINT_ID} className="checkout-hint">مثلاً ۰۹۱۲۳۴۵۶۷۸۹</p>
        <FieldError field="mobile" message={errors.mobile} />
      </div>
      <div className="checkout-field checkout-field-wide">
        <label htmlFor={fieldId("address")}>نشانی</label>
        <textarea autoComplete="street-address" rows={3} {...fieldProps("address")} />
        <FieldError field="address" message={errors.address} />
      </div>
      <button type="submit" className="add-button checkout-submit">ثبت سفارش</button>
    </form>
  )
}
