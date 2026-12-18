
import {
  getBookingCart,
  saveBookingCart,
  type BookingCartItem,
} from "../types/bookingCart";

export function addToBookingCart(
  item: Omit<BookingCartItem, "cartId" | "total">,
) {
  const cart = getBookingCart();

  const duplicate = cart.find(
    (entry) => entry.scheduleId === item.scheduleId,
  );

  if (duplicate) {
    throw new Error(
      "This time slot is already in your cart.",
    );
  }

  const newItem: BookingCartItem = {
    ...item,
    cartId: crypto.randomUUID(),
    total: item.unitPrice * item.quantity,
  };

  saveBookingCart([...cart, newItem]);

  return newItem;
}

export function removeFromBookingCart(cartId: string) {
  saveBookingCart(
    getBookingCart().filter((item) => item.cartId !== cartId),
  );
}
