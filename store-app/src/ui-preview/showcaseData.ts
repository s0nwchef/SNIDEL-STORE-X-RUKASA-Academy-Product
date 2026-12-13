/**
 * UI-ONLY SHOWCASE DATA — Dữ liệu tĩnh trưng bày giao diện thuần UI.
 * Sẽ được thay thế hoàn toàn bằng API thật ở các Slice 1 → 5.
 */

import { SHOWCASE_IMAGES, type ShowcaseImageSource } from "./showcaseImages";

export interface ShowcaseVariant {
  id: number;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

export interface ShowcaseProduct {
  id: number;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  editionCode: "1023" | "1201";
  editLabel: "ASA_EDIT" | "RUKA_EDIT" | "DUO_EDIT";
  editDisplay: string;
  basePrice: number;
  compareAtPrice?: number;
  rating: string;
  reviewCount: number;
  inStock: boolean;
  material: string;
  artworkTone: "ivory" | "blush" | "lavender" | "sky";
  image: ShowcaseImageSource;
  gallery: ShowcaseImageSource[];
  variants: ShowcaseVariant[];
}

export interface ShowcaseCategory {
  id: number;
  slug: string;
  name: string;
  count: number;
  tone: "blush" | "lavender" | "sky" | "mint";
  image: ShowcaseImageSource;
}

export interface ShowcaseOrder {
  orderCode: string;
  createdAtUtc: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "COMPLETED" | "CANCELLED";
  statusLabel: string;
  paymentMethod: "COD" | "SEPAY";
  paymentStatusLabel: string;
  carrier: string;
  trackingCode: string;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  items: {
    productName: string;
    colorName: string;
    size: string;
    quantity: number;
    unitPrice: number;
    artworkTone: "ivory" | "blush" | "lavender" | "sky";
    image: ShowcaseImageSource;
  }[];
  timeline: {
    time: string;
    label: string;
    active?: boolean;
  }[];
}

export interface ShowcaseAddress {
  id: number;
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  streetLine: string;
  isDefault: boolean;
}

export interface ShowcaseNotification {
  id: number;
  group: "today" | "earlier";
  title: string;
  message: string;
  timeAgo: string;
  unread: boolean;
  orderCode?: string;
}

export interface ShowcaseAmbassadorLook {
  id: string;
  editionCode: "1023" | "1201";
  museTag: "ASA'S PICK" | "RUKA'S PICK" | "ASA × RUKA DUO";
  title: string;
  subtitle: string;
  productSlug: string;
  image: ShowcaseImageSource;
}

export const SHOWCASE_CATEGORIES: ShowcaseCategory[] = [
  { id: 1, slug: "outerwear", name: "Áo khoác", count: 8, tone: "blush", image: SHOWCASE_IMAGES.catOuterwear },
  { id: 2, slug: "knitwear", name: "Đồ len", count: 6, tone: "lavender", image: SHOWCASE_IMAGES.catKnitwear },
  { id: 3, slug: "dresses", name: "Váy liền", count: 10, tone: "sky", image: SHOWCASE_IMAGES.catDresses },
  { id: 4, slug: "skirts", name: "Chân váy", count: 5, tone: "mint", image: SHOWCASE_IMAGES.catSkirts },
];

export const SHOWCASE_PRODUCTS: ShowcaseProduct[] = [
  {
    id: 1,
    slug: "napoleon-gobelin-duo",
    name: "Napoleon Gobelin Duo",
    categorySlug: "outerwear",
    categoryName: "Áo khoác",
    editionCode: "1023",
    editLabel: "DUO_EDIT",
    editDisplay: "1023 · DUO EDIT",
    basePrice: 3490000,
    compareAtPrice: 3890000,
    rating: "4.9",
    reviewCount: 142,
    inStock: true,
    material: "Dệt jacquard Gobelin cao cấp, phom dáng Street × Formal cổ điển, lót lụa mịn.",
    artworkTone: "ivory",
    image: SHOWCASE_IMAGES.prodNapoleon1,
    gallery: [
      SHOWCASE_IMAGES.prodNapoleon1,
      SHOWCASE_IMAGES.prodNapoleon2,
      SHOWCASE_IMAGES.catOuterwear,
    ],
    variants: [
      { id: 101, colorName: "Ivory", colorHex: "#FAF7F2", size: "S", price: 3490000, compareAtPrice: 3890000, stock: 9 },
      { id: 102, colorName: "Mocha", colorHex: "#7A6658", size: "M", price: 3490000, compareAtPrice: 3890000, stock: 6 },
      { id: 103, colorName: "Charcoal", colorHex: "#1F1B1A", size: "L", price: 3490000, compareAtPrice: 3890000, stock: 0 },
    ],
  },
  {
    id: 2,
    slug: "ribbon-tweed-mini-dress",
    name: "Ribbon Tweed Mini Dress",
    categorySlug: "dresses",
    categoryName: "Váy liền",
    editionCode: "1023",
    editLabel: "ASA_EDIT",
    editDisplay: "1023 · ASA EDIT",
    basePrice: 2890000,
    compareAtPrice: 3290000,
    rating: "4.9",
    reviewCount: 128,
    inStock: true,
    material: "Chất liệu Tweed dệt nổi ánh nhũ nhẹ, điểm nơ satin thanh lịch đặc trưng của SNIDEL.",
    artworkTone: "blush",
    image: SHOWCASE_IMAGES.prodRibbon1,
    gallery: [
      SHOWCASE_IMAGES.prodRibbon1,
      SHOWCASE_IMAGES.prodRibbon2,
      SHOWCASE_IMAGES.catDresses,
    ],
    variants: [
      { id: 201, colorName: "Hồng Blush", colorHex: "#EBC8CF", size: "S", price: 2890000, compareAtPrice: 3290000, stock: 12 },
      { id: 202, colorName: "Hồng Blush", colorHex: "#EBC8CF", size: "M", price: 2890000, compareAtPrice: 3290000, stock: 7 },
      { id: 203, colorName: "Ivory", colorHex: "#FAF7F2", size: "L", price: 2890000, compareAtPrice: 3290000, stock: 0 },
    ],
  },
  {
    id: 3,
    slug: "holiday-cable-knit-cardigan",
    name: "Holiday Cable Knit Cardigan",
    categorySlug: "knitwear",
    categoryName: "Đồ len",
    editionCode: "1201",
    editLabel: "RUKA_EDIT",
    editDisplay: "1201 · RUKA EDIT",
    basePrice: 2350000,
    rating: "4.8",
    reviewCount: 94,
    inStock: true,
    material: "Len vặn thừng mềm mại, khuy ngọc trai thủ công phù hợp mùa lễ hội cuối năm.",
    artworkTone: "lavender",
    image: SHOWCASE_IMAGES.prodCardigan1,
    gallery: [
      SHOWCASE_IMAGES.prodCardigan1,
      SHOWCASE_IMAGES.prodCardigan2,
      SHOWCASE_IMAGES.catKnitwear,
    ],
    variants: [
      { id: 301, colorName: "Lavender", colorHex: "#DDD4EC", size: "S", price: 2350000, stock: 8 },
      { id: 302, colorName: "Ivory", colorHex: "#FAF7F2", size: "M", price: 2350000, stock: 5 },
      { id: 303, colorName: "Mocha", colorHex: "#7A6658", size: "L", price: 2350000, stock: 3 },
    ],
  },
  {
    id: 4,
    slug: "satin-bias-pleated-skirt",
    name: "Satin Bias Pleated Skirt",
    categorySlug: "skirts",
    categoryName: "Chân váy",
    editionCode: "1201",
    editLabel: "DUO_EDIT",
    editDisplay: "1201 · DUO EDIT",
    basePrice: 2150000,
    rating: "4.8",
    reviewCount: 76,
    inStock: false,
    material: "Lụa satin cắt chéo rủ tự nhiên, xếp ly mảnh tạo độ bay nhẹ khi di chuyển.",
    artworkTone: "sky",
    image: SHOWCASE_IMAGES.prodSkirt1,
    gallery: [
      SHOWCASE_IMAGES.prodSkirt1,
      SHOWCASE_IMAGES.prodSkirt2,
      SHOWCASE_IMAGES.catSkirts,
    ],
    variants: [
      { id: 401, colorName: "Xanh Sky", colorHex: "#CBDCE8", size: "S", price: 2150000, stock: 11 },
      { id: 402, colorName: "Xanh Sky", colorHex: "#CBDCE8", size: "M", price: 2150000, stock: 0 },
    ],
  },
];

export const SHOWCASE_CART_INITIAL = [
  {
    itemId: 1,
    productSlug: "napoleon-gobelin-duo",
    productName: "Napoleon Gobelin Duo",
    categoryName: "Áo khoác",
    colorName: "Ivory",
    colorHex: "#FAF7F2",
    size: "S",
    unitPrice: 3490000,
    quantity: 1,
    artworkTone: "ivory" as const,
    image: SHOWCASE_IMAGES.prodNapoleon1,
  },
  {
    itemId: 2,
    productSlug: "ribbon-tweed-mini-dress",
    productName: "Ribbon Tweed Mini Dress",
    categoryName: "Váy liền",
    colorName: "Hồng Blush",
    colorHex: "#EBC8CF",
    size: "M",
    unitPrice: 2890000,
    quantity: 1,
    artworkTone: "blush" as const,
    image: SHOWCASE_IMAGES.prodRibbon1,
  },
];

export const SHOWCASE_ORDERS: ShowcaseOrder[] = [
  {
    orderCode: "SO-2026-000123",
    createdAtUtc: "2026-12-13T07:05:00Z",
    status: "SHIPPING",
    statusLabel: "Đang giao",
    paymentMethod: "SEPAY",
    paymentStatusLabel: "Đã thanh toán SePay",
    carrier: "GHTK",
    trackingCode: "S8829104",
    recipientName: "Nguyễn Minh Anh",
    recipientPhone: "0901 234 567",
    shippingAddress: "12 Nguyễn Huệ, P. Bến Nghé, Q.1, TP. Hồ Chí Minh",
    subtotal: 6380000,
    shippingFee: 0,
    totalAmount: 6380000,
    items: [
      {
        productName: "Napoleon Gobelin Duo",
        colorName: "Ivory",
        size: "S",
        quantity: 1,
        unitPrice: 3490000,
        artworkTone: "ivory",
        image: SHOWCASE_IMAGES.prodNapoleon1,
      },
      {
        productName: "Ribbon Tweed Mini Dress",
        colorName: "Hồng Blush",
        size: "M",
        quantity: 1,
        unitPrice: 2890000,
        artworkTone: "blush",
        image: SHOWCASE_IMAGES.prodRibbon1,
      },
    ],
    timeline: [
      { time: "13/12/2026 15:10", label: "Đã bàn giao đơn vị vận chuyển GHTK", active: true },
      { time: "13/12/2026 14:20", label: "Đơn hàng đã được xác nhận" },
      { time: "13/12/2026 14:06", label: "Thanh toán SePay thành công" },
      { time: "13/12/2026 14:05", label: "Đặt hàng thành công" },
    ],
  },
  {
    orderCode: "SO-2026-000124",
    createdAtUtc: "2026-12-13T08:30:00Z",
    status: "PENDING",
    statusLabel: "Chờ xác nhận",
    paymentMethod: "COD",
    paymentStatusLabel: "Thanh toán khi nhận hàng (COD)",
    carrier: "Chờ bàn giao",
    trackingCode: "Đang cập nhật",
    recipientName: "Nguyễn Minh Anh",
    recipientPhone: "0901 234 567",
    shippingAddress: "12 Nguyễn Huệ, P. Bến Nghé, Q.1, TP. Hồ Chí Minh",
    subtotal: 2350000,
    shippingFee: 0,
    totalAmount: 2350000,
    items: [
      {
        productName: "Holiday Cable Knit Cardigan",
        colorName: "Lavender",
        size: "S",
        quantity: 1,
        unitPrice: 2350000,
        artworkTone: "lavender",
        image: SHOWCASE_IMAGES.prodCardigan1,
      },
    ],
    timeline: [
      { time: "13/12/2026 15:30", label: "Đơn hàng mới tạo — Chờ xác nhận", active: true },
    ],
  },
];

export const SHOWCASE_ADDRESSES: ShowcaseAddress[] = [
  {
    id: 1,
    recipientName: "Nguyễn Minh Anh",
    phone: "0901 234 567",
    province: "TP. Hồ Chí Minh",
    district: "Quận 1",
    ward: "Phường Bến Nghé",
    streetLine: "12 Nguyễn Huệ",
    isDefault: true,
  },
  {
    id: 2,
    recipientName: "Nguyễn Minh Anh",
    phone: "0901 234 567",
    province: "TP. Hồ Chí Minh",
    district: "Quận 1",
    ward: "Phường Bến Thành",
    streetLine: "88 Lý Tự Trọng",
    isDefault: false,
  },
];

export const SHOWCASE_NOTIFICATIONS: ShowcaseNotification[] = [
  {
    id: 1,
    group: "today",
    title: "Đơn SO-2026-000123 đang được giao",
    message: "Vận đơn GHTK S8829104 đã bàn giao cho đơn vị vận chuyển.",
    timeAgo: "10 phút trước",
    unread: true,
    orderCode: "SO-2026-000123",
  },
  {
    id: 2,
    group: "today",
    title: "Thanh toán SePay thành công",
    message: "Hệ thống đã nhận 6.380.000 ₫ cho đơn SO-2026-000123.",
    timeAgo: "2 giờ trước",
    unread: true,
    orderCode: "SO-2026-000123",
  },
  {
    id: 3,
    group: "earlier",
    title: "Đơn SO-2026-000123 đã được xác nhận",
    message: "Cửa hàng đang chuẩn bị sản phẩm cho bạn.",
    timeAgo: "Hôm qua",
    unread: false,
    orderCode: "SO-2026-000123",
  },
  {
    id: 4,
    group: "earlier",
    title: "Chào mừng đến với SNIDEL × ASA & RUKA",
    message: "Bộ sưu tập 1023 · MY SELECT & 1201 · HOLIDAY đã sẵn sàng.",
    timeAgo: "12/12/2026",
    unread: false,
  },
];

export const SHOWCASE_AMBASSADOR_LOOKS: ShowcaseAmbassadorLook[] = [
  {
    id: "look-asa-1023",
    editionCode: "1023",
    museTag: "ASA'S PICK",
    title: "Ribbon Tweed Elegance",
    subtitle: "Nữ tính thanh lịch cùng chi tiết nơ satin",
    productSlug: "ribbon-tweed-mini-dress",
    image: SHOWCASE_IMAGES.museAsa1023,
  },
  {
    id: "look-ruka-1023",
    editionCode: "1023",
    museTag: "RUKA'S PICK",
    title: "Lace Bow Street Edit",
    subtitle: "Phóng khoáng chuẩn tinh thần Tokyo Street",
    productSlug: "napoleon-gobelin-duo",
    image: SHOWCASE_IMAGES.museRuka1023,
  },
  {
    id: "look-duo-1023",
    editionCode: "1023",
    museTag: "ASA × RUKA DUO",
    title: "Napoleon Gobelin Duo",
    subtitle: "Hòa quyện hai cá tính đối lập Street × Formal",
    productSlug: "napoleon-gobelin-duo",
    image: SHOWCASE_IMAGES.museDuo1023,
  },
  {
    id: "look-asa-1201",
    editionCode: "1201",
    museTag: "ASA'S PICK",
    title: "Crystal-Strap Tweed",
    subtitle: "Lấp lánh nhẹ nhàng cho đêm tiệc cuối năm",
    productSlug: "holiday-cable-knit-cardigan",
    image: SHOWCASE_IMAGES.museAsa1201,
  },
  {
    id: "look-ruka-1201",
    editionCode: "1201",
    museTag: "RUKA'S PICK",
    title: "Velvet Holiday Ribbon",
    subtitle: "Chất liệu nhung ấm áp nổi bật ánh lễ hội",
    productSlug: "satin-bias-pleated-skirt",
    image: SHOWCASE_IMAGES.museRuka1201,
  },
  {
    id: "look-duo-1201",
    editionCode: "1201",
    museTag: "ASA × RUKA DUO",
    title: "Winter Holiday Capsule",
    subtitle: "Bộ đôi mùa đông từ sàn diễn Tokyo",
    productSlug: "holiday-cable-knit-cardigan",
    image: SHOWCASE_IMAGES.museDuo1201,
  },
];
