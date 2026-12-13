export type UserRole = "CUSTOMER" | "STAFF" | "ADMIN";

export type UserStatus = "ACTIVE" | "LOCKED";

export type CatalogStatus = "ACTIVE" | "HIDDEN";

export type EditLabel = "ASA_EDIT" | "RUKA_EDIT" | "DUO_EDIT";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED"
  | "DELIVERY_FAILED";

export type PaymentMethod = "COD" | "SEPAY";

export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED";

export type PaymentTransactionType = "PAYMENT" | "REFUND";

export type PaymentTransactionStatus =
  | "INITIATED"
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "AMOUNT_MISMATCH";

export type ShipmentStatus =
  | "CREATED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED";

export type ActorType = "CUSTOMER" | "STAFF" | "ADMIN" | "SYSTEM" | "PAYMENT";

export type NotificationType =
  | "ORDER_PLACED"
  | "ORDER_CONFIRMED"
  | "ORDER_SHIPPING"
  | "ORDER_COMPLETED"
  | "ORDER_CANCELLED"
  | "ORDER_REJECTED"
  | "DELIVERY_FAILED"
  | "PAYMENT_SUCCEEDED"
  | "PAYMENT_FAILED";

export interface AuthSyncRequest {
  fullName?: string;
  phone?: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  phone?: string | null;
}

export interface UserProfile {
  id: number;
  firebaseUid: string;
  email: string;
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface Address {
  id: number;
  recipientName: string;
  phone: string;
  province: string;
  district?: string | null;
  ward: string;
  streetLine: string;
  isDefault: boolean;
}

export interface UpsertAddressRequest {
  recipientName: string;
  phone: string;
  province: string;
  district?: string | null;
  ward: string;
  streetLine: string;
  isDefault?: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
  status: CatalogStatus;
}

export interface ProductImage {
  id: number;
  colorName?: string | null;
  imageUrl: string;
  altText?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductVariant {
  id: number;
  sku: string;
  colorName: string;
  colorHex?: string | null;
  size: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  status: CatalogStatus;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  categoryName: string;
  editionCode?: string | null;
  editLabel?: string | null;
  basePrice: number;
  primaryImageUrl?: string | null;
  inStock: boolean;
  status: CatalogStatus;
}

export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  category: Category;
  editionCode?: string | null;
  editLabel?: string | null;
  description?: string | null;
  stylingNote?: string | null;
  basePrice: number;
  status: CatalogStatus;
  variants: ProductVariant[];
  images: ProductImage[];
}
