import { useGuestCartStore } from "@/features/cart";
import { generateIdempotencyKey } from "@/lib/idempotency";
import { getOrderStatusMeta, getPaymentStatusMeta } from "./orderLabels";

describe("Orders, Idempotency & Guest Cart", () => {
  beforeEach(() => {
    useGuestCartStore.getState().clear();
  });

  it("generates distinct RFC 4122 UUIDv4 idempotency keys", () => {
    const k1 = generateIdempotencyKey();
    const k2 = generateIdempotencyKey();
    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(k1).toMatch(uuidV4Regex);
    expect(k2).toMatch(uuidV4Regex);
    expect(k1).not.toBe(k2);
  });

  it("maps order and payment statuses to Vietnamese labels", () => {
    expect(getOrderStatusMeta("PENDING").label).toBe("Chờ xác nhận");
    expect(getOrderStatusMeta("SHIPPING").label).toBe("Đang giao");
    expect(getOrderStatusMeta("COMPLETED").label).toBe("Hoàn tất");
    expect(getPaymentStatusMeta("UNPAID").label).toBe("Chưa thanh toán");
    expect(getPaymentStatusMeta("PAID").label).toBe("Đã thanh toán");
  });

  it("accumulates guest cart items respecting availableStock and max 20", () => {
    const store = useGuestCartStore.getState();
    store.addItem({
      variantId: 201,
      productId: 2,
      productName: "Ribbon Tweed Mini Dress",
      productSlug: "ribbon-tweed-mini-dress",
      sku: "SN-1023-RTD-BLS-S",
      colorName: "Blush",
      colorHex: "#EBC8CF",
      size: "S",
      unitPrice: 2890000,
      quantity: 2,
      availableStock: 3,
    });
    store.addItem({
      variantId: 201,
      productId: 2,
      productName: "Ribbon Tweed Mini Dress",
      productSlug: "ribbon-tweed-mini-dress",
      sku: "SN-1023-RTD-BLS-S",
      colorName: "Blush",
      colorHex: "#EBC8CF",
      size: "S",
      unitPrice: 2890000,
      quantity: 5,
      availableStock: 3,
    });

    expect(useGuestCartStore.getState().items).toHaveLength(1);
    expect(useGuestCartStore.getState().items[0].quantity).toBe(3);

    useGuestCartStore.getState().updateQuantity(201, 0);
    expect(useGuestCartStore.getState().items[0].quantity).toBe(1);

    useGuestCartStore.getState().removeItem(201);
    expect(useGuestCartStore.getState().items).toHaveLength(0);
  });
});
