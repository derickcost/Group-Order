/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // original unit price (e.g. RM 10.00)
  costPrice?: number; // cost/supplier price (e.g. RM 7.00)
  unit: string; // e.g., "pack", "kg", "box"
  description: string;
  image: string;
  minOrderQuantity?: number;
  deletedAt?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number; // price at checkout
  unit?: string; // unit type e.g., "pack", "kg"
  collected?: boolean; // itemized collection status
  collectedQty?: number; // actual collected quantity (for supply shortages)
}

export interface NeighbourOrder {
  id: string;
  neighbourName: string;
  unitNumber: string; // e.g. "A-12-03"
  phoneNumber: string;
  items: OrderItem[];
  subtotal: number; // before discount
  discountAmount: number;
  deliveryFee: number;
  totalPayable: number;
  previousPaidAmount?: number; // amount already paid in earlier runs of this order
  additionalAmountPayable?: number; // the extra outstanding amount that needs payment now
  paymentStatus: 'pending_payment' | 'paid_submitted' | 'approved' | 'rejected';
  paymentSlipUrl?: string; // Data URL or mock image
  paymentSlipName?: string;
  submittedAt?: string;
  approvedAt?: string;
  notes?: string;
  coinsUsed?: number; // accumulated coins applied
  coinDiscount?: number; // RM amount discount from coins
  referredBy?: string; // unit that referred this purchase
  collected?: boolean;
  collectedAt?: string;
}

export interface GroupBuySettings {
  organizerName: string;
  organizerPhone: string;
  organizerUnit: string;
  tngQrCodeUrl?: string; // QR code image representation
  merchantName: string; // e.g. "Fresh Farm Direct" or "Supermarket Wholesale"
  deadline: string; // e.g. "2026-06-10T18:00"
  deliveryFeePerPerson: number; // e.g. RM 1.00
  status: 'gathering' | 'ordered' | 'delivering' | 'arrived' | 'completed';
}

export interface GroupBuyRoom {
  id: string;
  title: string;
  emoji: string;
  merchantName: string;
  description: string;
  settings: GroupBuySettings;
  products: Product[];
  orders: NeighbourOrder[];
  discountTiers: DiscountTier[];
  productDisplayMode?: 'all' | 'catalog' | 'single' | 'custom';
  selectedCatalogName?: string;
  selectedProductId?: string;
  allowedProductIds?: string[];
  campaignMode?: 'by_item' | 'by_amount';
  deletedAt?: string; // ISO date string of soft deletion for 30-day recovery
  createdAt?: string;
}

export interface DiscountTier {
  id: string;
  label: string; // e.g. "Bronze" or "Level 1"
  requiredQuantity: number; // total items ordered by community
  discountPercent: number; // e.g., 5 for 5%
}

export interface UserAccount {
  id: string;
  role: 'buyer' | 'seller';
  fullName: string;
  nickname: string;
  phone: string;
  email: string;
  unitNumber: string;
  block: string;
  ownership: 'owner' | 'tenant';
  username: string;
  password?: string;
  approved?: boolean;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'order' | 'payment' | 'status' | 'system';
  roomId?: string;
}
