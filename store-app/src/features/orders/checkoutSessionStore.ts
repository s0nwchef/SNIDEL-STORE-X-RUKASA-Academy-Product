import { create } from "zustand";
import type { Order, PaymentSession } from "@/types/api";

interface CheckoutSessionState {
  lastPlacedOrder: Order | null;
  paymentSession: PaymentSession | null;
  guestContact: string | null;
  lookedUpGuestOrder: Order | null;
  setPlacedOrderSession: (payload: {
    order: Order;
    payment: PaymentSession;
    guestContact?: string | null;
  }) => void;
  updateLastPlacedOrder: (order: Order) => void;
  setLookedUpGuestOrder: (order: Order | null, contact?: string | null) => void;
  clearCheckoutSession: () => void;
}

export const useCheckoutSessionStore = create<CheckoutSessionState>((set) => ({
  lastPlacedOrder: null,
  paymentSession: null,
  guestContact: null,
  lookedUpGuestOrder: null,
  setPlacedOrderSession: ({ order, payment, guestContact }) =>
    set({
      lastPlacedOrder: order,
      paymentSession: payment,
      guestContact: guestContact ?? null,
    }),
  updateLastPlacedOrder: (order) => set({ lastPlacedOrder: order }),
  setLookedUpGuestOrder: (order, contact) =>
    set((state) => ({
      lookedUpGuestOrder: order,
      guestContact: contact !== undefined ? contact : state.guestContact,
    })),
  clearCheckoutSession: () =>
    set({
      lastPlacedOrder: null,
      paymentSession: null,
      guestContact: null,
      lookedUpGuestOrder: null,
    }),
}));
