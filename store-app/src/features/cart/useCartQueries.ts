import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type {
  AddCartItemRequest,
  Cart,
  UpdateCartItemRequest,
} from "@/types/api";
import { cartApi } from "./cartApi";
import { useGuestCartStore } from "./guestCartStore";

export const CART_QUERY_KEYS = {
  cart: ["cart"] as const,
};

const EMPTY_CART: Cart = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
};

export function useCartQuery(enabled: boolean) {
  return useQuery({
    queryKey: CART_QUERY_KEYS.cart,
    queryFn: () => cartApi.getCart(),
    enabled,
  });
}

export function useAddCartItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AddCartItemRequest) => cartApi.addCartItem(body),
    onSuccess: (cart) => {
      qc.setQueryData(CART_QUERY_KEYS.cart, cart);
    },
  });
}

export function useUpdateCartItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, body }: { itemId: number; body: UpdateCartItemRequest }) =>
      cartApi.updateCartItem(itemId, body),
    onSuccess: (cart) => {
      qc.setQueryData(CART_QUERY_KEYS.cart, cart);
    },
  });
}

export function useRemoveCartItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (itemId: number) => cartApi.removeCartItem(itemId),
    onSuccess: (cart) => {
      qc.setQueryData(CART_QUERY_KEYS.cart, cart);
    },
  });
}

export function useClearCartMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      qc.setQueryData(CART_QUERY_KEYS.cart, EMPTY_CART);
    },
  });
}

export async function syncGuestCartToServer(): Promise<void> {
  const guestItems = useGuestCartStore.getState().items;
  if (guestItems.length === 0) {
    return;
  }

  for (const item of guestItems) {
    try {
      await cartApi.addCartItem({
        variantId: item.variantId,
        quantity: item.quantity,
      });
    } catch {
      // Bỏ qua item hết hàng / vượt tồn kho để không chặn quá trình đăng nhập.
    }
  }

  useGuestCartStore.getState().clear();
  await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEYS.cart });
}
