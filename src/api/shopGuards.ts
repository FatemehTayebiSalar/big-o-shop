import type { CartItem, Shop, ShopSchedule} from "../types";
import { isRecord } from "./guards";

function isOptionalString(x: unknown): boolean {
    return x === undefined || typeof x === 'string';
}

function isHours(x: unknown): boolean {
    return x === undefined || (isRecord(x) && typeof x.open === 'string' && typeof x.close === 'string');
}

export function isShopSchedule(x: unknown): x is ShopSchedule {
    return isRecord(x) && typeof x.days === 'string' && typeof x.time === 'string';
}

// Check if the input is a correct form of a shop or not
export function isShop(x: unknown): x is Shop {
    return (
        isRecord(x) &&
        isOptionalString(x.name) &&
        isOptionalString(x.slogan) &&
        isOptionalString(x.owner) &&
        isOptionalString(x.city) &&
        isOptionalString(x.phone) &&
        isOptionalString(x.notice) &&
        isOptionalString(x.about) &&
        isOptionalString(x.address) &&
        isHours(x.hours) &&
        (x.schedule === undefined || Array.isArray(x.schedule)) &&
        typeof x.deliveryFee === 'number' &&
        typeof x.freeDeliveryOver === 'number' &&
        typeof x.currency === 'string'
    )
}

// Check if the input is a correct form of a cart item or not
// qty must be a positive integer, so a damaged localStorage value is dropped
export function isCartItem(x: unknown): x is CartItem {
  return (
    isRecord(x) &&
    typeof x.id === 'number' &&
    typeof x.name === 'string' && 
    typeof x.price === 'number' && 
    typeof x.qty === 'number' &&
    Number.isInteger(x.qty) &&
    x.qty > 0
  )
}

