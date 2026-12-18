export interface BookingCartItem {
  cartId: string;
  offeringId: string;
  offeringName: string;
  deityName: string;
  scheduleId: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  quantity: number;
  unitPrice: number;
  total: number;
  available: number;
}

export const CART_STORAGE_KEY = "ayyappa-booking-cart";

export function getBookingCart(): BookingCartItem[] {
  try {
    return JSON.parse(
      localStorage.getItem(CART_STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

export function saveBookingCart(items: BookingCartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}