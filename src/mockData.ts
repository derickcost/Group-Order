/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, DiscountTier, NeighbourOrder, GroupBuySettings, ActivityLog, GroupBuyRoom } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Grade A Organic Fresh Eggs (30 Eggs)',
    category: 'Groceries',
    price: 15.50,
    costPrice: 11.00,
    unit: 'tray',
    description: 'Straight from the local farm. High protein, golden yolk, completely natural and antibiotic-free.',
    image: 'https://images.unsplash.com/photo-1516448424440-5db4f0dc0c61?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p2',
    name: 'Farm Direct Hass Avocados (5 Pcs)',
    category: 'Fruits',
    price: 19.80,
    costPrice: 14.00,
    unit: 'pack',
    description: 'Creamy, ready-to-eat rich Hass Avocados. Perfect for breakfast toast and healthy salads.',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p3',
    name: 'Eco-Soft 3-Ply Toilet Tissue (10 Rolls)',
    category: 'Household',
    price: 18.00,
    costPrice: 12.50,
    unit: 'pack',
    description: 'Made from 100% pure virgin pulp. Highly absorbent, extremely soft, and environmental-friendly.',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p4',
    name: 'Farm Fresh Pure Fresh Milk (1L x 3)',
    category: 'Groceries',
    price: 24.50,
    costPrice: 17.50,
    unit: 'pack',
    description: 'Direct pasteurised pure fresh milk from local dairy pastures. Rich, highly creamy, fresh daily.',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p5',
    name: 'Siam Super Premium Jasmine Rice (5kg)',
    category: 'Groceries',
    price: 36.00,
    costPrice: 26.00,
    unit: 'bag',
    description: 'Fragrant and fluffy long-grain rice, harvest fresh. The perfect staple for every home.',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p6',
    name: 'Sweet Honey Murcott Tangerines (1kg)',
    category: 'Fruits',
    price: 12.90,
    costPrice: 9.00,
    unit: 'bag',
    description: 'Thin skinned, incredibly juicy, and super-sweet taste. High in Vitamin C.',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p7',
    name: 'Premium Salmon Fillet Portions (200g x 3)',
    category: 'Seafood & Meats',
    price: 48.00,
    costPrice: 34.00,
    unit: 'pack',
    description: 'Flash-frozen at sea to lock in sashimi-grade rich nutrition. High Omega-3.',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p8',
    name: 'Grass-Fed Australian Ribeye Steak (250g x 2)',
    category: 'Seafood & Meats',
    price: 58.50,
    costPrice: 41.00,
    unit: 'pack',
    description: 'Perfectly marbled juicy beef cuts, tender and juicy for fast grilling.',
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=400&auto=format&fit=crop&q=60'
  },
  {
    id: 'p9',
    name: 'Premium Antibiotic-Free Whole Chicken (~1.4kg)',
    category: 'Seafood & Meats',
    price: 22.00,
    costPrice: 15.50,
    unit: 'items',
    description: 'Free-range farm chicken, tender fat content and superior pure taste.',
    image: 'https://images.unsplash.com/photo-1587593810152-f8b990a5df7f?w=400&auto=format&fit=crop&q=60'
  }
];

export const INITIAL_DISCOUNT_TIERS: DiscountTier[] = [
  { id: 't0', label: 'Retail Price (Retail)', requiredQuantity: 0, discountPercent: 0 },
  { id: 't1', label: 'Neighbour Group Tier 1 (5% off)', requiredQuantity: 10, discountPercent: 5 },
  { id: 't2', label: 'Community Tier 2 (10% off)', requiredQuantity: 25, discountPercent: 10 },
  { id: 't3', label: 'Super Bulk Tier 3 (15% off)', requiredQuantity: 45, discountPercent: 15 },
  { id: 't4', label: 'Wholesale Tier 4 (20% off)', requiredQuantity: 70, discountPercent: 20 }
];

