/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Trash2, Send, Clock, User, Phone, MapPin, 
  FileText, ArrowRight, ShieldCheck, AlertCircle, Upload, CheckCircle2, ChevronRight, RefreshCw, ShoppingCart,
  Share2, Gift, Users, Coins, Copy, Check, ExternalLink,
  LogIn, LogOut, Award, ShieldAlert, PlusCircle, X
} from 'lucide-react';
import { Product, NeighbourOrder, GroupBuySettings, DiscountTier, OrderItem, GroupBuyRoom } from '../types';
import TngQrModal from './TngQrModal';
import CountdownTimer from './CountdownTimer';
import ImageZoomModal from './ImageZoomModal';

interface NeighborViewProps {
  products: Product[];
  orders: NeighbourOrder[];
  settings: GroupBuySettings;
  discountTiers: DiscountTier[];
  onAddOrder: (newOrder: NeighbourOrder, isOverwrite?: boolean) => void;
  onUpdatePendingSlip: (orderId: string, slipName: string, slipUrl: string) => void;
  onDeleteOrder: (orderId: string) => void;
  currentSimulatedOrder: NeighbourOrder | null;
  onSelectSimulatedOrder: (orderId: string | null) => void;

  // Lifted profile props
  activeProfileUnit: string;
  setActiveProfileUnit?: (unit: string) => void;
  customProfiles: Array<{ name: string; unitNo: string; phone: string }>;
  setCustomProfiles: React.Dispatch<React.SetStateAction<Array<{ name: string; unitNo: string; phone: string }>>>;
  allProfiles: Array<{ name: string; unitNo: string; phone: string }>;
  activeProfile: { name: string; unitNo: string; phone: string } | null;
  handleLoginRegister: (name: string, unitNo: string, phone: string) => void;
  handleLogout: () => void;
  handleUpdateActiveProfile: (name: string, unitNo: string, phone: string) => void;

  // Optional display properties for campaign configurations
  productDisplayMode?: 'all' | 'catalog' | 'single' | 'custom';
  selectedCatalogName?: string;
  selectedProductId?: string;
  allowedProductIds?: string[];
  allRooms?: GroupBuyRoom[];
  campaignMode?: 'by_item' | 'by_amount';
  currentUser?: any;
  language?: 'en' | 'zh' | 'ms';
  activeRoomId?: string;
  onToggleOrderCollected?: (roomId: string, orderId: string, collected: boolean) => void;
  onToggleOrderItemCollected?: (roomId: string, orderId: string, productId: string, collected: boolean, collectedQty?: number) => void;
}