// Encoded beautiful TNG-looking QR Code placeholder (clean vector in SVG format)
export const MOCK_TNG_QR_CODE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <rect width="400" height="400" rx="30" fill="%230E3CA9"/>
  <!-- Decorative Background Glow -->
  <circle cx="200" cy="200" r="180" fill="%231E51D1" opacity="0.6"/>
  <rect x="30" y="30" width="340" height="340" rx="20" fill="white"/>
  
  <!-- Touch 'n Go Pay Header Accent -->
  <path d="M30 30 h340 v60 r0 0 20 20 h-340 Z" fill="%230C52DF" rx="20" />
  <rect x="30" y="30" width="340" height="60" fill="%230C52DF"/>
  <text x="200" y="68" fill="white" font-family="sans-serif" font-weight="900" font-size="22" letter-spacing="2" text-anchor="middle">TNG eWallet</text>
  
  <rect x="65" y="115" width="270" height="23" rx="5" fill="%23EBF1FC"/>
  <text x="200" y="131" fill="%230C52DF" font-family="sans-serif" font-weight="bold" font-size="12" text-anchor="middle">MERCHANT QR: KAMPUNG GROUP ORDER</text>

  <!-- Simulating QR Code Grid pattern -->
  <!-- Outer Corner Anchor 1 -->
  <rect x="75" y="160" width="60" height="60" fill="%23111827" rx="6"/>
  <rect x="87" y="172" width="36" height="36" fill="white" rx="3"/>
  <rect x="95" y="180" width="20" height="20" fill="%23111827" rx="2"/>
  
  <!-- Outer Corner Anchor 2 -->
  <rect x="265" y="160" width="60" height="60" fill="%23111827" rx="6"/>
  <rect x="277" y="172" width="36" height="36" fill="white" rx="3"/>
  <rect x="285" y="180" width="20" height="20" fill="%23111827" rx="2"/>

  <!-- Outer Corner Anchor 3 -->
  <rect x="75" y="280" width="60" height="60" fill="%23111827" rx="6"/>
  <rect x="87" y="292" width="36" height="36" fill="white" rx="3"/>
  <rect x="95" y="300" width="20" height="20" fill="%23111827" rx="2"/>

  <!-- Core Random QR pixels -->
  <rect x="155" y="160" width="15" height="15" fill="%23111827"/>
  <rect x="185" y="160" width="30" height="15" fill="%23111827"/>
  <rect x="230" y="160" width="15" height="15" fill="%23111827"/>
  
  <rect x="155" y="190" width="30" height="15" fill="%23111827"/>
  <rect x="200" y="190" width="15" height="30" fill="%23111827"/>
  <rect x="230" y="190" width="30" height="15" fill="%23111827"/>
  
  <rect x="155" y="220" width="15" height="30" fill="%23111827"/>
  <rect x="185" y="235" width="45" height="15" fill="%23111827"/>
  <rect x="245" y="220" width="15" height="45" fill="%23111827"/>
  <rect x="280" y="235" width="45" height="15" fill="%23111827"/>
  
  <rect x="155" y="265" width="30" height="15" fill="%23111827"/>
  <rect x="200" y="265" width="15" height="15" fill="%23111827"/>
  <rect x="230" y="265" width="30" height="30" fill="%23111827"/>
  <rect x="280" y="265" width="15" height="45" fill="%23111827"/>
  
  <rect x="155" y="295" width="15" height="45" fill="%23111827"/>
  <rect x="185" y="295" width="30" height="15" fill="%23111827"/>
  <rect x="230" y="310" width="45" height="15" fill="%23111827"/>
  <rect x="310" y="310" width="15" height="30" fill="%23111827"/>

  <!-- Small TNG Logo Box in the middle -->
  <rect x="175" y="175" width="50" height="50" rx="10" fill="%230E3CA9" stroke="white" stroke-width="4"/>
  <text x="200" y="200" fill="white" font-family="sans-serif" font-weight="900" font-size="10" text-anchor="middle">TNG</text>
  <text x="200" y="212" fill="white" font-family="sans-serif" font-weight="bold" font-size="7" text-anchor="middle">PAY</text>
  
  <text x="200" y="372" fill="%239CA3AF" font-family="sans-serif" font-size="9" text-anchor="middle">SCAN TO PAY JIRAN ORGANIZER</text>
</svg>`;

export const INITIAL_SETTINGS: GroupBuySettings = {
  organizerName: 'Derick Lim',
  organizerPhone: '+60 12-345 6789',
  organizerUnit: 'Block A, Lvl 12, Unit 05 (A-12-05)',
  tngQrCodeUrl: MOCK_TNG_QR_CODE,
  merchantName: 'Eco Fresh Garden Direct',
  deadline: '2026-06-15T22:00',
  deliveryFeePerPerson: 0, // Zeroed out
  status: 'gathering'
};

export const INITIAL_NEIGHBOUR_ORDERS: NeighbourOrder[] = [
  {
    id: 'mo1',
    neighbourName: 'Uncle Ah Seng',
    unitNumber: 'Block B-05-12',
    phoneNumber: '+60 11-1200 9988',
    items: [
      { productId: 'p1', productName: 'Grade A Organic Fresh Eggs (30 Eggs)', quantity: 2, unitPrice: 15.50 },
      { productId: 'p3', productName: 'Eco-Soft 3-Ply Toilet Tissue (10 Rolls)', quantity: 1, unitPrice: 18.00 }
    ],
    subtotal: 49.00,
    discountAmount: 4.90, // Assume 10% was applied
    deliveryFee: 0,
    totalPayable: 44.10,
    paymentStatus: 'approved',
    submittedAt: '2026-06-03T14:22:00Z',
    approvedAt: '2026-06-03T15:10:00Z',
    notes: 'Please pack carefully, eggs are fragile!',
    referredBy: 'A-12-05' // Referred by Derick's flat
  },
  {
    id: 'mo2',
    neighbourName: 'Mrs. Wong',
    unitNumber: 'Block A-18-09',
    phoneNumber: '+60 16-291 8877',
    items: [
      { productId: 'p4', productName: 'Farm Fresh Pure Fresh Milk (1L x 3)', quantity: 1, unitPrice: 24.50 },
      { productId: 'p5', productName: 'Siam Super Premium Jasmine Rice (5kg)', quantity: 1, unitPrice: 36.00 }
    ],
    subtotal: 60.50,
    discountAmount: 6.05,
    deliveryFee: 0,
    coinsUsed: 15,
    coinDiscount: 1.50,
    totalPayable: 52.95, // 60.50 - 6.05 + 0 - 1.50
    paymentStatus: 'paid_submitted',
    paymentSlipName: 'tng_receipt_mrs_wong_june3.png',
    paymentSlipUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="100%"><rect width="300" height="400" fill="%23DCFCE7"/><circle cx="150" cy="180" r="45" fill="%2322C55E" opacity="0.2"/><path d="M125 180 l18 18 l35 -35" stroke="%2315803D" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="150" y="260" font-family="sans-serif" font-weight="bold" fill="%2315803D" font-size="16" text-anchor="middle">RM 53.95 PAID</text><text x="150" y="285" font-family="sans-serif" fill="%234B5563" font-size="12" text-anchor="middle">Reference: TNG77519920</text><text x="150" y="305" font-family="sans-serif" fill="%239CA3AF" font-size="10" text-anchor="middle">To: Derick Group Buy</text><rect x="15" y="15" width="270" height="40" rx="6" fill="%2322C55E"/><text x="150" y="39" fill="white" font-family="sans-serif" font-weight="bold" font-size="12" text-anchor="middle">Touch n Go eWallet Receipt</text></svg>',
    submittedAt: '2026-06-03T19:35:00Z',
    notes: 'Thanks Derick',
    referredBy: 'A-12-05' // Referred by Derick's flat
  },
  {
    id: 'mo3',
    neighbourName: 'Dinesh Kumar',
    unitNumber: 'Block C-11-02',
    phoneNumber: '+60 17-542 3341',
    items: [
      { productId: 'p2', productName: 'Farm Direct Hass Avocados (5 Pcs)', quantity: 1, unitPrice: 19.80 },
      { productId: 'p6', productName: 'Sweet Honey Murcott Tangerines (1kg)', quantity: 2, unitPrice: 12.90 }
    ],
    subtotal: 45.60,
    discountAmount: 4.56,
    deliveryFee: 0,
    totalPayable: 41.04,
    paymentStatus: 'pending_payment',
    notes: 'Will transfer soon tonight'
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'l1',
    timestamp: '2026-06-03T10:00:00Z',
    message: '👑 Derick Lim started the weekly bulk buy with Epic Fresh Garden Direct!',
    type: 'system'
  },
  {
    id: 'l2',
    timestamp: '2026-06-03T14:22:00Z',
    message: '🛒 Uncle Ah Seng joined and ordered 2 trays of Eggs and 1 pack of Toilet Tissue.',
    type: 'order'
  },
  {
    id: 'l3',
    timestamp: '2026-06-03T15:10:00Z',
    message: '✅ Organizer Derick approved Uncle Ah Seng\'s payment of RM 45.10.',
    type: 'payment'
  },
  {
    id: 'l4',
    timestamp: '2026-06-03T19:35:00Z',
    message: '📸 Mrs. Wong uploaded a payment screenshot of RM 55.45. Pending verification.',
    type: 'payment'
  }
];

export const INITIAL_ROOMS: GroupBuyRoom[] = [
  {
    id: 'room-veggies-eggs',
    title: '农场直销：新鲜蔬菜与营养鸡蛋拼单 🥬',
    emoji: '🥬',
    merchantName: 'Eco Fresh Garden Direct',
    description: '原产地新鲜直达： Cameron Highland 高原有机蔬菜与无抗生素鲜蛋。拼购越多越便宜！',
    campaignMode: 'by_item',
    settings: {
      organizerName: 'Derick Lim',
      organizerPhone: '+60 12-345 6789',
      organizerUnit: 'Block A, Lvl 12, Unit 05 (A-12-05)',
      tngQrCodeUrl: MOCK_TNG_QR_CODE,
      merchantName: 'Eco Fresh Garden Direct',
      deadline: '2026-06-15T22:00',
      deliveryFeePerPerson: 0,
      status: 'gathering'
    },
    products: INITIAL_PRODUCTS,
    orders: INITIAL_NEIGHBOUR_ORDERS,
    discountTiers: INITIAL_DISCOUNT_TIERS
  },
  {
    id: 'room-seafood-meats',
    title: '生鲜团：深海三文鱼、安格斯牛排与跑地鸡 🥩',
    emoji: '🥩',
    merchantName: 'Sea & Land Wholesalers',
    description: '生鲜冷链运输，肉质细腻肥美！直达一楼保温箱提取，无公害健康肉品。',
    campaignMode: 'by_item',
    settings: {
      organizerName: 'Derick Lim',
      organizerPhone: '+60 12-345 6789',
      organizerUnit: 'Block A, Lvl 12, Unit 05 (A-12-05)',
      tngQrCodeUrl: MOCK_TNG_QR_CODE,
      merchantName: 'Sea & Land Wholesalers',
      deadline: '2026-06-18T20:00',
      deliveryFeePerPerson: 0,
      status: 'gathering'
    },
    products: [
      {
        id: 'pr1',
        name: 'Premium Salmon Fillet Portions (200g x 3)',
        category: 'Meats',
        price: 48.00,
        costPrice: 34.00,
        unit: 'pack',
        description: 'Flash-frozen at sea to lock in sashimi-grade rich nutrition. High Omega-3.',
        image: '🐟'
      },
      {
        id: 'pr2',
        name: 'Grass-Fed Australian Ribeye Steak (250g x 2)',
        category: 'Meats',
        price: 58.50,
        costPrice: 41.00,
        unit: 'pack',
        description: 'Perfectly marbled juicy beef cuts, tender and juicy for fast grilling.',
        image: '🥩'
      },
      {
        id: 'pr3',
        name: 'Premium Antibiotic-Free Whole Chicken (~1.4kg)',
        category: 'Meats',
        price: 22.00,
        costPrice: 15.50,
        unit: 'items',
        description: 'Free-range farm chicken, tender fat content and superior pure taste.',
        image: '🍗'
      }
    ],
    orders: [
      {
        id: 'mo-meat-1',
        neighbourName: 'Mrs. Wong',
        unitNumber: 'Block A-18-09',
        phoneNumber: '+60 16-291 8877',
        items: [
          { productId: 'pr1', productName: 'Premium Salmon Fillet Portions (200g x 3)', quantity: 1, unitPrice: 48.00 }
        ],
        subtotal: 48.00,
        discountAmount: 2.40,
        deliveryFee: 0,
        totalPayable: 45.60,
        paymentStatus: 'approved',
        submittedAt: '2026-06-04T12:00:00Z',
        approvedAt: '2026-06-04T13:00:00Z',
        notes: 'Keep frozen please!'
      }
    ],
    discountTiers: [
      { id: 't0', label: 'Retail Price', requiredQuantity: 0, discountPercent: 0 },
      { id: 't1', label: 'Bronze Group Tier (5% off)', requiredQuantity: 5, discountPercent: 5 },
      { id: 't2', label: 'Silver Group Tier (10% off)', requiredQuantity: 15, discountPercent: 10 },
      { id: 't3', label: 'Gold Wholesaler Tier (15% off)', requiredQuantity: 30, discountPercent: 15 }
    ]
  },
  {
    id: 'room-household-papers',
    title: '居家团：高级三层厕纸与薰衣草洗碗液 🧻',
    emoji: '🧻',
    merchantName: 'Supermarket Supplies',
    description: '家庭常用刚需：高档原生木浆厕纸与天然环保环保薰衣草洗洁精精选套组。',
    campaignMode: 'by_item',
    settings: {
      organizerName: 'Derick Lim',
      organizerPhone: '+60 12-345 6789',
      organizerUnit: 'Block A, Lvl 12, Unit 05 (A-12-05)',
      tngQrCodeUrl: MOCK_TNG_QR_CODE,
      merchantName: 'Supermarket Supplies',
      deadline: '2026-06-25T18:00',
      deliveryFeePerPerson: 0,
      status: 'gathering'
    },
    products: [
      {
        id: 'p3',
        name: 'Eco-Soft 3-Ply Toilet Tissue (10 Rolls)',
        category: 'Household',
        price: 18.00,
        costPrice: 12.50,
        unit: 'pack',
        description: 'Made from 100% pure virgin pulp. Highly absorbent, extremely soft, and environmental-friendly.',
        image: '🧻'
      },
      {
        id: 'ph2',
        name: 'Organic Biodegradable Dishwash Gel (1L x 2)',
        category: 'Household',
        price: 16.50,
        costPrice: 11.50,
        unit: 'pack',
        description: 'Tough on grease, incredibly soft on hands. Clean lavender and lime extracts.',
        image: '🧼'
      },
      {
        id: 'ph3',
        name: 'Heavy Duty Microfiber Floor Mop Kit',
        category: 'Household',
        price: 29.90,
        costPrice: 20.00,
        unit: 'pack',
        description: 'Includes dual action dry & wet dusting pad. Cleans wood & tile seamlessly.',
        image: '🧹'
      }
    ],
    orders: [],
    discountTiers: [
      { id: 't0', label: 'Retail Price', requiredQuantity: 0, discountPercent: 0 },
      { id: 't1', label: 'Joint Batch Saving (5% off)', requiredQuantity: 10, discountPercent: 5 },
      { id: 't2', label: 'Community Hot Buy (10% off)', requiredQuantity: 25, discountPercent: 10 }
    ]
  }
];