export default function NeighborView({
  products,
  orders,
  settings,
  discountTiers,
  onAddOrder,
  onUpdatePendingSlip,
  onDeleteOrder,
  currentSimulatedOrder,
  onSelectSimulatedOrder,

  activeProfileUnit,
  setActiveProfileUnit,
  customProfiles,
  setCustomProfiles,
  allProfiles,
  activeProfile,
  handleLoginRegister,
  handleLogout,
  handleUpdateActiveProfile,

  productDisplayMode = 'all',
  selectedCatalogName = '',
  selectedProductId = '',
  allowedProductIds = [],
  allRooms = [],
  campaignMode = 'by_item',
  currentUser,
  language = 'en',
  activeRoomId = '',
  onToggleOrderCollected,
  onToggleOrderItemCollected,
}: NeighborViewProps) {
  const lang = language || 'en';
  const t = {
    en: {
      catalog: '🥬 Products Directory',
      groupCart: '📋 Your Group Cart',
      items: 'items',
      emptyCart: 'Your community cart is completely empty. Add some goods above to save collectively!',
      orderNotes: 'Additional Delivery Remarks (e.g. Leave on blue box at front door)',
      placeOrder: 'Place Group Order 🚀',
      reReferralId: 'Your Referral ID',
      copied: 'Copied!',
      points: 'reward coins',
      totalPayable: 'Total Payable',
      placeOrderConfirmation: 'Confirm Order Placement',
      groupDeduction: 'Group Discount Applied',
      howItWorks: '💡 How EH Group Buy Works',
      activeCampaign: '🔥 Active Community Campaign',
      status: 'Status',
      deliverTracking: '🚚 Delivery Tracking',
      paymentSlip: 'Upload Payment Slip',
      confirmPayment: 'Confirm Successful Payment',
      gathering: 'Pooling Orders',
      ordered: 'Ordered Bulk',
      delivering: 'In Shipment',
      ready: 'Arrived Lobby',
      completed: 'Completed',
    },
    zh: {
      catalog: '🥬 社区热销商品目录',
      groupCart: '📋 您的拼单购物车',
      items: '件商品',
      emptyCart: '拼单购物车目前为空。请在上方添加商品参与邻里拼单省钱！',
      orderNotes: '配送备注 (例如：请放在门口蓝色箱子中 / 联系我派送)',
      placeOrder: '立即提交拼单 🚀',
      reReferralId: '您的推荐识别码',
      copied: '已复制！',
      points: '奖励积分',
      totalPayable: '实付总额',
      placeOrderConfirmation: '确认提交订单',
      groupDeduction: '已扣除拼团优惠折扣',
      howItWorks: '💡 EH 拼团如何运作',
      activeCampaign: '🔥 进行中的邻里拼单团购',
      status: '拼单状态',
      deliverTracking: '🚚 拼单状态追踪',
      paymentSlip: '上载 Touch \'n Go 付款收据截图',
      confirmPayment: '核对确认已成功付款',
      gathering: '拼单中',
      ordered: '厂家待发货',
      delivering: '分发配送中',
      ready: '可自取',
      completed: '已完成',
    },
    ms: {
      catalog: '🥬 Direktori Produk',
      groupCart: '📋 Troli Kumpulan Anda',
      items: 'pilihan',
      emptyCart: 'Troli kumpulan anda kosong. Sila tambah barangan di atas untuk jimat bersama!',
      orderNotes: 'Catatan Penghantaran Tambahan (cth: Letakkan di dalam kotak biru)',
      placeOrder: 'Sahkan Pesanan Kumpulan 🚀',
      reReferralId: 'ID Rujukan Anda',
      copied: 'Disalin!',
      points: 'syiling ganjaran',
      totalPayable: 'Jumlah Perlu Dibayar',
      placeOrderConfirmation: 'Sahkan Penghantaran Pesanan',
      groupDeduction: 'Diskaun Kumpulan Diaplikasi',
      howItWorks: '💡 Cara Kerja EH Group Buy',
      activeCampaign: '🔥 Kempen Komuniti Aktif',
      status: 'Status',
      deliverTracking: '🚚 Penjejakan Penghantaran',
      paymentSlip: 'Muat Naik Slip Bayaran',
      confirmPayment: 'Sahkan Bayaran Berjaya',
      gathering: 'Berkumpul',
      ordered: 'Ditempah',
      delivering: 'Penghantaran',
      ready: 'Sedia Dikutip',
      completed: 'Selesai',
    }
  }[lang];

  const matchingRoom = allRooms.find(r => r.settings.merchantName === settings.merchantName && r.settings.organizerUnit === settings.organizerUnit);
  const campaignCreatedAt = matchingRoom?.createdAt ? new Date(matchingRoom.createdAt) : new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  // Local active cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  
  // Checkout form fields
  const [name, setName] = useState(currentUser?.fullName || '');
  const [unitNo, setUnitNo] = useState(currentUser?.unitNumber || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');
  
  // UI states
  const [editedItems, setEditedItems] = useState<OrderItem[] | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);
  const [focusedQtyText, setFocusedQtyText] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [activeHubTab, setActiveHubTab] = useState<'history' | 'share' | 'edit'>('history');
  const [showSlipUploadScreen, setShowSlipUploadScreen] = useState(false);
  const [showOverwriteWarning, setShowOverwriteWarning] = useState(false);
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [localSlipError, setLocalSlipError] = useState('');
  const [confirmCancelOrderId, setConfirmCancelOrderId] = useState<string | null>(null);
  const [showCheckoutSuccessModal, setShowCheckoutSuccessModal] = useState(false);
  const [successModalOrderId, setSuccessModalOrderId] = useState('');
  const [successModalAmount, setSuccessModalAmount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refs for auto-increment / auto-decrement on click-and-hold (超过三秒后)
  const holdTimeoutRef = useRef<any>(null);
  const holdIntervalRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const handleHoldStart = (productId: string, delta: number) => {
    // Clean up any residual intervals/timeouts
    if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    // Initial instant click action
    updateCartQty(productId, delta);

    // If held for >1.5 seconds, start continuous quick updates
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        updateCartQty(productId, delta);
      }, 90);
    }, 1500);
  };

  const handleHoldEnd = () => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  // --- RESIDENT ACCOUNTS & PROFILES SYNCHRONIZER WRAPPERS ---
  // Sync state variables with active profile from global App props
  useEffect(() => {
    if (activeProfile) {
      setName(activeProfile.name);
      setUnitNo(activeProfile.unitNo);
      setPhone(activeProfile.phone);
    }
  }, [activeProfile]);

  const handleNeighborLogout = () => {
    handleLogout();
    setName('');
    setUnitNo('');
    setPhone('');
    setCoinsToUse(0);
  };

  const handleUpdateActiveProfileWrapper = () => {
    handleUpdateActiveProfile(name, unitNo, phone);
  };

  // --- COIN REWARDS & REFERRAL SYSTEMS STATES ---
  const [coinsToUse, setCoinsToUse] = useState(0);
  const [overrideReferralUnit, setOverrideReferralUnit] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  // Grab the referrer saved from URL parameters
  const incomingReferrer = useMemo(() => {
    return sessionStorage.getItem('neighbour_group_current_referrer') || null;
  }, []);

  // Compute live referral reward coins for the current active unit
  const statsForMyCoins = useMemo(() => {
    const rawUnit = unitNo.trim().toUpperCase();
    if (!rawUnit) {
      // Base welcome reward for any citizen is 10 coins
      return { base: 10, earned: 0, spent: 0, net: 10, referredCount: 0 };
    }

    // 1. Earn 1 Coin for every RM 2.00 spent by referred neighbors in their subtotals
    const referredOrders = orders.filter(o => 
      o.referredBy && o.referredBy.trim().toUpperCase() === rawUnit &&
      o.paymentStatus !== 'rejected'
    );
    const earned = referredOrders.reduce((sum, o) => sum + Math.floor(o.subtotal / 2), 0);
    const referredCount = new Set(referredOrders.map(o => (o.unitNumber || '').toUpperCase())).size;

    // 2. Subtract coins spent by this unit
    const spentOrders = orders.filter(o => 
      o.unitNumber?.trim().toUpperCase() === rawUnit &&
      o.paymentStatus !== 'rejected'
    );
    const spent = spentOrders.reduce((sum, o) => sum + (o.coinsUsed || 0), 0);

    return {
      base: 10,
      earned,
      spent,
      net: Math.max(0, 10 + earned - spent),
      referredCount
    };
  }, [unitNo, orders]);

  // Reset coins to apply choice when cart items count changes
  useEffect(() => {
    setCoinsToUse(0);
  }, [cart]);

  // Filter products campaign-level first
  const campaignProducts = useMemo(() => {
    const mode = productDisplayMode;
    if (mode === 'catalog' && selectedCatalogName) {
      return products.filter(p => p.category.toLowerCase() === selectedCatalogName.toLowerCase());
    }
    if (mode === 'single' && selectedProductId) {
      return products.filter(p => p.id === selectedProductId);
    }
    if (mode === 'custom' && allowedProductIds && allowedProductIds.length > 0) {
      return products.filter(p => allowedProductIds.includes(p.id));
    }
    return products;
  }, [products, productDisplayMode, selectedCatalogName, selectedProductId, allowedProductIds]);

  // Derive categories
  const categories = useMemo(() => {
    const list = new Set(campaignProducts.map(p => p.category));
    const listArr = Array.from(list);
    if (listArr.length <= 1) {
      return listArr;
    }
    return ['All', ...listArr];
  }, [campaignProducts]);

  // Reset activeCategory safety check
  useEffect(() => {
    if (categories.length > 0 && !categories.includes(activeCategory)) {
      if (categories.includes('All')) {
        setActiveCategory('All');
      } else {
        setActiveCategory(categories[0]);
      }
    }
  }, [categories, activeCategory]);

  // Global historical statistics calculator
  const getProductHistoricalStats = (prodId: string, prodName: string) => {
    let totalQty = 0;
    const priceSet = new Set<number>();
    
    allRooms.forEach(room => {
      room.orders.forEach(order => {
        if (order.paymentStatus === 'approved' || order.paymentStatus === 'paid_submitted') {
          order.items.forEach(item => {
            if (
              item.productId === prodId || 
              item.productName.trim().toLowerCase() === prodName.trim().toLowerCase()
            ) {
              totalQty += item.quantity;
              priceSet.add(item.unitPrice);
            }
          });
        }
      });
    });
    
    return {
      totalSold: totalQty,
      pastPrices: Array.from(priceSet).sort((a, b) => a - b)
    };
  };

  const isByAmount = campaignMode === 'by_amount';

  // Sum of subtotals for all orders (even unpaid/checking, excluding rejected)
  const communityTotalSubtotal = useMemo(() => {
    return orders.reduce((sum, order) => {
      if (order.paymentStatus !== 'rejected') {
        const orderSubtotal = order.items.reduce((itemSum, item) => itemSum + (item.quantity * item.unitPrice), 0);
        return sum + orderSubtotal;
      }
      return sum;
    }, 0);
  }, [orders]);

  // Determine current aggregate community total items ordered across ALL active orders (even unpaid/checking, excluding rejected)
  const communityTotalItems = useMemo(() => {
    return orders.reduce((sum, order) => {
      if (order.paymentStatus !== 'rejected') {
        return sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
      }
      return sum;
    }, 0);
  }, [orders]);

  // Cart Subtotal
  const cartSubtotal = useMemo(() => {
    return Object.entries(cart).reduce((sum, [productId, rawQty]) => {
      const qty = rawQty as number;
      const p = products.find(prod => prod.id === productId);
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }, [cart, products]);

  // Calculate cart items total
  const cartTotalItems = useMemo(() => {
    return (Object.values(cart) as number[]).reduce((sum: number, qty: number) => sum + qty, 0);
  }, [cart]);

  // Dynamic Metrics for evaluation
  const curCommunityMetric = isByAmount ? communityTotalSubtotal : communityTotalItems;
  const curCartMetric = isByAmount ? cartSubtotal : cartTotalItems;
  const estimatedCommunityTotal = curCommunityMetric + curCartMetric;

  // Determine active discount percent based on total quantity or amount
  const getDiscountPercent = (metricValue: number) => {
    let activePercent = 0;
    // Iterate through tiers from high to low
    const sortedTiers = [...discountTiers].sort((a,b) => b.requiredQuantity - a.requiredQuantity);
    for (const tier of sortedTiers) {
      if (metricValue >= tier.requiredQuantity) {
        activePercent = tier.discountPercent;
        break;
      }
    }
    return activePercent;
  };

  const currentCommunityDiscount = getDiscountPercent(curCommunityMetric);
  const cartEstimatedDiscount = getDiscountPercent(estimatedCommunityTotal);

  // Compute next tier details
  const nextTierDetails = useMemo(() => {
    const nextTier = discountTiers.find(tier => tier.requiredQuantity > estimatedCommunityTotal);
    if (!nextTier) return null;
    return {
      percent: nextTier.discountPercent,
      itemsNeeded: nextTier.requiredQuantity - estimatedCommunityTotal,
      required: nextTier.requiredQuantity
    };
  }, [discountTiers, estimatedCommunityTotal]);

  // Handle single item changes in cart
  const updateCartQty = (productId: string, delta: number) => {
    if (delta > 0 && currentSimulatedOrder) {
      onSelectSimulatedOrder(null);
    }
    
    // Clear editing/focus state so that button clicks instantly show the correct cart quantity
    setFocusedProductId(null);
    
    // Auto clear interval if quantity reduces to 0 (button unmount prevents mouseup/touchend from firing)
    const isZeroOrLess = ((cart[productId] || 0) + delta) <= 0;
    if (isZeroOrLess) {
      handleHoldEnd();
    }

    setCart(prev => {
      const current = prev[productId] || 0;
      const updated = current + delta;
      if (updated <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: updated };
    });
  };

  // Add-on & Append mode states for residents who want to purchase additional items inside the same group buy
  const [orderAction, setOrderAction] = useState<'append' | 'overwrite'>('overwrite');

  // Build temporary items costing in cart
  const cartItemsCost = useMemo(() => {
    let subtotal = 0;
    const itemsList: OrderItem[] = [];

    Object.entries(cart).forEach(([productId, rawQty]) => {
      const qty = rawQty as number;
      const p = products.find(prod => prod.id === productId);
      if (p) {
        const itemCost = p.price * qty;
        subtotal += itemCost;
        itemsList.push({
          productId: p.id,
          productName: p.name,
          quantity: qty,
          unitPrice: p.price
        });
      }
    });

    const discountAmount = Number(((subtotal * cartEstimatedDiscount) / 100).toFixed(2));
    const hasAlreadyPlacedOrder = orders.some(o => 
      o.unitNumber?.trim().toUpperCase() === unitNo?.trim().toUpperCase() &&
      o.neighbourName?.trim().toUpperCase() === name?.trim().toUpperCase()
    );
    const deliveryFee = (cartTotalItems > 0 && (!hasAlreadyPlacedOrder || orderAction === 'overwrite')) ? settings.deliveryFeePerPerson : 0;
    const totalPayable = subtotal - discountAmount + deliveryFee;

    return {
      items: itemsList,
      subtotal,
      discountAmount,
      deliveryFee,
      totalPayable
    };
  }, [cart, products, cartEstimatedDiscount, settings, cartTotalItems, orders, unitNo, name, orderAction]);

  const existingOrder = useMemo(() => {
    const cleanUnit = unitNo?.trim().toUpperCase();
    const cleanName = name?.trim().toUpperCase();
    if (!cleanUnit || !cleanName) return null;
    return orders.find(o => 
      o.unitNumber?.trim().toUpperCase() === cleanUnit &&
      o.neighbourName?.trim().toUpperCase() === cleanName
    );
  }, [unitNo, name, orders]);

  const addonDiffPrice = useMemo(() => {
    const coinDiscount = Number((coinsToUse * 0.1).toFixed(2));
    return Math.max(0, Number((cartItemsCost.totalPayable - coinDiscount).toFixed(2)));
  }, [cartItemsCost, coinsToUse]);

  // Compute dynamic pricing based on collected/ticked items of active order
  const collectedOrderCost = useMemo(() => {
    if (!currentSimulatedOrder) {
      return {
        collectedItems: [],
        collectedSubtotal: 0,
        collectedDiscountAmount: 0,
        collectedDeliveryFee: 0,
        collectedCoinDiscount: 0,
        collectedGrandTotal: 0,
        collectedBalanceDue: 0,
        hasUncollected: false
      };
    }
    const isEditingThisReceipt = editedItems !== null;
    const isArrivedOrCompleted = settings.status === 'arrived' || settings.status === 'completed';
    const items = isEditingThisReceipt
      ? (editedItems || [])
      : (isArrivedOrCompleted 
          ? currentSimulatedOrder.items.filter(item => item.collected !== false)
          : currentSimulatedOrder.items);

    const subtotal = items.reduce((sum, item) => {
      const actualQty = isArrivedOrCompleted && !isEditingThisReceipt
        ? (item.collectedQty !== undefined ? item.collectedQty : item.quantity)
        : item.quantity;
      return sum + (actualQty * item.unitPrice);
    }, 0);
    const discountAmount = Number(((subtotal * currentCommunityDiscount) / 100).toFixed(2));
    const hasAnyCollected = items.length > 0;
    const deliveryFee = hasAnyCollected ? currentSimulatedOrder.deliveryFee : 0;
    const coinDiscount = currentSimulatedOrder.coinDiscount || 0;
    const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee - coinDiscount);
    const balanceDue = Math.max(0, grandTotal - (currentSimulatedOrder.previousPaidAmount || 0));
    
    // An item is uncollected/shorted if collected is explicitly false OR the collectedQty is less than ordered quantity
    const hasUncollected = isArrivedOrCompleted && currentSimulatedOrder.items.some(item => {
      const actualQty = item.collectedQty !== undefined ? item.collectedQty : item.quantity;
      return item.collected === false || actualQty < item.quantity;
    });

    return {
      collectedItems: items,
      collectedSubtotal: subtotal,
      collectedDiscountAmount: discountAmount,
      collectedDeliveryFee: deliveryFee,
      collectedCoinDiscount: coinDiscount,
      collectedGrandTotal: grandTotal,
      collectedBalanceDue: balanceDue,
      hasUncollected
    };
  }, [currentSimulatedOrder, currentCommunityDiscount, settings.status, editedItems]);

  // Place order draft & Trigger Touch 'n Go checkout
  const handleCheckoutInit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !unitNo.trim() || !phone.trim()) {
      alert('Please fill in your Name, Unit Number and Phone Number.');
      return;
    }
    if (cartTotalItems <= 0) {
      alert('Your cart is empty! Please add some daily essentials first.');
      return;
    }

    if (existingOrder && existingOrder.paymentStatus === 'approved' && orderAction === 'overwrite') {
      setShowOverwriteWarning(true);
      return;
    }

    const coinDiscount = Number((coinsToUse * 0.1).toFixed(2));
    const finalTotalPayable = Math.max(0, Number((cartItemsCost.totalPayable - coinDiscount).toFixed(2)));

    let newOrder: NeighbourOrder;

    if (existingOrder && orderAction === 'append') {
      newOrder = {
        id: 'no-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),
        neighbourName: name,
        unitNumber: unitNo,
        phoneNumber: phone,
        items: cartItemsCost.items,
        subtotal: cartItemsCost.subtotal,
        discountAmount: cartItemsCost.discountAmount,
        deliveryFee: cartItemsCost.deliveryFee, // which is 0 for supplementary orders of the same unit
        coinsUsed: coinsToUse > 0 ? coinsToUse : undefined,
        coinDiscount: coinsToUse > 0 ? coinDiscount : undefined,
        referredBy: incomingReferrer || undefined,
        totalPayable: finalTotalPayable,
        paymentStatus: 'pending_payment',
        notes: notes,
        submittedAt: new Date().toISOString()
      };

      setCheckoutOrderId(newOrder.id);
      setCheckoutTotal(newOrder.totalPayable);
    } else {
      // Standard flow (or overwrite)
      newOrder = {
        id: 'no-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),
        neighbourName: name,
        unitNumber: unitNo,
        phoneNumber: phone,
        items: cartItemsCost.items,
        subtotal: cartItemsCost.subtotal,
        discountAmount: cartItemsCost.discountAmount,
        deliveryFee: cartItemsCost.deliveryFee,
        coinsUsed: coinsToUse > 0 ? coinsToUse : undefined,
        coinDiscount: coinsToUse > 0 ? coinDiscount : undefined,
        referredBy: incomingReferrer || undefined,
        totalPayable: finalTotalPayable,
        paymentStatus: 'pending_payment',
        notes: notes,
        submittedAt: new Date().toISOString()
      };

      setCheckoutOrderId(newOrder.id);
      setCheckoutTotal(newOrder.totalPayable);
    }

    onAddOrder(newOrder, orderAction === 'overwrite'); // Adds/updates order to state in App.tsx

    // Clear cart & coins. Retain profile credentials if logged in!
    setCart({});
    setCoinsToUse(0);
    setNotes('');
    if (!activeProfileUnit) {
      setName('');
      setUnitNo('');
      setPhone('');
    }

    // Instead of immediate QR scanning, trigger the new order success informing modal
    setSuccessModalOrderId(newOrder.id);
    setSuccessModalAmount(newOrder.totalPayable);
    setShowCheckoutSuccessModal(true);
  };

  // Scan finished, proceed to Slip Upload screen
  const handleQrModalDone = () => {
    setIsQrModalOpen(false);
    setShowSlipUploadScreen(true);
    if (checkoutOrderId) {
      onSelectSimulatedOrder(checkoutOrderId);
    }
  };

  // Helper reader for files uploaded to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isImage && !isPdf) {
      setLocalSlipError('Please select a valid image screenshot (PNG/JPEG) or PDF file of your payment slip.');
      return;
    }

    setLocalSlipError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && checkoutOrderId) {
        onUpdatePendingSlip(checkoutOrderId, file.name, reader.result);
        onSelectSimulatedOrder(checkoutOrderId);
        setShowSlipUploadScreen(false);
        setCheckoutOrderId(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Quick simulated dummy slip trigger if they don't have an image
  const simulatePaymentSlipUpload = () => {
    if (!checkoutOrderId) return;
    const dummyUrl = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="100%"><rect width="300" height="400" fill="%23DBEAFE"/><circle cx="150" cy="180" r="45" fill="%232563EB" opacity="0.2"/><path d="M125 180 l18 18 l35 -35" stroke="%232563EB" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="150" y="260" font-family="sans-serif" font-weight="900" fill="%232563EB" font-size="16" text-anchor="middle">RM ${checkoutTotal.toFixed(2)} PAID</text><text x="150" y="285" font-family="sans-serif" fill="%234B5563" font-size="11" text-anchor="middle">Ref: TNG-SIM-${Math.floor(Math.random() * 900000 + 100000)}</text><text x="150" y="305" font-family="sans-serif" fill="%236B7280" font-size="10" text-anchor="middle">To: Jiran Group Order</text><rect x="15" y="15" width="270" height="40" rx="6" fill="%230E3CA9"/><text x="150" y="39" fill="white" font-family="sans-serif" font-weight="bold" font-size="12" text-anchor="middle">Touch n Go eWallet (Simulated)</text></svg>`;
    
    onUpdatePendingSlip(checkoutOrderId, 'tng_payslip_simulated.png', dummyUrl);
    onSelectSimulatedOrder(checkoutOrderId);
    setShowSlipUploadScreen(false);
    setCheckoutOrderId(null);
  };

  // Filtering products
  const filteredProducts = useMemo(() => {
    return campaignProducts.filter(p => activeCategory === 'All' || p.category === activeCategory);
  }, [campaignProducts, activeCategory]);

  // Find all passive neighbour orders who have already checked out
  const paidOrApprovedOrders = useMemo(() => {
    return orders.filter(o => o.paymentStatus !== 'pending_payment');
  }, [orders]);

  // Dynamic progress tracker stages based on active setting status
  const currentStatusIndex = useMemo(() => {
    const statuses = ['gathering', 'ordered', 'delivering', 'arrived', 'completed'];
    return statuses.indexOf(settings.status);
  }, [settings.status]);

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      
      {/* SECTION: Community Pool Info, Progress Tracker & Products Browsing */}
      <div className="w-full space-y-6">
        
        {/* Community Progress Banner */}
        <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-emerald-50 rounded-2xl p-6 shadow-xl border border-emerald-800/40 relative overflow-hidden">
          {/* Decorative watermarks */}
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-15">
            <ShoppingBag className="w-64 h-64 text-emerald-300" />
          </div>

          <div className="relative z-10">
            {/* Tag and Title */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 font-sans font-semibold text-xs uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-400/10">
                {language === 'zh' ? '👥 社区拼单团购' : language === 'ms' ? '👥 TABUNG KUMPULAN' : '👥 COMMUNITY GROUP POOL'}
              </span>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
                <Clock className="w-4 h-4 text-emerald-400" />
                {language === 'zh' ? '无接触配送至大厅' : language === 'ms' ? 'Hantar ke lobi' : 'No-Contact Delivery to lobby'}
              </div>
            </div>

            <h2 className="text-2xl font-extrabold text-white mt-3 font-sans tracking-tight">
              {language === 'zh' ? `${settings.merchantName} 拼单团购` : language === 'ms' ? `Beli Kumpulan ${settings.merchantName}` : `${settings.merchantName} Group Buy`}
            </h2>
            <p className="text-emerald-100/80 text-sm mt-1 max-w-xl">
              {language === 'zh' 
                ? '与邻居拼件买，一起享受超值批发价！直接送达小区大厅。' 
                : language === 'ms' 
                ? 'Belian berkongsi dengan jiran untuk diskaun harga borong. Hantar ke lobi komuniti.' 
                : 'Pool items together with your neighbours to hit higher wholesale discounts! Delivered directly to your community door.'}
            </p>

            {/* Dynamic Interactive Tier Bar */}
            <div className="mt-6 bg-emerald-950/50 rounded-xl p-5 border border-emerald-800/30">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <span className="text-xs text-emerald-400 font-medium uppercase tracking-wider">
                    {language === 'zh' ? '当前累积拼单量' : language === 'ms' ? 'Jumlah Terkumpul' : 'Current Pooling Total'}
                  </span>
                  <div className="flex items-baseline gap-2">
                    {isByAmount ? (
                      <>
                        <span className="text-3xl font-extrabold text-white">RM {communityTotalSubtotal.toFixed(2)}</span>
                        <span className="text-sm font-sans text-emerald-300">
                          {language === 'zh' ? '社区累计总价值' : language === 'ms' ? 'nilai bersama' : 'combined group order value'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl font-extrabold text-white">{communityTotalItems}</span>
                        <span className="text-sm font-sans text-emerald-300">
                          {language === 'zh' ? '社区已拼商品数' : language === 'ms' ? 'unit jiran tempah' : 'items ordered by community'}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-yellow-400 font-semibold block">
                    {language === 'zh' ? '当前生效折扣' : language === 'ms' ? 'Diskaun Semasa' : 'Active Discount'}
                  </span>
                  <span className="text-2xl font-black text-amber-300">{currentCommunityDiscount}% OFF</span>
                </div>
              </div>

              {/* Progress track */}
              {(() => {
                const maxTierQty = discountTiers.length > 0 ? [...discountTiers].sort((a,b) => b.requiredQuantity - a.requiredQuantity)[0].requiredQuantity : 70;
                return (
                  <div className="relative w-full h-3 bg-emerald-950 rounded-full overflow-hidden mt-3 mb-2 border border-emerald-800/40">
                    <div 
                      className="absolute h-full bg-linear-to-r from-yellow-400 via-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (estimatedCommunityTotal / (maxTierQty || 1)) * 100)}%` }}
                    />
                  </div>
                );
              })()}

              {/* Tiers points indicators */}
              <div className={`grid grid-cols-2 md:grid-cols-4 gap-2 text-center mt-3 pt-2 text-[10px] text-emerald-200 border-t border-emerald-800/10`}>
                {discountTiers.slice(0, 4).map((t, idx) => (
                  <div key={t.id || idx} className="bg-emerald-950/30 p-1.5 rounded-lg border border-emerald-800/10 text-center">
                    <span className="font-semibold block text-emerald-350">{t.label || `Tier ${idx + 1}`}</span>
                    <span className="font-mono text-yellow-400 font-bold block text-xs mt-0.5">{t.discountPercent}% OFF</span>
                    <span className="font-sans text-[9px] text-emerald-300/80">
                      {isByAmount 
                        ? (language === 'zh' ? `累计满 RM ${t.requiredQuantity}` : language === 'ms' ? `Cukup RM ${t.requiredQuantity}` : `Reaching RM ${t.requiredQuantity}`)
                        : (language === 'zh' ? `累计满 ${t.requiredQuantity}件` : language === 'ms' ? `Min ${t.requiredQuantity} unit` : `Min ${t.requiredQuantity} items`)
                      }
                    </span>
                  </div>
                ))}
              </div>

              {/* Next Tier target guidance */}
              {nextTierDetails ? (
                <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs bg-amber-500/10 border border-amber-500/20 text-amber-300 px-3.5 py-2.5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <p>
                      {language === 'zh' ? (
                        <>还差 <strong>{isByAmount ? `RM ${nextTierDetails.itemsNeeded.toFixed(2)}` : `${nextTierDetails.itemsNeeded} 件`}</strong> 即可解锁 <strong>{nextTierDetails.percent}% 批发优惠价</strong>！</>
                      ) : language === 'ms' ? (
                        <>Perlu <strong>{isByAmount ? `RM ${nextTierDetails.itemsNeeded.toFixed(2)}` : `${nextTierDetails.itemsNeeded} unit`}</strong> lagi untuk diskaun <strong>{nextTierDetails.percent}%</strong>!</>
                      ) : (
                        <>Need only <strong className="font-black text-white">{isByAmount ? `RM ${nextTierDetails.itemsNeeded.toFixed(2)}` : `${nextTierDetails.itemsNeeded} unit(s)`}</strong> more to unlocking the <strong className="text-yellow-400 font-extrabold">{nextTierDetails.percent}% wholesale tier</strong>!</>
                      )}
                    </p>
                  </div>
                  {(isByAmount ? cartSubtotal : cartTotalItems) > 0 && (
                    <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded-sm bg-emerald-950">
                      {language === 'zh' 
                        ? `您的购物车贡献 +${isByAmount ? `RM ${cartSubtotal.toFixed(2)}` : `${cartTotalItems}件`}`
                        : language === 'ms'
                        ? `Troli peribadi +${isByAmount ? `RM ${cartSubtotal.toFixed(2)}` : `${cartTotalItems} unit`}`
                        : `Your cart adds +${isByAmount ? `RM ${cartSubtotal.toFixed(2)}` : `${cartTotalItems} items`}!`}
                    </span>
                  )}
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2 text-xs bg-cyan-500/10 text-cyan-300 px-3.5 py-2.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <strong>
                    {language === 'zh' ? '🔥 达成完美拼单！已解锁最高档 wholesale 特惠折扣！' : language === 'ms' ? '🔥 Hebat! Diskaun borong maksimum dicapai!' : '🔥 Incredible! Reached MAX Wholesale Super Tier!'}
                  </strong>
                </div>
              )}
            </div>
            
            {/* Deadline and Pickup Box */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans border-t border-emerald-800/30 pt-4 text-emerald-100/70">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-emerald-950/50 text-emerald-400 border border-emerald-800/30">📅</span>
                <div>
                  <span className="text-emerald-400 text-[10px] block font-mono uppercase tracking-wider">
                    {language === 'zh' ? '拼单启动时间' : language === 'ms' ? 'KEMPEN BERMULA' : 'CAMPAIGN STARTED'}
                  </span>
                  <span className="font-semibold text-white">{campaignCreatedAt.toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-emerald-950/50 text-emerald-400 border border-emerald-800/30">⌛</span>
                <div>
                  <span className="text-emerald-400 text-[10px] block font-mono uppercase tracking-wider">
                    {language === 'zh' ? '截单截止时间' : language === 'ms' ? 'TARIKH TUTUP' : 'CUTOFF DEADLINE'}
                  </span>
                  <span className="font-semibold text-white">{new Date(settings.deadline).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="col-span-full bg-slate-900/50 border border-slate-750/30 p-2.5 rounded-xl flex items-center justify-between">
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wide">
                  {language === 'zh' ? '🔥 剩余拼单时间:' : language === 'ms' ? '🔥 Masa Tinggal:' : '🔥 Time Left:'}
                </span>
                <CountdownTimer deadline={settings.deadline} />
              </div>
              
              <div className="flex items-center gap-2.5 col-span-full">
                <span className="p-1.5 rounded-lg bg-emerald-950/50 text-emerald-400 border border-emerald-800/30">📍</span>
                <div>
                  <span className="text-emerald-400 text-[10px] block font-mono uppercase tracking-wider">
                    {language === 'zh' ? '大厅自取地点门牌号' : language === 'ms' ? 'LOBI / TEMPAT KUTIPAN' : 'LOBBY / COLLECTING SPOT'}
                  </span>
                  <span className="font-semibold text-white">{settings.organizerUnit}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Live Delivery Status Tracker for Neighbours */}
        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
            <div>
              <h3 className="text-md font-black text-emerald-950 flex items-center gap-2">
                <Clock className="w-4.5 h-4.5 text-emerald-600" />
                {language === 'zh' ? '🚚 拼单状态配送追踪' : language === 'ms' ? '🚚 Penjejakan Penghantaran' : '🚚 Delivery Tracking'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'zh' ? '发起人 Derick Lim 实时更新物理状态' : language === 'ms' ? 'Status dikemaskini secara langsung oleh Ketua Kumpulan' : 'Real-time status updated directly from Group Lead'}
              </p>
            </div>
            <span className={`px-3 py-1.5 text-[10px] font-bold rounded-full uppercase tracking-widest ${
              settings.status === 'gathering' ? 'bg-amber-50 text-amber-700 border border-amber-200/60' :
              settings.status === 'ordered' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60' :
              settings.status === 'delivering' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
              'bg-emerald-600 text-white shadow-xs shadow-emerald-200'
            }`}>
              {settings.status === 'gathering' ? (lang === 'zh' ? '🍎 拼单进行中' : lang === 'ms' ? '🍎 Pengumpulan Pesanan' : '🍎 pooling orders') :
               settings.status === 'ordered' ? (lang === 'zh' ? '📦 已向厂家订购' : lang === 'ms' ? '📦 Tempahan Bulk' : '📦 ordered bulk') :
               settings.status === 'delivering' ? (lang === 'zh' ? '🚚 分发配送中' : lang === 'ms' ? '🚚 Dalam Penghantaran' : '🚚 in shipment') :
               settings.status === 'arrived' ? (lang === 'zh' ? '📍 已送达大厅' : lang === 'ms' ? '📍 Sampai Lobi' : '📍 arrived / lobby') :
               (lang === 'zh' ? '✅ 团购已完成' : lang === 'ms' ? '✅ Selesai' : '✅ completed')}
            </span>
          </div>

          {/* Stepper timeline */}
          <div className="grid grid-cols-5 relative pt-4 text-center">
            
            {/* Horizontal progress bar */}
            <div className="absolute top-7 left-[10%] right-[10%] h-1 bg-slate-100 z-0">
              <div 
                className="h-full bg-emerald-600 transition-all duration-500" 
                style={{ width: `${(currentStatusIndex / 4) * 100}%` }}
              />
            </div>

            {/* Step 1: Gathering */}
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                currentStatusIndex >= 0 ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' : 'bg-slate-100 text-slate-400'
              }`}>
                <ShoppingCart className="w-4 h-4" />
              </div>
              <span className="text-[9px] sm:text-[10px] min-w-0 w-full font-bold text-slate-700 mt-2 block truncate">
                {lang === 'zh' ? '社区拼单' : lang === 'ms' ? 'Berkumpul' : 'Gathering'}
              </span>
              <span className="text-[8px] sm:text-[9px] min-w-0 w-full text-slate-400 mt-0.5 font-mono truncate">
                {lang === 'zh' ? '开放选购' : lang === 'ms' ? 'Troli Buka' : 'Open Cart'}
              </span>
            </div>

            {/* Step 2: Ordered */}
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                currentStatusIndex >= 1 ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' : 'bg-slate-100 text-slate-400'
              }`}>
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-[9px] sm:text-[10px] min-w-0 w-full font-bold text-slate-700 mt-2 block truncate">
                {lang === 'zh' ? '统一下单' : lang === 'ms' ? 'Ditempah' : 'Placed'}
              </span>
              <span className="text-[8px] sm:text-[9px] min-w-0 w-full text-slate-400 mt-0.5 font-mono truncate">
                {lang === 'zh' ? '厂家订货' : lang === 'ms' ? 'Pukal' : 'Bulk'}
              </span>
            </div>

            {/* Step 3: Delivering */}
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                currentStatusIndex >= 2 ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' : 'bg-slate-100 text-slate-400'
              }`}>
                <RefreshCw className="w-4 h-4 animate-spin-slow" />
              </div>
              <span className="text-[9px] sm:text-[10px] min-w-0 w-full font-bold text-slate-700 mt-2 block truncate">
                {lang === 'zh' ? '分发中' : lang === 'ms' ? 'Transit' : 'Transit'}
              </span>
              <span className="text-[8px] sm:text-[9px] min-w-0 w-full text-slate-400 mt-0.5 font-mono truncate">
                {lang === 'zh' ? '路途中' : lang === 'ms' ? 'Atas Jalan' : 'On route'}
              </span>
            </div>

            {/* Step 4: Arrived */}
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                currentStatusIndex >= 3 ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' : 'bg-slate-100 text-slate-400'
              }`}>
                <MapPin className="w-4 h-4" />
              </div>
              <span className="text-[9px] sm:text-[10px] min-w-0 w-full font-bold text-slate-700 mt-2 block truncate">
                {lang === 'zh' ? '已送达' : lang === 'ms' ? 'Sampai' : 'Arrived'}
              </span>
              <span className="text-[8px] sm:text-[9px] min-w-0 w-full text-slate-400 mt-0.5 font-mono truncate">
                {lang === 'zh' ? '社区大厅' : lang === 'ms' ? 'Di Lobi' : 'At Lobby'}
              </span>
            </div>

            {/* Step 5: Completed */}
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                currentStatusIndex >= 4 ? 'bg-emerald-600 text-white ring-4 ring-emerald-50' : 'bg-slate-100 text-slate-400'
              }`}>
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-[9px] sm:text-[10px] min-w-0 w-full font-bold text-slate-700 mt-2 block truncate">
                {lang === 'zh' ? '已完成' : lang === 'ms' ? 'Selesai' : 'Done'}
              </span>
              <span className="text-[8px] sm:text-[9px] min-w-0 w-full text-slate-400 mt-0.5 font-mono truncate">
                {lang === 'zh' ? '感谢拼团' : lang === 'ms' ? 'Tamat' : 'Completed'}
              </span>
            </div>

          </div>

          {/* Prompt regarding current status */}
          <div className="mt-5 bg-[#F4F7F2]/55 border border-emerald-100 text-xs rounded-2xl p-4 text-slate-600 flex items-start gap-2.5">
            <span className="p-0.5 text-emerald-600 font-sans">💡</span>
            <div>
              {settings.status === 'gathering' && (
                <p>
                  {lang === 'zh' ? (
                    <span><strong>拼单阶段激活中！</strong>您可以在下方浏览并选购商品，将它们加入购物车，扫描 TNG 支付后提交，并邀请同一个 Block 的邻居群友一起加入购买来解锁更低折扣价！</span>
                  ) : lang === 'ms' ? (
                    <span><strong>Fasa pengumpulan pesanan sedang aktif!</strong> Anda boleh melayari barangan di bawah, tambah ke troli, imbas TNG untuk membayar dan menjemput jiran-jiran blok untuk sertai bersama!</span>
                  ) : (
                    <span><strong>Gathering phase is active!</strong> You can browse items below, add them to your order, scan TNG to pay, and invite fellow neighbours in your block chat group to join and save!</span>
                  )}
                </p>
              )}
              {settings.status === 'ordered' && (
                <p>
                  {lang === 'zh' ? (
                    <span><strong>统一下单已完成！</strong>负责人已汇总拼单，并向厂家下达采购。新订单通道已关闭，已提交的邻居可以通过侧边栏/订单列表核对当前的审批状态。</span>
                  ) : lang === 'ms' ? (
                    <span><strong>Tempahan pukal selesai!</strong> Penganjur telah menghantar jumlah pesanan muktamad kepada pembekal dan tempahan baru ditutup sementara. Sila semak status pembayaran di pesanan anda.</span>
                  ) : (
                    <span><strong>Wholesale ordered!</strong> Derick has placed the final quantity list with the supplier. New orders are closed, but registered neighbours can check their payment status in the sidebar.</span>
                  )}
                </p>
              )}
              {settings.status === 'delivering' && (
                <p>
                  {lang === 'zh' ? (
                    <span><strong>分发运输配送中！</strong>新鲜采摘收割的产品正运送往社区途中。请做好准备下楼取货。目标配送点即将送达。</span>
                  ) : lang === 'ms' ? (
                    <span><strong>Logistik sedang berjalan!</strong> Barangan segar dalam transit ke komuniti kita. Sediakan beg mesra-alam anda untuk pengambilan tidak lama lagi.</span>
                  ) : (
                    <span><strong>Logistics in progress!</strong> The fresh items are in-transit. Prepare your eco-bags. Target lobby arrival soon.</span>
                  )}
                </p>
              )}
              {settings.status === 'arrived' && (
                <p>
                  {lang === 'zh' ? (
                    <span><strong>📍 货物已抵达，可到大厅自取！</strong>新鲜分拣的产品已按单分类存放在 <strong>{settings.organizerUnit}</strong>。请查看您的提货回执并前往领取。</span>
                  ) : lang === 'ms' ? (
                    <span><strong>📍 Sedia untuk diambil!</strong> Produk telah sampai dan disusun mengikut unit di <strong>{settings.organizerUnit}</strong>. Sila bawa slip anda dan jumpa penganjur di lobi.</span>
                  ) : (
                    <span><strong>📍 Ready for Pick-up!</strong> Fresh batch has arrived and sorted at <strong>{settings.organizerUnit}</strong>. Please match your slip, look for Derick, and pick up your trays/bags.</span>
                  )}
                </p>
              )}
              {settings.status === 'completed' && (
                <p>
                  {lang === 'zh' ? (
                    <span><strong>本场拼单圆满闭幕！</strong>所有产品已被分发邻居手里领取完毕。感谢大家的支持。社区拼单不仅保质保鲜，更是帮所有居民一起省下大笔成本！</span>
                  ) : lang === 'ms' ? (
                    <span><strong>Kempen Ditutup!</strong> Semua barangan telah selamat diambil oleh jiran tetangga. Terima kasih kerana menjadikan kawasan kediaman kita lebih jimat dan lestari!</span>
                  ) : (
                    <span><strong>Batch Closed!</strong> All distribution items collected successfully. Thank you for making our neighborhood community more sustainable and cost-effective!</span>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>


        {/* PRODUCTS SECTION */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 font-sans flex items-center gap-2">
                🛒 {language === 'zh' ? '每日特供商品目录' : language === 'ms' ? 'Katalog Barangan Harian' : 'Daily Essentials Catalog'}
              </h3>
              <p className="text-xs text-slate-500 font-sans">
                {language === 'zh'
                  ? '直采团队统筹批发价（在达成邻里拼单折扣档位之前的基础单价）'
                  : language === 'ms'
                  ? 'Harga borong kumpulan sebelum diskaun gabungan diaktifkan'
                  : 'Wholesale group buy pricing before community pooling discounts'}
              </p>
            </div>
            
            {/* Category Filter Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all border ${
                    activeCategory === cat
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-100'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProducts.map(p => {
              const inCartQty = cart[p.id] || 0;
              return (
                <div 
                  key={p.id} 
                  className={`bg-white rounded-[1.75rem] border p-5 shadow-2xs hover:shadow-md transition-all flex gap-4 ${
                    inCartQty > 0 ? 'border-emerald-500 bg-[#F4F7F2]/60 ring-2 ring-emerald-500/10' : 'border-slate-100'
                  }`}
                >
                  {/* High Quality Product Cover Image instead of raw emoji */}
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden relative shrink-0">
                    {p.image && (p.image.startsWith('http') || p.image.startsWith('data:image')) ? (
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform" 
                        onClick={() => setZoomedImage(p.image)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-800 font-bold text-sm text-center p-1 font-mono">
                        {p.name ? p.name.substring(0, 2).toUpperCase() : 'CO'}
                      </div>
                    )}
                    {inCartQty > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] w-5.5 h-5.5 rounded-full font-black flex items-center justify-center shadow-sm z-10">
                        {inCartQty}
                      </span>
                    )}
                  </div>

                  {/* Details column */}
                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-1 flex-wrap">
                        <span className="inline-block px-1.5 py-0.5 rounded-md text-[10px] uppercase font-bold text-slate-400 bg-slate-100">
                          {p.category}
                        </span>
                        
                        {/* Historical stats mini markers */}
                        {(() => {
                          const stats = getProductHistoricalStats(p.id, p.name);
                          return (
                            <div className="flex gap-1 select-none">
                              {stats.totalSold > 0 && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 bg-sky-50 text-sky-700 rounded-md border border-sky-100">
                                  📦 Sold: {stats.totalSold} {p.unit}s
                                </span>
                              )}
                              {stats.pastPrices.length > 0 && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-800 rounded-md border border-amber-100" title={`Historical transact prices: ${stats.pastPrices.map(pr => `RM ${pr.toFixed(2)}`).join(', ')}`}>
                                  💸 Prev: {stats.pastPrices.map(pr => `RM${pr.toFixed(2)}`).join('/')}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                      <h4 className="font-semibold text-slate-800 text-sm leading-tight break-words whitespace-normal mt-1">{p.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{p.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-50">
                      <div>
                        <span className="text-xs text-slate-400">Unit Price</span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-slate-800 font-sans text-sm">RM {p.price.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-400">/{p.unit}</span>
                        </div>
                      </div>

                      {/* Add Button with quantity controls */}
                      {settings.status !== 'gathering' ? (
                        <span className="text-[10px] text-slate-400 italic font-bold uppercase tracking-wider">Closed</span>
                      ) : inCartQty === 0 ? (
                        <button
                          onClick={() => {
                            updateCartQty(p.id, 1);
                          }}
                          className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-black rounded-full transition-colors border border-emerald-200"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full p-1 h-8">
                          <button
                            type="button"
                            onMouseDown={() => handleHoldStart(p.id, -1)}
                            onMouseUp={handleHoldEnd}
                            onMouseLeave={handleHoldEnd}
                            onTouchStart={() => handleHoldStart(p.id, -1)}
                            onTouchEnd={handleHoldEnd}
                            className="bg-white hover:bg-emerald-100 text-emerald-800 w-6 h-6 rounded-full font-black text-sm flex items-center justify-center cursor-pointer shadow-3xs select-none active:scale-90 transition-all"
                            title="Hold down for auto-decrease"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={focusedProductId === p.id ? focusedQtyText : inCartQty}
                            onFocus={() => {
                              setFocusedProductId(p.id);
                              setFocusedQtyText(String(inCartQty));
                            }}
                            onChange={(e) => {
                              const text = e.target.value;
                              setFocusedQtyText(text);
                              const parsed = parseInt(text, 10);
                              if (!isNaN(parsed) && parsed > 0) {
                                setCart(prev => ({ ...prev, [p.id]: parsed }));
                              }
                            }}
                            onBlur={() => {
                              setFocusedProductId(null);
                              const parsed = parseInt(focusedQtyText, 10);
                              if (isNaN(parsed) || parsed <= 0) {
                                setCart(prev => {
                                  const copy = { ...prev };
                                  delete copy[p.id];
                                  return copy;
                                });
                              } else {
                                setCart(prev => ({ ...prev, [p.id]: parsed }));
                              }
                            }}
                            className="w-12 text-center text-xs font-black text-emerald-950 font-mono bg-white border border-emerald-200 rounded-md focus:border-emerald-550 focus:outline-hidden py-0.5 px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onMouseDown={() => handleHoldStart(p.id, 1)}
                            onMouseUp={handleHoldEnd}
                            onMouseLeave={handleHoldEnd}
                            onTouchStart={() => handleHoldStart(p.id, 1)}
                            onTouchEnd={handleHoldEnd}
                            className="bg-white hover:bg-emerald-100 text-emerald-800 w-6 h-6 rounded-full font-black text-sm flex items-center justify-center cursor-pointer shadow-3xs select-none active:scale-90 transition-all"
                            title="Hold down for auto-increase"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SECTION: Interactive Cart checkout form / Active Order Tracker */}
      <div className="w-full animate-fade-in flex flex-col gap-6">
        
        {/* 🔑 INTEGRATED COMMUNITY RESIDENT ACCOUNT & COINS HUB */}
        <div className="order-2 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-[2rem] p-5.5 shadow-xl border border-indigo-950 relative overflow-hidden text-left">
          {/* Decorative subtle background ring */}
          <div className="absolute right-[-15px] top-[-15px] opacity-10 pointer-events-none">
            <Award className="w-36 h-36 text-indigo-400 rotate-12" />
          </div>
          
          <div className="relative z-10 space-y-4">
            
            {/* Header Identity Bar */}
            <div className="flex items-center justify-between pb-3.5 border-b border-indigo-850/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-455/20">
                  <User className="w-4 h-4 text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-sans font-black text-xs sm:text-sm tracking-wide text-indigo-105 uppercase">
                    Resident Member Hub
                  </h3>
                  <p className="text-[10px] text-indigo-300/80 mt-0.5">Community Sign-In & Points Bank</p>
                </div>
              </div>
              
              {activeProfile ? (
                <span className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-black px-2.5 py-1 rounded-full border border-emerald-500/30 shadow-xs">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shrink-0"></span>
                  <span>Active Jiran</span>
                </span>
              ) : (
                <span className="bg-amber-500/10 text-amber-305 text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full border border-amber-500/20">
                  Not Logged In
                </span>
              )}
            </div>

            {/* CASE 1: VERIFIED ACTIVE USER LOGGED IN */}
            {activeProfile ? (
              <div className="space-y-4">
                
                {/* Visual Resident Wallet Pass Card */}
                <div className="bg-indigo-900/25 border border-indigo-850/40 rounded-2xl p-4 flex items-start justify-between gap-3 relative overflow-hidden shadow-inner">
                  <div className="space-y-1.5 text-left">
                    <span className="text-[9px] uppercase font-black tracking-wider text-indigo-400/90 font-mono">Verified Citizen Pass</span>
                    <h4 className="text-base font-black text-white flex items-center gap-1.5 leading-tight">
                      {activeProfile.name}
                      <Award className="w-4 h-4 text-amber-400 shrink-0" />
                    </h4>
                    <div className="space-y-1 font-mono text-[11px] text-indigo-100/75">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>Unit No: <strong className="text-indigo-200 uppercase tracking-wide">{activeProfile.unitNo}</strong></span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>Contact: <strong className="text-indigo-200">{activeProfile.phone}</strong></span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleNeighborLogout}
                    type="button"
                    className="p-2 bg-indigo-900/50 hover:bg-rose-950/45 text-indigo-300 hover:text-rose-300 rounded-xl transition-all shrink-0 cursor-pointer border border-indigo-805/30 hover:border-rose-900/30"
                    title="Logout device session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Account Balances and Offsets */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-indigo-950/65 p-3 rounded-2xl border border-indigo-900/60 text-left">
                    <span className="text-[9.5px] uppercase tracking-wider text-indigo-400 block font-bold">
                      {language === 'zh' ? '拼单金币钱包' : language === 'ms' ? 'Dompet Syiling Ganjaran' : 'Group Order Coins Wallet'}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
                      <span className="font-mono font-black text-lg text-amber-350">
                        {statsForMyCoins.net}
                      </span>
                      <span className="text-[10px] font-bold text-indigo-300">
                        {language === 'zh' ? '阶金币' : language === 'ms' ? 'Syiling' : 'Coins'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-indigo-950/65 p-3 rounded-2xl border border-indigo-900/60 text-left">
                    <span className="text-[9.5px] uppercase tracking-wider text-indigo-400 block font-bold">Pre-calculated Offsets</span>
                    <div className="flex items-center gap-1 mt-1 font-mono text-base font-black text-emerald-400">
                      <span>RM {(statsForMyCoins.net * 0.1).toFixed(2)} Cash</span>
                    </div>
                  </div>
                </div>

                {/* Sub-tabs Panel */}
                {(() => {
                  // Filter orders placed by this logged-in unit No
                  const myOrders = orders.filter(o => 
                    o.unitNumber?.trim().toUpperCase() === activeProfile?.unitNo?.trim().toUpperCase()
                  );

                  return (
                    <div className="space-y-3 pt-1 border-t border-indigo-900/40">
                      
                      {/* Tab Selectors */}
                      <div className="flex bg-indigo-950/80 rounded-xl p-1 gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveHubTab('history')}
                          className={`flex-1 py-1.5 px-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                            activeHubTab === 'history' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-300 hover:text-white'
                          }`}
                        >
                          📦 {language === 'zh' ? '历史记录' : language === 'ms' ? 'Sejarah' : 'History'} ({myOrders.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveHubTab('share')}
                          className={`flex-1 py-1.5 px-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                            activeHubTab === 'share' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-300 hover:text-white'
                          }`}
                        >
                          🔗 {language === 'zh' ? '推荐邻居' : language === 'ms' ? 'Rujuk Jiran' : 'Refer Jiran'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveHubTab('edit')}
                          className={`flex-1 py-1.5 px-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                            activeHubTab === 'edit' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-300 hover:text-white'
                          }`}
                        >
                          ⚙️ {language === 'zh' ? '编辑资料' : language === 'ms' ? 'Edit Profil' : 'Edit Profile'}
                        </button>
                      </div>

                      {/* Tab Content 1: Orders History */}
                      {activeHubTab === 'history' && (
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {myOrders.length === 0 ? (
                            <div className="py-5 px-3 text-center text-indigo-300/80 text-[10.5px] bg-indigo-950/40 rounded-xl border border-indigo-900 border-dashed">
                              No orders placed yet. Add daily items to the pool below to start earning cashback!
                            </div>
                          ) : (
                            myOrders.map(order => (
                              <div key={order.id} className="bg-indigo-950/45 rounded-xl p-3 border border-indigo-900 text-left space-y-2 text-xs">
                                <div className="flex justify-between items-center">
                                  <div className="font-mono text-[11px]">
                                    <div className="text-[10px] text-indigo-300 font-sans font-bold flex items-center gap-1 mb-0.5">
                                      <span>👤 {order.neighbourName}</span>
                                    </div>
                                    <span className="text-white font-extrabold text-[12px]">RM {order.totalPayable.toFixed(2)}</span>
                                    <span className="text-indigo-400"> • ID #{order.id}</span>
                                  </div>
                                  <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wide border ${
                                    order.paymentStatus === 'approved' ? 'bg-emerald-500/10 text-emerald-305 border-emerald-500/20' :
                                    order.paymentStatus === 'paid_submitted' ? 'bg-amber-500/10 text-amber-305 border-amber-500/20' :
                                    'bg-rose-500/10 text-rose-305 border-rose-500/20'
                                  }`}>
                                    {order.paymentStatus === 'approved' ? 'Approved' :
                                     order.paymentStatus === 'paid_submitted' ? 'Verifying' :
                                     'Unpaid'}
                                  </span>
                                </div>

                                {order.previousPaidAmount && order.previousPaidAmount > 0 ? (
                                  <div className="text-[10px] text-indigo-350 space-y-0.5 border-y border-dashed border-indigo-900/40 py-1 font-sans">
                                    <div className="flex justify-between text-[9px] text-indigo-400">
                                      <span>Paid Earlier (已付):</span>
                                      <span className="font-mono">RM {order.previousPaidAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-amber-400 font-bold">
                                      <span>Additional (追加):</span>
                                      <span className="font-mono">RM {(order.additionalAmountPayable ?? (order.totalPayable - order.previousPaidAmount)).toFixed(2)}</span>
                                    </div>
                                  </div>
                                ) : null}

                                <div className="text-[10px] text-indigo-300/95 break-words whitespace-normal leading-normal">
                                  {order.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}
                                </div>

                                <div className="flex gap-1.5 justify-end">
                                  {settings.status === 'gathering' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onSelectSimulatedOrder(null);
                                        // Seat profile info
                                        setName(order.neighbourName);
                                        setUnitNo(order.unitNumber);
                                        setPhone(order.phoneNumber);
                                        setActiveProfileUnit?.(order.unitNumber.trim().toUpperCase());
                                      }}
                                      className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[9px] font-black transition-all cursor-pointer shadow-xs"
                                    >
                                      ➕ 追加 (Add-on)
                                    </button>
                                  )}
                                  
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectSimulatedOrder(order.id);
                                      setTimeout(() => {
                                        const el = document.getElementById('active-receipt-container');
                                        if (el) {
                                          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        }
                                      }, 80);
                                    }}
                                    className="px-2 py-1 bg-indigo-900/60 hover:bg-indigo-850 text-indigo-200 rounded-lg text-[9px] font-bold transition-all cursor-pointer flex items-center gap-0.5"
                                  >
                                    View Receipt <ArrowRight className="w-2.5 h-2.5 text-indigo-400" />
                                  </button>
                                  
                                  {order.paymentStatus === 'pending_payment' && (
                                    <>
                                      {(settings.status === 'arrived' || settings.status === 'completed') && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setCheckoutOrderId(order.id);
                                              setCheckoutTotal(order.totalPayable);
                                              setIsQrModalOpen(true);
                                            }}
                                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black transition-all cursor-pointer shadow-xs"
                                          >
                                            Scan Pay
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setCheckoutOrderId(order.id);
                                              setCheckoutTotal(order.totalPayable);
                                              setShowSlipUploadScreen(true);
                                              onSelectSimulatedOrder(order.id);
                                            }}
                                            className="px-2 py-1 bg-amber-550 hover:bg-amber-600 text-white rounded-lg text-[9px] font-semibold transition-all cursor-pointer shadow-xs"
                                          >
                                            Upload Slip
                                          </button>
                                        </>
                                      )}
                                      {settings.status === 'gathering' && (
                                        confirmCancelOrderId === order.id ? (
                                          <div className="flex items-center gap-1 bg-rose-50 border border-rose-200/50 rounded-lg p-1 animate-in fade-in zoom-in-95 duration-100 shrink-0">
                                            <span className="text-[8px] text-rose-700 font-bold px-1 py-0.5">Cancel?</span>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onDeleteOrder(order.id);
                                                setConfirmCancelOrderId(null);
                                                if (currentSimulatedOrder?.id === order.id) {
                                                  onSelectSimulatedOrder(null);
                                                }
                                                if (checkoutOrderId === order.id) {
                                                  setCheckoutOrderId(null);
                                                }
                                              }}
                                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[8.5px] font-extrabold cursor-pointer"
                                            >
                                              Yes
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmCancelOrderId(null)}
                                              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[8.5px] font-bold cursor-pointer"
                                            >
                                              No
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => setConfirmCancelOrderId(order.id)}
                                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[9px] font-black transition-all cursor-pointer shadow-xs"
                                          >
                                            🗑️ Cancel (取消)
                                          </button>
                                        )
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* Tab Content 2: Share Invite link generator */}
                      {activeHubTab === 'share' && (
                        <div className="bg-indigo-950/70 rounded-xl p-3 border border-indigo-900 border-dashed text-left space-y-2 text-[11px]">
                          <p className="text-indigo-200 leading-normal">
                            Invite residents to order! Give your unique referral Unit ID <strong className="text-amber-300 uppercase tracking-widest font-extrabold font-mono">{activeProfile.unitNo}</strong> on checkout or send them this direct link:
                          </p>
                          <div className="bg-indigo-950 px-2 py-1.5 rounded border border-indigo-900/60 font-mono text-[9.5px] text-indigo-300 break-all select-all font-semibold">
                            {window.location.origin}{window.location.pathname}?room={activeRoomId || "room-veggies-eggs"}&ref={activeProfile.unitNo.replace(/\s+/g, '')}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const shareUrl = `${window.location.origin}${window.location.pathname}?room=${activeRoomId || "room-veggies-eggs"}&ref=${activeProfile.unitNo.replace(/\s+/g, '')}`;
                              navigator.clipboard.writeText(shareUrl);
                              alert("Referral URL successfully copied to clipboard!");
                            }}
                            className="w-full py-1.5 bg-indigo-700 hover:bg-indigo-650 text-white rounded-lg text-[10px] font-black transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy My Personal Invite Link
                          </button>
                        </div>
                      )}

                      {/* Tab Content 3: Edit Profile */}
                      {activeHubTab === 'edit' && (
                        <div className="space-y-2 text-left text-xs bg-indigo-950/65 p-3 rounded-2xl border border-indigo-900/60">
                          <div>
                            <label className="text-indigo-300 text-[10px] font-bold block mb-1">
                              {language === 'zh' ? '真实姓名' : language === 'ms' ? 'Nama Penuh Anda' : 'Your Full Name'}
                            </label>
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="w-full bg-indigo-900/30 border border-indigo-850/50 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 font-bold text-white focus:outline-hidden text-[11px]"
                            />
                          </div>

                          <div>
                            <label className="text-indigo-300 text-[10px] font-bold block mb-1">
                              {language === 'zh' ? '房号/单位' : language === 'ms' ? 'No Unit Khas' : 'Unit Number'}
                            </label>
                            <input
                              type="text"
                              value={unitNo}
                              onChange={(e) => setUnitNo(e.target.value)}
                              className="w-full bg-indigo-900/30 border border-indigo-850/50 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 font-bold text-white focus:outline-hidden text-[11px] uppercase"
                            />
                          </div>

                          <div>
                            <label className="text-indigo-300 text-[10px] font-bold block mb-1">
                              {language === 'zh' ? '电话号码' : language === 'ms' ? 'Nombor Telefon' : 'Phone Number'}
                            </label>
                            <input
                              type="text"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="w-full bg-indigo-900/30 border border-indigo-850/50 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 font-bold text-white focus:outline-hidden text-[11px]"
                            />
                          </div>

                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={handleUpdateActiveProfileWrapper}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10.5px] font-black tracking-wide transition-all text-center cursor-pointer shadow-xs"
                            >
                              {language === 'zh' ? '✓ 保存并同步更新资料' : language === 'ms' ? '✓ Simpan & Segerakkan Profil' : '✓ Save & Synchronize Profile'}
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })()}

              </div>
            ) : (
              /* CASE 2: NON LOGGED IN USER INTERACTION PORTAL */
              <div className="space-y-3.5">
                <p className="text-[11px] text-indigo-300 leading-normal text-left">
                  Sign in or create your permanent neighborhood account to track order histories, check coins balance, and auto-populate checkout details!
                </p>

                {/* Registry Signup Form inline */}
                <div className="space-y-2.5 text-left text-xs">
                  {(() => {
                    // Create standalone transient states so we don't pollute checking state before sign-in submission
                    const [subName, setSubName] = useState('');
                    const [subUnit, setSubUnit] = useState('');
                    const [subPhone, setSubPhone] = useState('');

                    return (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-indigo-300 block font-bold mb-1">Your Name</label>
                            <input
                              type="text"
                              placeholder="e.g. Auntie Sally"
                              value={subName}
                              onChange={(e) => setSubName(e.target.value)}
                              className="w-full bg-indigo-950/90 border border-indigo-850 text-white rounded-lg px-2.5 py-1.5 focus:outline-hidden text-[11px] font-bold placeholder-slate-500"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-indigo-300 block font-bold mb-1">Unit Number</label>
                            <input
                              type="text"
                              placeholder="e.g. A-15-08"
                              value={subUnit}
                              onChange={(e) => setSubUnit(e.target.value.toUpperCase())}
                              className="w-full bg-indigo-950/90 border border-indigo-850 text-white rounded-lg px-2.5 py-1.5 focus:outline-hidden text-[11px] font-bold placeholder-slate-500 uppercase"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <label className="text-[10px] text-indigo-300 block font-bold mb-1">Phone Number</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="e.g. 012-3456789"
                              value={subPhone}
                              onChange={(e) => setSubPhone(e.target.value)}
                              className="flex-1 bg-indigo-950/90 border border-indigo-850 text-white rounded-lg px-2.5 py-1.5 focus:outline-hidden text-[11px] font-bold placeholder-slate-500"
                            />
                            
                            <button
                              type="button"
                              onClick={() => {
                                handleLoginRegister(subName, subUnit, subPhone);
                              }}
                              className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10.5px] font-black tracking-wide shrink-0 transition-all flex items-center gap-1 shadow-md cursor-pointer"
                            >
                              <LogIn className="w-3.5 h-3.5 text-indigo-200" /> Sign In
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

              </div>
            )}

          </div>
        </div>

        {/* Sliploader Overlay Modal simulation */}
        {showSlipUploadScreen && (
          <div className="bg-amber-50 rounded-2xl border-2 border-dashed border-amber-300 p-5 shadow-lg space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="text-xl">📸</span>
              <div>
                <h4 className="font-bold text-amber-800 text-sm">Payment Receipt Submission</h4>
                <p className="text-xs text-amber-700 mt-1">
                  Almost Done! If you have scanned & paid using Touch 'n Go, please upload your screenshot payment receipt below so organizer can approve your bulk pricing.
                </p>
              </div>
            </div>

            <div className="border border-amber-200 rounded-[2rem] bg-white p-5 text-center">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,application/pdf"
                className="hidden"
              />
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="py-6 px-4 border border-dashed border-slate-200 rounded-2xl hover:bg-[#F4F7F2]/40 cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                <div className="p-2.5 bg-emerald-50 rounded-full text-emerald-700">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Click to Select Payment Slip / Receipt</span>
                <span className="text-[10px] text-slate-400">Works with PNG, JPEG screenshot or PDF document</span>
              </div>

              {localSlipError && (
                <p className="text-red-500 font-semibold text-[10px] mt-2">{localSlipError}</p>
              )}

              <div className="text-xs text-slate-400 font-mono my-3">— OR SIMULATE PAY —</div>

              <button
                type="button"
                onClick={simulatePaymentSlipUpload}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
              >
                ⚡ Simulate Instant Slip Upload
              </button>
            </div>
            
            <button
              onClick={() => {
                setShowSlipUploadScreen(false);
                setCheckoutOrderId(null);
              }}
              className="w-full text-center text-slate-500 hover:text-slate-700 underline text-xs font-medium cursor-pointer"
            >
              Cancel Receipt Upload
            </button>
          </div>
        )}



        {/* RENDER ACTIVE ORDER SCREEN OR NEW CART SCREEN */}
        {currentSimulatedOrder ? (
          /* PREVIOUS NEIGHBOR ORDER DETAILED RECEIPT / STATS SCREEN */
          <div id="active-receipt-container" className="bg-white rounded-[2rem] border border-slate-200/60 shadow-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Receipt for {currentSimulatedOrder.neighbourName}</h4>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex flex-wrap items-center gap-2">
                  <span>Order ID: #{currentSimulatedOrder.id}</span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                currentSimulatedOrder.paymentStatus === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                currentSimulatedOrder.paymentStatus === 'paid_submitted' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                (settings.status !== 'arrived' && settings.status !== 'completed') ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                'bg-rose-50 text-rose-700 border border-rose-105'
              }`}>
                {currentSimulatedOrder.paymentStatus === 'approved' ? 'Payment Approved' :
                 currentSimulatedOrder.paymentStatus === 'paid_submitted' ? 'Submitted Slip' :
                 (settings.status !== 'arrived' && settings.status !== 'completed') ? 'Awaiting Arrival' :
                 'Awaiting Payment'}
              </span>
            </div>

            {/* Direct Edit and Cancel Controls under gathering status */}
            {settings.status === 'gathering' && editedItems === null && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs space-y-2.5">
                <div className="flex items-start gap-1.5 text-amber-900">
                  <span className="text-base">✏️</span>
                  <div>
                    <p className="font-sans font-black uppercase tracking-wide text-[11px]">{language === 'zh' ? '自由修改采购商品及数量' : 'Edit Receipt Goods & QTY'}</p>
                    <p className="font-sans text-[10px] text-amber-700 leading-normal mt-0.5">
                      {language === 'zh' 
                        ? '只要本场拼单仍处于【正在募集中】状态，邻居随时可以点击修改单内商品、增减数量、添加其他拼单商品，或直接取消整个拼单。'
                        : 'As long as the campaign is still GATHERING, you can freely modify lines, tweak QTYs, append other items, or cancel your order anytime!'}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditedItems(currentSimulatedOrder.items.map(it => ({ ...it })));
                    }}
                    className="py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm font-sans"
                  >
                    ✏️ {language === 'zh' ? '开始修改订单' : 'Edit Order'}
                  </button>

                  {confirmCancelOrderId === currentSimulatedOrder.id ? (
                    <div className="flex items-center justify-center gap-1 bg-rose-50 border border-rose-200 rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteOrder(currentSimulatedOrder.id);
                          setConfirmCancelOrderId(null);
                          onSelectSimulatedOrder(null);
                          setEditedItems(null);
                        }}
                        className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[9.5px] font-black cursor-pointer shadow-xs font-sans"
                      >
                        {language === 'zh' ? '确认取消' : 'Yes, Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelOrderId(null)}
                        className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[9.5px] font-medium cursor-pointer font-sans"
                      >
                        {language === 'zh' ? '保留' : 'No'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelOrderId(currentSimulatedOrder.id)}
                      className="py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-205 text-rose-700 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 font-sans"
                    >
                      🗑️ {language === 'zh' ? '撤销/取消订单' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Editing State Warning + Actions */}
            {settings.status === 'gathering' && editedItems !== null && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs space-y-2.5">
                <div className="flex items-start gap-1.5 text-emerald-900 bg-emerald-50/50 rounded-lg p-1">
                  <span className="text-base">⚠️</span>
                  <p className="font-sans text-[10px] text-emerald-800 leading-normal font-medium">
                    {language === 'zh' 
                      ? '您正在编辑订单草稿。请点击下方“保存并重发拼单”以提交覆盖。未保存的改动会丢失。'
                      : 'You are editing order lines. Tap "Save & Repost Order" to lock in updates. Unsaved changes will be discarded.'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const subTotalCalculated = (editedItems || []).reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
                      const discountCalculated = Number(((subTotalCalculated * currentCommunityDiscount) / 100).toFixed(2));
                      const deliveryFeeCalculated = (editedItems || []).length > 0 ? currentSimulatedOrder.deliveryFee : 0;
                      const coinDiscountCalculated = currentSimulatedOrder.coinDiscount || 0;
                      const grandTotalVal = Math.max(0, subTotalCalculated - discountCalculated + deliveryFeeCalculated - coinDiscountCalculated);
                      
                      const updatedOrder: NeighbourOrder = {
                        ...currentSimulatedOrder,
                        items: editedItems || [],
                        subtotal: subTotalCalculated,
                        discountAmount: discountCalculated,
                        deliveryFee: deliveryFeeCalculated,
                        totalPayable: grandTotalVal,
                        submittedAt: new Date().toISOString()
                      };
                      
                      onAddOrder(updatedOrder, false); // uses handleAddOrder where it filters by ID
                      setEditedItems(null);
                      alert(language === 'zh' ? '订单修改已成功发布！' : 'Order modification has been successfully published!');
                    }}
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider cursor-pointer shadow-sm font-sans"
                  >
                    💾 {language === 'zh' ? '保存并重发拼单' : 'Save & Repost'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditedItems(null);
                    }}
                    className="py-2.5 bg-slate-200 hover:bg-slate-350 text-slate-700 rounded-xl text-[10.5px] font-black uppercase tracking-wider cursor-pointer font-sans"
                  >
                    ❌ {language === 'zh' ? '放弃修改' : 'Discard'}
                  </button>
                </div>
              </div>
            )}

            {/* Profile specifications */}
            <div className="space-y-2 text-xs bg-slate-50 rounded-xl p-3.5 text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Unit: <strong>{currentSimulatedOrder.unitNumber}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Phone: <strong>{currentSimulatedOrder.phoneNumber}</strong></span>
              </div>
              {currentSimulatedOrder.notes && (
                <div className="flex items-start gap-2 pt-1 border-t border-slate-200/50 mt-1 pb-2">
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="italic">"{currentSimulatedOrder.notes}"</span>
                </div>
              )}
            </div>

            {/* Items display */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10.5px] text-slate-500 font-bold tracking-wider uppercase block">
                  {settings.status === 'arrived' || settings.status === 'completed'
                    ? (lang === 'zh' ? '🛒 订单内商品详情 (勾选已拿取的货)' : lang === 'ms' ? '🛒 Senarai Produk (Kutipan)' : '🛒 Ordered Products (Tick if Collected)')
                    : (lang === 'zh' ? '🛒 订单内商品详情' : lang === 'ms' ? '🛒 Perincian Pesanan' : '🛒 Ordered Products')
                  }
                </span>
                {(settings.status === 'arrived' || settings.status === 'completed') && collectedOrderCost.hasUncollected && (
                  <span className="text-[9.5px] px-1.5 py-0.5 bg-amber-100 text-amber-850 font-black rounded animate-pulse">
                    {lang === 'zh' ? '⚠️ 已自动调整实付金额' : '⚠️ Price auto-adjusted'}
                  </span>
                )}
              </div>
              
              {/* 💡 Friendly Help Banner */}
              {(settings.status === 'arrived' || settings.status === 'completed') && (
                <div className="bg-sky-50 border border-sky-100/60 rounded-xl p-2.5 mb-2.5 text-[10.5px] text-sky-800 leading-relaxed font-sans text-left">
                  {lang === 'zh'
                    ? '💡 提示：团长配货运抵后，您领货时拿到什么就勾选什么。若有商品缺货/未拿，请取消勾选。最终付款收据会自动扣减该差额，您只需支付已勾选到货的产品！'
                    : lang === 'ms'
                    ? '💡 Nota: Apabila barang sampai, sila semak & tick produk yang anda terima sahaja. Jika ada barang tiada stok, buang tick. Harga resit akan dikurangkan secara automatik!'
                    : '💡 Note: When collecting, tick only the products you actually received. For any missing/out of stock items, untick them. Your final Grand Total will automatically adjust so you only pay for what arrived!'}
                </div>
              )}

              <div className="space-y-1.5">
                {(() => {
                  const itemsToRender = editedItems !== null ? editedItems : currentSimulatedOrder.items;

                  if (itemsToRender.length === 0) {
                    return (
                      <p className="text-center text-xs text-slate-400 py-6 border border-dashed rounded-xl border-slate-200 font-sans">
                        {lang === 'zh' ? '当前订单草稿为空。请添加商品！' : 'This order draft is currently empty. Add items below!'}
                      </p>
                    );
                  }

                  return itemsToRender.map(item => {
                    const isArrivedOrCompleted = settings.status === 'arrived' || settings.status === 'completed';
                    const isItemCollected = editedItems !== null || !isArrivedOrCompleted || item.collected !== false;
                    const actualCollectedQty = isArrivedOrCompleted && item.collectedQty !== undefined ? item.collectedQty : item.quantity;
                    
                    return (
                      <div
                        key={item.productId}
                        className={`flex justify-between items-center text-xs font-sans p-2 rounded-xl transition-all border ${
                          isItemCollected
                            ? 'bg-emerald-500/5 border-emerald-500/10 text-slate-800'
                            : 'bg-slate-50 border-slate-200 text-slate-450 line-through'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-left flex-1 min-w-0">
                          {isArrivedOrCompleted && editedItems === null && (
                            <input
                              type="checkbox"
                              checked={isItemCollected}
                              id={`chk-col-${item.productId}`}
                              onChange={(e) => {
                                onToggleOrderItemCollected?.(
                                  activeRoomId || '',
                                  currentSimulatedOrder.id,
                                  item.productId,
                                  e.target.checked
                                );
                              }}
                              className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer shrink-0"
                            />
                          )}
                          <div className="block text-left min-w-0 pr-2 flex-1">
                            {/* Wraps fully without truncation */}
                            <span className={`font-semibold text-xs whitespace-normal break-words block ${isItemCollected ? 'text-slate-800' : 'text-slate-450 line-through'}`}>
                              {item.productName}
                            </span>
                            
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 leading-none">
                              {isArrivedOrCompleted ? (
                                isItemCollected ? (
                                  <>
                                    <span className="text-[10px] font-mono text-slate-400">
                                      Ordered: {item.quantity} × RM {item.unitPrice.toFixed(2)}
                                    </span>
                                    {/* Inline compact quantity editor - corrected 'Rec' to 'QTY' */}
                                    <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded px-1 py-0.5 shadow-2xs">
                                      <span className="text-[9px] text-slate-400 font-bold uppercase">{lang === 'zh' ? '实收' : 'QTY'}:</span>
                                      <input
                                        type="number"
                                        min="1"
                                        max={item.quantity}
                                        value={actualCollectedQty}
                                        onChange={(e) => {
                                          let val = parseInt(e.target.value, 10);
                                          if (isNaN(val)) val = 1;
                                          if (val < 1) val = 1;
                                          if (val > item.quantity) val = item.quantity;
                                          onToggleOrderItemCollected?.(
                                            activeRoomId || '',
                                            currentSimulatedOrder.id,
                                            item.productId,
                                            true,
                                            val
                                          );
                                        }}
                                        className="w-7 text-center text-[10.5px] font-black font-mono text-emerald-700 bg-transparent focus:ring-0 focus:outline-hidden p-0 border-0 h-3 min-w-0 inline-block align-middle"
                                      />
                                    </div>
                                    {actualCollectedQty < item.quantity && (
                                      <span className="text-[9px] bg-amber-50 border border-amber-100 text-amber-800 font-bold px-1 py-0.2 rounded ml-1 animate-pulse uppercase tracking-tight">
                                        {lang === 'zh' ? `少 ${item.quantity - actualCollectedQty} 件` : `Short -${item.quantity - actualCollectedQty}`}
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-[10px] font-mono text-slate-405">
                                    Qty: {item.quantity} × RM {item.unitPrice.toFixed(2)}
                                    <span className="ml-1.5 text-rose-650 font-sans font-bold uppercase text-[9px] bg-rose-50 px-1 py-0.2 rounded inline-block no-underline">
                                      {lang === 'zh' ? '缺货/未拿到' : lang === 'ms' ? 'Tiada Stok' : 'Not Collected'}
                                    </span>
                                  </span>
                                )
                              ) : (
                                <span className="text-[10px] font-mono text-slate-400">
                                  {lang === 'zh' ? '单价' : lang === 'ms' ? 'Harga seunit' : 'Price'}: RM {item.unitPrice.toFixed(2)} / {item.unit || 'unit'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* If editing receipt under gathering status, show quick controls */}
                        {editedItems !== null ? (
                          <div className="flex items-center gap-1 shrink-0 pl-2">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (editedItems || []).map(it => {
                                  if (it.productId === item.productId) {
                                    const nextQty = Math.max(1, it.quantity - 1);
                                    return { ...it, quantity: nextQty };
                                  }
                                  return it;
                                });
                                setEditedItems(updated);
                              }}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold flex items-center justify-center rounded-md text-xs cursor-pointer select-none transition-colors font-sans"
                            >
                              -
                            </button>
                            <span className="font-mono font-black text-xs min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (editedItems || []).map(it => {
                                  if (it.productId === item.productId) {
                                    return { ...it, quantity: it.quantity + 1 };
                                  }
                                  return it;
                                });
                                setEditedItems(updated);
                              }}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold flex items-center justify-center rounded-md text-xs cursor-pointer select-none transition-colors font-sans"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (editedItems || []).filter(it => it.productId !== item.productId);
                                setEditedItems(updated);
                              }}
                              className="ml-2 w-5 h-5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center rounded-md transition-colors cursor-pointer text-[10px] font-bold"
                              title="Remove item"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span className={`font-semibold font-mono text-right shrink-0 ${isItemCollected ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                            RM {((isItemCollected ? actualCollectedQty : item.quantity) * item.unitPrice).toFixed(2)}
                          </span>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Extra product adder option when editing order draft */}
              {settings.status === 'gathering' && editedItems !== null && (
                <div className="mt-3 bg-slate-50/80 border border-slate-200 rounded-2xl p-3 space-y-2 text-left font-sans">
                  <p className="text-[10px] text-slate-500 font-black tracking-wide uppercase font-sans">
                    {lang === 'zh' ? '➕ 添加其他拼单商品' : '➕ Add Other Campaign Items'}
                  </p>
                  
                  {(() => {
                    // Filter products that aren't already added to the editedItems draft
                    const existingProductIds = new Set((editedItems || []).map(it => it.productId));
                    const addableProducts = (campaignProducts || []).filter(prod => !existingProductIds.has(prod.id));

                    if (addableProducts.length === 0) {
                      return (
                        <p className="text-[9.5px] text-slate-405 italic font-sans text-slate-400">
                          {lang === 'zh' ? '已添加本场所有上架产品。' : 'All available products have been added to edit list.'}
                        </p>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto">
                        {addableProducts.map(prod => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => {
                              const newItem: OrderItem = {
                                productId: prod.id,
                                productName: prod.name,
                                quantity: 1,
                                unitPrice: prod.price,
                                unit: prod.unit
                              };
                              setEditedItems([...(editedItems || []), newItem]);
                            }}
                            className="flex items-center gap-2 p-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-left text-[11px] transition-all cursor-pointer font-sans"
                          >
                            {prod.imageUrl && (
                              <img
                                src={prod.imageUrl}
                                alt=""
                                className="w-5 h-5 rounded object-cover shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-800 truncate leading-tight font-sans">{prod.name}</p>
                              <p className="text-[9px] text-slate-400 font-mono font-medium">RM {prod.price.toFixed(2)} / {prod.unit}</p>
                            </div>
                            <span className="text-[10px] text-emerald-600 font-black pr-1 font-mono shrink-0 font-sans">+ Add</span>
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Cost Breakdowns */}
            <div className="bg-slate-50 py-2.5 px-3.5 rounded-xl text-xs space-y-1.5 font-mono border border-slate-100 text-left">
              <div className="flex justify-between">
                <span>
                  {settings.status === 'arrived' || settings.status === 'completed'
                    ? (lang === 'zh' ? 'Subtotal (已到货小计):' : 'Collected Subtotal:')
                    : (lang === 'zh' ? '商品小计 (Subtotal):' : 'Subtotal:')
                  }
                </span>
                <span className="text-slate-700 font-bold">RM {collectedOrderCost.collectedSubtotal.toFixed(2)}</span>
              </div>
              {collectedOrderCost.collectedDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Tier Pooling Discount ({currentCommunityDiscount}%):</span>
                  <span>-RM {collectedOrderCost.collectedDiscountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Distribution Handling Fee:</span>
                <span className="text-slate-700">RM {collectedOrderCost.collectedDeliveryFee.toFixed(2)}</span>
              </div>
              {collectedOrderCost.collectedCoinDiscount > 0 && (
                <div className="flex justify-between text-amber-600 font-bold">
                  <span>Coins Cashback Discount:</span>
                  <span>-RM {collectedOrderCost.collectedCoinDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-sans text-sm font-bold text-slate-800 border-t border-slate-200/60 pt-1.5 mt-1.5">
                <span>Grand Total ({lang === 'zh' ? '最终实付总额' : 'Final Grand Total'}):</span>
                <span className="text-emerald-700 text-base font-black font-mono">RM {collectedOrderCost.collectedGrandTotal.toFixed(2)}</span>
              </div>
              {currentSimulatedOrder.previousPaidAmount && currentSimulatedOrder.previousPaidAmount > 0 ? (
                <div className="space-y-1 pt-1.5 mt-1.5 border-t border-dashed border-slate-200 font-sans text-[11px]">
                  <div className="flex justify-between text-slate-500 font-medium">
                    <span>Paid Previously (已付过余额):</span>
                    <span className="font-mono">RM {currentSimulatedOrder.previousPaidAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-amber-700 font-bold">
                    <span>Add-on Balance Due (按到货追加需付):</span>
                    <span className="text-xs font-black font-mono">RM {collectedOrderCost.collectedBalanceDue.toFixed(2)}</span>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Render Payment Slip Status */}
            {currentSimulatedOrder.paymentStatus === 'approved' ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-bold">Transaction Approved!</p>
                  <p className="text-[10px] text-emerald-600/90 mt-0.5">Your payment is verified. Watch tracker status for delivery pick-up slot!</p>
                </div>
              </div>
            ) : currentSimulatedOrder.paymentStatus === 'paid_submitted' ? (
              <div className="space-y-2">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-amber-700 text-xs flex items-start gap-2">
                  <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Payment verifying...</p>
                    <p className="text-[10px] text-amber-600/90 mt-0.5">Payment receipt uploaded. The group leader Derick is checking details.</p>
                  </div>
                </div>

                {/* Slip image preview */}
                {currentSimulatedOrder.paymentSlipUrl && (
                  <div className="border border-slate-100 rounded-lg p-2.5 bg-slate-50 space-y-2">
                    <span className="text-[10px] text-slate-400 block font-mono">Attached Receipt Screenshot:</span>
                    <div className="w-full h-32 bg-slate-200 rounded-md overflow-hidden relative border border-slate-300 shadow-inner">
                      <img
                        src={currentSimulatedOrder.paymentSlipUrl}
                        alt="TNG Receipt Uploaded"
                        className="w-full h-full object-contain cursor-zoom-in hover:opacity-90 transition-opacity"
                        referrerPolicy="no-referrer"
                        onClick={() => setZoomedImage(currentSimulatedOrder.paymentSlipUrl)}
                      />
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutOrderId(currentSimulatedOrder.id);
                        setCheckoutTotal(collectedOrderCost.collectedBalanceDue);
                        setShowSlipUploadScreen(true);
                      }}
                      className="w-full py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5 cursor-pointer mt-1 font-sans transition-colors"
                    >
                      🔄 Upload New Receipt (按勾选实到货重新上传)
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* AWAITING PAYMENT SUBMISSION CASE */
              <div className="space-y-3 text-left">
                {(settings.status === 'arrived' || settings.status === 'completed') ? (
                  <>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-700 text-xs flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Proof of payment required ({lang === 'zh' ? '需按实收金额付款' : 'Proof required'})</p>
                        <p className="text-[10px] text-red-600/95 mt-0.5">
                          {currentSimulatedOrder.previousPaidAmount && currentSimulatedOrder.previousPaidAmount > 0 
                            ? `Please submit proof for the remaining RM ${collectedOrderCost.collectedBalanceDue.toFixed(2)} based on your checked received items.`
                            : `Please submit your Touch 'n Go transaction screenshot for RM ${collectedOrderCost.collectedBalanceDue.toFixed(2)}.`}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setCheckoutOrderId(currentSimulatedOrder.id);
                          setCheckoutTotal(collectedOrderCost.collectedBalanceDue);
                          setIsQrModalOpen(true);
                        }}
                        className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5 focus:outline-hidden cursor-pointer"
                      >
                        <span>Scan QR</span>
                      </button>
                      <button
                        onClick={() => {
                          setCheckoutOrderId(currentSimulatedOrder.id);
                          setCheckoutTotal(collectedOrderCost.collectedBalanceDue);
                          setShowSlipUploadScreen(true);
                        }}
                        className="py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold text-center cursor-pointer"
                      >
                        Upload Slip
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="bg-blue-50/70 border border-blue-200/50 rounded-2xl p-4 text-blue-950 space-y-1 text-xs">
                    <p className="font-sans font-black flex items-center gap-1.5 text-blue-900 leading-none">
                      <span>🕒</span> {lang === 'zh' ? '货到付款安全机制：暂无需支付' : lang === 'ms' ? 'Belum Perlu Bayar (Bayar Masa Ambil)' : 'Secure Post-Arrival Payment'}
                    </p>
                    <p className="text-[10.5px] text-slate-500 leading-relaxed font-sans font-medium">
                      {lang === 'zh'
                        ? '拼货活动正在进行中。为防漏发缺货，本平台不提倡在货到大厅理货前提前付款。请等团长理货并在WhatsApp居民群发布【已到货(Arrived)】通知后，来大厅提货并进行实物勾选，而后再扫码付款。'
                        : lang === 'ms'
                        ? 'Sila tunggu sehingga barang sampai ("Arrived"). Apabila sedia dikutip, sahkan barangan fizikal dahulu dan bayar jumlah tepat.'
                        : 'Your order is pooled! To prevent issues with short deliveries or weight variances, prepayment is disabled. Payment becomes active when items arrive.'}
                    </p>
                  </div>
                )}

                {settings.status === 'gathering' && (
                  confirmCancelOrderId === currentSimulatedOrder.id ? (
                    <div className="w-full flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-2.5 text-xs font-black mt-2 animate-in fade-in zoom-in-95 duration-100">
                      <span>Are you sure you want to cancel?</span>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteOrder(currentSimulatedOrder.id);
                            setConfirmCancelOrderId(null);
                            onSelectSimulatedOrder(null);
                            if (checkoutOrderId === currentSimulatedOrder.id) {
                              setCheckoutOrderId(null);
                            }
                          }}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-extrabold cursor-pointer transition-colors shadow-xs"
                        >
                          Yes, Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelOrderId(null)}
                          className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-705 rounded-lg text-[10px] font-extrabold cursor-pointer transition-colors"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelOrderId(currentSimulatedOrder.id)}
                      className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-[11px] font-black transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs mt-2"
                    >
                      🗑️ Cancel Order (取消订单)
                    </button>
                  )
                )}
              </div>
            )}

            {/* 🎁 Package Collection Confirmation Section (🎁 签收提货模块) */}
            {(settings.status === 'arrived' || settings.status === 'completed') && (
              <div className="border border-slate-100 rounded-2xl p-4 bg-white space-y-4 shadow-3xs mt-4 text-left">
                <div className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-emerald-600" />
                  <h5 className="font-sans font-black text-xs sm:text-sm text-slate-800">
                    {lang === 'zh' ? '物品签收确认 (Package Collection)' : lang === 'ms' ? 'Pengesahan Penerimaan' : 'Package Collection'}
                  </h5>
                </div>

                {currentSimulatedOrder.collected ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3.5 space-y-2 text-emerald-800 text-xs">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-[12px]">
                          {lang === 'zh'
                            ? '✓ 签收成功！您自己已在该平台更新'
                            : lang === 'ms'
                            ? '✓ Selesai Diambil! Anda telah mengemaskini'
                            : '✓ Package Collected Successfully!'}
                        </p>
                        <p className="text-[10px] text-emerald-650 leading-normal mt-1">
                          {lang === 'zh'
                            ? '签收日期：'
                            : lang === 'ms'
                            ? 'Tarikh Ambil: '
                            : 'Collected on: '}
                          <strong>{currentSimulatedOrder.collectedAt ? new Date(currentSimulatedOrder.collectedAt).toLocaleString() : new Date().toLocaleString()}</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleOrderCollected?.(activeRoomId, currentSimulatedOrder.id, false)}
                      className="text-slate-450 hover:text-slate-650 text-[10px] font-black underline cursor-pointer hover:no-underline font-sans ml-7 uppercase tracking-tight block border-none bg-transparent"
                    >
                      {lang === 'zh' ? '↩ 撤销签收状态' : lang === 'ms' ? '↩ Tukar belum ambil' : '↩ Undo Collection Confirmation'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-[11px] text-slate-450 leading-normal">
                      {lang === 'zh'
                        ? '为了保障您的利益，当您在大厅拿到拼单包裹（如杂货、鸡蛋或牛奶等）后，请自行在这里点击下方按钮签收，团长将实时同步此状态。'
                        : lang === 'ms'
                        ? 'Sila klik butang di bawah untuk mengemaskini status kutipan sebaik jiran menerima barang.'
                        : 'Please check off your package here after taking your items (milk, eggs or groceries) from the lobby location.'}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        onToggleOrderCollected?.(activeRoomId, currentSimulatedOrder.id, true);
                        setCheckoutOrderId(currentSimulatedOrder.id);
                        setCheckoutTotal(collectedOrderCost.collectedBalanceDue);
                        setIsQrModalOpen(true);
                      }}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 border-none font-sans"
                    >
                      🎁 {lang === 'zh' ? '物品已领，扫码付款 (Confirm Collected & Pay)' : lang === 'ms' ? 'Sahkan Dah Ambil & Bayar' : 'Confirm Collected & Pay'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* ACTIVE NEW CART SCREEN */
          <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-sans font-black text-emerald-950 text-base flex items-center gap-2">
                {t.groupCart}
              </h3>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black font-mono px-3 py-1 rounded-full">
                {cartTotalItems} {t.items}
              </span>
            </div>

            {/* Cart Items List */}
            {cartTotalItems === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <span className="text-4xl block select-none">🥗</span>
                <p className="text-xs">{t.emptyCart}</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {Object.entries(cart).map(([productId, rawQty]) => {
                  const qty = rawQty as number;
                  const p = products.find(prod => prod.id === productId);
                  if (!p) return null;
                  return (
                    <div key={productId} className="flex justify-between items-center text-xs group">
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-slate-700 block break-words whitespace-normal">{p.name}</span>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-slate-400 mt-0.5 items-center">
                          <span>{qty} ×</span>
                          {cartEstimatedDiscount > 0 ? (
                            <>
                              <span className="line-through text-slate-350">RM {p.price.toFixed(2)}</span>
                              <span className="text-emerald-700 font-black font-mono bg-emerald-100/60 px-1.5 py-0.2 rounded border border-emerald-250/20">
                                RM {(p.price * (1 - cartEstimatedDiscount/100)).toFixed(2)} /unit
                              </span>
                              <span className="text-emerald-600 font-bold">({cartEstimatedDiscount}% OFF)</span>
                            </>
                          ) : (
                            <span className="font-mono">RM {p.price.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-slate-800 font-mono">
                          RM {(qty * p.price * (1 - cartEstimatedDiscount/100)).toFixed(2)}
                        </span>
                        <button
                          onClick={() => updateCartQty(productId, -qty)}
                          className="text-slate-300 hover:text-red-500 rounded p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Fee Calculations */}
            {cartTotalItems > 0 && (
              <div className="border-t border-slate-100 pt-3.5 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>Gross Subtotal:</span>
                  <span>RM {cartItemsCost.subtotal.toFixed(2)}</span>
                </div>
                {cartItemsCost.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>
                      Bulk Level Discount ({cartEstimatedDiscount}%):
                    </span>
                    <span>-RM {cartItemsCost.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Neighbour Handling Fee:</span>
                  <span>RM {cartItemsCost.deliveryFee.toFixed(2)}</span>
                </div>

                {coinsToUse > 0 && (
                  <div className="flex justify-between text-indigo-600 font-bold">
                    <span>Loyalty Coins Applied (-{coinsToUse} Coins):</span>
                    <span>-RM {(coinsToUse * 0.1).toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm font-sans font-bold text-slate-850 border-t border-slate-200/65 pt-2 mt-2">
                  <span>Total Payable:</span>
                  <span className="text-xl font-black text-emerald-800 font-mono">
                    RM {Math.max(0, cartItemsCost.totalPayable - coinsToUse * 0.1).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Profile Placement Form */}
            {settings.status !== 'gathering' ? (
              <div className="bg-red-50/70 text-red-600 font-semibold p-3.5 rounded-xl text-center text-xs border border-red-100">
                🔒 Bulking period has closed! Wait for next week.
              </div>
            ) : (
              <form onSubmit={handleCheckoutInit} className="space-y-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700 block uppercase tracking-wider">👤 Neighborhood Delivery Details</span>
                  {activeProfile && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                      ✓ Linked & Synced
                    </span>
                  )}
                </div>

                {/* Profile connection feedback banner */}
                {activeProfile ? (
                  <div className="bg-indigo-50/60 border border-indigo-100/50 rounded-2xl p-3 text-left">
                    <p className="font-extrabold text-[11px] text-indigo-900 flex items-center gap-1">
                      <span>🔑 Connected Profile:</span>
                      <strong className="text-indigo-700 font-mono text-[10.5px] uppercase">{activeProfile.name} ({activeProfile.unitNo})</strong>
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Delivery coordinates locked to account. Change in the Member Hub above if you switched flats.
                    </p>
                  </div>
                ) : (
                  <div className="bg-[#FAFDF9] border border-slate-200/50 rounded-2xl p-3 text-left text-slate-500 text-[10px] leading-relaxed flex items-start gap-1.5 shadow-3xs">
                    <span className="text-xs">💡</span>
                    <div>
                      <p className="font-semibold text-slate-700">Ordering Anonymously</p>
                      <p className="text-slate-400 mt-0.5">
                        Please scroll to the top to sign-in or create a local account, saving these details forever and unlocking your welcome coins!
                      </p>
                    </div>
                  </div>
                )}
                
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-slate-500 font-semibold block mb-1">Your Name</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="e.g. Auntie Sally" 
                        className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3 py-2.5 pl-8 focus:outline-hidden text-[16px] sm:text-xs transition-all"
                      />
                      <User className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-slate-500 font-semibold block mb-1">
                        {language === 'zh' ? '住宅单元门牌 *' : language === 'ms' ? 'Nombor Unit *' : 'Unit Number *'}
                      </label>
                      <div className="relative">
                        <input 
                          type="text" 
                          required
                          value={unitNo}
                          onChange={e => setUnitNo(e.target.value)}
                          placeholder="e.g. A-15-08" 
                          className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3 py-2.5 pl-8 focus:outline-hidden text-[16px] sm:text-xs transition-all"
                        />
                        <MapPin className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-500 font-semibold block mb-1">
                        {language === 'zh' ? '联络电话号码 *' : language === 'ms' ? 'Nombor Telefon *' : 'Phone Number *'}
                      </label>
                      <div className="relative">
                        <input 
                          type="text" 
                          required
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          placeholder="012-XXXXXXX" 
                          className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3 py-2.5 pl-8 focus:outline-hidden text-[16px] sm:text-xs transition-all"
                        />
                        <Phone className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-500 font-semibold block mb-1">
                      {language === 'zh' ? '配送备注 (可选填)' : language === 'ms' ? 'Catatan Penghantaran (Pilihan)' : 'Delivery Notes (Optional)'}
                    </label>
                    <input 
                      type="text" 
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder={language === 'zh' ? '例如：如我不在家请放在门口蓝色收纳箱' : language === 'ms' ? 'cth: Letakkan di tepi pintu jika tiada orang' : 'e.g. Leave at door if I am out'} 
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3 py-2.5 focus:outline-hidden text-[16px] sm:text-xs transition-all"
                    />
                  </div>

                  {/* DETECTED EXISTING ORDER - ADD-ON SYSTEM */}
                  {existingOrder && (
                    <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 space-y-3 mt-2 text-left">
                      <div className="flex items-start gap-1.5 text-amber-950 font-bold">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="leading-tight">
                          <span className="text-xs font-black uppercase tracking-wider block">Active Order Found (已存在个人拼单)</span>
                          <span className="text-[10.5px] text-amber-800/90 font-medium">
                            {language === 'zh' 
                              ? `系统检测到您（门牌号：${existingOrder.unitNumber}，付款人：${existingOrder.neighbourName}）在此房间已提交过价值 RM ${existingOrder.totalPayable.toFixed(2)} 的订单。您打算：`
                              : `We detected that you (Unit: ${existingOrder.unitNumber}, Payer Name: ${existingOrder.neighbourName}) already placed an order worth RM ${existingOrder.totalPayable.toFixed(2)}. How would you like to proceed?`}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* Option 1: Append (default) */}
                        <button
                          type="button"
                          onClick={() => setOrderAction('append')}
                          className={`p-3 rounded-xl border-2 text-left transition-all flex flex-col justify-between cursor-pointer ${
                            orderAction === 'append'
                              ? 'bg-amber-100/60 border-amber-400 text-amber-950 shadow-3xs'
                              : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 font-normal'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-black text-[11px] uppercase tracking-wide flex items-center gap-1 text-amber-900">
                              <span>➕ 追加拼单</span>
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-amber-500 flex items-center justify-center shrink-0 ${orderAction === 'append' ? 'bg-amber-700 border-amber-850' : 'bg-white border-slate-350'}`}>
                              {orderAction === 'append' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <p className="text-[9.5px] leading-relaxed text-slate-600 mt-2 font-medium">
                            Merge new items into your pool. Keep previous payments & pay only the difference of <strong className="text-amber-800 font-mono">RM {addonDiffPrice.toFixed(2)}</strong>!
                          </p>
                        </button>

                        {/* Option 2: Overwrite */}
                        <button
                          type="button"
                          onClick={() => setOrderAction('overwrite')}
                          className={`p-3 rounded-xl border-2 text-left transition-all flex flex-col justify-between cursor-pointer ${
                            orderAction === 'overwrite'
                              ? 'bg-rose-50/60 border-rose-300 text-rose-950 shadow-3xs'
                              : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 font-normal'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-black text-[11px] uppercase tracking-wide flex items-center gap-1 text-rose-900">
                              <span>🔄 重新覆盖</span>
                            </span>
                            <div className={`w-3.5 h-3.5 rounded-full border border-rose-500 flex items-center justify-center shrink-0 ${orderAction === 'overwrite' ? 'bg-rose-700 border-rose-850' : 'bg-white border-slate-350'}`}>
                              {orderAction === 'overwrite' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <p className="text-[9.5px] leading-relaxed text-slate-600 mt-2 font-medium">
                            Frees up your unit by deleting your previous order of RM {existingOrder.totalPayable.toFixed(2)} and submitting a fresh replacement.
                          </p>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE GROUP ORDER COINS WALLET REDEMPTION */}
                  {cartTotalItems > 0 && statsForMyCoins.net > 0 && (
                    <div className="bg-[#FAFDF9]/90 border border-emerald-200 rounded-2xl p-4 space-y-2.5 mt-3 text-left shadow-3xs transition-all">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                          <Coins className="w-4 h-4 text-emerald-600" />
                          <span className="text-[10px] font-black uppercase tracking-wider">
                            {language === 'zh' ? '兑换回馈金币' : language === 'ms' ? 'Tebus Syiling Ganjaran' : 'Redeem Coins Wallet'}
                          </span>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold tracking-wide px-2 py-0.5 rounded-full border border-emerald-200">
                          {statsForMyCoins.net} {language === 'zh' ? '个可用金币' : language === 'ms' ? 'Syiling Sedia Ada' : 'Coins Available'}
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-500 leading-normal">
                        {language === 'zh'
                          ? '使用社区拼单回馈金币，可在结账时作为现金折扣直接抵扣！每 10 个金币可抵扣'
                          : language === 'ms'
                          ? 'Guna syiling ganjaran untuk dapat potongan tunai langsung. Setiap 10 syiling mengurangkan'
                          : 'Use group order loyalty coins to get instant cash reductions. Every 10 coins offsets'}{' '}
                        <span className="font-bold text-emerald-700">RM 1.00</span>!
                      </p>

                      {/* Slider Control */}
                      {(() => {
                        const maxCoinsSpendable = Math.min(statsForMyCoins.net, Math.floor(cartItemsCost.totalPayable * 10));

                        if (maxCoinsSpendable <= 0) {
                          return (
                            <p className="text-[10px] text-amber-600 font-bold bg-amber-50 p-2 rounded-lg text-center">
                              ⚠️ Total order is too low to redeem coins.
                            </p>
                          );
                        }

                        return (
                          <div className="space-y-1.5 pt-1.5 border-t border-emerald-100">
                            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                              <span className="font-bold">0 Coins</span>
                              
                              <div className="flex items-center gap-1.5 bg-white border border-emerald-300 px-2.5 py-1 rounded-lg text-xs shadow-3xs font-sans text-slate-700">
                                <span className="font-bold text-[10px] text-slate-400">Apply:</span>
                                <strong className="text-sm font-black font-mono text-emerald-700">{coinsToUse}</strong>
                                <span className="text-[9px] font-bold text-slate-500">Coins</span>
                                <span className="text-slate-300 font-light">|</span>
                                <strong className="text-xs text-indigo-700 font-black">-RM {(coinsToUse * 0.1).toFixed(2)}</strong>
                              </div>

                              <span className="font-bold">{maxCoinsSpendable} max</span>
                            </div>

                            <input
                              type="range"
                              min="0"
                              max={maxCoinsSpendable}
                              step="5"
                              value={coinsToUse}
                              onChange={(e) => setCoinsToUse(Number(e.target.value))}
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus:outline-hidden"
                            />
                            
                            <p className="text-[8px] text-slate-400 text-center uppercase tracking-wider">
                              Slide in increments of 5 coins to claim discount
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                </div>

                <button
                  type="submit"
                  disabled={cartTotalItems === 0}
                  className={`w-full py-3.5 rounded-full font-black text-xs uppercase tracking-widest text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                    cartTotalItems === 0 
                      ? 'bg-slate-200 text-slate-400 shadow-none cursor-not-allowed'
                      : existingOrder && orderAction === 'append'
                        ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-200/85 hover:shadow-amber-300 cursor-pointer'
                        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200/85 hover:shadow-emerald-300 cursor-pointer'
                  }`}
                >
                  <Send className="w-4 h-4 text-white/70" />
                  {existingOrder && orderAction === 'append' ? (
                    <span className="truncate">
                      {language === 'zh' ? '➕ 追加商品至已有订单:' : language === 'ms' ? '➕ Tambah ke Pesanan Sedia Ada:' : '➕ Add to Existing:'} RM {addonDiffPrice.toFixed(2)}
                    </span>
                  ) : (
                    <span className="truncate">
                      {language === 'zh' ? '🚀 提交社区拼单:' : language === 'ms' ? '🚀 Hantar Pesanan EH:' : 'Place Order:'} RM {Math.max(0, cartItemsCost.totalPayable - coinsToUse * 0.1).toFixed(2)}
                    </span>
                  )}
                </button>
              </form>
            )}

          </div>
        )}
        
      </div>

      {/* 📢 LOYALTY GROUP BUY COINS & SHARING REWARDS CENTER (MOVED TO THE BOTTOM) */}
      <div id="coop-invite-referral" className="lg:col-span-12 bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-teal-50/20 rounded-[2rem] border border-blue-100 p-5 sm:p-6 shadow-xs relative overflow-hidden mt-2 w-full">
        {/* Decorative floating coin background */}
        <div className="absolute right-0 bottom-0 translate-x-6 translate-y-6 opacity-5 pointer-events-none">
          <Coins className="w-52 h-52 text-blue-600" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200/60 font-sans">
            <div className="flex items-center gap-2.5 bg-transparent border-none min-w-0 flex-1">
              <div className="p-2 bg-blue-600 text-white rounded-xl shrink-0">
                <Share2 className="w-5 h-5 text-blue-100" />
              </div>
              <div className="text-left min-w-0 flex-1">
                <h3 className="font-sans font-extrabold text-slate-800 text-sm sm:text-base leading-snug break-words">
                  {language === 'zh' ? '拼单推荐奖励中心' : language === 'ms' ? 'Ganjaran Rujukan Kumpulan' : 'Group Order Invite & Referral Rewards'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-sans break-words whitespace-normal line-clamp-2">
                  {language === 'zh' 
                    ? '邀请住宅邻里共同下单，即可赚取推荐金币用于之后的订单直接抵扣折扣！' 
                    : language === 'ms' 
                    ? 'Jemput jiran tetangga untuk membeli sekali. Kumpul syiling ganjaran untuk potongan diskaun!' 
                    : 'Invite neighbors to join together. Earn reward coins used for direct checkout discounts!'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 bg-blue-100 text-blue-800 font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-blue-200 shrink-0 font-sans">
              <Gift className="w-3.5 h-3.5 text-blue-600" />
              <span>10 Coins = RM 1.00</span>
            </div>
          </div>

          {/* Referral Info Alert */}
          {incomingReferrer ? (
            <div className="bg-emerald-50 border border-emerald-100/70 rounded-xl p-3 text-[11px] text-emerald-800 flex items-center gap-2.5 font-sans">
              <div className="bg-emerald-100 p-1 rounded-md text-emerald-700 shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <p className="text-left font-sans">
                Joined via invitation from neighbor <strong className="font-black uppercase tracking-wider">{incomingReferrer}</strong>! Unlocked <strong>10 free Welcome Coins</strong> on your card.
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-3 text-[11px] text-slate-500 flex items-center gap-2 font-sans">
              <span className="text-md">🎁</span>
              <p className="text-left text-[11px] font-sans">
                No invite code? Standard direct entry. You still have a default **10 Welcome Coins** ready to apply!
              </p>
            </div>
          )}

          {/* Sharing Setup Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            <div className="lg:col-span-5 space-y-2 text-xs font-sans text-left">
              <label className="text-slate-750 font-black flex items-center gap-1 font-sans text-left">
                {language === 'zh' ? '1. 关联您的房号身份' : language === 'ms' ? '1. Hubungkan Identiti / No Unit' : '1. Link Your Identity'}
              </label>
              <div className="relative font-sans text-left">
                <input
                  type="text"
                  placeholder="e.g. B-15-08"
                  value={overrideReferralUnit || unitNo}
                  onChange={(e) => setOverrideReferralUnit(e.target.value.toUpperCase())}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-xl py-2.5 px-3 pl-8 text-xs font-bold focus:outline-hidden transition-all uppercase placeholder-slate-300 shadow-sm font-sans"
                />
                <MapPin className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-slate-400" />
              </div>
              <p className="text-[10px] text-slate-405 leading-normal font-sans text-left">
                Providing your unit embeds your unique tag into the invite link. You'll gain cashback coins on all purchases they place!
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2 font-sans text-left">
              <label className="text-xs text-slate-750 font-black flex items-center gap-1 font-sans text-left">
                {language === 'zh' ? '2. 发送拼单邀请' : language === 'ms' ? '2. Kongsi Jemputan ke Sembang' : '2. Share Group Order to Chats'}
              </label>
              
              {(() => {
                const shareUnit = (overrideReferralUnit || unitNo || "A-12-05").trim().replace(/\s+/g, '');
                const shareUrl = `${window.location.origin}${window.location.pathname}?room=${activeRoomId || "room-veggies-eggs"}&ref=${shareUnit}`;
                
                const shareMessageText = `📢 Jom group buy! We are pooling fresh Cameroon Highlands veggies & eggs from ${settings.merchantName} to hit the max community discount (20% Off)! Use my link to join this week's batch & get 10 free Welcome Coins: ${shareUrl}`;

                const handleCopyUrlOnly = () => {
                  navigator.clipboard.writeText(shareUrl);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                };

                const handleCopyFullText = () => {
                  navigator.clipboard.writeText(shareMessageText);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                };

                const encodedMsg = encodeURIComponent(shareMessageText);

                return (
                  <div className="space-y-2.5 font-sans">
                    {/* URL Preview bar */}
                    <div className="flex bg-white border border-slate-200 rounded-xl p-1.5 items-center justify-between gap-1.5 focus-within:border-blue-400 shadow-3xs font-sans">
                      <span className="text-[10px] font-mono text-slate-550 truncate pl-1.5 font-semibold select-all font-sans min-w-0 flex-1 text-left">
                        {shareUrl}
                      </span>
                      <button
                        onClick={handleCopyUrlOnly}
                        type="button"
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black py-1.5 px-2.5 rounded-lg flex items-center gap-1 shrink-0 transition-colors cursor-pointer font-sans"
                      >
                        {shareCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{shareCopied ? "Copied!" : "Copy Link"}</span>
                      </button>
                    </div>

                    {/* Direct Social Shortcuts */}
                    <div className="grid grid-cols-3 gap-2">
                      {/* WhatsApp Group Share */}
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodedMsg}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 bg-[#25D366] hover:bg-[#20ba59] hover:shadow-md hover:shadow-green-100 text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-2xs transition-all text-[11px] font-sans"
                      >
                        <span>💬 WhatsApp</span>
                      </a>

                      {/* Telegram Share */}
                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`🥬 Join our ${settings.merchantName} group buy and save together!`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 bg-[#0088cc] hover:bg-[#0077b3] hover:shadow-md hover:shadow-blue-100 text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-2xs transition-all text-[11px] font-sans"
                      >
                        <span>✈️ Telegram</span>
                      </a>

                      <button
                        onClick={handleCopyFullText}
                        type="button"
                        className="py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-1 transition-all text-[11px] cursor-pointer shadow-2xs font-sans"
                      >
                        <span>📋 Copy Message</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

            </div>
          </div>

          {/* Live Wallet stats widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-sans">
            
            <div className="bg-white rounded-xl p-3 border border-slate-150 flex items-center gap-4 shadow-3xs text-left">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0 pr-1">
                <span className="text-[9.5px] text-slate-400 block font-bold uppercase tracking-wider leading-none">Neighbors Invited</span>
                <span className="font-extrabold text-xs text-slate-800 font-mono mt-1 block truncate">{statsForMyCoins.referredCount} members</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-150 flex items-center gap-4 shadow-3xs text-left">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
                <Coins className="w-4 h-4" />
              </div>
              <div className="min-w-0 pr-1">
                <span className="text-[9.5px] text-slate-400 block font-bold uppercase tracking-wider leading-none">Referral Coins Earned</span>
                <span className="font-extrabold text-xs text-amber-600 font-mono mt-1 block truncate">+{statsForMyCoins.earned} Coins</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-blue-100 flex items-center gap-4 shadow-3xs text-left bg-gradient-to-r from-white to-blue-50/50">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div className="min-w-0 pr-1">
                <span className="text-[9.5px] text-slate-400 block font-bold uppercase tracking-wider leading-none">Available Balance</span>
                <div className="flex items-center gap-1 leading-none mt-1">
                  <span className="font-extrabold text-xs text-emerald-700 font-mono">{statsForMyCoins.net} Coins</span>
                  <span className="text-[9.5px] text-slate-400 font-bold font-sans">(RM {(statsForMyCoins.net * 0.1).toFixed(2)})</span>
                </div>
              </div>
            </div>

          </div>

          {/* Quick explanatory tooltip */}
          <div className="text-[10.5px] text-slate-400 leading-relaxed text-center flex items-center justify-center gap-1 pt-1 font-sans">
            <AlertCircle className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span>
              {language === 'zh'
                ? '邻居结账时填写您的门牌房号作为推荐人，他们每消费 RM 2.00，您即可赚取 1 个拼单金币！金币无上限！'
                : language === 'ms'
                ? 'Dapatkan 1 Syiling Ganjaran dengan setiap RM 2.00 dibelani oleh jiran anda yang menggunakan kod unit rujukan anda! Gunakan syiling semasa checkout.'
                : 'Earn 1 Group Order Coin for every RM 2.00 ordered by neighbors using your referral unit code! Use coins during checkout for discount rewards.'}
            </span>
          </div>

        </div>
      </div>

      {/* TNG MODIFIED QR PAY MODAL CLIENT SIDE */}
      <TngQrModal
        isOpen={isQrModalOpen}
        onClose={handleQrModalDone}
        amount={checkoutTotal}
        qrCodeUrl={settings.tngQrCodeUrl || ''}
        organizerName={settings.organizerName}
        organizerPhone={settings.organizerPhone}
      />

      {/* 🧾 ORDER SUCCESS MODAL WITH POST-PAYMENT INSTRUCTIONS */}
      <AnimatePresence>
        {showCheckoutSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckoutSuccessModal(false)}
              className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative z-10 w-full max-w-lg max-h-[96vh] sm:max-h-[90vh] flex flex-col overflow-hidden bg-white shadow-2xl rounded-[1.8rem] border border-slate-100"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 sm:px-6 sm:py-5 text-white flex items-center justify-between shrink-0">
                <div>
                  <h3 className="font-sans font-black text-sm sm:text-base md:text-lg flex items-center gap-2">
                    🎉 {language === 'zh' ? '订单提交成功！' : language === 'ms' ? 'Pesanan Berjaya!' : 'Order Placed Successfully!'}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-emerald-100 mt-0.5">
                    {language === 'zh'
                      ? '请查看以下货到付款安排说明'
                      : language === 'ms'
                      ? 'Sila semak maklumat pembayaran berikut'
                      : 'Please review the payment arrangement below'}
                  </p>
                </div>
                <button
                  onClick={() => setShowCheckoutSuccessModal(false)}
                  className="rounded-full p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4 sm:p-6 flex flex-col overflow-y-auto flex-1 font-sans text-left space-y-4">
                {/* Visual Order Card */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 sm:p-4 text-center shrink-0">
                  <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                    {language === 'zh' ? '本单估计应付总额' : language === 'ms' ? 'Jumlah Anggaran Pesanan' : 'Estimated Order Total'}
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-teal-700 font-sans block">
                    RM {successModalAmount.toFixed(2)}
                  </span>
                  <span className="inline-block mt-2 bg-amber-50 text-amber-850 border border-amber-250 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-tight">
                    💡 {language === 'zh' ? '暂无需付款 (Don\'t Pay Yet)' : language === 'ms' ? 'Belum perlu bayar' : 'No Prepayment Needed'}
                  </span>
                </div>

                {/* Important Notice */}
                <div className="space-y-3.5 text-xs">
                  <div className="bg-emerald-50/60 border border-emerald-150/60 rounded-xl p-3 text-emerald-950 font-black text-[11px] sm:text-xs">
                    {language === 'zh'
                      ? '📢 团长重要提示：由于很多时候要等供应商运抵大厅拆箱理货，才能确认实际有货的项目与规格，因此不建议您现在先付款。'
                      : language === 'ms'
                      ? '📢 Nota Penting: Kami menggalakkan pembayaran dibuat selepas barang sampai sahaja bagi menjamin ketepatan stok pembekal.'
                      : '📢 Important Notice: We highly recommend waiting for physical delivery to prevent issues with out-of-stock items or weights before paying.'}
                  </div>

                  <div className="space-y-3 pl-1">
                    {/* Item 1 */}
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] font-mono mt-0.5">
                        1
                      </div>
                      <div>
                        <h5 className="font-extrabold text-slate-800 text-xs">
                          {language === 'zh' ? '货到进行清点' : language === 'ms' ? 'Menunggu Barang Sampai' : 'Items delivered & check'}
                        </h5>
                        <p className="text-slate-500 text-[10.5px] leading-relaxed mt-0.5">
                          {language === 'zh'
                            ? '待供应商将商品送抵大厅，团长会先行理货，并在系统中准确核实实收产品情况。'
                            : language === 'ms'
                            ? 'Sila tunggu penghantaran ketibaan fizikal terlebih dahulu untuk memastikan stok sedia ada.'
                            : 'Once the supplier delivers goods to our lobby, the organizer will count and verify physical inventory.'}
                        </p>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] font-mono mt-0.5">
                        2
                      </div>
                      <div>
                        <h5 className="font-extrabold text-slate-800 text-xs">
                          {language === 'zh' ? '团长更新状态与群通知' : language === 'ms' ? 'Notifikasi Kumpulan WhatsApp' : 'Leader Update & WhatsApp Notice'}
                        </h5>
                        <p className="text-slate-500 text-[10.5px] leading-relaxed mt-0.5">
                          {language === 'zh'
                            ? '货到齐后，团长将在本应用里更新活动状态为“已到货(Arrived)”，且会在大楼拼团专属 WhatsApp 居民群中发送最新消息通知大家来领货。'
                            : language === 'ms'
                            ? 'Apabila barang sampai, penganjur (Leader) akan mengemaskini status barang kepada "Arrived" dan menghantar makluman dalam group WhatsApp penduduk.'
                            : 'When items are sorted, the leader will set the status to "Arrived" and announce it inside our resident group buy WhatsApp group.'}
                        </p>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] font-mono mt-0.5">
                        3
                      </div>
                      <div>
                        <h5 className="font-extrabold text-slate-800 text-xs">
                          {language === 'zh' ? '提货确认领货并扫码' : language === 'ms' ? 'Bayar Melalui "Confirm Collected"' : 'Click "Confirm Collected" to Pay'}
                        </h5>
                        <p className="text-slate-500 text-[10.5px] leading-relaxed mt-0.5">
                          {language === 'zh'
                            ? '当您来到指定大厅，核实并拿到了您所定的鸡蛋、牛奶或蔬菜等包裹后，再在当前页面点击底下的「确认已领货」按钮。系统会立即弹出 Touch \'n Go 二维码，直接扫码付款即可。本系统将自动重新计算，若有缺货/漏发的商品将不计入最终总价，方便无忧！'
                            : language === 'ms'
                            ? 'Ambil bungkusan pesanan anda, lalu klik "Confirm Collected & Pay". Sila imbas QR Touch \'n Go untuk bayar hanya untuk barangan yang sampai.'
                            : 'When collecting items, select "Confirm Collected". The system will instantly bring up the Touch \'n Go QR for exact physical goods received so you do not prepay for shortages.'}
                        </p>
                      </div>
                    </div>

                    {/* Item 4 */}
                    <div className="flex items-start gap-3">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] font-mono mt-0.5">
                        4
                      </div>
                      <div>
                        <h5 className="font-extrabold text-slate-800 text-xs">
                          {language === 'zh' ? '无忧售后协商保障' : language === 'ms' ? 'Jaminan Pemulangan & Tukaran' : 'Hassle-Free Post-Sale Guarantee'}
                        </h5>
                        <p className="text-slate-500 text-[10.5px] leading-relaxed mt-0.5">
                          {language === 'zh'
                            ? '如果您在自提包裹或到家后，发现商品存在质量问题、漏配或损坏，无需担心，可以随时联系团长直接安排退款或协助调换实物。'
                            : language === 'ms'
                            ? 'Jika anda dapati barang rosak, kurang atau bermasalah, hubungi penganjur secepat mungkin untuk bayaran balik atau tukar.'
                            : 'If there are any issue with your order package contents (shortages, damages, quality defects), contact the leader anytime for instant cash refund or replacement.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer buttons */}
                <div className="pt-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCheckoutSuccessModal(false)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold font-sans transition-all cursor-pointer shadow-xs uppercase tracking-wider text-center"
                  >
                    {language === 'zh' ? '好的，我知道了' : language === 'ms' ? 'Faham & Selesai' : 'Okay, Understood'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {zoomedImage && (
        <ImageZoomModal src={zoomedImage} onClose={() => setZoomedImage(null)} />
      )}

      {/* OVERWRITE WARNING MODAL */}
      {showOverwriteWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2 text-balance leading-tight">
              {language === 'zh' ? '订单无法被覆盖' : language === 'ms' ? 'Pesanan Tidak Boleh Ditulis Ganti' : 'Order Cannot Be Overwritten'}
            </h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {language === 'zh' 
                ? '团长已经审核并批准了您上一笔订单的付款。它现在无法被覆盖或取消。如果您想购买更多商品，请将其更改为“追加单”模式。'
                : language === 'ms'
                ? 'Penganjur telah mengesahkan dan meluluskan pembayaran untuk pesanan anda sebelum ini. Ia tidak boleh dibatalkan atau ditulis ganti sekarang. Sila tukar pilihan kepada Pembelian Tambahan jika anda ingin membeli lebih banyak barangan.'
                : 'The organizer has already verified and approved payment for your previous order. It cannot be overwritten or canceled now. Please change your selection to Supplementary/Add-on Purchase instead.'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                   setShowOverwriteWarning(false);
                   setOrderAction('append');
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition-colors"
              >
                {language === 'zh' ? '改为追加' : language === 'ms' ? 'Tukar ke Tambahan' : 'Switch to Add-on'}
              </button>
              <button
                onClick={() => setShowOverwriteWarning(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-sm transition-colors"
              >
                {language === 'zh' ? '取消' : language === 'ms' ? 'Batal' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
