/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, ClipboardList, Shield, Activity, Users, Send, AlertCircle, Heart, Share2, HelpCircle, RefreshCw,
  Sparkles, Clock, ArrowRight, Tag, PlusCircle, Search, Trash2, CheckCircle2,
  Coins, Award, LogIn, LogOut, MapPin, Phone, Gift, User, Copy, Check, X
} from 'lucide-react';
import { NeighbourOrder, GroupBuySettings, Product, ActivityLog, DiscountTier, GroupBuyRoom } from './types';
import { 
  INITIAL_PRODUCTS, INITIAL_DISCOUNT_TIERS, INITIAL_NEIGHBOUR_ORDERS, INITIAL_SETTINGS, INITIAL_ACTIVITY_LOGS,
  INITIAL_ROOMS 
} from './mockData';
import NeighborView from './components/NeighborView';
import LeaderView from './components/LeaderView';
import GlobalProductManager from './components/GlobalProductManager';
import CountdownTimer from './components/CountdownTimer';
import { AuthPortal } from './components/AuthPortal';
import { UserAccount } from './types';

// Universal helper to compute active pool discount percentage for a room
function getRoomDiscountPercent(room: GroupBuyRoom, tiers: DiscountTier[]) {
  const currentOrders = room.orders || [];
  
  if (room.campaignMode === 'by_amount') {
    // Sum total RM of all approved/active orders in the pool
    const totalAmountSum = currentOrders.reduce((sum, order) => sum + order.totalPayable, 0);
    const sorted = [...tiers].sort((a,b) => b.requiredQuantity - a.requiredQuantity);
    const matched = sorted.find(t => totalAmountSum >= t.requiredQuantity);
    return matched ? matched.discountPercent : 0;
  } else {
    // Sum total item quantities of all orders in the pool
    let totalQtySum = 0;
    currentOrders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          totalQtySum += item.quantity;
        });
      }
    });
    const sorted = [...tiers].sort((a,b) => b.requiredQuantity - a.requiredQuantity);
    const matched = sorted.find(t => totalQtySum >= t.requiredQuantity);
    return matched ? matched.discountPercent : 0;
  }
}

// Ready to boot App
export default function App() {
  // --- STATE INITIALIZATION (Local Storage Persisted) ---
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('eh_groupbuy_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('eh_groupbuy_users');
      const parsed = saved ? JSON.parse(saved) : [];
      const adminExists = parsed.some((u: any) => u.username === 'admin123');
      if (!adminExists) {
        const defaultAdmin: UserAccount = {
          id: 'admin_def',
          role: 'seller',
          fullName: 'System Administrator',
          nickname: 'Admin Leader',
          phone: '+60123456789',
          email: 'admin@ehgroupbuy.com',
          unitNumber: 'Block Admin',
          block: 'Admin',
          ownership: 'owner',
          username: 'admin123',
          password: 'admin123',
          approved: true
        };
        return [defaultAdmin, ...parsed];
      }
      return parsed;
    } catch {
      return [{
        id: 'admin_def',
        role: 'seller',
        fullName: 'System Administrator',
        nickname: 'Admin Leader',
        phone: '+60123456789',
        email: 'admin@ehgroupbuy.com',
        unitNumber: 'Block Admin',
        block: 'Admin',
        ownership: 'owner',
        username: 'admin123',
        password: 'admin123',
        approved: true
      }];
    }
  });

  const [language, setLanguage] = useState<'en' | 'zh' | 'ms'>(() => {
    return (localStorage.getItem('eh_groupbuy_language') as any) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('eh_groupbuy_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('eh_groupbuy_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('eh_groupbuy_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('eh_groupbuy_language', language);
  }, [language]);

  const role = currentUser?.role === 'seller' ? 'leader' : 'neighbor';

  // Central Order Management Dashboard States
  const [centralOrderRoomFilter, setCentralOrderRoomFilter] = useState<string>('all');
  const [centralOrderPaymentFilter, setCentralOrderPaymentFilter] = useState<string>('all');
  const [centralOrderSearchKeyword, setCentralOrderSearchKeyword] = useState<string>('');
  const [zoomedReceiptUrl, setZoomedReceiptUrl] = useState<string | null>(null);

  // Buyer history states
  const [buyerHistorySortOrder, setBuyerHistorySortOrder] = useState<'newest' | 'oldest'>('newest');
  const [viewingReceiptOrder, setViewingReceiptOrder] = useState<any | null>(null);
  const [nonExistentRoomAlert, setNonExistentRoomAlert] = useState<{ roomTitle: string } | null>(null);
  const [sandboxJsonText, setSandboxJsonText] = useState('');
  const [showSandboxPanel, setShowSandboxPanel] = useState(false);
  const [sandboxError, setSandboxError] = useState('');

  const [homepageLeaderTab, setHomepageLeaderTab] = useState<'campaigns' | 'orders' | 'catalog' | 'seller_profile' | 'buyers'>('campaigns');
  const [homepageNeighborTab, setHomepageNeighborTab] = useState<'campaigns' | 'profile' | 'rewards' | 'history' | 'guidelines'>('campaigns');

  const [globalProducts, setGlobalProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('neighbour_group_global_products');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PRODUCTS;
      }
    }
    return INITIAL_PRODUCTS;
  });

  const [globalCategories, setGlobalCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('neighbour_group_global_categories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return ['Groceries', 'Fruits', 'Vegetables', 'Household', 'Seafood & Meats'];
      }
    }
    return ['Groceries', 'Fruits', 'Vegetables', 'Household', 'Seafood & Meats'];
  });

  const [archivedOrders, setArchivedOrders] = useState<any[]>(() => {
    const saved = localStorage.getItem('neighbour_group_archived_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch(e) { return []; }
    }
    return [];
  });
  
  const [rooms, setRooms] = useState<GroupBuyRoom[]>(() => {
    const saved = localStorage.getItem('neighbour_group_rooms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_ROOMS;
      }
    }
    return INITIAL_ROOMS;
  });

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('neighbour_group_activity_logs');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
  });

  // Track currently selected neighbour simulation from sidebar dropdown (Only for neighbor view UI convenience)
  const [selectedSimulatedOrderId, setSelectedSimulatedOrderId] = useState<string | null>(null);

  // --- GLOBAL RESIDENT PROFILE & CORE COINS WALLET STATES ---
  const [customProfiles, setCustomProfiles] = useState<Array<{ name: string; unitNo: string; phone: string }>>(() => {
    try {
      const saved = localStorage.getItem('neighbour_group_custom_profiles');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const activeProfileUnit = useMemo(() => {
    if (currentUser && currentUser.role === 'buyer') {
      return currentUser.unitNumber;
    }
    return '';
  }, [currentUser]);

  const allProfiles = useMemo(() => {
    const base = [
      { name: 'Mrs. Wong', unitNo: 'Block A-18-09', phone: '+60 16-291 8877' },
      { name: 'Uncle Ah Seng', unitNo: 'Block B-05-12', phone: '+60 11-1200 9988' },
      { name: 'Dinesh Kumar', unitNo: 'Block C-11-02', phone: '+60 17-542 3341' }
    ];
    const filteredCustoms = customProfiles.filter(cp => 
      !base.some(b => b.unitNo.trim().toUpperCase() === cp.unitNo.trim().toUpperCase())
    );
    return [...base, ...filteredCustoms];
  }, [customProfiles]);

  const activeProfile = useMemo(() => {
    if (currentUser && currentUser.role === 'buyer') {
      return {
        name: currentUser.fullName,
        unitNo: currentUser.unitNumber,
        phone: currentUser.phone
      };
    }
    return null;
  }, [currentUser]);

  // Aggregate orders across all active campaigns for comprehensive global tracking
  const allOrdersAcrossRooms = useMemo(() => {
    const activeOrders = rooms.flatMap(room => 
      room.orders.map(order => ({
        ...order,
        roomTitle: room.title,
        roomId: room.id,
        roomEmoji: room.emoji,
      }))
    );
    return [...activeOrders, ...archivedOrders];
  }, [rooms, archivedOrders]);

  // Calculate live coins balance globally (across all campaigns)
  const statsForMyCoins = useMemo(() => {
    const rawUnit = activeProfileUnit.trim().toUpperCase();
    if (!rawUnit) {
      return { base: 10, earned: 0, spent: 0, net: 10, referredCount: 0 };
    }

    // 1. Earn 1 Coin for every RM 2.00 spent by referred neighbors in their subtotals across ALL rooms
    const referredOrders = allOrdersAcrossRooms.filter(o => 
      o.referredBy && o.referredBy.trim().toUpperCase() === rawUnit &&
      o.paymentStatus !== 'rejected'
    );
    const earned = referredOrders.reduce((sum, o) => sum + Math.floor(o.subtotal / 2), 0);
    const referredCount = new Set(referredOrders.map(o => o.unitNumber.toUpperCase())).size;

    // 2. Subtract coins spent by this unit across ALL rooms
    const spentOrders = allOrdersAcrossRooms.filter(o => 
      o.unitNumber.trim().toUpperCase() === rawUnit &&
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
  }, [activeProfileUnit, allOrdersAcrossRooms]);

  // Comprehensive historical tracking list for logged-in resident unit
  const myOrdersHistory = useMemo(() => {
    const rawUnit = activeProfileUnit.trim().toUpperCase();
    if (!rawUnit) return [];
    const filtered = allOrdersAcrossRooms.filter(o => o.unitNumber.trim().toUpperCase() === rawUnit);
    return [...filtered].sort((a, b) => {
      const timeA = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
      const timeB = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
      return buyerHistorySortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [activeProfileUnit, allOrdersAcrossRooms, buyerHistorySortOrder]);

  const handleLoginRegister = (pName: string, pUnit: string, pPhone: string) => {
    // Already authenticated via AuthPortal
  };

  const handleUpdateActiveProfileByInputs = (newName: string, newUnit: string, newPhone: string) => {
    if (!currentUser) return;
    const updatedUser = {
      ...currentUser,
      fullName: newName.trim(),
      unitNumber: newUnit.trim(),
      phone: newPhone.trim()
    };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.username === currentUser.username ? {
      ...u,
      fullName: newName.trim(),
      unitNumber: newUnit.trim(),
      phone: newPhone.trim()
    } : u));
    alert("Resident Account Profile updated successfully!");
  };

  const [isMemberHubOpen, setIsMemberHubOpen] = useState(false);
  const [memberFormName, setMemberFormName] = useState('');
  const [memberFormUnit, setMemberFormUnit] = useState('');
  const [memberFormPhone, setMemberFormPhone] = useState('');
  const [hubTab, setHubTab] = useState<'profile' | 'rewards' | 'history' | 'guidelines'>('profile');
  const [lobbyShareCopied, setLobbyShareCopied] = useState(false);

  useEffect(() => {
    if (activeProfile) {
      setMemberFormName(activeProfile.name);
      setMemberFormUnit(activeProfile.unitNo);
      setMemberFormPhone(activeProfile.phone);
    } else {
      setMemberFormName('');
      setMemberFormUnit('');
      setMemberFormPhone('');
    }
  }, [activeProfile]);

  // States for managing creation of rooms & search in the main lobby
  const [roomSearch, setRoomSearch] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Helper to load draft variables from localStorage
  const getDraftValue = <T,>(key: string, defaultValue: T): T => {
    try {
      const saved = localStorage.getItem('neighbour_group_new_room_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed[key] !== undefined) {
          return parsed[key];
        }
      }
    } catch (e) {
      // Ignore parsing errors
    }
    return defaultValue;
  };

  const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null);
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [newRoomCampaignMode, setNewRoomCampaignMode] = useState<'by_item' | 'by_amount'>(() => getDraftValue('campaignMode', 'by_item'));

  const [sellerProfile, setSellerProfile] = useState<{
    name: string;
    phone: string;
    unitNo: string;
    merchantName: string;
    tngQrCode: string;
    lobbyTitle?: string;
    livePools?: string;
    forComm?: string;
    lobbyDesc?: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('neighbour_group_seller_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || 'Derick Lim',
          phone: parsed.phone || '+60 12-345 6789',
          unitNo: parsed.unitNo || 'A-12-05',
          merchantName: parsed.merchantName || 'Kg Fresh Sourcing',
          tngQrCode: parsed.tngQrCode || '',
          lobbyTitle: parsed.lobbyTitle || '',
          livePools: parsed.livePools || '',
          forComm: parsed.forComm || '',
          lobbyDesc: parsed.lobbyDesc || ''
        };
      }
      return {
        name: 'Derick Lim',
        phone: '+60 12-345 6789',
        unitNo: 'A-12-05',
        merchantName: 'Kg Fresh Sourcing',
        tngQrCode: '',
        lobbyTitle: '',
        livePools: '',
        forComm: '',
        lobbyDesc: ''
      };
    } catch {
      return {
        name: 'Derick Lim',
        phone: '+60 12-345 6789',
        unitNo: 'A-12-05',
        merchantName: 'Kg Fresh Sourcing',
        tngQrCode: '',
        lobbyTitle: '',
        livePools: '',
        forComm: '',
        lobbyDesc: ''
      };
    }
  });

  useEffect(() => {
    localStorage.setItem('neighbour_group_seller_profile', JSON.stringify(sellerProfile));
  }, [sellerProfile]);

  const [isEditingSellerProfile, setIsEditingSellerProfile] = useState(false);
  const [draftSellerProfile, setDraftSellerProfile] = useState(() => sellerProfile);

  const startEditingSellerProfile = () => {
    setDraftSellerProfile({ ...sellerProfile });
    setIsEditingSellerProfile(true);
  };

  const handleSaveSellerProfile = () => {
    setSellerProfile(draftSellerProfile);
    setIsEditingSellerProfile(false);
    
    // Also propagate TNG QR and organizer info to active rooms!
    setRooms(prev => prev.map(r => ({
      ...r,
      settings: { 
        ...r.settings, 
        tngQrCodeUrl: draftSellerProfile.tngQrCode || r.settings.tngQrCodeUrl, 
        organizerName: draftSellerProfile.name, 
        organizerPhone: draftSellerProfile.phone, 
        organizerUnit: draftSellerProfile.unitNo, 
        merchantName: draftSellerProfile.merchantName 
      }
    })));
    
    addLog(`👤 Customized representative profile details of ${draftSellerProfile.name}.`, 'system');
    alert("Seller profile changes saved successfully! (修改成功！)");
  };

  const [newRoomTitle, setNewRoomTitle] = useState<string>(() => getDraftValue('title', ''));
  const [newRoomEmoji, setNewRoomEmoji] = useState<string>(() => getDraftValue('emoji', '🍎'));
  const [newRoomMerchant, setNewRoomMerchant] = useState<string>(() => getDraftValue('merchant', ''));
  const [newRoomDesc, setNewRoomDesc] = useState<string>(() => getDraftValue('desc', ''));
  const [newRoomDeadline, setNewRoomDeadline] = useState<string>(() => getDraftValue('deadline', '2026-06-25T20:00'));
  const [newRoomDiscountTiers, setNewRoomDiscountTiers] = useState<DiscountTier[]>(() => getDraftValue('discountTiers', INITIAL_DISCOUNT_TIERS));
  const [newRoomTierLabel, setNewRoomTierLabel] = useState('');
  const [newRoomTierQty, setNewRoomTierQty] = useState('');
  const [newRoomTierPercent, setNewRoomTierPercent] = useState('');
  const [newRoomSelectedMarginTierId, setNewRoomSelectedMarginTierId] = useState<string>('base');
  
  // Choose which product IDs from global list are active in the campaign
  const [newRoomProductIds, setNewRoomProductIds] = useState<string[]>([]);
  const [newRoomProductSearch, setNewRoomProductSearch] = useState('');

  // Showcase mode options during campaign setup
  const [newRoomDisplayMode, setNewRoomDisplayMode] = useState<'all' | 'catalog' | 'single' | 'custom'>(() => getDraftValue('displayMode', 'all'));
  const [newRoomSelectedCatalog, setNewRoomSelectedCatalog] = useState<string>(() => getDraftValue('selectedCatalog', ''));
  const [newRoomSelectedProductId, setNewRoomSelectedProductId] = useState<string>(() => getDraftValue('selectedProductId', ''));
  const [newRoomAllowedProductIds, setNewRoomAllowedProductIds] = useState<string[]>(() => getDraftValue('allowedProductIds', []));

  // Sync state to local storage when changed
  useEffect(() => {
    localStorage.setItem('neighbour_group_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('neighbour_group_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('neighbour_group_global_products', JSON.stringify(globalProducts));
  }, [globalProducts]);

  useEffect(() => {
    localStorage.setItem('neighbour_group_global_categories', JSON.stringify(globalCategories));
  }, [globalCategories]);

  // Save new campaign form state to draft whenever fields change
  useEffect(() => {
    const draft = {
      title: newRoomTitle,
      emoji: newRoomEmoji,
      merchant: newRoomMerchant,
      desc: newRoomDesc,
      deadline: newRoomDeadline,
      displayMode: newRoomDisplayMode,
      selectedCatalog: newRoomSelectedCatalog,
      selectedProductId: newRoomSelectedProductId,
      allowedProductIds: newRoomAllowedProductIds,
      discountTiers: newRoomDiscountTiers,
      campaignMode: newRoomCampaignMode
    };
    localStorage.setItem('neighbour_group_new_room_draft', JSON.stringify(draft));
  }, [
    newRoomTitle,
    newRoomEmoji,
    newRoomMerchant,
    newRoomDesc,
    newRoomDeadline,
    newRoomDisplayMode,
    newRoomSelectedCatalog,
    newRoomSelectedProductId,
    newRoomAllowedProductIds,
    newRoomDiscountTiers,
    newRoomCampaignMode
  ]);

  // Pre-select all global products by default when launching wizard opens, if no draft exists
  useEffect(() => {
    if (showCreateForm) {
      const savedDraft = localStorage.getItem('neighbour_group_new_room_draft');
      let hasValidDraft = false;
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          if (parsed && (parsed.title || parsed.desc || parsed.displayMode !== 'all' || parsed.allowedProductIds?.length > 0)) {
            hasValidDraft = true;
          }
        } catch (e) {
          // invalid draft
        }
      }

      setNewRoomProductIds(globalProducts.map(p => p.id));

      if (!hasValidDraft) {
        // Initialize fresh defaults only if we don't have a valid draft
        if (globalProducts.length > 0) {
          setNewRoomSelectedProductId(globalProducts[0].id);
          setNewRoomAllowedProductIds(globalProducts.map(p => p.id));
          setNewRoomSelectedCatalog(globalProducts[0].category);
        } else {
          setNewRoomSelectedProductId('');
          setNewRoomAllowedProductIds([]);
          setNewRoomSelectedCatalog('');
        }
      }
    }
  }, [showCreateForm, globalProducts.length]);

  // Catch URL parameters for campaign sharing and referrals
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomId = params.get('room') || params.get('roomId');
    const ref = params.get('ref') || params.get('referrer');

    if (roomId) {
      const exists = rooms.some(r => r.id === roomId);
      if (exists) {
        setSelectedRoomId(roomId);
      }
    }
    if (ref) {
      sessionStorage.setItem('neighbour_group_current_referrer', ref.trim().toUpperCase());
    }
  }, [rooms]);

  // Auto deselect inactive/deleted campaigns for simulated neighbors immediately upon leader deletion
  useEffect(() => {
    if (role === 'neighbor' && selectedRoomId) {
      const room = rooms.find(r => r.id === selectedRoomId);
      if (room && room.deletedAt) {
        setSelectedRoomId(null);
      }
    }
  }, [role, selectedRoomId, rooms]);

  // Dynamic selector for products displayed in the current campaign creation preview
  const newCampaignFilteredProducts = useMemo(() => {
    const activeProducts = globalProducts.filter(p => !p.deletedAt);
    if (newRoomDisplayMode === 'catalog') {
      const activeCat = newRoomSelectedCatalog || (globalCategories[0] || '');
      return activeProducts.filter(p => p.category === activeCat);
    }
    if (newRoomDisplayMode === 'single') {
      const activeProdId = newRoomSelectedProductId || (activeProducts[0]?.id || '');
      return activeProducts.filter(p => p.id === activeProdId);
    }
    if (newRoomDisplayMode === 'custom') {
      return activeProducts.filter(p => newRoomAllowedProductIds.includes(p.id));
    }
    return activeProducts;
  }, [globalProducts, globalCategories, newRoomDisplayMode, newRoomSelectedCatalog, newRoomSelectedProductId, newRoomAllowedProductIds]);

  // --- SELECTION & DERIVATIVE SELECTORS ---
  const activeRoom = rooms.find(r => r.id === selectedRoomId) || null;

  // Derive existing states if room is selected
  const products = useMemo(() => {
    if (!activeRoom) return [];
    // Get the products of activeRoom, but override/enrich details from globalProducts and filter deleted!
    return activeRoom.products
      .map(roomProd => {
        const globalProd = globalProducts.find(gp => gp.id === roomProd.id);
        if (!globalProd) return null; // Filter out permanently deleted
        return { ...roomProd, ...globalProd };
      })
      .filter((p): p is Product => p !== null && !p.deletedAt);
  }, [activeRoom, globalProducts]);
  const orders = activeRoom ? activeRoom.orders : [];
  const settings = activeRoom ? activeRoom.settings : {} as GroupBuySettings;
  const discountTiers = activeRoom ? activeRoom.discountTiers : [];

  const pendingApprovalsCount = rooms.reduce((sum, r) => 
    sum + r.orders.filter(o => o.paymentStatus === 'paid_submitted').length, 0
  );

  const currentSimulatedOrder = orders.find(o => o.id === selectedSimulatedOrderId) || null;

  // --- CORE STATE ACTION HANDLERS ---
  
  // 1. Log helper
  const addLog = (message: string, type: ActivityLog['type'], roomId?: string) => {
    const newLog: ActivityLog = {
      id: 'log-' + Date.now() + Math.random().toString(36).slice(-3),
      timestamp: new Date().toISOString(),
      message,
      type,
      roomId: roomId || selectedRoomId || undefined
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // 2. Add dynamic order
  const handleAddOrder = (newOrder: NeighbourOrder, isOverwrite?: boolean) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        const filtered = isOverwrite 
          ? r.orders.filter(o => o.unitNumber !== newOrder.unitNumber)
          : r.orders.filter(o => o.id !== newOrder.id);
        return {
          ...r,
          orders: [...filtered, newOrder]
        };
      }
      return r;
    }));

    const itemDetails = newOrder.items.map(i => `${i.quantity}x ${i.productName}`).join(', ');
    addLog(
      `🛒 Neighbor ${newOrder.unitNumber} ordered: ${itemDetails}`,
      'order',
      selectedRoomId
    );
  };

  // 3. Associate slip URL
  const handleUpdatePendingSlip = (orderId: string, slipName: string, slipUrl: string) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'paid_submitted' as const,
              paymentSlipName: slipName,
              paymentSlipUrl: slipUrl,
              submittedAt: new Date().toISOString()
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    const orderObj = orders.find(it => it.id === orderId);
    addLog(
      `📸 [${activeRoom?.title.split('：')[0] || 'Room'}] ${orderObj?.neighbourName || 'A neighbour'} uploaded a transaction slip for evaluation. Verification is pending approval!`,
      'payment'
    );
  };

  // 4. Logistics update
  const handleUpdateStatus = (newStatus: GroupBuySettings['status']) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        return { ...r, settings: { ...r.settings, status: newStatus } };
      }
      return r;
    }));

    const statusTranslations: Record<typeof newStatus, string> = {
      gathering: 'Pooling Goods (拼单中)',
      ordered: 'Bulk Placed with Merchant (团长已订货)',
      delivering: 'Bulk Dispatch Out (配送中)',
      arrived: 'Arrived at Lobby for Pickup (已送达，可自提)',
      completed: 'Campaign Batch Closed (已结束)'
    };

    addLog(
      `🚩 [${activeRoom?.title.split('：')[0] || 'Room'}] Organizer updated overall group buy status to: ${statusTranslations[newStatus]}.`,
      'status'
    );
  };

  // 5. Approve receipt
  const handleApproveOrderPayment = (orderId: string) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'approved' as const,
              approvedAt: new Date().toISOString()
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    const orderObj = orders.find(it => it.id === orderId);
    addLog(
      `✅ [${activeRoom?.title.split('：')[0] || 'Room'}] Approved payment of RM ${orderObj?.totalPayable.toFixed(2)} for ${orderObj?.neighbourName} (${orderObj?.unitNumber})!`,
      'payment'
    );
  };

  // 6. Reject slip
  const handleRejectOrderPayment = (orderId: string) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'pending_payment' as const,
              paymentSlipName: undefined,
              paymentSlipUrl: undefined
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    const orderObj = orders.find(it => it.id === orderId);
    addLog(
      `❌ [${activeRoom?.title.split('：')[0] || 'Room'}] Rejected uploaded receipt for ${orderObj?.neighbourName} (${orderObj?.unitNumber}). Requested a review or re-transfer.`,
      'payment'
    );
  };

  // 7. Delete order entry
  const handleDeleteOrder = (orderId: string) => {
    if (!selectedRoomId) return;
    const orderObj = orders.find(it => it.id === orderId);
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        return { ...r, orders: r.orders.filter(o => o.id !== orderId) };
      }
      return r;
    }));
    if (orderObj) {
      addLog(`🗑️ Deleted order ticket #${orderId} of ${orderObj.neighbourName}.`, 'system');
    }
  };

  // 7b. Toggle order collected status
  const handleToggleOrderCollected = (roomId: string, orderId: string, collected: boolean) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              collected,
              collectedAt: collected ? new Date().toISOString() : undefined
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    // Find the order for logger using state
    const targetedRoom = rooms.find(r => r.id === roomId);
    const orderObj = targetedRoom?.orders.find(o => o.id === orderId);
    if (orderObj) {
      addLog(
        `🎁 [${targetedRoom?.title.split('：')[0] || 'Room'}] Order collected status updated to ${collected ? 'COLLECTED (已签收)' : 'UNCOLLECTED (未签收)'} for ${orderObj.neighbourName} (${orderObj.unitNumber})!`,
        'system'
      );
    }
  };

  // 7b2. Toggle order item collected status
  const handleToggleOrderItemCollected = (roomId: string, orderId: string, productId: string, collected: boolean, collectedQty?: number) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            const updatedItems = o.items.map(item => {
              if (item.productId === productId) {
                const targetQty = collectedQty !== undefined ? collectedQty : (item.collectedQty !== undefined ? item.collectedQty : item.quantity);
                return { 
                  ...item, 
                  collected,
                  collectedQty: collected ? targetQty : 0
                };
              }
              return item;
            });
            return {
              ...o,
              items: updatedItems
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    // Logger
    const targetedRoom = rooms.find(r => r.id === roomId);
    const orderObj = targetedRoom?.orders.find(o => o.id === orderId);
    const itemObj = orderObj?.items.find(i => i.productId === productId);
    if (orderObj && itemObj) {
      const displayQty = collectedQty !== undefined ? collectedQty : (itemObj.collectedQty !== undefined ? itemObj.collectedQty : itemObj.quantity);
      addLog(
        `📦 [${targetedRoom?.title.split('：')[0] || 'Room'}] ${orderObj.neighbourName} (${orderObj.unitNumber}) marked "${itemObj.productName}" as ${collected ? `COLLECTED (已到货 x${displayQty})` : 'NOT ARRIVED (未领/缺货)'}!`,
        'system'
      );
    }
  };

  // 7c. Central Approve receipt
  const handleCentralApproveOrderPayment = (roomId: string, orderId: string) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'approved' as const,
              approvedAt: new Date().toISOString()
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    const targetedRoom = rooms.find(r => r.id === roomId);
    const orderObj = targetedRoom?.orders.find(it => it.id === orderId);
    addLog(
      `✅ [${targetedRoom?.title.split('：')[0] || 'Room'}] Approved payment of RM ${orderObj?.totalPayable.toFixed(2)} for ${orderObj?.neighbourName} (${orderObj?.unitNumber})!`,
      'payment'
    );
  };

  // 7d. Central Reject slip
  const handleCentralRejectOrderPayment = (roomId: string, orderId: string) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const updated = r.orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'pending_payment' as const,
              paymentSlipName: undefined,
              paymentSlipUrl: undefined
            };
          }
          return o;
        });
        return { ...r, orders: updated };
      }
      return r;
    }));

    const targetedRoom = rooms.find(r => r.id === roomId);
    const orderObj = targetedRoom?.orders.find(it => it.id === orderId);
    addLog(
      `❌ [${targetedRoom?.title.split('：')[0] || 'Room'}] Rejected uploaded receipt for ${orderObj?.neighbourName} (${orderObj?.unitNumber}). Requested a review or re-transfer.`,
      'payment'
    );
  };

  // 8. Update specific base price globally and sync within active campaign
  const handleUpdateProductPrice = (productId: string, newPrice: number) => {
    setGlobalProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, price: newPrice };
      }
      return p;
    }));

    setRooms(prev => prev.map(r => {
      const updated = r.products.map(p => {
        if (p.id === productId) {
          return { ...p, price: newPrice };
        }
        return p;
      });
      return { ...r, products: updated };
    }));

    const prod = globalProducts.find(it => it.id === productId);
    addLog(`⚙️ Global retail price of ${prod?.name || 'product'} modified to RM ${newPrice.toFixed(2)} by leader.`, 'system');
  };

  // 8b. Add new product globally
  const handleAddProduct = (newProduct: Omit<Product, 'id'>, alsoAddToActiveRoom: boolean = true) => {
    const newId = 'p-' + Date.now() + Math.random().toString(36).slice(-3);
    const pWithId: Product = { ...newProduct, id: newId };
    
    // Add to global catalog
    setGlobalProducts(prev => [...prev, pWithId]);

    // Add category dynamically if brand-new
    if (newProduct.category && !globalCategories.includes(newProduct.category)) {
      setGlobalCategories(prev => [...prev, newProduct.category]);
    }
    
    // Linked to current active campaign
    if (selectedRoomId && alsoAddToActiveRoom) {
      setRooms(prev => prev.map(r => {
        if (r.id === selectedRoomId) {
          const exists = r.products.some(p => p.id === newId || p.name.toLowerCase() === newProduct.name.toLowerCase());
          if (!exists) {
            const nextAllowedIds = r.allowedProductIds && Array.isArray(r.allowedProductIds)
              ? [...r.allowedProductIds, newId]
              : [newId];
            return { 
              ...r, 
              products: [...r.products, pWithId],
              allowedProductIds: nextAllowedIds
            };
          }
        }
        return r;
      }));
    }
    
    addLog(`✨ New product listed: ${newProduct.name} at RM ${newProduct.price.toFixed(2)}/${newProduct.unit}`, 'system');
  };

  // 8c. Helper to add category globally
  const handleAddCategory = (newCat: string) => {
    if (!newCat.trim()) return;
    const trimmed = newCat.trim();
    if (!globalCategories.includes(trimmed)) {
      setGlobalCategories(prev => [...prev, trimmed]);
      addLog(`📁 New product folder: "${trimmed}" created in the master index.`, 'system');
    }
  };

  // Helper to edit category globally and sync all products using that category
  const handleEditCategory = (oldCatName: string, newCatName: string) => {
    const trimmedOld = oldCatName.trim();
    const trimmedNew = newCatName.trim();
    if (!trimmedOld || !trimmedNew || trimmedOld === trimmedNew) return;

    setGlobalCategories(prev => prev.map(cat => cat === trimmedOld ? trimmedNew : cat));

    setGlobalProducts(prev => prev.map(p => p.category === trimmedOld ? { ...p, category: trimmedNew } : p));

    setRooms(prev => prev.map(r => {
      const updatedProds = r.products.map(p => p.category === trimmedOld ? { ...p, category: trimmedNew } : p);
      return { ...r, products: updatedProds };
    }));

    if (newRoomSelectedCatalog === trimmedOld) {
      setNewRoomSelectedCatalog(trimmedNew);
    }

    addLog(`📁 Renamed category folder "${trimmedOld}" to "${trimmedNew}" and updated all associated products.`, 'system');
  };

  // Helper to delete category globally and move its products to General/Groceries/Uncategorized
  const handleDeleteCategory = (catName: string) => {
    const trimmed = catName.trim();
    if (!trimmed) return;

    // Remaining categories
    const remaining = globalCategories.filter(cat => cat !== trimmed);
    const fallbackCat = remaining[0] || 'Groceries';

    setGlobalCategories(remaining);

    setGlobalProducts(prev => prev.map(p => p.category === trimmed ? { ...p, category: fallbackCat } : p));

    setRooms(prev => prev.map(r => {
      const updatedProds = r.products.map(p => p.category === trimmed ? { ...p, category: fallbackCat } : p);
      return { ...r, products: updatedProds };
    }));

    if (newRoomSelectedCatalog === trimmed) {
      setNewRoomSelectedCatalog(fallbackCat);
    }

    addLog(`🗑️ Deleted category folder "${trimmed}". All products previously inside were moved to "${fallbackCat}".`, 'system');
  };

  // 8d. Helper to delete product globally (soft-delete)
  const handleDeleteProduct = (productId: string) => {
    const prod = globalProducts.find(p => p.id === productId);
    if (!prod) return;
    setGlobalProducts(prev => prev.map(p => p.id === productId ? { ...p, deletedAt: new Date().toISOString() } : p));
    addLog(`🗑️ Moved product "${prod.name}" to Recently Deleted buffer.`, 'system');
  };

  const handleRestoreProduct = (productId: string) => {
    setGlobalProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const copy = { ...p };
        delete copy.deletedAt;
        return copy;
      }
      return p;
    }));
    const prodName = globalProducts.find(p => p.id === productId)?.name || 'Product';
    addLog(`♻️ Restored product: "${prodName}" from Recently Deleted.`, 'system');
  };

  const handlePermanentDeleteProduct = (productId: string) => {
    const prod = globalProducts.find(p => p.id === productId);
    if (!prod) return;
    setGlobalProducts(prev => prev.filter(p => p.id !== productId));
    addLog(`🚨 Permanently destroyed product: "${prod.name}"`, 'system');
  };

  // 8e. Helper to update complete product specifications globally and sync in rooms
  const handleUpdateProductDetails = (updatedProduct: Product) => {
    setGlobalProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));

    setRooms(prev => prev.map(r => {
      const updated = r.products.map(p => p.id === updatedProduct.id ? { ...p, ...updatedProduct } : p);
      return { ...r, products: updated };
    }));

    addLog(`⚙️ Master specs of "${updatedProduct.name}" modified globally by organizer.`, 'system');
  };

  // 8f. Helper handlers for configuring discount tiers on campaign initiation
  const handleAddNewRoomTier = (e: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newRoomTierLabel.trim() || !newRoomTierQty || !newRoomTierPercent) return;
    const qty = parseInt(newRoomTierQty);
    const pct = parseFloat(newRoomTierPercent);
    if (isNaN(qty) || isNaN(pct)) return;

    const newTier = {
      id: 'tier-' + Date.now(),
      label: newRoomTierLabel.trim(),
      requiredQuantity: qty,
      discountPercent: pct
    };

    setNewRoomDiscountTiers(prev => [...prev, newTier].sort((a,b) => a.requiredQuantity - b.requiredQuantity));
    setNewRoomTierLabel('');
    setNewRoomTierQty('');
    setNewRoomTierPercent('');
  };

  const handleDeleteNewRoomTier = (id: string) => {
    setNewRoomDiscountTiers(prev => prev.filter(t => t.id !== id));
  };

  const handleUpdateNewRoomTier = (tierId: string, updates: Partial<DiscountTier>) => {
    setNewRoomDiscountTiers(prev => prev.map(t => {
      if (t.id === tierId) {
        const updated = { ...t, ...updates };
        if (updated.requiredQuantity !== undefined) {
          updated.requiredQuantity = Math.max(0, updated.requiredQuantity);
        }
        if (updated.discountPercent !== undefined) {
          updated.discountPercent = Math.max(0, Math.min(100, updated.discountPercent));
        }
        return updated;
      }
      return t;
    }));
  };

  // 9. Update overall group settings details
  const handleUpdateSettings = (newConfigs: Partial<GroupBuySettings>) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        return {
          ...r,
          settings: { ...r.settings, ...newConfigs },
          title: newConfigs.merchantName ? `团购：${newConfigs.merchantName}` : r.title,
          merchantName: newConfigs.merchantName || r.merchantName
        };
      }
      return r;
    }));
    addLog(`🔧 Group order settings and organizer specs edited.`, 'system');
  };

  // 9aa. Update campaign-level product display mode configuration
  const handleUpdateProductDisplay = (
    displayMode: 'all' | 'catalog' | 'single' | 'custom',
    selectedCatalog?: string,
    selectedProductId?: string,
    allowedProductIds?: string[]
  ) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        return {
          ...r,
          productDisplayMode: displayMode,
          selectedCatalogName: selectedCatalog || '',
          selectedProductId: selectedProductId || '',
          allowedProductIds: allowedProductIds || []
        };
      }
      return r;
    }));
    addLog(`🔧 Product Display Scheme updated for current campaign to: ${displayMode}`, 'system');
  };

  // 9b. Update overall discount tiers
  const handleUpdateDiscountTiers = (newTiers: DiscountTier[]) => {
    if (!selectedRoomId) return;
    setRooms(prev => prev.map(r => {
      if (r.id === selectedRoomId) {
        return { ...r, discountTiers: newTiers };
      }
      return r;
    }));
    addLog(`🏷️ Wholesale discount tiers adjusted by leader.`, 'system');
  };

  // 9c. Create a brand-new group buy room (campaign)
  const handleCreateRoom = (
    title: string, 
    emoji: string, 
    merchantName: string, 
    description: string, 
    deadline: string, 
    selectedProductIds: string[],
    productDisplayMode?: 'all' | 'catalog' | 'single' | 'custom',
    selectedCatalogName?: string,
    selectedProductId?: string,
    allowedProductIds?: string[],
    customDiscountTiers?: DiscountTier[],
    campaignMode?: 'by_item' | 'by_amount'
  ) => {
    const newRoomId = 'room-' + Date.now() + Math.random().toString(36).slice(-3);
    
    // Select starting products based on selected product IDs from globalProducts
    const baseProducts = globalProducts.filter(gp => !gp.deletedAt && selectedProductIds.includes(gp.id));

    const tngCode = sellerProfile.tngQrCode || INITIAL_SETTINGS.tngQrCodeUrl;

    const newRoom: GroupBuyRoom = {
      id: newRoomId,
      title,
      emoji,
      merchantName: sellerProfile.merchantName || merchantName,
      description,
      campaignMode: campaignMode || 'by_item',
      settings: {
        organizerName: sellerProfile.name || 'Derick Lim',
        organizerPhone: sellerProfile.phone || '+60 12-345 6789',
        organizerUnit: sellerProfile.unitNo || 'A-12-05',
        tngQrCodeUrl: tngCode,
        merchantName: sellerProfile.merchantName || merchantName,
        deadline,
        deliveryFeePerPerson: 0,
        status: 'gathering'
      },
      products: baseProducts,
      orders: [],
      discountTiers: customDiscountTiers || INITIAL_DISCOUNT_TIERS,
      productDisplayMode: productDisplayMode || 'all',
      selectedCatalogName: selectedCatalogName || '',
      selectedProductId: selectedProductId || '',
      allowedProductIds: allowedProductIds || []
    };

    setRooms(prev => [...prev, newRoom]);
    addLog(`🚀 Created a new group buy campaign: "${title}" successfully.`, 'system');
    setSelectedRoomId(newRoomId);
  };

  // 9d. Deletion of a room campaign
  const handleDeleteRoom = (roomId: string) => {
    setDeletingRoomId(roomId);
  };

  const handleConfirmDeleteRoom = (roomId: string) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        return { ...r, deletedAt: new Date().toISOString() };
      }
      return r;
    }));
    const targetTitle = rooms.find(r => r.id === roomId)?.title || 'Campaign';
    addLog(`🗑️ Moved campaign "${targetTitle}" to Recently Deleted buffer (holds for 30 days).`, 'system');
    if (selectedRoomId === roomId) {
      setSelectedRoomId(null);
      setSelectedSimulatedOrderId(null);
    }
    setDeletingRoomId(null);
  };

  const handleRestoreRoom = (roomId: string) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const copy = { ...r };
        delete copy.deletedAt;
        return copy;
      }
      return r;
    }));
    const targetTitle = rooms.find(r => r.id === roomId)?.title || 'Campaign';
    addLog(`♻️ Restored group buy campaign: "${targetTitle}" from Recently Deleted.`, 'system');
  };

  const handlePermanentDeleteRoom = (roomId: string) => {
    const targetRoom = rooms.find(r => r.id === roomId);
    if (!targetRoom) return;
    const hasConfirmed = window.confirm(`⚠️ Are you sure you want to PERMANENTLY delete "${targetRoom.title}"?\nThis action is irreversible.`);
    if (!hasConfirmed) return;
    
    // Archive orders before deleting the room so history remains for buyers
    if (targetRoom.orders && targetRoom.orders.length > 0) {
      const ordersToArchive = targetRoom.orders.map(order => ({
        ...order,
        roomTitle: targetRoom.title,
        roomId: targetRoom.id,
        roomEmoji: targetRoom.emoji,
      }));
      setArchivedOrders(prev => {
        const next = [...prev, ...ordersToArchive];
        localStorage.setItem('neighbour_group_archived_orders', JSON.stringify(next));
        return next;
      });
    }

    setRooms(prev => prev.filter(r => r.id !== roomId));
    addLog(`🚨 Permanently destroyed group buy campaign: "${targetRoom.title}"`, 'system');
  };

  const handleLogin = (user: UserAccount) => {
    setCurrentUser(user);
    setHomepageLeaderTab('campaigns');
    setHomepageNeighborTab('campaigns');
    setSelectedRoomId(null);
    setSelectedSimulatedOrderId(null);
    setIsMemberHubOpen(false);
    setRoomSearch('');
    setShowCreateForm(false);
    setHubTab('profile');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setHomepageLeaderTab('campaigns');
    setHomepageNeighborTab('campaigns');
    setSelectedRoomId(null);
    setSelectedSimulatedOrderId(null);
    setIsMemberHubOpen(false);
    setRoomSearch('');
    setShowCreateForm(false);
    setHubTab('profile');
  };

  // 10. Direct Reset all simulated fields to fresh default
  const handleResetEntireDatabase = () => {
    localStorage.removeItem('neighbour_group_rooms');
    localStorage.removeItem('neighbour_group_activity_logs');
    localStorage.removeItem('neighbour_group_global_products');
    localStorage.removeItem('neighbour_group_global_categories');
    localStorage.removeItem('neighbour_group_archived_orders');
    localStorage.removeItem('neighbour_group_custom_profiles');
    localStorage.removeItem('neighbour_group_new_room_draft');
    
    setRooms(INITIAL_ROOMS);
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    setGlobalProducts(INITIAL_PRODUCTS);
    setGlobalCategories(['Groceries', 'Fruits', 'Vegetables', 'Household', 'Seafood & Meats']);
    setArchivedOrders([]);
    setCustomProfiles([]);
    setSelectedRoomId(null);
    setSelectedSimulatedOrderId(null);

    alert(
      language === 'zh' 
        ? '✅ 已成功清理所有临时测试数据，系统已恢复至初始的干净演示拼单与商品！' 
        : language === 'ms' 
        ? '✅ Semua data simulasi telah berjaya dikosongkan dan dipulihkan kepada kempen jualan asal!' 
        : '✅ All simulation data has been successfully cleared and restored to the pristine default campaigns!'
    );
  };

  const handleExportSandboxState = () => {
    const data = {
      rooms,
      globalProducts,
      globalCategories,
      activityLogs,
      archivedOrders,
      customProfiles
    };
    try {
      const json = JSON.stringify(data, null, 2);
      setSandboxJsonText(json);
      setSandboxError('');
    } catch (e: any) {
      setSandboxError(e.message);
    }
  };

  const handleImportSandboxState = () => {
    try {
      if (!sandboxJsonText.trim()) {
        throw new Error(language === 'zh' ? '请输入或粘贴 JSON 数据' : 'JSON content cannot be empty');
      }
      const parsed = JSON.parse(sandboxJsonText.trim());
      
      if (parsed.rooms && Array.isArray(parsed.rooms)) {
        setRooms(parsed.rooms);
        localStorage.setItem('neighbour_group_rooms', JSON.stringify(parsed.rooms));
      }
      if (parsed.globalProducts && Array.isArray(parsed.globalProducts)) {
        setGlobalProducts(parsed.globalProducts);
        localStorage.setItem('neighbour_group_global_products', JSON.stringify(parsed.globalProducts));
      }
      if (parsed.globalCategories && Array.isArray(parsed.globalCategories)) {
        setGlobalCategories(parsed.globalCategories);
        localStorage.setItem('neighbour_group_global_categories', JSON.stringify(parsed.globalCategories));
      }
      if (parsed.activityLogs && Array.isArray(parsed.activityLogs)) {
        setActivityLogs(parsed.activityLogs);
        localStorage.setItem('neighbour_group_activity_logs', JSON.stringify(parsed.activityLogs));
      }
      if (parsed.archivedOrders && Array.isArray(parsed.archivedOrders)) {
        setArchivedOrders(parsed.archivedOrders);
        localStorage.setItem('neighbour_group_archived_orders', JSON.stringify(parsed.archivedOrders));
      }
      if (parsed.customProfiles && Array.isArray(parsed.customProfiles)) {
        setCustomProfiles(parsed.customProfiles);
        localStorage.setItem('neighbour_group_custom_profiles', JSON.stringify(parsed.customProfiles));
      }
      
      setSandboxError('');
      alert(
        language === 'zh' 
          ? '🎉 成功导入自定义测试数据！数据已保存至本浏览器的 LocalStorage 中。' 
          : language === 'ms' 
          ? '🎉 Berjaya import data sandbox ke pelayar anda!' 
          : '🎉 Sandbox demonstration database successfully imported to your browser!'
      );
    } catch (e: any) {
      setSandboxError(e.message || 'Invalid JSON format');
    }
  };

  // Translation lookups for core application frame
  const tLobby = useMemo(() => {
    const table = {
      en: {
        livePools: 'Live Group Buy Pools',
        lobbyTitle: 'Taman Harmony Block B Group Buys',
        lobbyDesc: 'Join active pool campaigns below. Sourced wholesale directly from regional farms. Orders are combined as a community to unlock cheaper discount tiers!',
        closeWindow: 'Close Window',
        startGroupBuy: 'Start New Group Buy',
        tabCampaigns: '📢 Campaigns',
        tabOrderManagement: '📋 Order Management',
        tabCatalog: '📦 Catalog',
        tabProfile: '⚙️ Settings & Profile',
        tabBuyers: '👥 Buyers',
        tabPointBank: '🪙 Point Bank',
        tabMyOrders: '📋 Orders',
        tabGuidelines: '📜 Guidelines',
        sandboxMode: 'Interactive Sandbox Mode: Data is synchronized live in local storage. Put on your Neighbor hat to place orders, simulate QR pay, then switch instantly to the Leader Dashboard to approve orders & manage fulfillment!',
        backToLobby: '← Back to Lobby',
        activeCampaign: 'Campaign active • Merchant:',
        signOut: 'Sign Out',
        resetSim: 'Reset simulation database',
        madeWith: 'Made with',
        forComm: 'for community neighborhoods • EH Group Buy Malaysia'
      },
      zh: {
        livePools: '实时社区拼单',
        lobbyTitle: 'Taman Harmony Block B 社区拼单大厅',
        lobbyDesc: '加入下方的活跃拼单。直接从产地批发采购。社区邻里联合下单，共同解锁更低的折扣档位！',
        closeWindow: '关闭窗口',
        startGroupBuy: '发起新拼团',
        tabCampaigns: '📢 拼团活动',
        tabOrderManagement: '📋 订单管理 Dashboard',
        tabCatalog: '📦 选品大库',
        tabProfile: '⚙️ 资料与系统核心设置',
        tabBuyers: '👥 居民审核',
        tabPointBank: '🪙 社区金币',
        tabMyOrders: '📋 我的订单',
        tabGuidelines: '📜 拼单守则',
        sandboxMode: '交互式沙盒模式：数据实时同步在本地。您可以先作为“邻居”下单并上传 Touch n Go 收据，然后随时切换至“管理员后台”核对确认款项及操作配送！',
        backToLobby: '← 返回拼单大厅',
        activeCampaign: '本场拼单进行中 • 货源：',
        signOut: '登出账户',
        resetSim: '重置模拟数据库',
        madeWith: '精心设计',
        forComm: '服务于邻里社区 • EH Group Buy 马来西亚'
      },
      ms: {
        livePools: 'Pools Bekerjasama Live',
        lobbyTitle: 'Pusat Kongsi Beli Taman Harmony Blok B',
        lobbyDesc: 'Sertai kempen aktif di bawah. Barangan berkualiti terus dari ladang. Tempahan digabungkan untuk mendapatkan potongan harga kumpulan yang lebih murah!',
        closeWindow: 'Tutup Window',
        startGroupBuy: 'Mula Beli Berkumpulan',
        tabCampaigns: '📢 Kempen Aktif',
        tabOrderManagement: '📋 Pengurusan Pesanan',
        tabCatalog: '📦 Katalog Barangan',
        tabProfile: '⚙️ Profil & Tetapan Sistem',
        tabBuyers: '👥 Kelulusan Jiran',
        tabPointBank: '🪙 Bank Syiling Ganjaran',
        tabMyOrders: '📋 Pesanan Saya',
        tabGuidelines: '📜 Panduan & Peraturan',
        sandboxMode: 'Mod Sandbox Interaktif: Data disimpan secara langsung di storage tempatan. Sila pilih sebagai Jiran untuk membuat pesanan, pastu tukar ke Dashboard Admin untuk meluluskan pembayaran!',
        backToLobby: '← Kembali ke Lobi',
        activeCampaign: 'Kempen aktif • Usahawan:',
        signOut: 'Log Keluar',
        resetSim: 'Semula pangkalan data',
        madeWith: 'Dibuat dengan',
        forComm: 'untuk komuniti jiran • EH Group Buy Malaysia'
      }
    };
    const dict = table[language] || table['en'];
    return {
      ...dict,
      livePools: sellerProfile.livePools || dict.livePools,
      lobbyTitle: sellerProfile.lobbyTitle || dict.lobbyTitle,
      forComm: sellerProfile.forComm || dict.forComm,
      lobbyDesc: sellerProfile.lobbyDesc || dict.lobbyDesc
    };
  }, [language, sellerProfile.lobbyTitle, sellerProfile.livePools, sellerProfile.forComm, sellerProfile.lobbyDesc]);

  const tAdmin = useMemo(() => {
    const table = {
      en: {
        profileHeader: '⚙️ Organizer Profile & Dynamic App Branding Settings',
        profileDesc: 'Configure your wholesale, contact details, payment QR, and dynamically design/customize your App main lobby titles & footer labels.',
        editProfile: '✏️ Edit Profile & Branding Settings',
        organizerName: 'Organizer Name',
        whatsappContact: 'WhatsApp Contact',
        pickupVenue: 'Pickup Venue / Unit No',
        wholesaleMerchant: 'Wholesale Merchant Store',
        activeQrProfile: 'Active DuitNow / TNG QR Cashier Profile',
        qrPaymentActive: 'QR Code Payment Active',
        qrPaymentActiveDesc: 'Clicking Edit Profile allows customizing this photo for your buyers.',
        orgFullNameInput: 'Organizer Full Name',
        whatsappInput: 'WhatsApp Phone Number',
        pickupInput: 'Pickup Venue / Unit No',
        wholesaleInput: 'Wholesale Store / Merchant Source',
        tngQrInput: '📸 Touch \'n Go Payment QR Code',
        tngQrInputDesc: 'Upload card screenshots of your TNG eWallet QR profile. When neighbor placing orders, they will directly scan your custom QR code.',
        uploadQrPhoto: '📂 Upload QR Photo',
        resetTemplate: 'Reset to Template Default',
        supportedFormats: 'Supported: PNG, JPEG, GIF. Once uploaded, new campaigns you open automatically list your custom receiver QR payment card!',
        cancel: '❌ Cancel',
        saveProfile: '💾 Save Profile Details',
        
        buyersHeader: '👥 Buyer Accounts & Approvals',
        buyersDesc: 'Manage registered community residents. New registrations must be verified and approved before they can log in.',
        colResident: 'Resident Info',
        colContact: 'Contact Detail',
        colAddress: 'Address (Block/Unit)',
        colStatus: 'Status',
        colActions: 'Actions',
        noRegistered: 'No registered buyers in the system database yet.',
        approved: 'Approved',
        pendingAll: 'Pending',
        approveBtn: '✓ Approve',
        blockBtn: 'Block',
        noEmail: 'No email registered',
        owner: 'Owner',
        tenant: 'Tenant'
      },
      zh: {
        profileHeader: '⚙️ 团长资料与系统文案/品牌自定义设置',
        profileDesc: '配置您的团长联系信息、自提房号地址、收款二维码，以及动态自定义设置您的拼单大厅主标题、栏目副标题和页脚声明。',
        editProfile: '✏️ 编辑系统资料与大厅文案设置',
        organizerName: '团长发起人姓名',
        whatsappContact: 'WhatsApp 联系电话',
        pickupVenue: '自提取货地址门牌号',
        wholesaleMerchant: '合作选品源头实体商家',
        activeQrProfile: '激活状态中的 TNG/DuitNow 收款二维码',
        qrPaymentActive: '买家付款二维码已启用',
        qrPaymentActiveDesc: '如需更换收款码，请点击上方“编辑商家资料”重新上传个人/商户收款图片。',
        orgFullNameInput: '团长发起人真实大名',
        whatsappInput: 'WhatsApp 手机联系电话',
        pickupInput: '社区大厅自提点房号/位置',
        wholesaleInput: '批发实体商户 / 货源渠道名称',
        tngQrInput: '📸 绑定 Touch \'n Go 电子钱包收款二维码',
        tngQrInputDesc: '从您的 TNG 电子钱包中导出您的个人/商户收款二维码并在此处上传。邻居拼单付款时将直接扫描此码进行汇款。',
        uploadQrPhoto: '📂 上传收款码照片',
        resetTemplate: '重设为演示默认图片',
        supportedFormats: '支持 PNG, JPEG, GIF. 上传后，您发起的后续拼单活动都将默认展示您的专属付款码。',
        cancel: '❌ 取消编辑',
        saveProfile: '💾 保存并应用该设置',
        
        buyersHeader: '👥 系统大厅注册邻居及账户状态审批机制',
        buyersDesc: '在此管理在系统注册的社区居民。出于网络和资金安全，新居民首期注册后必须经由团长审核批准后，方能成功登入并提交拼单。',
        colResident: '注册居民邻居信息',
        colContact: '联系手机及邮箱',
        colAddress: '楼栋房号单位 (Block/Unit)',
        colStatus: '当前授权状态',
        colActions: '管理核实动作',
        noRegistered: '系统数据库内尚无任何买家账户加入。',
        approved: '审批允许入驻',
        pendingAll: '待审核审批',
        approveBtn: '✓ 审批通过',
        blockBtn: '限流封锁',
        noEmail: '未注册电子邮件',
        owner: '业主 (Owner)',
        tenant: '租户 (Tenant)'
      },
      ms: {
        profileHeader: '⚙️ Profil Penganjur & Tetapan Penjenamaan Dinamik',
        profileDesc: 'Sediakan profil borong, WhatsApp, kod QR TNG, serta kustom tajuk halaman lobi utama, sub-tajuk kempen, dan kenyataan kaki halaman (footer) anda.',
        editProfile: '✏️ Edit Profil & Tetapan Penjenamaan',
        organizerName: 'Nama Penganjur',
        whatsappContact: 'Hubungi WhatsApp',
        pickupVenue: 'Tempat Kutipan / No Unit',
        wholesaleMerchant: 'Kedai Pembekal Borong',
        activeQrProfile: 'Profil Bayaran QR DuitNow / TNG Yang Aktif',
        qrPaymentActive: 'Pembayaran Automatik QR Aktif',
        qrPaymentActiveDesc: 'Klik Kemas Kini Profil untuk menukar foto QR ini untuk panduan jiran anda.',
        orgFullNameInput: 'Nama Penuh Penganjur',
        whatsappInput: 'Nombor Telefon WhatsApp',
        pickupInput: 'Tempat Mengutip Barangan / No Unit',
        wholesaleInput: 'Nama Kedai Borong / Pembekal Utama',
        tngQrInput: '📸 Kod Standard Pembayaran TNG DuitNow',
        tngQrInputDesc: 'Sila muat naik gambar profil QR dari eWallet TNG anda. Apabila jiran membuat tempahan, mereka boleh scan kod QR tersendiri anda.',
        uploadQrPhoto: '📂 Gambar QR Baru',
        resetTemplate: 'Set Semula Ke Lalai',
        supportedFormats: 'Format: PNG, JPEG, GIF. Senang diguna, semua kempen baharu secara automatik akan memaparkan QR tersendiri anda!',
        cancel: '❌ Batal',
        saveProfile: '💾 Simpan Maklumat Profil',
        
        buyersHeader: '👥 Urus Ahli Jiran & Kelulusan Penduduk',
        buyersDesc: 'Urus penduduk komuniti yang berdaftar. Semua pendaftaran baharu mesti diluluskan oleh Admin terlebih dahulu sebelum boleh log masuk.',
        colResident: 'Maklumat Jiran Pembeli',
        colContact: 'Butiran Hubungi',
        colAddress: 'Alamat Blok/Unit',
        colStatus: 'Status Berdaftar',
        colActions: 'Tindakan Kelulusan',
        noRegistered: 'Tiada pembeli jiran yang berdaftar buat masa sekarang.',
        approved: 'Sudah Lulus',
        pendingAll: 'Belum Lulus',
        approveBtn: '✓ Luluskan',
        blockBtn: 'Sekat',
        noEmail: 'Tiada e-mel berdaftar',
        owner: 'Pemilik',
        tenant: 'Penyewa'
      }
    };
    return table[language] || table['en'];
  }, [language]);

  if (!currentUser) {
    return <AuthPortal language={language} onLogin={handleLogin} users={users} setUsers={setUsers} onLanguageChange={setLanguage} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F7F2] text-slate-800 flex flex-col antialiased font-sans p-3 sm:p-5 md:p-6 lg:p-8 space-y-6">
      
      {/* GLOBAL BANNER / INTERACTIVE CONTROLS HEADLINE */}
      <header className="bg-white border border-slate-200/80 rounded-[2rem] shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            
            {/* Title & Community Tag */}
            <div className="flex items-center gap-4">
              <span className="px-4 py-2 bg-emerald-900 text-white rounded-full shadow-sm flex items-center justify-center font-sans font-black text-xs tracking-wider select-none shrink-0">
                🇲🇾 EH GROUP BUY
              </span>
              <div>
                <h1 className="font-sans font-black text-2xl text-emerald-900 tracking-tight flex items-center gap-2">
                  {language === 'zh' ? 'EH 拼单团购' : language === 'ms' ? 'EH Beli Berkumpulan' : 'EH Group Buy'}
                </h1>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                  {sellerProfile.lobbyTitle ? `${sellerProfile.lobbyTitle} • ${language === 'zh' ? '优质批发直供' : language === 'ms' ? 'Terus Dari Pemborong' : 'Premium Direct Wholesale'}` : (language === 'zh' ? 'Taman Harmony Block B 社区 • 优质批发直供' : language === 'ms' ? 'Komuniti Taman Harmony Blok B • Terus Dari Pemborong' : 'Taman Harmony Block B Community • Premium Direct Wholesale')}
                </p>
              </div>
            </div>

            {/* USER SETTINGS & AUTH ACTIONS */}
            <div className="flex items-center flex-wrap gap-2.5">
              <div className="text-sm font-bold text-slate-700 bg-slate-100 px-4 py-2 rounded-full border border-slate-200">
                👤 {currentUser.fullName} <span className="text-xs text-slate-500 font-normal">({currentUser.role === 'leader' || currentUser.role === 'seller' ? (language === 'zh' ? '管理员' : language === 'ms' ? 'Admin' : 'Admin/Seller') : (language === 'zh' ? '邻居' : language === 'ms' ? 'Jiran' : 'Neighbour Buyer')})</span>
              </div>

              {/* Language Switcher with CN, BM, EN */}
              <div className="flex bg-slate-100 rounded-full p-1 border border-slate-200">
                {[
                  { code: 'en', label: 'EN' },
                  { code: 'zh', label: 'CN' },
                  { code: 'ms', label: 'BM' }
                ].map((item) => (
                  <button
                    key={item.code}
                    onClick={() => setLanguage(item.code as any)}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                      language === item.code
                        ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Reset simulator Button */}
              <button
                onClick={handleResetEntireDatabase}
                className="hidden sm:inline-flex p-3 bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-full transition-all border border-slate-200/50"
                title={tLobby.resetSim}
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-bold text-xs rounded-full transition-colors flex items-center justify-center border border-red-200/50 cursor-pointer"
                title={tLobby.signOut}
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                {tLobby.signOut}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* CORE DISPLAY STAGE */}
      <main className="flex-1 max-w-7xl w-full mx-auto space-y-6">
        
        {/* Dynamic Warning if not sharing state */}
        <div className="bg-emerald-50 border border-emerald-200/50 rounded-2xl p-4 text-xs text-emerald-800/90 flex items-start sm:items-center gap-3 shadow-2xs shrink-0">
          <AlertCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
          <p>
            <strong>{language === 'zh' ? '交互沙盒模式:' : language === 'ms' ? 'Mod Sandbox Interaktif:' : 'Interactive Sandbox Mode:'}</strong> {tLobby.sandboxMode}
          </p>
        </div>

        {selectedRoomId ? (
          /* Active Room Screen */
          <div className="space-y-4">
            
            {/* Back to Lobby floating bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white border border-slate-200/50 rounded-[1.5rem] p-4 gap-4 shadow-3xs font-medium">
              <button
                onClick={() => {
                  setSelectedRoomId(null);
                  setSelectedSimulatedOrderId(null);
                }}
                className="group flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-full border border-slate-200 cursor-pointer shadow-2xs transition-all active:scale-95 text-left"
              >
                {tLobby.backToLobby}
              </button>
              
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{activeRoom?.emoji}</span>
                <div className="text-left">
                  <div className="text-xs font-black text-slate-800 uppercase tracking-wider">{activeRoom?.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono font-bold">{tLobby.activeCampaign} {activeRoom?.merchantName}</div>
                </div>
              </div>
            </div>

            {/* Roles conditional rendering */}
            {role === 'neighbor' ? (
              <NeighborView
                products={products}
                orders={orders}
                settings={{ ...settings, tngQrCodeUrl: sellerProfile.tngQrCode || settings.tngQrCodeUrl }}
                discountTiers={discountTiers}
                onAddOrder={handleAddOrder}
                onUpdatePendingSlip={handleUpdatePendingSlip}
                onDeleteOrder={handleDeleteOrder}
                currentSimulatedOrder={currentSimulatedOrder}
                onSelectSimulatedOrder={setSelectedSimulatedOrderId}
                activeProfileUnit={activeProfileUnit}
                customProfiles={customProfiles}
                setCustomProfiles={setCustomProfiles}
                allProfiles={allProfiles}
                activeProfile={activeProfile}
                handleLoginRegister={handleLoginRegister}
                handleLogout={handleLogout}
                handleUpdateActiveProfile={handleUpdateActiveProfileByInputs}
                productDisplayMode={activeRoom?.productDisplayMode}
                selectedCatalogName={activeRoom?.selectedCatalogName}
                selectedProductId={activeRoom?.selectedProductId}
                allowedProductIds={activeRoom?.allowedProductIds}
                allRooms={rooms}
                campaignMode={activeRoom?.campaignMode}
                currentUser={currentUser}
                language={language}
                activeRoomId={selectedRoomId || ''}
                onToggleOrderCollected={handleToggleOrderCollected}
                onToggleOrderItemCollected={handleToggleOrderItemCollected}
              />
            ) : (
              <LeaderView
                products={products}
                orders={orders}
                settings={{ ...settings, tngQrCodeUrl: sellerProfile.tngQrCode || settings.tngQrCodeUrl }}
                discountTiers={discountTiers}
                onUpdateStatus={handleUpdateStatus}
                onApproveOrderPayment={handleApproveOrderPayment}
                onRejectOrderPayment={handleRejectOrderPayment}
                onDeleteOrder={handleDeleteOrder}
                onUpdateProductPrice={handleUpdateProductPrice}
                onUpdateSettings={handleUpdateSettings}
                onAddProduct={handleAddProduct}
                onUpdateDiscountTiers={handleUpdateDiscountTiers}
                productDisplayMode={activeRoom?.productDisplayMode}
                selectedCatalogName={activeRoom?.selectedCatalogName}
                selectedProductId={activeRoom?.selectedProductId}
                allowedProductIds={activeRoom?.allowedProductIds}
                allRooms={rooms}
                onUpdateProductDisplay={handleUpdateProductDisplay}
                globalProducts={globalProducts}
                globalCategories={globalCategories}
                onAddCategory={handleAddCategory}
                onDeleteProduct={handleDeleteProduct}
                campaignMode={activeRoom?.campaignMode}
                language={language}
                activeRoomId={selectedRoomId || ''}
                onToggleOrderCollected={handleToggleOrderCollected}
                activityLogs={activityLogs}
              />
            )}
          </div>
        ) : (
          /* Campaign Rooms Lobby (类似 room 的主界面) */
          <div className="space-y-6">
            
            {/* Lobby Greeting Banner */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-[2rem] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/30 border border-emerald-400/20 rounded-full text-[10px] font-black uppercase tracking-wider text-emerald-200">
                  <Sparkles className="w-3 h-3 text-emerald-300" /> {tLobby.livePools}
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  {tLobby.lobbyTitle}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed animate-fade-in">
                  {tLobby.lobbyDesc}
                </p>
              </div>

              {role === 'leader' && (
                <button
                  onClick={() => {
                    if (showCreateForm) {
                      setShowCreateForm(false);
                    } else {
                      setShowModeSelector(true);
                    }
                  }}
                  className="z-10 px-5 py-3 bg-white hover:bg-slate-50 text-emerald-900 rounded-full font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95 border-none"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  {showCreateForm ? tLobby.closeWindow : tLobby.startGroupBuy}
                </button>
              )}
            </div>

            {/* LEADER ONLY: Main Homepage Navigation switcher */}
            {role === 'leader' && (
              <div className="grid grid-cols-2 md:flex md:flex-row gap-1.5 border border-slate-200 bg-slate-100 p-1.5 rounded-2xl md:max-w-4xl shadow-3xs w-full">
                <button
                  type="button"
                  onClick={() => { setHomepageLeaderTab('campaigns'); setShowCreateForm(false); }}
                  className={`py-2 px-3 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 md:flex-1 ${
                    homepageLeaderTab === 'campaigns'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabCampaigns}
                </button>
                <button
                  type="button"
                  onClick={() => { setHomepageLeaderTab('orders'); setShowCreateForm(false); }}
                  className={`py-2 px-3 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 md:flex-1 ${
                    homepageLeaderTab === 'orders'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabOrderManagement}
                </button>
                <button
                  type="button"
                  onClick={() => { setHomepageLeaderTab('catalog'); setShowCreateForm(false); }}
                  className={`py-2 px-3 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 md:flex-1 ${
                    homepageLeaderTab === 'catalog'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabCatalog}
                </button>
                <button
                  type="button"
                  onClick={() => { setHomepageLeaderTab('seller_profile'); setShowCreateForm(false); }}
                  className={`py-2 px-3 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 md:flex-1 ${
                    homepageLeaderTab === 'seller_profile'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabProfile}
                </button>
                <button
                  type="button"
                  onClick={() => { setHomepageLeaderTab('buyers'); setShowCreateForm(false); }}
                  className={`relative py-2 px-3 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 md:flex-1 ${
                    homepageLeaderTab === 'buyers'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabBuyers} ({users.filter(u => u.role === 'buyer').length})
                  {users.some(u => u.role === 'buyer' && !u.approved) && (
                    <span className="absolute -top-1 -right-1.5 bg-amber-500 text-white font-black text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                      {users.filter(u => u.role === 'buyer' && !u.approved).length}
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* NEIGHBOR ONLY: Main Homepage Navigation switcher */}
            {role === 'neighbor' && (
              <div className="grid grid-cols-2 sm:grid-cols-5 md:flex md:flex-row gap-1.5 border border-slate-200 bg-slate-100 p-1.5 rounded-2xl md:max-w-3xl shadow-3xs w-full">
                <button
                  type="button"
                  onClick={() => setHomepageNeighborTab('campaigns')}
                  className={`py-2 px-2 md:flex-1 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    homepageNeighborTab === 'campaigns'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabCampaigns}
                </button>
                <button
                  type="button"
                  onClick={() => setHomepageNeighborTab('profile')}
                  className={`py-2 px-2 md:flex-1 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    homepageNeighborTab === 'profile'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabProfile}
                </button>
                <button
                  type="button"
                  onClick={() => setHomepageNeighborTab('rewards')}
                  className={`py-2 px-2 md:flex-1 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    homepageNeighborTab === 'rewards'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabPointBank}
                </button>
                <button
                  type="button"
                  onClick={() => setHomepageNeighborTab('history')}
                  className={`py-2 px-2 md:flex-1 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    homepageNeighborTab === 'history'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabMyOrders}
                </button>
                <button
                  type="button"
                  onClick={() => setHomepageNeighborTab('guidelines')}
                  className={`py-2 px-2 md:flex-1 text-center text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 col-span-2 sm:col-span-1 ${
                    homepageNeighborTab === 'guidelines'
                      ? 'bg-white text-emerald-950 shadow-3xs border border-slate-200/40 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tLobby.tabGuidelines || '📜 Guidelines'}
                </button>
              </div>
            )}

            {role === 'leader' && homepageLeaderTab === 'seller_profile' ? (
              <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 space-y-6 max-w-2xl mx-auto shadow-xs animate-in fade-in duration-200 text-slate-800">
                <div className="border-b border-slate-100 pb-4 text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-sans font-black text-slate-800 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 leading-tight">
                      {tAdmin.profileHeader}
                    </h3>
                    <p className="text-[10px] text-slate-450 mt-1 leading-normal">{tAdmin.profileDesc}</p>
                  </div>
                  {!isEditingSellerProfile && (
                    <div className="flex md:block w-full md:w-auto mt-1 md:mt-0">
                      <button
                        type="button"
                        onClick={startEditingSellerProfile}
                        className="w-full md:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs hover:shadow-md active:scale-95 whitespace-nowrap border-none"
                      >
                        {tAdmin.editProfile}
                      </button>
                    </div>
                  )}
                </div>

                {!isEditingSellerProfile ? (
                  /* READ ONLY RENDERING */
                  <div className="space-y-6 animate-in fade-in duration-150">
                    <div className="border-b border-dashed border-slate-150 pb-2 text-left">
                      <h4 className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span>🔑</span> {language === 'zh' ? '第一部分：团长身份与付款渠道' : language === 'ms' ? 'Bahagian 1: Profil & Cara Bayaran' : 'Part 1: Organizer Info & Payment QR'}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">{tAdmin.organizerName}</span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.name}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">{tAdmin.whatsappContact}</span>
                        <span className="font-mono font-bold text-slate-800 text-sm">{sellerProfile.phone}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">{tAdmin.pickupVenue}</span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.unitNo}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">{tAdmin.wholesaleMerchant}</span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.merchantName}</span>
                      </div>
                    </div>

                    <div className="border-b border-dashed border-slate-150 pb-2 pt-2 text-left">
                      <h4 className="text-[11px] font-black text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span>✨</span> {language === 'zh' ? '第二部分：自定义大厅文本 & 品牌文案设置 (Branding)' : language === 'ms' ? 'Bahagian 2: Kustom Teks & Rekabentuk Lobi' : 'Part 2: Custom Core Layout Text & App Branding'}
                      </h4>
                      <p className="text-[9.5px] text-slate-400 mt-0.5">
                        {language === 'zh' ? '在此处修改您的主页展示名称、活动副标题以及页脚社区展示文案。留空则恢复默认语系文本。' : language === 'ms' ? 'Pinda nama lobi utama, sub-tajuk kempen, dan perkataan di bawah di sini.' : 'Fine-tune dynamic titles, subheaders, and bottom declarations rendered live for all your visitors.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-left font-sans">
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1 font-sans">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">
                          {language === 'zh' ? '1. 自定义大厅主页名称' : language === 'ms' ? '1. Tajuk Lobi Utama' : '1. Custom Lobby Title'}
                        </span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.lobbyTitle || (language === 'zh' ? '--- (系统默认) ---' : language === 'ms' ? '--- (Sistem Lalai) ---' : '--- (System Default) ---')}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1 font-sans">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">
                          {language === 'zh' ? '2. 自定义拼团活动副标题' : language === 'ms' ? '2. Tajuk Ruang Kempen' : '2. Custom Live Pools Title'}
                        </span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.livePools || (language === 'zh' ? '--- (系统默认) ---' : language === 'ms' ? '--- (Sistem Lalai) ---' : '--- (System Default) ---')}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1 font-sans">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">
                          {language === 'zh' ? '3. 自定义自提点页脚声明' : language === 'ms' ? '3. Teks Khas Footer' : '3. Custom Footer Community Text'}
                        </span>
                        <span className="font-sans font-bold text-slate-800 text-sm">{sellerProfile.forComm || (language === 'zh' ? '--- (系统默认) ---' : language === 'ms' ? '--- (Sistem Lalai) ---' : '--- (System Default) ---')}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/40 rounded-2xl p-4 space-y-1 font-sans">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">
                          {language === 'zh' ? '4. 自定义拼单大厅描述' : language === 'ms' ? '4. Deskripsi Lobi Utama' : '4. Custom Lobby Description'}
                        </span>
                        <span className="font-sans font-bold text-slate-800 text-sm break-words whitespace-normal block">{sellerProfile.lobbyDesc || (language === 'zh' ? '--- (系统默认) ---' : language === 'ms' ? '--- (Sistem Lalai) ---' : '--- (System Default) ---')}</span>
                      </div>
                    </div>

                    <div className="border border-slate-200/60 rounded-2xl p-4 bg-slate-50/40 text-left space-y-2">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">{tAdmin.activeQrProfile}</span>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 border border-slate-200 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden shadow-xs shrink-0">
                          {sellerProfile.tngQrCode ? (
                            <img
                              src={sellerProfile.tngQrCode}
                              alt="Seller TNG Code"
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="text-center text-slate-400 leading-tight">
                              <span className="text-lg block">📱</span>
                              <span className="text-[8px] font-bold">Default Active</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-slate-700">{tAdmin.qrPaymentActive}</p>
                          <p className="text-[9.5px] text-slate-400">{tAdmin.qrPaymentActiveDesc}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* EDITING FORM RENDERING */
                  <div className="space-y-6 animate-in fade-in duration-155 text-left">
                    {/* Part 1 */}
                    <div className="border-b border-dashed border-slate-150 pb-2">
                      <h4 className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span>🔑</span> {language === 'zh' ? '第一部分：团长身份与自提设置' : language === 'ms' ? 'Bahagian 1: Profil & Alamat Kutipan' : 'Part 1: Organizer details & Pickup location'}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">{tAdmin.orgFullNameInput}</label>
                        <input
                          type="text"
                          value={draftSellerProfile.name}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">{tAdmin.whatsappInput}</label>
                        <input
                          type="text"
                          value={draftSellerProfile.phone}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">{tAdmin.pickupInput}</label>
                        <input
                          type="text"
                          value={draftSellerProfile.unitNo}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, unitNo: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">{tAdmin.wholesaleInput}</label>
                        <input
                          type="text"
                          value={draftSellerProfile.merchantName}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, merchantName: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Part 2 */}
                    <div className="border-b border-dashed border-slate-150 pb-2 pt-2">
                      <h4 className="text-[11px] font-black text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span>✨</span> {language === 'zh' ? '第二部分：自定义大厅文本 & 品牌文案设置 (Branding)' : language === 'ms' ? 'Bahagian 2: Kustom Teks & Rekabentuk Lobi' : 'Part 2: Custom Core Layout Text & App Branding'}
                      </h4>
                      <p className="text-[9.5px] text-slate-400 mt-0.5">
                        {language === 'zh' ? '在此修改拼单大厅名称、副标题及页脚展示。留空则自动恢复系统默认文本。' : language === 'ms' ? 'Tukar penjenamaan lobi utama atau teks kaki halaman di bawah. Kosongkan untuk lalai.' : 'Change live lobby title headers or bottom notes instantly. Leave blank to restore base language defaults.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">
                          {language === 'zh' ? '1. 自定义大厅主页名称 (Custom Lobby Title)' : language === 'ms' ? '1. Tajuk Lobi Utama' : '1. Custom Lobby Title'}
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Taman Harmony Block B Group Buys"
                          value={draftSellerProfile.lobbyTitle || ''}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, lobbyTitle: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">
                          {language === 'zh' ? '2. 自定义拼团活动副标题' : language === 'ms' ? '2. Tajuk Ruang Kempen' : '2. Custom Live Pools Title'}
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Live Group Buy Pools"
                          value={draftSellerProfile.livePools || ''}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, livePools: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">
                          {language === 'zh' ? '3. 自定义自提点页脚声明 (Custom Footer Community Text)' : language === 'ms' ? '3. Teks Khas Footer' : '3. Custom Footer Community Text'}
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. for community neighborhoods • EH Group Buy Malaysia"
                          value={draftSellerProfile.forComm || ''}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, forComm: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block font-sans">
                          {language === 'zh' ? '4. 自定义拼单大厅描述 (Custom Lobby Description)' : language === 'ms' ? '4. Deskripsi Lobi Utama' : '4. Custom Lobby Description'}
                        </label>
                        <textarea
                          rows={3}
                          placeholder="e.g. Sourced wholesale directly from regional farms. Orders are combined as a community..."
                          value={draftSellerProfile.lobbyDesc || ''}
                          onChange={e => setDraftSellerProfile(prev => ({ ...prev, lobbyDesc: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold text-slate-800 leading-normal resize-none"
                        />
                      </div>
                    </div>

                    {/* TNG Receipts code */}
                    <div className="border border-slate-250 rounded-2xl p-4 space-y-3 text-left bg-slate-50/50">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block font-sans">{tAdmin.tngQrInput}</span>
                        <p className="text-[9.5px] text-slate-400 mt-0.5 leading-normal">{tAdmin.tngQrInputDesc}</p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        {/* QR preview box */}
                        <div className="w-24 h-24 border border-slate-205 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden shadow-inner flex-shrink-0">
                          {draftSellerProfile.tngQrCode ? (
                            <img 
                              src={draftSellerProfile.tngQrCode} 
                              alt="Seller TNG Code" 
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="text-center text-slate-400 p-1 leading-tight">
                              <span className="text-xl block">📱</span>
                              <span className="text-[8px] font-bold">Demo Template Active</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 w-full text-center sm:text-left">
                          <input
                            type="file"
                            accept="image/*"
                            id="seller-qr-upload"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const qrUrl = reader.result as string;
                                  setDraftSellerProfile(prev => ({ ...prev, tngQrCode: qrUrl }));
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <label 
                            htmlFor="seller-qr-upload"
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-3xs"
                          >
                            {tAdmin.uploadQrPhoto}
                          </label>
                          {draftSellerProfile.tngQrCode && (
                            <button
                              type="button"
                              onClick={() => {
                                setDraftSellerProfile(prev => ({ ...prev, tngQrCode: '' }));
                              }}
                              className="text-red-500 hover:text-red-700 text-[10px] font-bold block underline decoration-red-350 mx-auto sm:mx-0 mt-1 cursor-pointer"
                            >
                              {tAdmin.resetTemplate}
                            </button>
                          )}
                          <p className="text-[9px] text-slate-400 leading-normal font-sans text-left">
                            {tAdmin.supportedFormats}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setIsEditingSellerProfile(false)}
                        className="py-2.5 px-5 bg-slate-100 hover:bg-slate-205 text-slate-700 rounded-full text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer"
                      >
                        {tAdmin.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveSellerProfile}
                        className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-[11px] font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                      >
                        {tAdmin.saveProfile}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : role === 'leader' && homepageLeaderTab === 'buyers' ? (
              <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 space-y-6 max-w-4xl mx-auto shadow-xs animate-in fade-in duration-200 text-slate-800 text-left">
                <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-sans font-black text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                      {tAdmin.buyersHeader}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {tAdmin.buyersDesc}
                    </p>
                  </div>
                </div>

                {/* Desktop and Tablet table layout */}
                <div className="hidden md:block overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left text-xs border-collapse font-sans">
                    <thead>
                      <tr className="bg-slate-50/75 border-b border-slate-205 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        <th className="p-4">{tAdmin.colResident}</th>
                        <th className="p-4">{tAdmin.colContact}</th>
                        <th className="p-4">{tAdmin.colAddress}</th>
                        <th className="p-4 text-center">{tAdmin.colStatus}</th>
                        <th className="p-4 text-right">{tAdmin.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {users.filter(u => u.role === 'buyer').length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                            {tAdmin.noRegistered}
                          </td>
                        </tr>
                      ) : (
                        users.filter(u => u.role === 'buyer').map(user => (
                          <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4">
                              <div className="font-bold text-slate-800 text-sm">{user.fullName}</div>
                              <div className="text-[10px] text-slate-400">@{user.username} {user.nickname ? `• "${user.nickname}"` : ''}</div>
                            </td>
                            <td className="p-4 whitespace-nowrap">
                              <span className="font-mono text-slate-700 block">{user.phone}</span>
                              <span className="text-[11px] text-slate-400">{user.email || tAdmin.noEmail}</span>
                            </td>
                            <td className="p-4">
                              <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-600 uppercase border border-slate-150 mr-1.5 font-sans">Block {user.block || 'N/A'}</span>
                              <strong className="text-slate-800">#{user.unitNumber}</strong>
                              <span className="text-[10px] text-slate-400 block mt-0.5 uppercase tracking-wider font-extrabold font-sans">
                                {user.ownership === 'tenant' ? tAdmin.tenant : tAdmin.owner}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {user.approved ? (
                                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-250/50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap font-sans">
                                  ● {tAdmin.approved}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-250 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase animate-pulse whitespace-nowrap font-sans">
                                  ● {tAdmin.pendingAll}
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right space-x-2 whitespace-nowrap">
                              {!user.approved ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, approved: true } : u));
                                    addLog(`👤 Approved registration for neighbour ${user.fullName} (${user.unitNumber})!`, 'system');
                                  }}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer shadow-xs font-sans"
                                >
                                  {tAdmin.approveBtn}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, approved: false } : u));
                                    addLog(`👤 Suspended approval status for neighbour ${user.fullName} (${user.unitNumber}).`, 'system');
                                  }}
                                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-slate-200 font-sans"
                                >
                                  {tAdmin.blockBtn}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const confirmMsg = language === 'zh'
                                    ? `您确认要永久注销并删除该位名为“${user.fullName}”的成员账户吗？该操作无法恢复。`
                                    : language === 'ms'
                                    ? `Adakah anda pasti mahu memadamkan akaun jiran "${user.fullName}" secara kekal?`
                                    : `Are you sure you want to permanently delete user account "${user.fullName}"?`;
                                  if (confirm(confirmMsg)) {
                                    setUsers(prev => prev.filter(u => u.id !== user.id));
                                    addLog(`🚨 Permanently deleted account of ${user.fullName}.`, 'system');
                                  }
                                }}
                                className="px-2 py-1.5 text-slate-400 hover:text-red-650 rounded-lg transition-colors cursor-pointer"
                                title="Delete User account"
                              >
                                🗑️
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Responsive list layout */}
                <div className="block md:hidden space-y-4">
                  {users.filter(u => u.role === 'buyer').length === 0 ? (
                    <div className="p-8 text-center text-slate-400 italic bg-slate-50 border border-dashed border-slate-200 rounded-2xl font-sans">
                      {tAdmin.noRegistered}
                    </div>
                  ) : (
                    users.filter(u => u.role === 'buyer').map(user => (
                      <div key={user.id} className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 space-y-3 shadow-3xs flex flex-col font-sans">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-bold text-slate-850 text-sm">{user.fullName}</div>
                            <div className="text-[10px] text-slate-400">@{user.username} {user.nickname ? `• "${user.nickname}"` : ''}</div>
                          </div>
                          
                          {/* Status Badge */}
                          <div>
                            {user.approved ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-850 border border-emerald-200 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase whitespace-nowrap">
                                ● {tAdmin.approved}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-amber-55 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase animate-pulse whitespace-nowrap">
                                ● {tAdmin.pendingAll}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-3 text-xs border-t border-b border-slate-200/40 py-2.5 my-1">
                          <div className="space-y-0.5 text-left">
                            <span className="text-[9px] uppercase text-slate-400 font-extrabold block">{tAdmin.colContact}</span>
                            <span className="font-mono text-slate-700 block font-bold text-[11px]">{user.phone}</span>
                            <span className="text-[10px] text-slate-450 block truncate max-w-[120px]" title={user.email || ''}>{user.email || tAdmin.noEmail}</span>
                          </div>
                          <div className="space-y-0.5 text-right">
                            <span className="text-[9px] uppercase text-slate-400 font-extrabold block">{tAdmin.colAddress}</span>
                            <div className="flex items-center justify-end gap-1">
                              <span className="bg-slate-200 text-slate-750 px-1 py-0.5 rounded text-[8.5px] font-bold uppercase border border-slate-300">Blk {user.block || 'N/A'}</span>
                              <strong className="text-slate-800 text-xs">#{user.unitNumber}</strong>
                            </div>
                            <span className="text-[9px] text-slate-450 block uppercase tracking-wider font-extrabold">
                              {user.ownership === 'tenant' ? tAdmin.tenant : tAdmin.owner}
                            </span>
                          </div>
                        </div>

                        {/* Actions Row */}
                        <div className="flex items-center justify-end gap-2 pt-1 font-sans">
                          <button
                            type="button"
                            onClick={() => {
                              const confirmMsg = language === 'zh'
                                ? `您确认要永久注销并删除该位名为“${user.fullName}”的成员账户吗？该操作无法恢复。`
                                : language === 'ms'
                                ? `Adakah anda pasti mahu memadamkan akaun jiran "${user.fullName}" secara kekal?`
                                : `Are you sure you want to permanently delete user account "${user.fullName}"?`;
                              if (confirm(confirmMsg)) {
                                setUsers(prev => prev.filter(u => u.id !== user.id));
                                addLog(`🚨 Permanently deleted account of ${user.fullName}.`, 'system');
                              }
                            }}
                            className="p-2 text-slate-400 hover:text-red-650 rounded-lg transition-colors cursor-pointer text-base font-normal shrink-0 mr-auto"
                            title="Delete User account"
                          >
                            🗑️
                          </button>

                          {!user.approved ? (
                            <button
                              type="button"
                              onClick={() => {
                                setUsers(prev => prev.map(u => u.id === user.id ? { ...u, approved: true } : u));
                                addLog(`👤 Approved registration for neighbour ${user.fullName} (${user.unitNumber})!`, 'system');
                              }}
                              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95 flex-1 text-center font-sans"
                            >
                              {tAdmin.approveBtn}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setUsers(prev => prev.map(u => u.id === user.id ? { ...u, approved: false } : u));
                                addLog(`👤 Suspended approval status for neighbour ${user.fullName} (${user.unitNumber}).`, 'system');
                              }}
                              className="px-4 py-1.5 bg-slate-100 hover:bg-slate-205 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-slate-200 active:scale-95 flex-1 text-center font-sans"
                            >
                              {tAdmin.blockBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : role === 'leader' && homepageLeaderTab === 'orders' ? (
              // Centralized Order Processing Dashboard
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-[2rem] border border-slate-200/60 p-6 shadow-3xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif font-black text-slate-800 text-lg sm:text-xl flex items-center gap-2">
                        📋 {language === 'zh' ? '全场拼单集中对账处理中心' : language === 'ms' ? 'Pusat Pengurusan Pesanan Central' : 'Unified Order Management Center'}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                        {language === 'zh' 
                          ? '此仪表盘整合了当前所有活动中的邻里订单。在这里您可以直接核对 Touch \'n Go 收据及金额、核销付款并标记邻居提货签收，无需在拼单房间之间来回切换。'
                          : language === 'ms'
                          ? 'Dapatkan senarai pesanan jiran dari semua kempen aktif. Sahkan slip transfer dan status kutipan barangan di satu tempat sahaja.'
                          : 'A single, central interface grouping neighbor orders from all active campaigns. Review bank receipts, approve payments, and track self-pickup ticks directly.'}
                      </p>
                    </div>
                  </div>

                  {/* Filter Toolbar */}
                  <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search Field */}
                    <div className="space-y-1.5Col">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                        {language === 'zh' ? '搜索邻居 / 房号 / 手机' : language === 'ms' ? 'Carian Nama / No Rumah' : 'Search Neighbor / Unit'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={centralOrderSearchKeyword}
                          onChange={(e) => setCentralOrderSearchKeyword(e.target.value)}
                          placeholder={language === 'zh' ? '输入邻里姓名、房号 (Eg. B-05-12)...' : 'Type name, Unit No...'}
                          className="w-full text-xs pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-sans focus:bg-white focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-3.5" />
                        {centralOrderSearchKeyword && (
                          <button
                            onClick={() => setCentralOrderSearchKeyword('')}
                            className="bg-transparent border-none text-[10px] uppercase font-bold text-slate-400 absolute right-2.5 top-3.5 hover:text-slate-600 cursor-pointer"
                          >
                            {language === 'zh' ? '清空' : 'Clear'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Room Selector Filter */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                        {language === 'zh' ? '按特定拼单筛选' : language === 'ms' ? 'Tapis Mengikut Kempen' : 'Filter by Campaign'}
                      </label>
                      <select
                        value={centralOrderRoomFilter}
                        onChange={(e) => setCentralOrderRoomFilter(e.target.value)}
                        className="w-full text-xs bg-slate-50 border border-slate-200 py-2.5 px-3 rounded-xl focus:bg-white focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="all">
                          {language === 'zh' ? '🌐 全部拼单房 (All campaigns)' : '🌐 All Campaigns'}
                        </option>
                        {rooms.filter(r => !r.deletedAt).map(r => (
                          <option key={r.id} value={r.id}>
                            {r.emoji} {r.title.split('：')[0]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Payment Status Dropdown / tab */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                        {language === 'zh' ? '款项与提货状态' : language === 'ms' ? 'Status Bayaran & Kutipan' : 'Payment & Collection Status'}
                      </label>
                      <select
                        value={centralOrderPaymentFilter}
                        onChange={(e) => setCentralOrderPaymentFilter(e.target.value)}
                        className="w-full text-xs bg-slate-50 border border-slate-205 py-2.5 px-3 rounded-xl focus:bg-white focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="all">{language === 'zh' ? '💎 全部订单 (All orders)' : '💎 All orders'}</option>
                        <option value="pending_payment">{language === 'zh' ? '⏳ 待付款 (Pending payment)' : '⏳ Pending Payment'}</option>
                        <option value="paid_submitted">{language === 'zh' ? '🔍 待审核收据 (Reviewing receipt)' : '🔍 Paid - Awaiting review'}</option>
                        <option value="approved">{language === 'zh' ? '✅ 已核销付款 (Payment verified)' : '✅ Payment Verified'}</option>
                        <option value="collected">{language === 'zh' ? '🎁 已提货签收 (Package collected)' : '🎁 Package Collected'}</option>
                        <option value="not_collected">{language === 'zh' ? '📦 未拿货 (Awaiting pickup)' : '📦 Awaiting Pickup'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Unified statistics */}
                {(() => {
                  // Compute statistics based on ALL active non-deleted rooms
                  const activeRooms = rooms.filter(r => !r.deletedAt);
                  let totalOrdersCount = 0;
                  let verifiedRevenue = 0;
                  let totalPendingReceipts = 0;
                  let totalPackageCollected = 0;

                  activeRooms.forEach(r => {
                    if (r.orders) {
                      r.orders.forEach(o => {
                        totalOrdersCount++;
                        if (o.paymentStatus === 'approved') {
                          verifiedRevenue += o.totalPayable;
                        }
                        if (o.paymentStatus === 'paid_submitted') {
                          totalPendingReceipts++;
                        }
                        if (o.collected) {
                          totalPackageCollected++;
                        }
                      });
                    }
                  });

                  return (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-3xs">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          {language === 'zh' ? '全场订单总量' : 'Total Unified Orders'}
                        </div>
                        <div className="text-xl sm:text-2xl font-serif font-black text-slate-800 mt-1">
                          {totalOrdersCount} <span className="text-xs sm:text-sm font-sans font-normal text-slate-400 font-bold">张</span>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-3xs">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          {language === 'zh' ? '待对账收据' : 'Awaiting Review'}
                        </div>
                        <div className={`text-xl sm:text-2xl font-serif font-black mt-1 ${totalPendingReceipts > 0 ? 'text-amber-600 animate-pulse' : 'text-slate-800'}`}>
                          {totalPendingReceipts} <span className="text-xs sm:text-sm font-sans font-bold">单</span>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-3xs">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          {language === 'zh' ? '收齐货款估计' : 'Approved Revenue'}
                        </div>
                        <div className="text-xl sm:text-2xl font-serif font-black text-emerald-700 mt-1">
                          RM {verifiedRevenue.toFixed(2)}
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-3xs">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          {language === 'zh' ? '提货完成率' : 'Self-Pickup Rate'}
                        </div>
                        <div className="text-xl sm:text-2xl font-serif font-black text-indigo-700 mt-1">
                          {totalPackageCollected} <span className="text-xs text-slate-400">/ {totalOrdersCount} 已提</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Filter and render list of orders */}
                {(() => {
                  const activeRooms = rooms.filter(r => !r.deletedAt);
                  const list: Array<NeighbourOrder & { roomId: string; roomTitle: string; roomEmoji: string; campaignMode: 'by_item' | 'by_amount'; poolDiscountPercent: number }> = [];
                  
                  activeRooms.forEach(r => {
                    const poolDiscount = getRoomDiscountPercent(r, discountTiers);
                    if (r.orders) {
                      r.orders.forEach(o => {
                        list.push({
                          ...o,
                          roomId: r.id,
                          roomTitle: r.title,
                          roomEmoji: r.emoji,
                          campaignMode: r.campaignMode || 'by_item',
                          poolDiscountPercent: poolDiscount
                        });
                      });
                    }
                  });

                  // Apply search and filter
                  const filtered = list.filter(o => {
                    // Room Filter
                    if (centralOrderRoomFilter !== 'all' && o.roomId !== centralOrderRoomFilter) return false;

                    // Payment Filter
                    if (centralOrderPaymentFilter === 'pending_payment' && o.paymentStatus !== 'pending_payment') return false;
                    if (centralOrderPaymentFilter === 'paid_submitted' && o.paymentStatus !== 'paid_submitted') return false;
                    if (centralOrderPaymentFilter === 'approved' && o.paymentStatus !== 'approved') return false;
                    if (centralOrderPaymentFilter === 'collected' && !o.collected) return false;
                    if (centralOrderPaymentFilter === 'not_collected' && o.collected) return false;

                    // Search Keyword
                    if (centralOrderSearchKeyword.trim()) {
                      const kw = centralOrderSearchKeyword.toLowerCase();
                      const nameMatch = o.neighbourName?.toLowerCase().includes(kw);
                      const unitMatch = o.unitNumber?.toLowerCase().includes(kw);
                      const phoneMatch = o.phoneNumber?.toLowerCase().includes(kw);
                      return nameMatch || unitMatch || phoneMatch;
                    }

                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="py-16 text-center bg-white border border-slate-200 rounded-[2rem] space-y-3">
                        <span className="text-5xl block select-none">🔍</span>
                        <h4 className="font-sans font-black text-sm text-slate-800">
                          {language === 'zh' ? '未找到符合条件的邻里订单' : 'No matching orders found'}
                        </h4>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          {language === 'zh' ? '请尝试调整搜索字或选择其他筛选条件！' : 'Double check your filter dropdowns or search bar.'}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {filtered.map(order => {
                        return (
                          <div 
                            key={`${order.roomId}-${order.id}`} 
                            className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-3xs flex flex-col lg:flex-row lg:items-start justify-between gap-6 hover:border-slate-300 transition-colors"
                          >
                            {/* Order general info & items list */}
                            <div className="space-y-4 flex-1">
                              {/* Room details header line */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-extrabold text-[10px] rounded-sm uppercase tracking-wider flex items-center gap-1">
                                  <span>{order.roomEmoji}</span>
                                  <span>{order.roomTitle.split('：')[0]}</span>
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs text-slate-450 font-mono">Order #{order.id}</span>
                              </div>

                              {/* Buyer details row */}
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                                <div>
                                  <span className="text-slate-400 mr-1">邻居/Nama:</span>
                                  <strong className="text-slate-800 font-bold">{order.neighbourName}</strong>
                                </div>
                                <div className="text-slate-300">|</div>
                                <div>
                                  <span className="text-slate-400 mr-1">房号/No:</span>
                                  <strong className="text-indigo-700 font-black tracking-tight">{order.unitNumber}</strong>
                                </div>
                                <div className="text-slate-300">|</div>
                                <div>
                                  <span className="text-slate-400 mr-1">手机/Phone:</span>
                                  <strong className="font-mono text-slate-700">{order.phoneNumber}</strong>
                                </div>
                              </div>

                              {/* Purchased goods breakdown */}
                              <div className="space-y-2">
                                <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                  {language === 'zh' ? '购买商品折扣单价明细 breakdown' : 'ITEM BREAKDOWN WITH DISCOUNTED UNIT PRICE'}
                                </span>

                                <div className="divide-y divide-slate-100 border-t border-b border-slate-100 py-1.5 space-y-1.5">
                                  {order.items.map((it, idx) => {
                                    // Calculate individual pricing with pool discount active
                                    const rawPrice = it.unitPrice || 0;
                                    const discountedSingle = rawPrice * (1 - order.poolDiscountPercent / 100);
                                    return (
                                      <div key={idx} className="flex justify-between items-start text-xs pt-1.5 first:pt-0">
                                        <div className="min-w-0 flex-1 col">
                                          <span className="font-medium text-slate-700 block whitespace-normal break-words">{it.productName}</span>
                                          <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-400 mt-1">
                                            <span>购买数量/Qty: <strong>x{it.quantity}</strong></span>
                                            <span>•</span>
                                            <span>原价/Retail: RM {rawPrice.toFixed(2)}</span>
                                            {order.poolDiscountPercent > 0 && (
                                              <>
                                                <span>•</span>
                                                <span className="text-emerald-700 font-extrabold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-150">
                                                  折后单价: RM {discountedSingle.toFixed(2)} (-{order.poolDiscountPercent}%)
                                                </span>
                                              </>
                                            )}
                                          </div>
                                        </div>

                                        <span className="font-mono font-bold text-slate-800 shrink-0 ml-3">
                                          RM {(it.quantity * discountedSingle).toFixed(2)}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Payables display */}
                              <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl text-xs">
                                <span className="text-slate-500 font-medium">应付货款总计:</span>
                                <div className="text-right col">
                                  <span className="font-serif font-black text-sm text-slate-900 block">
                                    RM {order.totalPayable.toFixed(2)}
                                  </span>
                                  {order.previousPaidAmount && order.previousPaidAmount > 0 ? (
                                    <span className="text-[10px] text-emerald-600 block">
                                      多退少补已付: RM {order.previousPaidAmount.toFixed(2)} (Previous)
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            </div>

                            {/* Right action controls */}
                            <div className="lg:w-72 shrink-0 space-y-4 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-5 flex flex-col justify-between">
                              {/* Payment status, Proof attachment, action triggers */}
                              <div className="space-y-3">
                                <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                  {language === 'zh' ? '到账对账凭证' : 'RECEIPT & PROCESS'}
                                </span>

                                {order.paymentStatus === 'approved' ? (
                                  <div className="bg-emerald-50 px-3 py-2.5 rounded-xl border border-emerald-100 flex items-start gap-2">
                                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <div className="text-[11px] text-emerald-800">
                                      <p className="font-black">Payment Verified (已审核通过)</p>
                                      <span className="text-[9px] text-emerald-500 block mt-0.5">
                                        Approved {order.approvedAt ? new Date(order.approvedAt).toLocaleDateString() : ''}
                                      </span>
                                    </div>
                                  </div>
                                ) : order.paymentStatus === 'paid_submitted' ? (
                                  <div className="space-y-2">
                                    <div className="bg-amber-50 px-3 py-2 rounded-xl border border-amber-100 flex items-start gap-2">
                                      <Clock className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                                      <div className="text-[11px] text-amber-805">
                                        <p className="font-black">Awaiting Review (已上传收据)</p>
                                        <span className="text-[9px] text-amber-500">有 Touch 'n Go 收据待审核</span>
                                      </div>
                                    </div>

                                    {/* Small slip image viewer */}
                                    {order.paymentSlipUrl && (
                                      <div className="p-1.5 border border-slate-100 rounded-lg bg-slate-50 space-y-1.5">
                                        <div className="w-full h-24 bg-slate-200 rounded border border-slate-300 overflow-hidden relative group">
                                          <img
                                            src={order.paymentSlipUrl}
                                            alt="receipt"
                                            className="w-full h-full object-contain cursor-zoom-in group-hover:scale-105 transition-transform"
                                            referrerPolicy="no-referrer"
                                            onClick={() => setZoomedReceiptUrl(order.paymentSlipUrl!)}
                                          />
                                        </div>
                                        <div className="flex gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleCentralApproveOrderPayment(order.roomId, order.id)}
                                            className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold border-none cursor-pointer active:scale-95 transition-transform"
                                          >
                                            ✓ 对账确认
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleCentralRejectOrderPayment(order.roomId, order.id)}
                                            className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[10px] font-bold border border-rose-200 cursor-pointer active:scale-95 transition-transform"
                                          >
                                            ✗ 驳回凭证
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="bg-rose-50 px-3 py-2.5 rounded-xl border border-rose-100 flex items-start gap-2 text-rose-700 text-[11px]">
                                    <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-black">Awaiting Slip (等待上传)</p>
                                      <span className="text-[9px] text-rose-500">邻里买家还未上传转账截图。</span>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Pickup checkbox */}
                              <div className="border-t border-slate-100 pt-3 space-y-2">
                                <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                  {language === 'zh' ? '大厅自提进度状态' : 'PICKUP / DISPATCH'}
                                </span>

                                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-605 cursor-not-allowed select-none opacity-90">
                                  <input
                                    type="checkbox"
                                    checked={!!order.collected}
                                    disabled={true}
                                    className="w-4.5 h-4.5 rounded-sm border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-not-allowed"
                                  />
                                  <span className={order.collected ? "text-emerald-700 font-extrabold" : "text-amber-600 font-bold"}>
                                    {order.collected 
                                      ? (language === 'zh' ? '✓ 物品已签收' : language === 'ms' ? '✓ Selesai Diambil' : '✓ Item Collected') 
                                      : (language === 'zh' ? '⏳ 等待自提签收' : language === 'ms' ? '⏳ Menunggu Kutipan' : '⏳ Pending Collection')
                                    }
                                  </span>
                                </label>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Lightbox / Zoom Dialog overlay */}
                {zoomedReceiptUrl && (
                  <div 
                    onClick={() => setZoomedReceiptUrl(null)}
                    className="fixed inset-0 bg-black/85 backdrop-blur-3xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 cursor-zoom-out"
                  >
                    <div className="relative max-w-lg w-full max-h-[85vh] bg-neutral-900 rounded-2xl p-2 flex flex-col items-center">
                      <button 
                        onClick={() => setZoomedReceiptUrl(null)}
                        className="absolute -top-3 -right-3 bg-white hover:bg-slate-100 text-slate-800 rounded-full w-8 h-8 flex items-center justify-center shadow-md font-black text-xs cursor-pointer focus:outline-none"
                      >
                        ✕
                      </button>
                      <img
                        src={zoomedReceiptUrl}
                        alt="Zoomed receipt slip verification"
                        className="max-w-full max-h-[75vh] object-contain rounded"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-white/60 text-xs font-mono tracking-tight mt-3 text-center">
                        Touch 'n Go Receipt Screenshot Verification
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : role === 'leader' && homepageLeaderTab === 'catalog' ? (
              <div className="animate-in fade-in duration-200">
                <GlobalProductManager
                  globalProducts={globalProducts}
                  globalCategories={globalCategories}
                  allRooms={rooms}
                  onAddProduct={handleAddProduct}
                  onUpdateProductPrice={handleUpdateProductPrice}
                  onAddCategory={handleAddCategory}
                  onDeleteProduct={handleDeleteProduct}
                  onUpdateProductDetails={handleUpdateProductDetails}
                  onRestoreProduct={handleRestoreProduct}
                  onPermanentDeleteProduct={handlePermanentDeleteProduct}
                  language={language}
                  onEditCategory={handleEditCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              </div>
            ) : (
              <>
                {/* LEADER ONLY: Helper tip panel */}
                {role === 'leader' && (
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-250/30 rounded-2xl p-4 text-xs text-emerald-800 flex items-start gap-3 shadow-3xs">
                    <span className="text-sm shrink-0">💡</span>
                    <div>
                      <h4 className="font-bold text-slate-850 text-xs mb-0.5">
                        {language === 'zh' 
                          ? '商品大库已独立管理：' 
                          : language === 'ms' 
                          ? 'Direktori produk kini secara bebas:' 
                          : 'Product directory is now independent:'}
                      </h4>
                      <p className="leading-relaxed font-semibold text-slate-500">
                        {language === 'zh' 
                          ? '想要在平台添加新商品、编辑规格价格、或管理总分类，请随时切换至上方的“📦 选品大库”标签页！而在下方各个拼单活动中，您只需要勾选哪些商品上架该场拼团即可。' 
                          : language === 'ms' 
                          ? 'Untuk menambah barangan baharu secara global, edit ciri atau urus kategori, tukar ke tab Katalog Barangan di atas! Dalam setiap dashboard kempen aktif di bawah, anda cuma perlu tandakan barangan mana yang mahu disenaraikan.' 
                          : 'To add new items globally, edit properties, or manage categories, switch to the Product Master Catalog tab above! Inside each active campaign\'s manage dashboard below, you only select which of these master products to list in that campaign.'}
                      </p>
                    </div>
                  </div>
                )}

            {/* LEADER ONLY: Create New Campaign Form */}
            {role === 'leader' && showCreateForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newRoomTitle.trim()) {
                    alert('Please enter a Group Buy Title!');
                    return;
                  }
                  const defaultProductIds = globalProducts.filter(p => !p.deletedAt).map(p => p.id);
                  handleCreateRoom(
                    newRoomTitle.trim(),
                    newRoomEmoji,
                    "Direct Group Buy",
                    newRoomDesc.trim() || 'No description provided.',
                    newRoomDeadline,
                    defaultProductIds,
                    newRoomDisplayMode,
                    newRoomSelectedCatalog,
                    newRoomSelectedProductId,
                    newRoomAllowedProductIds,
                    newRoomDiscountTiers,
                    newRoomCampaignMode
                  );
                  // Reset form
                  setNewRoomTitle('');
                  setNewRoomMerchant('');
                  setNewRoomDesc('');
                  setNewRoomDeadline('2026-06-25T20:00');
                  setNewRoomDisplayMode('all');
                  setNewRoomDiscountTiers(INITIAL_DISCOUNT_TIERS);
                  setShowCreateForm(false);
                }}
                className="bg-white border-2 border-emerald-100 rounded-[2rem] p-6 sm:p-8 shadow-md space-y-5 animate-pulse-once"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-sans font-black text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-emerald-600" />
                    🚀 Initiate Parallel Group Buy Campaign (新增并行拼团项目)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* Title & Emoji */}
                  <div className="col-span-1 md:col-span-8 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Group Buy Title (团购名称)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Premium Fresh Mangoes & Papayas (香甜芒果木瓜拼购团)"
                      value={newRoomTitle}
                      onChange={e => setNewRoomTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-semibold"
                    />
                  </div>

                  {/* Emoji selector */}
                  <div className="col-span-1 md:col-span-4 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Icon Emoji</label>
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 justify-between">
                      {['🥬', '🥩', '🧻', '🥭', '🐟', '📦', '🥛', '🍎'].map(em => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setNewRoomEmoji(em)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all cursor-pointer ${
                            newRoomEmoji === em ? 'bg-emerald-600 text-white shadow-xs scale-110' : 'hover:bg-slate-200'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-1 md:col-span-12 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Order Submission Deadline * (截止日期)</label>
                    <input
                      type="datetime-local"
                      required
                      value={newRoomDeadline}
                      onChange={e => setNewRoomDeadline(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-mono font-bold text-slate-700"
                    />
                  </div>

                  {/* Description */}
                  <div className="col-span-1 md:col-span-12 space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      {language === 'zh' ? '拼团说明描述' : language === 'ms' ? 'Penerangan Kempan' : 'Campaign Description'}
                    </label>
                    <textarea
                      placeholder={language === 'zh' ? '请指定配送条款，产品质量，在 EH Group Buy 中去哪里取货...' : language === 'ms' ? 'Nyatakan syarat penghantaran, kualiti produk, tempat pengambilan dlm EH Group Buy...' : 'Specify shipping terms, product quality, where to pick up in EH Group Buy...'}
                      rows={2}
                      value={newRoomDesc}
                      onChange={e => setNewRoomDesc(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all font-medium text-slate-600"
                    />
                  </div>

                  {/* Hidden per user request since Product Display Scheme is preferred and renders duplicate controls */}
                  <div className="hidden col-span-1 md:col-span-12 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-2">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                          Select Campaign Products (选择此团购销售的产品)
                        </label>
                        <p className="text-[10px] text-slate-400">
                          These products are selected from your global catalog directory.
                        </p>
                      </div>
                      
                      {/* Search Bar & Helper Buttons */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="text"
                          placeholder="Search catalog... (搜索商品)"
                          value={newRoomProductSearch}
                          onChange={(e) => setNewRoomProductSearch(e.target.value)}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-medium bg-slate-50 focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all w-full sm:w-48"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setNewRoomProductIds(globalProducts.map(p => p.id));
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 rounded-md text-[10px] font-bold transition-all cursor-pointer"
                        >
                          Select All (全选)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewRoomProductIds([]);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 rounded-md text-[10px] font-bold transition-all cursor-pointer"
                        >
                          Deselect All (清空)
                        </button>
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto pr-1 space-y-4">
                      {globalCategories.map(cat => {
                        const catProducts = globalProducts.filter(p => 
                          p.category === cat && 
                          (newRoomProductSearch === '' || p.name.toLowerCase().includes(newRoomProductSearch.toLowerCase()))
                        );

                        if (catProducts.length === 0) return null;

                        return (
                          <div key={cat} className="space-y-1.5">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block bg-slate-50 px-2 py-1 rounded">
                              📂 {cat}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                              {catProducts.map(p => {
                                const isChecked = newRoomProductIds.includes(p.id);
                                return (
                                  <label
                                    key={p.id}
                                    onClick={() => {
                                      if (isChecked) {
                                        setNewRoomProductIds(prev => prev.filter(id => id !== p.id));
                                      } else {
                                        setNewRoomProductIds(prev => [...prev, p.id]);
                                      }
                                    }}
                                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer transition-all select-none ${
                                      isChecked
                                        ? 'bg-emerald-50/50 border-emerald-400 ring-1 ring-emerald-500/10'
                                        : 'bg-white border-slate-200/70 hover:bg-slate-50/60'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {}}
                                      className="accent-emerald-700 pointer-events-none"
                                    />
                                    {/* Cover Image Thumbnail */}
                                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-100 overflow-hidden shrink-0">
                                      {p.image && (p.image.startsWith('http') || p.image.startsWith('data:image')) ? (
                                        <img src={p.image} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-50 text-[9px] text-gray-400 font-bold p-1 text-center font-mono">No Pic</div>
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[11px] font-semibold text-slate-800 leading-snug truncate" title={p.name}>
                                        {p.name}
                                      </div>
                                      <div className="text-[10px] text-emerald-800 font-bold mt-0.5">
                                        RM {p.price.toFixed(2)} / {p.unit}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                      {globalProducts.filter(p => !globalCategories.includes(p.category)).length > 0 && (() => {
                        const uncategorized = globalProducts.filter(p => 
                          (!p.category || !globalCategories.includes(p.category)) &&
                          (newRoomProductSearch === '' || p.name.toLowerCase().includes(newRoomProductSearch.toLowerCase()))
                        );
                        if (uncategorized.length === 0) return null;
                        return (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block bg-slate-50 px-2 py-1 rounded">
                              📦 Uncategorized (未分类)
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                              {uncategorized.map(p => {
                                const isChecked = newRoomProductIds.includes(p.id);
                                return (
                                  <label
                                    key={p.id}
                                    onClick={() => {
                                      if (isChecked) {
                                        setNewRoomProductIds(prev => prev.filter(id => id !== p.id));
                                      } else {
                                        setNewRoomProductIds(prev => [...prev, p.id]);
                                      }
                                    }}
                                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer transition-all select-none ${
                                      isChecked
                                        ? 'bg-emerald-50/50 border-emerald-400 ring-1 ring-emerald-500/10'
                                        : 'bg-white border-slate-200/70 hover:bg-slate-50/60'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {}}
                                      className="accent-emerald-700 pointer-events-none"
                                    />
                                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-100 overflow-hidden shrink-0">
                                      {p.image && (p.image.startsWith('http') || p.image.startsWith('data:image')) ? (
                                        <img src={p.image} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-50 text-[9px] text-gray-400 font-bold p-1 text-center font-mono">No Pic</div>
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[11px] font-semibold text-slate-800 leading-snug truncate" title={p.name}>
                                        {p.name}
                                      </div>
                                      <div className="text-[10px] text-emerald-800 font-bold mt-0.5">
                                        RM {p.price.toFixed(2)} / {p.unit}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-12 space-y-3 bg-[#F4F7F2]/60 rounded-3xl p-5 border border-emerald-100/40">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md mb-1 inline-block">
                        {language === 'zh' ? '品类商品展示方案' : language === 'ms' ? 'Skema Paparan Produk' : 'Product Display Scheme'}
                      </span>
                      <h4 className="text-xs font-bold text-slate-700">
                        {language === 'zh' ? '您想如何向邻居们展示拼单商品？' : language === 'ms' ? 'Bagaimana anda mahu memaparkan produk kepada jiran?' : 'How would you like to present the products to neighbors?'}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      {(language === 'zh' ? [
                        { id: 'all', title: '🌐 展示所有商品', desc: '在标准分类下展示并开售所有库存商品' },
                        { id: 'catalog', title: '📁 按单品类筛选', desc: '仅在买家端展示和销售某一个选定分类下的货品' },
                        { id: 'single', title: '⭐ 单一爆款爆单', desc: '全场主推并仅开售一件精选爆款/爆单王商品' },
                        { id: 'custom', title: '🎯 自定义选品橱窗', desc: '从品类大库中自由勾选特定的若干件商品开售' }
                      ] : language === 'ms' ? [
                        { id: 'all', title: '🌐 Papar Semua Produk', desc: 'Bentangkan semua produk mengikut kategori standard' },
                        { id: 'catalog', title: '📁 Penapis Kategori', desc: 'Hanya tayang barangan di bawah kategori yang dipilih sahaja' },
                        { id: 'single', title: '⭐ Produk Viral Tunggal', desc: 'Fokus keseluruhan kempen jualan kepada satu superstar item' },
                        { id: 'custom', title: '🎯 Pilihan Jualan Khas', desc: 'Tandakan produk khusus daripada direktori jualan' }
                      ] : [
                        { id: 'all', title: '🌐 Show All Products', desc: 'Present everything in standard categories' },
                        { id: 'catalog', title: '📁 Filter by Category', desc: 'Only display products in a single chosen catalog' },
                        { id: 'single', title: '⭐ Single Hero Product', desc: 'Focus whole campaign checkouts on just one product' },
                        { id: 'custom', title: '🎯 Custom Selected Showcase', desc: 'Tick specific products from template to sell' }
                      ]).map(mode => (
                        <label
                          key={mode.id}
                          className={`flex flex-col p-3 rounded-xl border text-left cursor-pointer transition-all ${
                            newRoomDisplayMode === mode.id
                              ? 'bg-white border-emerald-600 shadow-2xs'
                              : 'bg-transparent hover:bg-slate-100/55 border-slate-200/50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                             <input
                              type="radio"
                              name="displayMode"
                              checked={newRoomDisplayMode === mode.id}
                              onChange={() => {
                                setNewRoomDisplayMode(mode.id as any);
                                if (mode.id === 'custom') {
                                  setNewRoomAllowedProductIds([]);
                                } else if (mode.id === 'all') {
                                  setNewRoomAllowedProductIds(globalProducts.filter(p => !p.deletedAt).map(p => p.id));
                                }
                              }}
                              className="accent-emerald-700 font-bold font-sans"
                            />
                            <span className="text-xs font-bold text-slate-800">{mode.title}</span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 mt-1 leading-normal">{mode.desc}</p>
                        </label>
                      ))}
                    </div>

                    {/* Conditional Dropdown Selection / Checkboxes depending on display mode chosen */}
                    {newRoomDisplayMode === 'catalog' && globalCategories.length > 0 && (
                      <div className="pt-2 animate-in fade-in slide-in-from-top-1 duration-100 space-y-1 font-sans">
                        <label className="text-[10px] font-bold text-slate-500 uppercase block">
                          {language === 'zh' ? '选择本场上架品类' : language === 'ms' ? 'Pilih Kategori Katalog Aktif' : 'Select Active Category Catalog'}
                        </label>
                        <select
                          value={newRoomSelectedCatalog}
                          onChange={e => setNewRoomSelectedCatalog(e.target.value)}
                          className="w-full max-w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden font-semibold text-slate-700"
                        >
                          {globalCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {newRoomDisplayMode === 'single' && globalProducts.filter(p => !p.deletedAt).length > 0 && (
                      <div className="pt-2 animate-in fade-in slide-in-from-top-1 duration-100 space-y-1 font-sans">
                        <label className="text-[10px] font-bold text-slate-500 uppercase block">
                          {language === 'zh' ? '选择本场爆单主推商品' : language === 'ms' ? 'Pilih Produk Utama Kempen' : 'Select the Hero Product to showcase'}
                        </label>
                        <select
                          value={newRoomSelectedProductId}
                          onChange={e => setNewRoomSelectedProductId(e.target.value)}
                          className="w-full max-w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-hidden font-semibold text-slate-700 font-sans truncate overflow-hidden text-ellipsis"
                        >
                          {globalProducts.filter(p => !p.deletedAt).map(prod => {
                            const maxLen = 32;
                            const shortName = prod.name.length > maxLen ? prod.name.slice(0, maxLen) + '...' : prod.name;
                            return (
                              <option key={prod.id} value={prod.id}>
                                {shortName} (RM {prod.price.toFixed(2)})
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}

                    {newRoomDisplayMode === 'custom' && globalProducts.filter(p => !p.deletedAt).length > 0 && (
                      <div className="pt-2 animate-in fade-in slide-in-from-top-1 duration-100 space-y-1.5 font-sans">
                        <label className="text-[10px] font-bold text-slate-500 uppercase block">
                          {language === 'zh' ? '勾选本场上架销售的产品' : language === 'ms' ? 'Tandakan produk untuk kempen jualan' : 'Tick products to activate for group buy'}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white/60 p-3 rounded-xl border border-slate-200/50 font-sans font-medium text-slate-700">
                          {globalProducts.filter(p => !p.deletedAt).map(prod => {
                            const isChecked = newRoomAllowedProductIds.includes(prod.id);
                            return (
                              <label key={prod.id} className="flex items-center gap-2.5 p-1 px-2 rounded-lg hover:bg-slate-100/55 cursor-pointer text-xs font-semibold text-slate-700 font-sans">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    if (isChecked) {
                                      setNewRoomAllowedProductIds(prev => prev.filter(id => id !== prod.id));
                                    } else {
                                      setNewRoomAllowedProductIds(prev => [...prev, prod.id]);
                                    }
                                  }}
                                  className="accent-emerald-700 rounded font-sans"
                                />
                                {prod.image && (prod.image.startsWith('http') || prod.image.startsWith('data:image')) ? (
                                  <img src={prod.image} referrerPolicy="no-referrer" className="w-5 h-5 object-cover rounded-md font-sans" alt={prod.name} />
                                ) : (
                                  <span className="text-[12px] text-slate-400 font-sans">📦</span>
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-slate-800 font-sans truncate">{prod.name}</div>
                                  <div className="text-[10px] text-slate-400 font-sans truncate font-medium">
                                    Price: RM {prod.price.toFixed(2)} • {prod.category}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Unified Bulk Qty Discount Tier & Milestone Manager */}
                  <div className="col-span-1 md:col-span-12 space-y-4 border-t border-slate-100 pt-5">
                    <div className="bg-emerald-50/20 border border-emerald-100 rounded-3xl p-5 space-y-5">
                      {/* Section Title */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-emerald-100/40 pb-3">
                        <div>
                          <h4 className="font-sans font-black text-emerald-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
                            ⚙️ Bulk Qty Discount Tiers & Milestones (阶梯团购折扣设定)
                          </h4>
                          <p className="text-[10px] text-emerald-800/80 mt-1 font-semibold">
                            Create custom milestones and set target items checkouts required to slash the listed retail price.
                          </p>
                        </div>
                      </div>

                      {/* Milestone List & Form Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        
                        {/* LEFT: Current Tiers List in Room Maker (lg:col-span-7) */}
                        <div className="lg:col-span-7 space-y-2">
                          <span className="text-[10px] font-bold text-emerald-950 uppercase tracking-wider block">
                            Active Campaign Discount Tiers (当前已设定阶梯):
                          </span>
                          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 divide-y divide-slate-100/70 space-y-1">
                            {/* Header row - only visible on sm and up */}
                            <div className="hidden sm:grid grid-cols-12 text-[10px] font-extrabold text-slate-400 tracking-wider uppercase pb-2 px-1">
                              <span className="col-span-4 text-left">{language === 'zh' ? '等级名称 / 标签' : language === 'ms' ? 'Label Tahap' : 'Tier Name / Label'}</span>
                              <span className="col-span-4 text-center">{newRoomCampaignMode === 'by_amount' ? (language === 'zh' ? '最小起拼金额' : language === 'ms' ? 'Min Tempahan (RM)' : 'Min Amount Required') : (language === 'zh' ? '最小起拼件数' : language === 'ms' ? 'Min Unit Ditempah' : 'Min Items Required')}</span>
                              <span className="col-span-3 text-center">{language === 'zh' ? '折扣比例 (%)' : language === 'ms' ? 'Diskaun (%)' : 'Discount (%)'}</span>
                              <span className="col-span-1 text-right">{language === 'zh' ? '操作' : language === 'ms' ? 'Tindakan' : 'Action'}</span>
                            </div>

                            {newRoomDiscountTiers.map(tier => (
                              <div key={tier.id} className="flex flex-col sm:grid sm:grid-cols-12 sm:items-center py-3 sm:py-2 px-1 text-xs text-slate-700 gap-2 sm:gap-2">
                                {/* Tier Label / Name */}
                                <div className="sm:col-span-4 flex items-center justify-between sm:block">
                                  <span className="sm:hidden text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                    {language === 'zh' ? '等级标签' : language === 'ms' ? 'Label Tahap' : 'Tier Name'}
                                  </span>
                                  <div className="w-2/3 sm:w-full text-right sm:text-left">
                                    {tier.requiredQuantity === 0 ? (
                                      <span className="font-bold text-slate-850 truncate" title={tier.label}>{tier.label}</span>
                                    ) : (
                                      <input
                                        type="text"
                                        value={tier.label}
                                        onChange={(e) => handleUpdateNewRoomTier(tier.id, { label: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded text-[10px] font-bold text-slate-800 px-1.5 py-1 focus:outline-hidden focus:border-emerald-500"
                                      />
                                    )}
                                  </div>
                                </div>
                                
                                {/* Required Target */}
                                <div className="sm:col-span-4 flex items-center justify-between sm:justify-center">
                                  <span className="sm:hidden text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                    {newRoomCampaignMode === 'by_amount' ? (language === 'zh' ? '达标金额' : language === 'ms' ? 'Min RM' : 'Min Price') : (language === 'zh' ? '达标件数' : language === 'ms' ? 'Min Unit' : 'Min Qty')}
                                  </span>
                                  <span className="font-mono font-bold text-emerald-800">
                                    {tier.requiredQuantity === 0 ? (
                                      <span className="text-slate-450 italic">Base (0 {newRoomCampaignMode === 'by_amount' ? 'RM' : 'items'})</span>
                                    ) : (
                                      <div className="inline-flex items-center justify-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const step = newRoomCampaignMode === 'by_amount' ? 10 : 1;
                                            const newVal = Math.max(1, tier.requiredQuantity - step);
                                            handleUpdateNewRoomTier(tier.id, { requiredQuantity: newVal });
                                          }}
                                          className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-extrabold text-[10px] select-none cursor-pointer border border-slate-200/60"
                                        >
                                          -
                                        </button>
                                        <input
                                          type="number"
                                          min="1"
                                          value={tier.requiredQuantity}
                                          onChange={e => {
                                            const val = parseInt(e.target.value) || 0;
                                            handleUpdateNewRoomTier(tier.id, { requiredQuantity: val });
                                          }}
                                          className="w-12 sm:w-16 bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-md text-center text-xs font-mono font-black text-emerald-800 p-0.5"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const step = newRoomCampaignMode === 'by_amount' ? 10 : 1;
                                            const newVal = tier.requiredQuantity + step;
                                            handleUpdateNewRoomTier(tier.id, { requiredQuantity: newVal });
                                          }}
                                          className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-extrabold text-[10px] select-none cursor-pointer border border-slate-200/60"
                                        >
                                          +
                                        </button>
                                      </div>
                                    )}
                                  </span>
                                </div>

                                {/* Discount Percent */}
                                <div className="sm:col-span-3 flex items-center justify-between sm:justify-center col-span-4 text-center font-mono font-bold text-orange-600">
                                  <span className="sm:hidden text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                    {language === 'zh' ? '优惠折扣' : language === 'ms' ? 'Diskaun' : 'Discount'}
                                  </span>
                                  {tier.requiredQuantity === 0 ? (
                                    <span className="text-slate-450 italic">0.0% OFF</span>
                                  ) : (
                                    <div className="inline-flex items-center justify-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const newVal = Math.max(0, tier.discountPercent - 0.5);
                                          handleUpdateNewRoomTier(tier.id, { discountPercent: newVal });
                                        }}
                                        className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-extrabold text-[10px] select-none cursor-pointer border border-slate-200/60"
                                      >
                                        -
                                      </button>
                                      <div className="relative">
                                        <input
                                          type="number"
                                          min="0"
                                          max="100"
                                          step="0.5"
                                          value={tier.discountPercent}
                                          onChange={e => {
                                            const val = parseFloat(e.target.value) || 0;
                                            handleUpdateNewRoomTier(tier.id, { discountPercent: val });
                                          }}
                                          className="w-11 sm:w-14 bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-md text-center text-xs font-mono font-black text-orange-600 p-0.5 pr-2.5"
                                        />
                                        <span className="absolute right-0.5 top-0.5 text-[8px] text-slate-400 font-mono">%</span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const newVal = Math.min(100, tier.discountPercent + 0.5);
                                          handleUpdateNewRoomTier(tier.id, { discountPercent: newVal });
                                        }}
                                        className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-extrabold text-[10px] select-none cursor-pointer border border-slate-200/60"
                                      >
                                        +
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Action Buttons */}
                                <div className="sm:col-span-1 flex items-center justify-between sm:justify-end">
                                  <span className="sm:hidden text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                    {language === 'zh' ? '管理' : language === 'ms' ? 'Tindakan' : 'Action'}
                                  </span>
                                  {tier.requiredQuantity === 0 ? (
                                    <span className="text-[9px] font-bold text-slate-400 select-none italic pr-1">Base</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteNewRoomTier(tier.id)}
                                      className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                                      title="Delete tier"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 mx-auto sm:mx-0" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                            {newRoomDiscountTiers.length === 0 && (
                              <p className="text-center text-xs text-slate-400 py-4">No discount tiers configured. Base price will apply.</p>
                            )}
                          </div>
                        </div>

                        {/* RIGHT: Add Custom Milestones Form inside wizard (lg:col-span-5) */}
                        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            ➕ Create New Custom Milestone (新增自定义折扣起数):
                          </span>

                          <div className="space-y-3">
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">Tier Name (e.g. Platinum Best)</label>
                              <input 
                                type="text"
                                placeholder="Platinum Tier"
                                value={newRoomTierLabel}
                                onChange={e => setNewRoomTierLabel(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs focus:outline-hidden"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">
                                  {newRoomCampaignMode === 'by_amount' ? 'Min Amount (RM)' : 'Min Items Qty'}
                                </label>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const step = newRoomCampaignMode === 'by_amount' ? 10 : 1;
                                      const current = parseFloat(newRoomTierQty) || 0;
                                      const newVal = Math.max(1, current - step);
                                      setNewRoomTierQty(newVal.toString());
                                    }}
                                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-250 text-slate-700 flex items-center justify-center font-black text-sm select-none cursor-pointer shrink-0 border border-slate-200"
                                  >
                                    -
                                  </button>
                                  <input 
                                    type="number"
                                    min="1"
                                    placeholder={newRoomCampaignMode === 'by_amount' ? "250" : "50"}
                                    value={newRoomTierQty}
                                    onChange={e => setNewRoomTierQty(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-2 py-1.5 text-center text-xs focus:outline-hidden font-mono font-bold text-slate-750"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const step = newRoomCampaignMode === 'by_amount' ? 10 : 1;
                                      const current = parseFloat(newRoomTierQty) || 0;
                                      const newVal = current + step;
                                      setNewRoomTierQty(newVal.toString());
                                    }}
                                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-250 text-slate-700 flex items-center justify-center font-black text-sm select-none cursor-pointer shrink-0 border border-slate-200"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div>
                                <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">Discount (%)</label>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const current = parseFloat(newRoomTierPercent) || 0;
                                      const newVal = Math.max(0, current - 0.5);
                                      setNewRoomTierPercent(newVal.toString());
                                    }}
                                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-250 text-slate-700 flex items-center justify-center font-black text-sm select-none cursor-pointer shrink-0 border border-slate-200"
                                  >
                                    -
                                  </button>
                                  <div className="relative w-full">
                                    <input 
                                      type="number"
                                      min="0"
                                      max="100"
                                      step="0.5"
                                      placeholder="12"
                                      value={newRoomTierPercent}
                                      onChange={e => setNewRoomTierPercent(e.target.value)}
                                      className="w-full bg-slate-50 border border-slate-200 text-center pl-2 pr-6 py-1.5 text-xs focus:border-emerald-500 rounded-xl focus:outline-hidden font-mono font-bold text-slate-755"
                                    />
                                    <span className="absolute right-1.5 top-1.5 text-slate-400 text-xs font-mono">%</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const current = parseFloat(newRoomTierPercent) || 0;
                                      const newVal = Math.min(100, current + 0.5);
                                      setNewRoomTierPercent(newVal.toString());
                                    }}
                                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-250 text-slate-700 flex items-center justify-center font-black text-sm select-none cursor-pointer shrink-0 border border-slate-200"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={handleAddNewRoomTier}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                            >
                              ➕ Add Milestone to Campaign
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Live Margin Calculator as typing discount */}
                      {newRoomTierPercent && !isNaN(parseFloat(newRoomTierPercent)) && (
                        <div className="bg-white hover:bg-slate-50/10 rounded-2xl p-4 border border-emerald-100/60 mt-3 space-y-2 font-sans">
                          <span className="text-[10px] font-bold text-orange-950 block bg-orange-50 self-start px-2 py-0.5 rounded uppercase font-sans">
                            🧮 Real-time Calculator at {parseFloat(newRoomTierPercent)}% List Reduction:
                          </span>
                          <div className="max-h-40 overflow-y-auto">
                            <table className="w-full text-left text-[10.5px] font-sans">
                              <thead>
                                <tr className="border-b border-slate-100 text-[9px] uppercase text-slate-400 font-sans">
                                  <th className="py-1">Product</th>
                                  <th className="py-1 text-center">Cost</th>
                                  <th className="py-1 text-center">Retail</th>
                                  <th className="py-1 text-center">Disc. Price</th>
                                  <th className="py-1 text-right">Profit Margin (RM / %)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50 font-sans">
                                {newCampaignFilteredProducts.map(prod => {
                                  const cost = prod.costPrice || 0;
                                  const discPct = parseFloat(newRoomTierPercent) || 0;
                                  const discPrice = prod.price * (1 - discPct / 100);
                                  const profitRM = discPrice - cost;
                                  const marginPct = discPrice > 0 ? (profitRM / discPrice) * 100 : 0;
                                  const isPositive = profitRM >= 0;

                                  return (
                                    <tr key={prod.id} className="font-sans">
                                      <td className="py-1 text-slate-700 font-bold font-sans">{prod.name}</td>
                                      <td className="py-1 text-center font-mono text-slate-500">RM {cost.toFixed(2)}</td>
                                      <td className="py-1 text-center font-mono text-slate-500">RM {prod.price.toFixed(2)}</td>
                                      <td className="py-1 text-center font-mono text-emerald-800 font-bold">RM {discPrice.toFixed(2)}</td>
                                      <td className={`py-1 text-right font-mono font-black ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                                        RM {profitRM.toFixed(2)} ({marginPct.toFixed(1)}%)
                                      </td>
                                    </tr>
                                  );
                                })}
                                {newCampaignFilteredProducts.length === 0 && (
                                  <tr>
                                    <td colSpan={5} className="py-3 text-center text-slate-400 font-sans">No products currently match active display scheme.</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Dynamic Real-time Profit Margin Table of Tiers */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 font-sans shadow-3xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide">📊 Real-time Profit Margin Table (阶梯利润率即时核算)</h5>
                          <p className="text-[10px] text-slate-400">Select a tier to audit real-time revenue margins across listed inventory items.</p>
                        </div>
                        <select
                          value={newRoomSelectedMarginTierId}
                          onChange={e => setNewRoomSelectedMarginTierId(e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold focus:outline-hidden"
                        >
                          <option value="base">Base Price (0% OFF)</option>
                          {newRoomDiscountTiers.filter(t => t.requiredQuantity > 0).map(t => (
                            <option key={t.id} value={t.id}>{t.label} ({t.discountPercent}% OFF)</option>
                          ))}
                        </select>
                      </div>

                      <div className="max-h-60 overflow-y-auto pr-1">
                        <table className="w-full text-left text-[11px] font-semibold text-slate-600">
                          <thead>
                            <tr className="border-b border-slate-100 text-[9.5px] uppercase text-slate-400 sticky top-0 bg-white">
                              <th className="py-1.5">Item Specifications</th>
                              <th className="py-1.5 text-center">Cost Price</th>
                              <th className="py-1.5 text-center">List Retail</th>
                              <th className="py-1.5 text-center">Discounted Price</th>
                              <th className="py-1.5 text-right">Profit Margin (RM & %)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {newCampaignFilteredProducts.map(prod => {
                              const cost = prod.costPrice || 0;
                              const activeTier = newRoomDiscountTiers.find(t => t.id === newRoomSelectedMarginTierId);
                              const discPercent = activeTier ? activeTier.discountPercent : 0;
                              const discPrice = prod.price * (1 - discPercent / 100);
                              const profitRM = discPrice - cost;
                              const marginPct = discPrice > 0 ? (profitRM / discPrice) * 100 : 0;
                              const isPositive = profitRM >= 0;

                              return (
                                <tr key={prod.id} className="hover:bg-slate-50/50">
                                  <td className="py-2">
                                    <span className="font-bold text-slate-850 block">{prod.name}</span>
                                    <span className="text-[9px] text-slate-400 uppercase tracking-wider">{prod.category || 'Uncategorized'} • {prod.unit}</span>
                                  </td>
                                  <td className="py-2 text-center font-mono font-bold text-slate-500 font-sans">RM {cost.toFixed(2)}</td>
                                  <td className="py-2 text-center font-mono font-bold text-slate-500 font-sans">RM {prod.price.toFixed(2)}</td>
                                  <td className="py-2 text-center font-mono font-bold text-emerald-800 font-sans">
                                    RM {discPrice.toFixed(2)}
                                    {discPercent > 0 && <span className="text-[9.5px] text-orange-650 block">-{discPercent}%</span>}
                                  </td>
                                  <td className={`py-2 text-right font-mono font-black ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                                    RM {profitRM.toFixed(2)} ({marginPct.toFixed(1)}%)
                                  </td>
                                </tr>
                              );
                            })}
                            {newCampaignFilteredProducts.length === 0 && (
                              <tr>
                                <td colSpan={5} className="py-4 text-center text-slate-400 text-xs font-sans">No products match current showcase scheme to check margins.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-full transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    ✓ Create & Launch Campaign (创建并启动)
                  </button>
                </div>
              </form>
            )}

            {(!role || (role === 'leader' && homepageLeaderTab === 'campaigns') || (role === 'neighbor' && homepageNeighborTab === 'campaigns')) && (
              <>
                {/* Campaign Filtering & List Search */}
                <div className="flex flex-col sm:flex-row items-center justify-between pb-2 gap-4">
                  <div>
                    <h3 className="font-sans font-black text-slate-800 text-lg flex items-center gap-1.5 leading-none">
                      <ClipboardList className="w-5 h-5 text-emerald-600" />
                      {language === 'zh'
                        ? `活跃拼团项目 (${rooms.filter(r => !r.deletedAt).length} 个进行中的活动)`
                        : language === 'ms'
                        ? `Kumpulan Kempen (${rooms.filter(r => !r.deletedAt).length} kempen aktif)`
                        : `Available Groups (${rooms.filter(r => !r.deletedAt).length} active campaigns)`}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {language === 'zh'
                        ? '选择任何下方的团购方案来提交订单、查看折扣层级、或登记和核款。'
                        : language === 'ms'
                        ? 'Pilih mana-mana kempen perkongsian di bawah untuk melihat diskaun semasa dan membuat tempahan.'
                        : 'Select any parallel group buy to join, submit your items, or audit payments.'}
                    </p>
                  </div>

                  {/* Search bar */}
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder={language === 'zh' ? '搜索拼单活动...' : language === 'ms' ? 'Tapis kempen...' : 'Filter campaigns...'}
                      value={roomSearch}
                      onChange={e => setRoomSearch(e.target.value)}
                      className="w-full bg-white border border-slate-200/80 rounded-full pl-9 pr-4 py-2 text-xs focus:outline-hidden focus:border-emerald-500 font-medium"
                    />
                  </div>
                </div>

                {/* CAMPAIGN GRID list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rooms
                    .filter(r => !r.deletedAt)
                    .filter(r => 
                      r.title.toLowerCase().includes(roomSearch.toLowerCase()) || 
                      r.merchantName.toLowerCase().includes(roomSearch.toLowerCase()) ||
                      r.description.toLowerCase().includes(roomSearch.toLowerCase())
                    )
                    .map(r => {
                      // Derive room statistics for card
                      const totalUnits = r.orders
                        .filter(o => o.paymentStatus !== 'rejected')
                        .reduce((sum, o) => sum + o.items.reduce((acc, i) => acc + i.quantity, 0), 0);

                      const totalSubtotal = r.orders
                        .filter(o => o.paymentStatus !== 'rejected')
                        .reduce((sum, o) => sum + o.subtotal, 0);

                      const isByAmount = r.campaignMode === 'by_amount';

                      // Next discount calculations
                      let activeDiscountPercent = 0;
                      let nextTargetTier = null;
                      const sorted = [...r.discountTiers].sort((a,b) => a.requiredQuantity - b.requiredQuantity);
                      
                      const progressValue = isByAmount ? totalSubtotal : totalUnits;

                      for (let i = 0; i < sorted.length; i++) {
                        if (progressValue >= sorted[i].requiredQuantity) {
                          activeDiscountPercent = sorted[i].discountPercent;
                        }
                        if (progressValue < sorted[i].requiredQuantity && !nextTargetTier) {
                          nextTargetTier = sorted[i];
                        }
                      }

                      const maxQty = r.discountTiers.reduce((max, t) => t.requiredQuantity > max ? t.requiredQuantity : max, 1);
                      const barPercent = Math.min((progressValue / maxQty) * 100, 100);

                      const statusText = {
                        en: {
                          gathering: 'Pooling Items',
                          ordered: 'Bulk Placed',
                          delivering: 'In Shipment',
                          arrived: 'Arrived Lobby',
                          completed: 'Campaign Closed'
                        },
                        zh: {
                          gathering: '正在拼单',
                          ordered: '团长已订货',
                          delivering: '分发配送中',
                          arrived: '已送达大厅可取',
                          completed: '活动已休市'
                        },
                        ms: {
                          gathering: 'Pengumpulan',
                          ordered: 'Ditempah Pukal',
                          delivering: 'Dalam Transit',
                          arrived: 'Sampai Lobi',
                          completed: 'Kempen Ditutup'
                        }
                      }[language || 'en'];

                      const statusColors: Record<GroupBuySettings['status'], { text: string; bg: string; dot: string }> = {
                        gathering: { text: statusText.gathering, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/40', dot: 'bg-emerald-500' },
                        ordered: { text: statusText.ordered, bg: 'bg-blue-50 text-blue-700 border-blue-200/40', dot: 'bg-blue-500' },
                        delivering: { text: statusText.delivering, bg: 'bg-amber-50 text-amber-700 border-amber-200/40', dot: 'bg-amber-500' },
                        arrived: { text: statusText.arrived, bg: 'bg-purple-50 text-purple-700 border-purple-200/40', dot: 'bg-purple-500' },
                        completed: { text: statusText.completed, bg: 'bg-slate-50 text-slate-500 border-slate-200/40', dot: 'bg-slate-400' }
                      };

                      const currentStatus = statusColors[r.settings.status || 'gathering'];

                      return (
                        <div 
                          key={r.id} 
                          className="bg-white border border-slate-200/60 rounded-[2rem] p-4 sm:p-5 shadow-xs hover:shadow-lg hover:border-emerald-200 transition-all duration-300 flex flex-col justify-between group h-full relative font-sans"
                        >
                          {/* Top Header Card */}
                          <div className="space-y-2.5 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1 select-none">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 border rounded-full text-[9px] sm:text-[10px] font-black tracking-tight shrink-0 ${currentStatus.bg}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot} animate-pulse`} />
                                {currentStatus.text}
                              </span>
                              
                              <div className="flex flex-col items-end gap-0.5 shrink-0">
                                <CountdownTimer deadline={r.settings.deadline} className="text-[8px] sm:text-[9px] px-1.5 py-0.5 font-extrabold" />
                                <span className="text-[8px] sm:text-[9px] text-slate-400 font-mono font-medium tracking-tight">
                                  {language === 'zh' ? '截止于 ' : language === 'ms' ? 'Tamat ' : 'Ends '} 
                                  {new Date(r.settings.deadline).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start gap-2.5 pt-0.5 min-w-0">
                              <span className="text-2xl bg-slate-50 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-emerald-50/50 group-hover:scale-105 transition-all">
                                {r.emoji}
                              </span>
                              <div className="text-left min-w-0 flex-1">
                                <h4 className="font-sans font-black text-xs sm:text-sm text-slate-800 leading-snug group-hover:text-emerald-950 transition-colors break-words whitespace-normal">
                                  {r.title}
                                </h4>
                                <span className="text-[8px] sm:text-[10px] font-extrabold text-emerald-700 block mt-0.5 truncate">
                                  {language === 'zh' ? '团长' : language === 'ms' ? 'Penganjur' : 'Organizer'}: {r.settings.organizerName || 'Derick Lim'}
                                </span>
                              </div>
                            </div>

                            <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed text-left line-clamp-2 min-h-[2.5rem]">
                              {r.description}
                            </p>

                            {/* STATS POOL GAUGE BAR */}
                            <div className="bg-slate-50 border border-slate-100/50 rounded-2xl p-2.5 sm:p-3.5 space-y-1.5 text-left">
                              <div className="flex justify-between items-center text-[9px] sm:text-[10px] font-bold">
                                <span className="text-slate-400">
                                  {isByAmount 
                                    ? (language === 'zh' ? '当前累积金额' : language === 'ms' ? 'Jumlah Dikumpul' : 'Total Pooled Amount')
                                    : (language === 'zh' ? '当前商品总量' : language === 'ms' ? 'Jumlah Kuantiti' : 'Total Pooled Order Qty')
                                  }
                                </span>
                                <span className="text-slate-700 font-mono font-extrabold text-[11px] sm:text-xs">
                                  {isByAmount ? `RM ${totalSubtotal.toFixed(2)}` : `${totalUnits} ${language === 'zh' ? '件商品' : language === 'ms' ? 'unit' : 'items'}`}
                                </span>
                              </div>

                              {/* Progress bar line */}
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-linear-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500" 
                                  style={{ width: `${barPercent}%` }}
                                />
                              </div>

                              {/* Achieved Discount Status block */}
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] sm:text-[10px] min-w-0">
                                <span className="font-extrabold text-emerald-700 uppercase tracking-tight flex items-center gap-0.5 shrink-0">
                                  <Tag className="w-2.5 h-2.5" />
                                  {language === 'zh' ? `已享受 ${activeDiscountPercent}% 折扣` : language === 'ms' ? `Potongan ${activeDiscountPercent}% OFF` : `${activeDiscountPercent}% OFF Achieved`}
                                </span>
                                
                                <span className="text-slate-400 font-normal truncate max-w-full">
                                  {nextTargetTier ? (
                                    isByAmount ? (
                                      language === 'zh' 
                                        ? <>还差 <strong>RM {(nextTargetTier.requiredQuantity - totalSubtotal).toFixed(2)}</strong></>
                                        : language === 'ms'
                                        ? <>Perlu <strong>RM {(nextTargetTier.requiredQuantity - totalSubtotal).toFixed(2)}</strong> lagi</>
                                        : <>Need <strong>RM {(nextTargetTier.requiredQuantity - totalSubtotal).toFixed(2)}</strong> more</>
                                    ) : (
                                      language === 'zh'
                                        ? <>还差 <strong>{nextTargetTier.requiredQuantity - totalUnits}件</strong></>
                                        : language === 'ms'
                                        ? <>Perlu <strong>{nextTargetTier.requiredQuantity - totalUnits} unit</strong> lagi</>
                                        : <>Need <strong>{nextTargetTier.requiredQuantity - totalUnits} more</strong></>
                                    )
                                  ) : (
                                    <span className="text-emerald-700 font-bold">{language === 'zh' ? '🔥 最高折扣！' : language === 'ms' ? '🔥 Maksima diskaun!' : '🔥 Max discount!'}</span>
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Card Actions Bottom Row */}
                          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-white z-10 shrink-0">
                            <div className="text-left min-w-0 flex-1">
                              <span className="text-[8px] text-slate-400 block uppercase tracking-wider font-extrabold truncate">
                                {language === 'zh' ? '当前总值' : language === 'ms' ? 'Nilai Kumpulan' : 'Pool Value'}
                              </span>
                              <span className="text-xs font-black text-slate-700 font-mono">RM {totalSubtotal.toFixed(2)}</span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {role === 'leader' && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRoom(r.id)}
                                  className="p-2 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                                  title="Delete this Group Buy campaign"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRoomId(r.id);
                                  setSelectedSimulatedOrderId(null);
                                }}
                                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-[9px] sm:text-[10px] uppercase tracking-wider shadow-sm transition-all flex items-center gap-1 group-hover:translate-x-0.5 cursor-pointer whitespace-nowrap"
                              >
                                {role === 'leader' 
                                  ? (language === 'zh' ? '👑 管理' : language === 'ms' ? '👑 Urus' : '👑 Manage') 
                                  : (r.settings.status === 'gathering' 
                                      ? (language === 'zh' ? '🛒 参团' : language === 'ms' ? '🛒 Sertai' : '🛒 Join') 
                                      : (language === 'zh' ? '👁️ 查看' : language === 'ms' ? '👁️ Lihat' : '👁️ View'))
                                }
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                </div>

              {rooms.length === 0 && (
                <div className="col-span-full border-2 border-dashed border-slate-200 bg-white rounded-[2rem] p-8 text-center text-slate-400 space-y-3 py-14">
                  <p className="text-sm font-semibold">No group buy campaigns are currently active.</p>
                  {role === 'leader' ? (
                    <p className="text-xs">Click "Start New Group Buy" above to register a new wholesale campaign.</p>
                  ) : (
                    <p className="text-xs">Please wait for the organizer to initiate a new campaign batch.</p>
                  )}
                </div>
              )}

             {/* Soft Deleted / Recently Deleted Space */}
            {(() => {
              if (role !== 'leader') return null;
              const deletedRooms = rooms.filter(r => !!r.deletedAt);
              if (deletedRooms.length === 0) return null;
              return (
                <div className="mt-8 bg-slate-100/60 border border-slate-250/80 rounded-[2rem] p-6 space-y-6 text-left">
                  {/* Campaigns block */}
                  {deletedRooms.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
                        <div>
                          <h4 className="font-sans font-black text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                            {language === 'zh'
                              ? '🗑️ 最近已删除的活动 (30天内可安全恢复)'
                              : language === 'ms'
                              ? '🗑️ Kempen Dipadam Baru-baru Ini (Simpan 30 hari)'
                              : '🗑️ Recently Deleted Campaigns (Kept for 30 days)'}
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {language === 'zh'
                              ? '已删除的拼团活动在此安全保留30天，逾期将被自动永久清除清理。'
                              : language === 'ms'
                              ? 'Kempen yang dipadam disimpan dengan selamat selama 30 hari sebelum dipadam selama-lamanya.'
                              : 'Deleted campaigns are safely kept here for 30 days before being permanently cleared.'}
                          </p>
                        </div>
                        <span className="bg-slate-250 text-slate-700 text-[10px] font-black font-mono px-3 py-1 rounded-full shrink-0">
                          {deletedRooms.length} Pending Clear
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {deletedRooms.map(dr => {
                          const deletedDate = new Date(dr.deletedAt || '');
                          const daysRemaining = Math.max(1, 30 - Math.floor((Date.now() - deletedDate.getTime()) / (1000 * 60 * 60 * 24)));
                          return (
                            <div key={dr.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3s flex flex-col justify-between hover:border-slate-350 transition-all">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 font-sans">
                                  <span className="text-2xl">{dr.emoji}</span>
                                  <h5 className="font-sans font-black text-xs text-slate-800 truncate flex-1">{dr.title}</h5>
                                </div>
                                <p className="text-[10px] text-slate-400">Merchant: {dr.merchantName}</p>
                                <span className="inline-block bg-orange-50 text-orange-700 text-[9px] font-bold px-2 py-0.5 rounded border border-orange-100 font-mono">
                                  ⏱️ {daysRemaining} days remaining till purge
                                </span>
                              </div>
                              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-3">
                                <button
                                  type="button"
                                  onClick={() => handleRestoreRoom(dr.id)}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-700 font-black text-[9.5px] rounded-full transition-colors cursor-pointer"
                                >
                                  ♻️ Restore
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePermanentDeleteRoom(dr.id)}
                                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-250 text-rose-700 font-black text-[9.5px] rounded-full transition-colors cursor-pointer"
                                >
                                  Permanent Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              );
            })()}
            </>
          )}
          </>
        )}
        </div>
      )}
        
        {/* SECTION 4: REAL-TIME COMMUNITY ACTIVITY NEWSFEED FOOTER */}
        {!selectedRoomId && (!role || (role === 'leader' && homepageLeaderTab === 'campaigns') || (role === 'neighbor' && homepageNeighborTab === 'campaigns')) && (
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-sans font-black text-emerald-950 text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600" />
                {language === 'zh'
                  ? '📢 社区拼单动态直播间'
                  : language === 'ms'
                  ? '📢 Aktiviti Semasa Komuniti'
                  : '📢 Live Community Hub Feed'}
              </h3>
            </div>

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {(() => {
                const buyerOrderLogs = activityLogs.filter(log => log.type === 'order' || log.type === 'payment');
                if (buyerOrderLogs.length === 0) {
                  return (
                    <p className="text-xs text-slate-400 italic text-center py-6 font-sans">
                      {language === 'zh'
                        ? '暂无邻里拼单动态！'
                        : language === 'ms'
                        ? 'Tiada aktiviti dikesan lagi.'
                        : 'No buyer activity logged yet.'}
                    </p>
                  );
                }
                return buyerOrderLogs.map(log => (
                  <button
                    key={log.id}
                    onClick={() => {
                      if (log.roomId) {
                        setSelectedRoomId(log.roomId);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    title="Click to enter Campaign (点击进入团购)"
                    className="w-full flex items-center justify-between gap-3 text-xs font-sans text-left bg-emerald-50/20 hover:bg-emerald-50 border border-emerald-100/50 p-2.5 rounded-xl transition-all cursor-pointer select-none group"
                  >
                    <div className="flex items-start gap-2 max-w-[80%]">
                      <span className="text-[10px] shrink-0 bg-emerald-100 text-emerald-850 p-1 rounded-md mt-0.5">
                        {log.type === 'payment' ? '📸' : '🛍️'}
                      </span>
                      <p className="font-bold text-[11px] text-slate-700 leading-snug group-hover:text-emerald-700 group-hover:underline break-words text-left">
                        {log.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 font-sans">
                      <span className="text-[9.5px] text-emerald-600 font-extrabold group-hover:translate-x-0.5 transition-transform">View →</span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </button>
                ));
              })()}
            </div>
          </div>
        )}

      </main>

      {/* FOOTER AND APP CREDITS */}
      <footer className="bg-white border border-slate-100 rounded-[2rem] p-6 text-center text-xs text-slate-400 shadow-3xs max-w-7xl mx-auto w-full">
        <p className="flex items-center justify-center gap-1 font-medium text-slate-500">
          {tLobby.madeWith} <Heart className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600 animate-pulse" /> {tLobby.forComm}
        </p>
      </footer>

      {/* ========================================== */}
      {/* 🏆 GLOBAL RESIDENT GROUP BUY MEMBER HUB MODAL */}
      {/* ========================================== */}
      {(isMemberHubOpen || (role === 'neighbor' && homepageNeighborTab !== 'campaigns')) && (
        <div className={isMemberHubOpen ? "fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in transition-all" : "mt-6 animate-fade-in"}>
          <div 
            className={`w-full max-w-2xl mx-auto bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden text-left flex flex-col ${isMemberHubOpen ? 'h-[90vh] sm:h-auto max-h-[85vh]' : ''}`}
            onClick={e => isMemberHubOpen && e.stopPropagation()}
            id="global-member-hub"
          >
            {/* Header Identity banner */}
            <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 text-white px-6 py-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/20">
                  <Award className="w-5 h-5 text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-sans font-black text-sm uppercase tracking-wider text-indigo-100">
                    {language === 'zh' ? '居民拼单中心' : language === 'ms' ? 'Portal Ahli Residen' : 'Resident Portal'}
                  </h3>
                  <p className="text-[10px] text-indigo-300/80">Manage your profile, check order history, and claim reward coins!</p>
                </div>
              </div>
              
              {isMemberHubOpen && (
                <button 
                  onClick={() => setIsMemberHubOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-full transition-all text-indigo-200 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* TAB SYSTEM NAVIGATION */}
            {isMemberHubOpen && (
              <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-200/85 p-1 shrink-0 gap-1 overflow-x-auto">
                <button
                  onClick={() => setHubTab('profile')}
                  className={`py-3 px-1 text-center text-[10px] sm:text-xs font-bold rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                    hubTab === 'profile'
                      ? 'bg-white text-indigo-950 shadow-xs border border-slate-200/50 scale-[1.01]'
                      : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100/50'
                  }`}
                >
                  <User className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="truncate">Profile (账户)</span>
                </button>

                <button
                  onClick={() => setHubTab('rewards')}
                  className={`py-3 px-1 text-center text-[10px] sm:text-xs font-bold rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                    hubTab === 'rewards'
                      ? 'bg-white text-indigo-950 shadow-xs border border-slate-200/50 scale-[1.01]'
                      : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100/50'
                  }`}
                >
                  <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="truncate flex items-center gap-1">
                    Points (积分)
                    <span className="bg-amber-100 text-amber-800 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                      {statsForMyCoins.net}
                    </span>
                  </span>
                </button>

                <button
                  onClick={() => setHubTab('history')}
                  className={`py-3 px-1 text-center text-[10px] sm:text-xs font-bold rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                    hubTab === 'history'
                      ? 'bg-white text-indigo-950 shadow-xs border border-slate-200/50 scale-[1.01]'
                      : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100/50'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate flex items-center gap-1">
                    Orders (订单)
                    <span className="bg-emerald-100 text-emerald-800 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                      {myOrdersHistory.length}
                    </span>
                  </span>
                </button>

                <button
                  onClick={() => setHubTab('guidelines')}
                  className={`py-3 px-1 text-center text-[10px] sm:text-xs font-bold rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                    hubTab === 'guidelines'
                      ? 'bg-white text-indigo-950 shadow-xs border border-slate-200/50 scale-[1.01]'
                      : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100/50'
                  }`}
                >
                  <HelpCircle className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="truncate">Rules (守则)</span>
                </button>
              </div>
            )}

            {/* TAB INTERBODY CONTENT (SCROLLABLE) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* TAB 1: PROFILE MANAGEMENT */}
              {(!isMemberHubOpen ? homepageNeighborTab === 'profile' : hubTab === 'profile') && (
                <div className="space-y-5">
                  <div className="text-xs text-left text-slate-500 leading-relaxed bg-slate-50 border border-slate-150 p-4 rounded-2xl flex items-start gap-3">
                    <span className="text-lg">💡</span>
                    <div>
                      <p className="font-bold text-slate-800">
                        {language === 'zh' ? '为什么要登入注册居民/邻里账号？' : language === 'ms' ? 'Mengapa log masuk dengan akaun Penduduk?' : 'Why login with a Resident account?'}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {language === 'zh'
                          ? '保存本地账号可以帮您记住姓名和房号，下次参与鸡蛋、牛奶或任何日常杂货团购时，结账表单就会自动填好，不用再重复打字啦！同时还能自动注册房号，解锁新人优惠和邻里推荐金币哦！'
                          : language === 'ms'
                          ? 'Menyimpan akaun tempatan akan memudahkan anda! Alamat rumah dan nama anda akan disimpan secara automatik, jadi lain kali bila nak pesan telur, susu segar atau barang runcit, borang checkout dah sedia diisi. Siap dapat syiling bonus jiran baru lagi!'
                          : 'Saving a local account remembers your name and house unit. Next time you join any group buy for eggs, milk, or everyday groceries, your checkout form is pre-filled automatically! Plus, it helps unlock special welcome neighbor coins and referral rewards!'}
                      </p>
                    </div>
                  </div>

                  <form 
                    onSubmit={e => {
                      e.preventDefault();
                      handleUpdateActiveProfileByInputs(memberFormName, memberFormUnit, memberFormPhone);
                    }}
                    className="space-y-3.5 border-t border-b border-slate-100 py-4 text-xs"
                  >
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 font-sans">
                        {language === 'zh' ? '真实姓名' : language === 'ms' ? 'Nama Penuh Anda' : 'Your Full Name'}
                      </label>
                      <input 
                        type="text"
                        required
                        placeholder={language === 'zh' ? '例如：黄太太' : language === 'ms' ? 'cth: Pn. Wong' : 'e.g. Mrs. Wong'}
                        value={memberFormName}
                        onChange={e => setMemberFormName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-bold focus:bg-white focus:border-indigo-500 focus:outline-hidden text-[16px] sm:text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 font-sans">
                          {language === 'zh' ? '房号/单位' : language === 'ms' ? 'No Unit Khas' : 'Unit Number'}
                        </label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Block B-05-12"
                          value={memberFormUnit}
                          onChange={e => setMemberFormUnit(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-bold uppercase focus:bg-white focus:border-indigo-500 focus:outline-hidden font-mono text-[16px] sm:text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 font-sans">
                          {language === 'zh' ? '手机号码' : language === 'ms' ? 'Nombor Telefon' : 'WhatsApp Mobile'}
                        </label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. +60 16-123 4567"
                          value={memberFormPhone}
                          onChange={e => setMemberFormPhone(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 font-bold focus:bg-white focus:border-indigo-500 focus:outline-hidden text-[16px] sm:text-xs"
                        />
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-between gap-3 bg-white">
                      {activeProfile ? (
                        <button
                          type="button"
                          onClick={() => {
                            handleLogout();
                            setMemberFormName('');
                            setMemberFormUnit('');
                            setMemberFormPhone('');
                          }}
                          className="px-4 py-2 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-650 rounded-xl border border-slate-250 hover:border-red-200 font-bold text-xs cursor-pointer transition-all uppercase"
                        >
                          💔 {language === 'zh' ? '登出账户' : language === 'ms' ? 'Log Keluar' : 'Logout'}
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold italic">
                          {language === 'zh' ? '请填写上方字段以注册邻里账号。' : language === 'ms' ? 'Isi ruang di atas untuk daftar akaun.' : 'Fill fields above to create a new profile.'}
                        </span>
                      )}

                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-indigo-950 hover:bg-indigo-900 text-white rounded-xl font-bold font-sans text-xs transition-all active:scale-95 cursor-pointer uppercase shadow-xs"
                      >
                        {activeProfile
                          ? (language === 'zh' ? '✓ 保存资料修改' : language === 'ms' ? '✓ Simpan Perubahan' : '✓ Save Profile Changes')
                          : (language === 'zh' ? '✓ 注册并登入资料' : language === 'ms' ? '✓ Daftar & Log Masuk' : '✓ Register & Sign In Profile')}
                      </button>
                    </div>
                  </form>

                  {/* 🔄 DEVELOPER DEMO RESET CONTROLS */}
                  <div className="mt-6 pt-5 border-t border-slate-200/80 bg-slate-50/40 rounded-2xl p-4 text-left border border-dashed border-slate-200">
                    <h5 className="font-sans font-black text-[11px] text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                      {language === 'zh' ? '测试沙盒控制 / Sandbox Controls' : language === 'ms' ? 'Kawalan Kotak Pasir' : 'Sandbox Testing Controls'}
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-sans mb-3 font-medium">
                      {language === 'zh' 
                        ? '在多人共享测试中，数据会保存在各自浏览器中。您可以随时重置数据到默认状态，或者备份、导入您的自定义商品及拼单房间！' 
                        : language === 'ms'
                        ? 'Untuk ujian berkongsi, data disimpan di pelayar masing-masing. Anda boleh set semula seluruh data ke asal, atau eksport/import data tersendiri.'
                        : 'For shared tester validation, data is persisted locally. You can restore default values, or export / import your curated commodities and group buy rooms!'}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      <button
                        type="button"
                        onClick={handleResetEntireDatabase}
                        className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-650 hover:text-red-700 font-extrabold text-[10px] uppercase tracking-wide rounded-xl border border-red-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className="w-3 h-3 text-red-500" />
                        {language === 'zh' ? '恢复至全新默认演示状态' : language === 'ms' ? 'Set Semula Data Laluan Asal' : 'Restore Pristine Default Data'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleExportSandboxState();
                          setShowSandboxPanel(!showSandboxPanel);
                        }}
                        className="px-4 py-2 bg-indigo-50 hover:bg-indigo-150 text-indigo-700 hover:text-indigo-800 font-extrabold text-[10px] uppercase tracking-wide rounded-xl border border-indigo-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        📦 {language === 'zh' ? '备份/导出当前数据 JSON' : language === 'ms' ? 'Eksport Data JSON' : 'Export DB Data to JSON'}
                      </button>
                    </div>

                    {showSandboxPanel && (
                      <div className="space-y-3 bg-white border border-slate-200 p-3.5 rounded-xl animate-in slide-in-from-top-2 duration-200 mt-2">
                        <span className="text-[10px] font-bold text-slate-600 block uppercase">
                          {language === 'zh' ? '演示沙盒数据 JSON 传递器 / Sandbox JSON Transfer' : 'Sandbox JSON Transfer'}
                        </span>
                        
                        <p className="text-[9.5px] text-slate-400 leading-normal">
                          {language === 'zh' 
                            ? '如果您在浏览器上添加了自定义产品及拼单，点击上方“备份/导出”即可在这里获得完整的 JSON 字符串。您可以把它直接复制并在对话中发给我（AI Coding Agent），我会在代码里帮您永久固化为默认展示版本！同样地，您也可以在这里粘贴别人导出的 JSON 进行导入载入。'
                            : 'If you curated custom commodities or rooms, click "Export" to copy the JSON format. Paste the payload inside the chat to provide to the AI agent to hardcode as the permanent share template, or paste another tester payload to load it!'}
                        </p>

                        <textarea
                          rows={6}
                          value={sandboxJsonText}
                          onChange={(e) => setSandboxJsonText(e.target.value)}
                          placeholder="Paste JSON DB payload here..."
                          className="w-full text-[10px] font-mono p-2 border border-slate-250 bg-slate-50/50 rounded-xl focus:bg-white focus:outline-hidden text-slate-700 leading-normal"
                        />

                        {sandboxError && (
                          <div className="text-[10px] text-red-650 font-bold font-mono">
                            ⚠️ Error: {sandboxError}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleImportSandboxState}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wide rounded-lg cursor-pointer transition-colors"
                          >
                            📥 {language === 'zh' ? '载入/导入所填 JSON' : language === 'ms' ? 'Import Masuk' : 'Import Paste Payload'}
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                navigator.clipboard.writeText(sandboxJsonText);
                                alert(language === 'zh' ? '📋 已成功复制 JSON 至您的剪贴板！' : '📋 Copied JSON output to clipboard!');
                              } catch {
                                alert(language === 'zh' ? '请选择文本手动复制' : 'Please select and copy manually');
                              }
                            }}
                            className="px-4 py-2 bg-slate-150 hover:bg-slate-200 text-slate-700 font-extrabold text-[10px] uppercase tracking-wide rounded-lg cursor-pointer transition-colors"
                          >
                            📋 {language === 'zh' ? '一键复制至剪贴板' : 'Copy to Clipboard'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: POINT REWARDS */}
              {(!isMemberHubOpen ? homepageNeighborTab === 'rewards' : hubTab === 'rewards') && (
                <div className="space-y-6">
                  {/* Ledger Banner Pass */}
                  <div className="bg-gradient-to-br from-amber-500 via-yellow-405 to-amber-600 text-white rounded-3xl p-6 shadow-md relative overflow-hidden text-left flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-mono tracking-widest text-amber-100 font-black">
                        {language === 'zh' ? 'EH 社区回馈金币' : language === 'ms' ? 'Mata Ganjaran Komuniti EH' : 'EH Community Gold Coins'}
                      </span>
                      <h4 className="text-3xl font-black font-mono tracking-tight flex items-center gap-2">
                        <span>🪙 {statsForMyCoins.net}</span>
                        <span className="text-sm font-semibold font-sans">
                          {language === 'zh' ? '拼单金币' : language === 'ms' ? 'SYILING GANJARAN' : 'GROUP ORDER COINS'}
                        </span>
                      </h4>
                      <p className="text-xs text-amber-100 font-semibold pt-1">
                        Est. Cash Value: <strong className="font-mono bg-white/20 px-2 py-0.5 rounded-lg text-white">RM {(statsForMyCoins.net * 0.1).toFixed(2)}</strong>
                      </p>
                    </div>
                    <Gift className="w-16 h-16 text-amber-300/40 rotate-12 shrink-0" />
                  </div>

                  {/* COIN LEDGER REVOLUTION BREAKDOWN */}
                  <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-5 space-y-3.5 text-left text-xs">
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                      {language === 'zh' ? '金币出入明细账单' : language === 'ms' ? 'Penyata Syiling Ganjaran' : 'Points Balance Sheet Ledger'}
                    </h5>
                    
                    <div className="space-y-2 font-semibold">
                      <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-200">
                        <span className="text-slate-500">
                          {language === 'zh' ? '🎁 新区专属欢迎奖励金币' : language === 'ms' ? '🎁 Syiling Selamat Datang Penduduk' : '🎁 Citizen Welcome Coins'}
                        </span>
                        <span className="text-emerald-700 font-bold font-mono">
                          +10 {language === 'zh' ? '金币' : language === 'ms' ? 'Syiling' : 'Coins'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-200 font-sans">
                        <span className="text-slate-500">
                          {language === 'zh' ? '👥 推荐邻近住户下单分红 (消费 RM 2 = 1 金币)' : language === 'ms' ? '👥 Dividen Rujukan Jiran (Belanja RM 2 = 1 Syiling)' : '👥 Jiran Referrals Spend Dividend (RM 2 spend = 1 coin)'}
                        </span>
                        <span className="text-emerald-700 font-bold font-mono">
                          +{statsForMyCoins.earned} {language === 'zh' ? '金币' : language === 'ms' ? 'Syiling' : 'Coins'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-200 font-sans">
                        <span className="text-slate-500">
                          {language === 'zh' ? '🛒 结账抵扣账单消费' : language === 'ms' ? '🛒 Diskaun Semasa Checkout' : '🛒 Applied for Bill Offsets'}
                        </span>
                        <span className="text-red-700 font-bold font-mono">
                          -{statsForMyCoins.spent} {language === 'zh' ? '金币' : language === 'ms' ? 'Syiling' : 'Coins'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2.5 pt-3.5 text-slate-800 text-sm">
                        <span className="font-black">
                          {language === 'zh' ? '可用钱包净余币' : language === 'ms' ? 'Baki Syiling Bersih' : 'Net Wallet Coins'}
                        </span>
                        <span className="font-black font-mono text-amber-700">🪙 {statsForMyCoins.net} {language === 'zh' ? '个' : language === 'ms' ? 'Syiling' : 'Coins'}</span>
                      </div>
                    </div>
                  </div>

                  {/* REFERRAL INFORMATION BOARD */}
                  <div className="bg-indigo-50/50 border border-indigo-150 p-5 rounded-2xl text-left text-xs space-y-3 font-sans">
                    <h5 className="font-sans font-black text-indigo-950 flex items-center gap-1.5 leading-none">
                      <Users className="w-4.5 h-4.5 text-indigo-600" />
                      {language === 'zh' ? '社区分享推荐说明：邀您身边的邻居！' : language === 'ms' ? 'Program Rujukan Komuniti: Jemput Jiran!' : 'Community Referral Rule: Invite Your Jirans!'}
                    </h5>
                    <p className="text-slate-600 leading-relaxed text-[11px] font-sans">
                      {language === 'zh'
                        ? `复制您下方的专属推荐链接发送到小区的微信/WhatsApp邻里群中。当其他邻居在拼单结账时，填写了您的房号（${activeProfileUnit ? activeProfileUnit : 'Block-XX-YY'}）作为推荐人，他们成功订单确认后，您将获得消费 RM 2.00 = 1 拼单金币的反哺分红奖励，不设上限！`
                        : language === 'ms'
                        ? `Berkongsi pautan rujukan ke dalam kumpulan komuniti jiran anda. Apabila mereka menempah barangan dan mengisi No Unit anda (${activeProfileUnit ? activeProfileUnit : 'Block-XX-YY'}) sebagai perujuk, anda akan menerima ganjaran syiling.`
                        : `Share your referral code/link to neighbor group chats. Each time another neighbor checks out in any pool and specifies your Unit Number (${activeProfileUnit ? activeProfileUnit : 'Block-XX-YY'}) as their referrer, you earn 1 Group Buy Coin for every RM 2.00 they spend in cash once their order is approved! No limits!`}
                    </p>

                    <div className="pt-2 font-sans">
                      <label className="text-[10px] font-black text-indigo-805 block mb-1">
                        {language === 'zh' ? '您的专属分享推荐链接：' : language === 'ms' ? 'Pautan Rujukan Kongsi Anda:' : 'Your Referral Campaign Link:'}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={activeProfileUnit ? `${window.location.origin}/?ref=${encodeURIComponent(activeProfileUnit.trim().toUpperCase())}` : language === 'zh' ? '请先注册或登入房号激活您的专属链接' : language === 'ms' ? 'Sila daftar/log masuk dahuu untuk jana pautan' : 'Please login/sign in first to unlock your referral link.'}
                          className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-[10.5px] font-mono text-indigo-900 focus:outline-hidden leading-tight font-black"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!activeProfileUnit) {
                              alert(language === 'zh' ? "请先在第一页输入/注册房号信息！" : "Please sign in or create a profile first!");
                              return;
                            }
                            const refLink = `${window.location.origin}/?ref=${encodeURIComponent(activeProfileUnit.trim().toUpperCase())}`;
                            navigator.clipboard.writeText(refLink);
                            setLobbyShareCopied(true);
                            setTimeout(() => setLobbyShareCopied(false), 2000);
                          }}
                          className="px-4 py-2 bg-indigo-950 hover:bg-indigo-900 text-white rounded-xl font-bold cursor-pointer transition-all text-xs shrink-0"
                        >
                          {lobbyShareCopied ? (language === 'zh' ? '已复制!' : 'Copied!') : (language === 'zh' ? '复制链接' : 'Copy Link')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SHOPPING HISTORY */}
              {(!isMemberHubOpen ? homepageNeighborTab === 'history' : hubTab === 'history') && (
                <div className="space-y-4">
                  {!activeProfileUnit ? (
                    <div className="border-2 border-dashed border-slate-200 bg-slate-50 rounded-2xl p-8 py-10 text-center text-slate-400 space-y-2">
                      <p className="text-xs font-bold font-sans">
                        {language === 'zh' ? '当前居民会话为匿名状态' : language === 'ms' ? 'Sesi Tanpa Akaun' : 'Resident Session is Anonymous'}
                      </p>
                      <p className="text-[10px] text-slate-450 leading-relaxed max-w-sm mx-auto">
                        {language === 'zh'
                          ? '请点击上方或切换至“登录/修改”选项输入您的房号，以便即时加载和匹配您的历史拼单订单与积分余额！'
                          : language === 'ms'
                          ? 'Sila daftar/log masuk dahuu pada Tab Profil untuk memantau sejarah pembelian anda.'
                          : 'Please switch to the Profile Info tab to login/verify, bringing up your historical order list and points statements!'}
                      </p>
                    </div>
                  ) : myOrdersHistory.length === 0 ? (
                    <div className="border-2 border-dashed border-slate-200 bg-slate-50 rounded-2xl p-8 py-12 text-center text-slate-400 space-y-3">
                      <p className="text-xs font-bold text-slate-500">
                        {language === 'zh' ? '暂无任何拼单认购记录' : language === 'ms' ? 'Tiada Rekod Pembelian Dijumpai' : 'No Purchase Records Found'}
                      </p>
                      <p className="text-[10px] text-slate-450 leading-relaxed max-w-sm mx-auto font-sans">
                        {language === 'zh'
                          ? `房号 ${activeProfileUnit} 还没有提交过拼单哦。欢迎去“购单大厅”挑选优质鸡蛋、牛奶和日常杂货，下单之后就能在这里看到啦！`
                          : language === 'ms'
                          ? `Jiran dari unit ${activeProfileUnit} belum menghantar tempahan kumpulan lagi. Jom singgah ke Lobi Group Buy untuk pilih telur, susu atau barang runcit menarik!`
                          : `A neighbor from ${activeProfileUnit} has not submitted any orders yet. Head over to the Group Buy Lobby, pick some premium eggs, milk or grocery items to see your orders here!`}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 px-0.5">
                      {/* Interactive sorting selector */}
                      <div className="flex items-center justify-between bg-slate-50 border border-slate-150 px-3.5 py-2 rounded-xl text-[11px] font-sans">
                        <span className="text-slate-500 font-bold">
                          💼 {language === 'zh' ? `共收集 ${myOrdersHistory.length} 笔历史认购` : language === 'ms' ? `Jumlah ${myOrdersHistory.length} pesanan` : `Total ${myOrdersHistory.length} orders`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 font-medium text-[10px] uppercase font-bold">{language === 'zh' ? '排序:' : 'Sort:'}</span>
                          <select
                            value={buyerHistorySortOrder}
                            onChange={(e) => setBuyerHistorySortOrder(e.target.value as 'newest' | 'oldest')}
                            className="bg-white border border-slate-200 text-[10.5px] rounded-md py-0.5 px-1.5 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 font-extrabold text-slate-700 outline-hidden cursor-pointer"
                          >
                            <option value="newest">{language === 'zh' ? '🕒 最新优先' : '🕒 Newest First'}</option>
                            <option value="oldest">{language === 'zh' ? '⏳ 最旧优先' : '⏳ Oldest First'}</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-3.5 text-left text-xs max-h-96 overflow-y-auto pr-1">
                        {myOrdersHistory.map((order, idx) => {
                          const dateStr = order.submittedAt 
                            ? new Date(order.submittedAt).toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                            : 'Awaiting submission';
                          
                          return (
                            <div 
                              key={idx}
                              className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs space-y-3 hover:border-indigo-100 transition-all text-slate-700 font-sans"
                            >
                              <div className="flex items-start justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-100 font-sans">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">{order.roomEmoji || '🥬'}</span>
                                  <div>
                                    <h6 className="font-bold text-slate-800 text-[11px] uppercase tracking-wide leading-none">{order.roomTitle}</h6>
                                    <span className="text-[9px] text-slate-400 font-mono mt-1 block">
                                      {language === 'zh' ? '下单时间: ' : language === 'ms' ? 'Masa Tempah: ' : 'Date check: '} {dateStr}
                                    </span>
                                  </div>
                                </div>
                                
                                <div>
                                  {order.paymentStatus === 'approved' && (
                                    <span className="bg-emerald-50 text-emerald-800 font-bold text-[9px] border border-emerald-250 px-2.5 py-1 rounded-full uppercase font-sans">
                                      ✓ {language === 'zh' ? '已收讫确认' : language === 'ms' ? 'Disahkan' : 'Approved'}
                                    </span>
                                  )}
                                  {order.paymentStatus === 'paid_submitted' && (
                                    <span className="bg-amber-50 text-amber-850 font-bold text-[9px] border border-amber-250 px-2.5 py-1 rounded-full uppercase font-sans">
                                      ⏳ {language === 'zh' ? '待审核对账' : language === 'ms' ? 'Menunggu Pengesahan' : 'Verification Pending'}
                                    </span>
                                  )}
                                  {order.paymentStatus === 'pending_payment' && (
                                    <span className="bg-blue-50 text-blue-800 font-bold text-[9px] border border-blue-250 px-2.5 py-1 rounded-full uppercase shrink-0 font-sans">
                                      💳 {language === 'zh' ? '未上传凭证/未付' : language === 'ms' ? 'Belum Bayar' : 'Unpaid'}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Ordered items listing - FIXED UNIT PRICE DISPLAYS */}
                              <div className="space-y-1.5 font-sans text-[11.5px] pl-1.5 border-l-2 border-slate-100">
                                {order.items.map((item, idy) => {
                                  const singlePrice = item.unitPrice || 0;
                                  return (
                                    <div key={idy} className="flex justify-between items-start gap-4 py-0.5">
                                      <span className="text-slate-700 font-semibold break-words whitespace-normal leading-normal flex-1">
                                        {item.productName}{' '}
                                        <span className="text-slate-400 text-[10px] font-mono ml-1 font-bold">
                                          (RM {singlePrice.toFixed(2)}/unit × {item.quantity})
                                        </span>
                                      </span>
                                      <span className="font-mono text-slate-500 shrink-0 font-bold">RM {(singlePrice * item.quantity).toFixed(2)}</span>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Footer stats */}
                              <div className="flex justify-between items-center pt-2 text-[10.5px] font-sans">
                                <div>
                                  {order.coinsUsed && order.coinsUsed > 0 ? (
                                    <p className="text-indigo-600 font-semibold mb-0.5">
                                      {language === 'zh'
                                        ? `扣减金币抵现：🪙 ${order.coinsUsed} 个 (RM -${(order.coinsUsed * 0.1).toFixed(2)})`
                                        : language === 'ms'
                                        ? `Tebas syiling ganjaran: 🪙 ${order.coinsUsed} (RM -${(order.coinsUsed * 0.1).toFixed(2)})`
                                        : `Applied 🪙 ${order.coinsUsed} coins offset (RM -${(order.coinsUsed * 0.1).toFixed(2)})`}
                                    </p>
                                  ) : null}
                                </div>
                                <div className="text-right">
                                  <span className="text-slate-400 font-medium">{language === 'zh' ? '应付金额: ' : language === 'ms' ? 'Amaun Perlu Bayar: ' : 'Payable: '} </span>
                                  <strong className="font-mono text-slate-800 text-xs font-black font-sans">RM {order.totalPayable.toFixed(2)}</strong>
                                </div>
                              </div>

                              {/* 🎁 Package Collection Control & Receipt details */}
                              <div className="mt-2 text-[11px] pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                                {(() => {
                                  const roomObj = rooms.find(r => r.id === order.roomId);
                                  const roomStatus = roomObj?.settings?.status || 'gathering';
                                  const isArrivedOrCompleted = roomStatus === 'arrived' || roomStatus === 'completed';

                                  if (isArrivedOrCompleted) {
                                    if (order.collected) {
                                      return (
                                        <div className="flex items-center gap-1 text-emerald-800 font-black">
                                          <span className="text-emerald-600">✓</span>
                                          <span>{language === 'zh' ? '自提已签收' : language === 'ms' ? 'Selesai Diambil' : 'Item Collected'}</span>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              handleToggleOrderCollected(order.roomId, order.id, false);
                                            }}
                                            className="text-slate-400 hover:text-rose-600 font-black underline cursor-pointer text-[9.5px] ml-1.5 border-none bg-transparent"
                                            title="Undo item collection check"
                                          >
                                            [{language === 'zh' ? '撤销' : 'Undo'}]
                                          </button>
                                        </div>
                                      );
                                    } else {
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            handleToggleOrderCollected(order.roomId, order.id, true);
                                          }}
                                          className="py-1 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-850 hover:text-amber-900 border border-amber-250 rounded-lg font-black text-[9.5px] cursor-pointer active:scale-95 transition-all animate-pulse"
                                        >
                                          🎁 {language === 'zh' ? '物品已领，扫码付款 (Dah Ambil & Bayar)' : language === 'ms' ? 'Sahkan Dah Ambil & Bayar' : 'Confirm Collected & Pay'}
                                        </button>
                                      );
                                    }
                                  } else {
                                    return (
                                      <div className="flex items-center gap-1 text-indigo-800 font-extrabold bg-indigo-50/60 border border-indigo-100 px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-tight">
                                        <span>⏳ {
                                          roomStatus === 'gathering' ? (language === 'zh' ? '拼单中 (Gathering)' : 'Gathering...') :
                                          roomStatus === 'ordered' ? (language === 'zh' ? '已向厂商订货 (Ordered)' : 'Ordered') :
                                          (language === 'zh' ? '配送中 (Delivering)' : 'Delivering...')
                                        }</span>
                                      </div>
                                    );
                                  }
                                })()}

                                <div className="flex gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setViewingReceiptOrder(order)}
                                    className="py-1 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-850 font-black text-[9.5px] rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                                  >
                                    🧾 {language === 'zh' ? '账单明细' : language === 'ms' ? 'Butiran Resit' : 'Receipt Details'}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const roomObj = rooms.find(r => r.id === order.roomId);
                                      if (!roomObj || roomObj.deletedAt) {
                                        setNonExistentRoomAlert({ roomTitle: order.roomTitle || 'Group Buy' });
                                        return;
                                      }
                                      // Active Room - transition
                                      setSelectedRoomId(order.roomId);
                                      setSelectedSimulatedOrderId(order.id);
                                      setIsMemberHubOpen(false);
                                      setHomepageNeighborTab('campaigns'); // Jumps directly is campaign view of neighbor tab
                                    }}
                                    className="group inline-flex items-center gap-1 py-1 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-black text-[9.5px] rounded-lg border border-slate-200 cursor-pointer"
                                  >
                                    <span>{language === 'zh' ? '进入房内' : language === 'ms' ? 'Masuk Kempen' : 'Go to Room'}</span>
                                    <ArrowRight className="w-2.5 h-2.5 transition-transform group-hover:translate-x-0.5 text-slate-500" />
                                  </button>
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: BUYER GUIDELINES & PLATFORM RULES */}
              {(!isMemberHubOpen ? homepageNeighborTab === 'guidelines' : hubTab === 'guidelines') && (
                <div className="space-y-5 text-left animate-in fade-in duration-200 font-sans">
                  {/* Visual Intro Banner */}
                  <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-4.5 space-y-1">
                    <span className="text-[9.5px] font-black uppercase text-emerald-800 tracking-wider bg-emerald-100 px-2 py-0.5 rounded font-sans inline-block">
                      {language === 'zh' ? '邻里小契约与下单须知' : language === 'ms' ? 'Info Santai & Panduan Jiran' : 'About Our Group Buy Orders'}
                    </span>
                    <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm">
                      {language === 'zh' ? 'Block B 邻居团购有爱小约定' : language === 'ms' ? 'Koleksi Panduan Kempen Jiran Blok B' : 'Block B Neighbor Group Buy Guidelines'}
                    </h4>
                    <p className="text-[10.5px] text-slate-550 leading-relaxed">
                      {language === 'zh'
                        ? '这是一份为了让大家省钱更省心的小约定。下单前抽空看一眼，我们一起打造一个超级有温度、买得便宜又放心的邻里环境吧！'
                        : language === 'ms'
                        ? 'Ini adalah panduan mesra jiran tetangga bagi memudahkan urusan group buy kita. Jom baca sekejap supaya urusan pembahagian barang berjalan lancar!'
                        : 'These are friendly neighborhood guidelines to make our combined bulk orders successful, keeping things smooth and letting all of us enjoy bulk prices together!'}
                    </p>
                  </div>

                  {/* Rules Bento Grid / List */}
                  <div className="space-y-4">
                    {/* Rule 1: Pay After Pickup */}
                    <div className="bg-white border border-slate-150 rounded-2xl p-4 space-y-2 hover:shadow-xs transition-all">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">🧺</span>
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs sm:text-xs tracking-tight uppercase">
                            {language === 'zh' ? '1. 推荐“拿了货回来核对无误，再付款”' : language === 'ms' ? '1. Jom Ambil Barang Dulu, Baru Bayar' : '1. Try This: "Check Items First, Pay Later"'}
                          </h5>
                          <p className="text-[9.5px] text-emerald-700 font-bold uppercase tracking-wider font-sans">
                            {language === 'zh' ? '省去退款麻烦 • 咱们互相信任' : language === 'ms' ? 'Elak Pening Kepala Urus Refund' : 'Based on Neighborly Trust'}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-550 leading-relaxed pl-8 text-slate-500 font-sans">
                        {language === 'zh'
                          ? '因为我们团购的鸡蛋、牛奶和日常杂货都是新鲜或者直接批发的，偶尔会遇到厂家临时缺货、或者有些货在运送路上有损坏的情况。为了不让大伙麻烦地去对账退币，我们推荐最轻松的玩法：“自取货品核对好，没问题了再付款”！省心又简单。'
                          : language === 'ms'
                          ? 'Oleh kerana barangan group buy kita seperti telur, susu segar dan barangan runcit dibeli terus daripada pemborong, kadang-kadang ada stok yang tak cukup atau rosak semasa hantar. Nak elak jiran-jiran pening kepala uruskan refund, jom buat cara santai: jiran-jiran hanya perlu "ambil barang dahulu, check okay, baru bayar" secara online/TNG. Sungguh senang!'
                          : 'Because our egg flats, milk bottles, and dry groceries are sourced directly from bulk suppliers, we occasionally run into shortfalls or minor damages during delivery. To save you and the host the headache of online refund tracking, we highly recommend: simply collect and confirm your items first, then pay immediately via TNG/online transfer. Simple and clean!'}
                      </p>
                    </div>

                    {/* Rule 2: 1-to-1 satisfaction on spoiled items */}
                    <div className="bg-white border border-slate-150 rounded-2xl p-4 space-y-2 hover:shadow-xs transition-all">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">🥛</span>
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs sm:text-xs tracking-tight uppercase">
                            {language === 'zh' ? '2. 磕碰损坏不用担心：一赔一货、或全额退款' : language === 'ms' ? '2. Ada Telur Pecah / Susu Leaking? Kami Tanggung 100%' : '2. Broken or Leaking? 100% Refund or Replacement'}
                          </h5>
                          <p className="text-[9.5px] text-indigo-700 font-bold uppercase tracking-wider font-sans">
                            {language === 'zh' ? '针对牛奶、鸡蛋等易碎易坏饮品' : language === 'ms' ? 'Gantian Mudah Telur Pecah & Susu Bocor' : 'For Fragile Orders Like Milk & Eggs'}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-550 leading-relaxed pl-8 text-slate-500 font-sans">
                        {language === 'zh'
                          ? '买牛奶最怕漏了，买鸡蛋最怕磕碰破损。在这里邻居们不需要操心这个！如果拿回家发现牛奶包装漏液、鸡蛋磕破了，或者是食品本身变质，直接拍照跟团长说一声。我们 100% 负责——可以换一盒好的给你，或者直接退对应的钱，绝对不会让热心支持的孩子或邻居吃亏！'
                          : language === 'ms'
                          ? 'Beli susu takut bocor, beli telur pula takut pecah. Jangan bimbang! Sekiranya ada telur pecah atau kotak susu leaking bila jiran-jiran periksa, beritahu saja kepada kami. Kami jamin 100% akan ganti baru (1-to-1) atau terus bagi refund penuh untuk barang tersebut. Jiran gembira, kami pun tenang!'
                          : 'Buying milk and eggs can sometimes lead to cracks and leaks. No stress! If you find any leaking cartons of milk or broken eggs when sorting your order, just ping us. We will back you up 100% by replacing them 1-for-1 or issuing a direct refund for those items. We look out for one another!'}
                      </p>
                    </div>

                    {/* Rule 3: Split arrival time from multiple suppliers */}
                    <div className="bg-white border border-slate-150 rounded-2xl p-4 space-y-2 hover:shadow-xs transition-all">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">🚛</span>
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs sm:text-xs tracking-tight uppercase">
                            {language === 'zh' ? '3. 为什么同一场活动里到货时间可能不一样？' : language === 'ms' ? '3. Lori Hantar Barang Mungkin Sampai Berasingan' : '3. Why Do Some Items Arrive at Different Times?'}
                          </h5>
                          <p className="text-[9.5px] text-amber-700 font-bold uppercase tracking-wider font-sans">
                            {language === 'zh' ? '好货来自不同的批发商 • 我们分批通知大家' : language === 'ms' ? 'Barangan Runcit Dari Pemborong Berbeza' : 'Bulk Wholesalers Coordinate Separate Logistics'}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-550 leading-relaxed pl-8 text-slate-500 font-sans">
                        {language === 'zh'
                          ? '虽然大伙是在同一个团购活动里下单，但是牛奶、鸡蛋或者是杂货其实是来自各自不同的批发商和供货大户。所以有可能送牛奶的货车早就到了，而送另外一些杂货的车下午才到。只要有一家好货到场，团长就会在“动态日志”发通知，大家跟着进度来下楼拿就行啦，不用一口气傻傻傻等哦！'
                          : language === 'ms'
                          ? 'Kadang-kala barangan yang kita pesan macam susu segar, telur dan barangan runcit datang daripada pemborong atau pembekal yang berbeza-beza. Jadi, lori dihantar pada waktu berlainan. Ada yang sampai pagi, ada yang petang baru sampai. Jangan risau, bila lori baru sampai saja, kami akan terus tulis status baru dalam log aktiviti supaya jiran-jiran boleh tahu langsung!'
                          : 'Even though we buy everything in the same group buy, items like fresh milk, egg flats, and groceries are dispatched by different wholesale distributors. Therefore, some trucks might land early in the morning, while others roll in after lunch. Check our "Activity Logs" for live updates so you can pick up fresh batches as they arrive!'}
                      </p>
                    </div>

                    {/* Rule 4: Self collection at Tower A */}
                    <div className="bg-white border border-slate-150 rounded-2xl p-4 space-y-2 hover:shadow-xs transition-all">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">🏢</span>
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs sm:text-xs tracking-tight uppercase">
                            {language === 'zh' ? '4. 拿货小默契：请到 Tower A 自提点自取' : language === 'ms' ? '4. Ambil Sendiri di Kawasan Tower A Sahaja Ya' : '4. Our Pickup Agreement: Self-Collect at Tower A'}
                          </h5>
                          <p className="text-[9.5px] text-red-700 font-bold uppercase tracking-wider font-sans">
                            {language === 'zh' ? '邻里拼团互相帮忙 • 咱们没有雇人送货上门哦' : language === 'ms' ? 'Group Buy Suka-Sama-Suka • Tiada Runner Hantar Pintu ke Pintu' : 'An Informal Neighborhood Initiative • No Door-to-Door Delivery Staf'}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-550 leading-relaxed pl-8 text-slate-500 font-sans">
                        {language === 'zh'
                          ? '我们这片拼单完全是大家自发组织的邻里拼团，想要一起拿划算的批发价，并不是开超市或做生意的商家。因为团长和热心邻居平时也都要上班，分货理货工作已经非常多，真的没办法在下班后再挨家挨户、或者跑到每一栋大楼（比如 Tower B/C/D）逐层送肉送蛋上楼。所以大家说好啦，所有货品统一在 Tower A 固定的自提区域自取。感谢邻居们的大度理解，邻里互相照顾最棒了！'
                          : language === 'ms'
                          ? 'Group buy kita ini berkonsepkan tolong-menolong sesama jiran tetangga sahaja demi mendapatkan harga borong yang murah, bukannya kedai runcit komersial. Memandangkan tiada staf khas atau runner penghantaran, wakil jiran atau admin tak menang tangan nak hantar ke setiap tower (Tower B, C atau D) atau setiap tangga rumah. Semua pengambilan dibuat secara santai di stesen khas Tower A sahaja. Terima kasih banyak atas kemesraan dan pemikiran terbuka jiran-jiran!'
                          : 'We coordinate this group buy purely as an informal neighborhood bulk purchase to enjoy sweet wholesale prices together, not as a commercial supermarket. Since the campaign organizer and helpers are just our regular neighbors volunteering their free time (and have full-time jobs too!), we unfortunately cannot deliver door-to-door or drop off items tower-by-tower (to Tower B, C, or D). Let\'s keep our sweet agreement: everyone self-collects their orders at the designated station inside **Tower A**. We deeply appreciate your warm support and neighborhood spirit!'}
                      </p>
                    </div>
                  </div>

                  {/* Trust Footer line */}
                  <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-4 text-center">
                    <p className="text-[11px] font-bold text-slate-500 font-mono">
                      🤝 {language === 'zh' ? '邻里开心买，诚实交易多。感谢大家一起让 Block B 越来越温暖！' : language === 'ms' ? 'Beli-belah dengan ceria. Terima kasih atas sokongan jiran Block B!' : 'Neighbors helping neighbors. Thank you for making Block B a wonderful home!'}
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Footer banner */}
            <div className="bg-slate-50 border-t border-slate-200/80 px-6 py-4.5 text-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsMemberHubOpen(false);
                  setHomepageNeighborTab('campaigns');
                }}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-bold text-xs cursor-pointer active:scale-95 transition-all text-center uppercase shadow-xs border-none"
              >
                Close Window (关闭窗口)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 🗳️ INTERACTIVE CAMPAIGN MODE SELECTOR MODAL PARENT CONTAINER */}
      {showModeSelector && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-205 rounded-[2.5rem] max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowModeSelector(false)}
              className="absolute right-6 top-6 text-slate-400 hover:text-slate-600 font-black cursor-pointer text-xs p-1"
            >
              ✕ Close
            </button>
            
            <div className="text-center space-y-2">
              <span className="text-4xl block">🗳️</span>
              <h3 className="font-sans font-black text-slate-800 text-sm uppercase tracking-wide font-sans">
                {language === 'zh' ? '请选择拼单优惠里程碑规则' : language === 'ms' ? 'Pilih Mod Kempen Kumpulan' : 'Select Group Buy Campaign Mode'}
              </h3>
              <p className="text-[10.5px] text-slate-400 font-sans">
                {language === 'zh'
                  ? '决定本次新拼单活动的阶梯降价优惠是按【商品订购数量】还是【全员消费总额】进行触发累计。'
                  : language === 'ms'
                  ? 'Pilih bagaimana diskaun kumpulan akan dikira untuk kempen baru ini.'
                  : 'Choose how neighborhood discount milestones will be computed for this new campaign.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option A: By Items */}
              <button
                type="button"
                onClick={() => {
                  setNewRoomCampaignMode('by_item');
                  setNewRoomDiscountTiers(INITIAL_DISCOUNT_TIERS);
                  setShowModeSelector(false);
                  setShowCreateForm(true);
                  setHomepageLeaderTab('campaigns');
                }}
                className="group flex flex-col p-5 bg-slate-50 hover:bg-emerald-50 border border-slate-200/60 hover:border-emerald-300 rounded-[1.8rem] text-left transition-all cursor-pointer hover:shadow-md font-sans"
              >
                <div className="w-10 h-10 bg-emerald-100 group-hover:bg-emerald-200 rounded-xl flex items-center justify-center text-lg mb-4 transition-colors">
                  📦
                </div>
                <h4 className="font-sans font-black text-slate-850 text-xs uppercase tracking-wider group-hover:text-emerald-900 transition-colors font-sans">
                  {language === 'zh' ? '按单品订购数累计' : language === 'ms' ? 'Kuantiti Produk' : 'Based on Product Qty'}
                </h4>
                <span className="text-[10px] text-emerald-700 font-extrabold mt-0.5">
                  {language === 'zh' ? '单品采购降价 (默认)' : language === 'ms' ? 'Diskaun Item (Lalai)' : 'Item-based (Default)'}
                </span>
                <p className="text-[9.5px] text-slate-450 mt-2 leading-relaxed font-sans">
                  {language === 'zh'
                    ? '根据单品累计认购件数提升触发对应降价（例如累计蔬菜达 10 件、35 件等）。特别适合专门的农场蔬果。'
                    : language === 'ms'
                    ? 'Harga turun mengikut bilangan unit item dipesan (cth. 10 item, 35 item).'
                    : 'Price drops as total pooled item counts grow (e.g. 10 items, 35 items). Best for specialized fresh supplies.'}
                </p>
              </button>

              {/* Option B: By Amount */}
              <button
                type="button"
                onClick={() => {
                  setNewRoomCampaignMode('by_amount');
                  setNewRoomDiscountTiers([
                    { id: 't0', label: 'Base Price', requiredQuantity: 0, discountPercent: 0 },
                    { id: 't1', label: 'Silver Level', requiredQuantity: 150, discountPercent: 5 },
                    { id: 't2', label: 'Gold Level', requiredQuantity: 250, discountPercent: 10 },
                    { id: 't3', label: 'Diamond Group', requiredQuantity: 400, discountPercent: 15 }
                  ]);
                  setShowModeSelector(false);
                  setShowCreateForm(true);
                  setHomepageLeaderTab('campaigns');
                }}
                className="group flex flex-col p-5 bg-slate-50 hover:bg-teal-50 border border-slate-200/60 hover:border-teal-300 rounded-[1.8rem] text-left transition-all cursor-pointer hover:shadow-md font-sans"
              >
                <div className="w-10 h-10 bg-teal-100 group-hover:bg-teal-200 rounded-xl flex items-center justify-center text-lg mb-4 transition-colors">
                  💰
                </div>
                <h4 className="font-sans font-black text-slate-850 text-xs uppercase tracking-wider group-hover:text-teal-950 transition-colors font-sans">
                  {language === 'zh' ? '按全团认购总额累计' : language === 'ms' ? 'Jumlah Pesanan Kasar' : 'Based on Total Amount'}
                </h4>
                <span className="text-[10px] text-teal-705 font-extrabold mt-0.5">
                  {language === 'zh' ? '全场统一折扣折减' : language === 'ms' ? 'Diskaun Wang Am' : 'Global amount-based'}
                </span>
                <p className="text-[9.5px] text-slate-455 mt-2 leading-relaxed font-sans">
                  {language === 'zh'
                    ? '整个团队的成员下单支付总额达标时解锁全团账单最终折扣优惠（例如总共达 RM150/RM250）。适合百货目录。'
                    : language === 'ms'
                    ? 'Diskaun am diaktifkan apabila jumlah terkumpul nilai wang dicapai (cth. RM150/RM250).'
                    : 'Global price drops once combined order purchase value reaches RM goals (e.g. RM150/RM250). Ideal for varied catalogs.'}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⚠️ CUSTOM DELETE CAMPAIGN CONFIRMATION MODAL */}
      {deletingRoomId && (() => {
        const targetRoom = rooms.find(r => r.id === deletingRoomId);
        const roomTitle = targetRoom ? targetRoom.title : 'this campaign';
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white border border-slate-205 rounded-[2.5rem] max-w-sm w-full p-6 sm:p-8 space-y-6 shadow-2xl text-center">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center text-2xl mx-auto text-red-600">
                ⚠️
              </div>
              <div className="space-y-2">
                <h3 className="font-sans font-black text-slate-800 text-sm uppercase tracking-wider">
                  Delete Campaign? (彻底删除拼团)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Are you sure you want to permanently delete <strong className="text-slate-800 font-extrabold">"{roomTitle}"</strong>? All orders inside will be removed.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeletingRoomId(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border-none"
                >
                  Cancel (取消)
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmDeleteRoom(deletingRoomId)}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-black text-xs uppercase tracking-wider transition-all cursor-pointer border-none shadow-md"
                >
                  Delete (确认删除)
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 🗳️ INTERACTIVE CAMPAIGN MODE SELECTOR MODAL */}
      {showModeSelector && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-205 rounded-[2.5rem] max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowModeSelector(false)}
              className="absolute right-6 top-6 text-slate-400 hover:text-slate-600 font-black cursor-pointer text-xs p-1"
            >
              ✕ Close
            </button>
            
            <div className="text-center space-y-2">
              <span className="text-4xl block">🗳️</span>
              <h3 className="font-sans font-black text-slate-800 text-sm uppercase tracking-wide font-sans">
                {language === 'zh' ? '请选择拼单优惠里程碑规则' : language === 'ms' ? 'Pilih Mod Kempen Kumpulan' : 'Select Group Buy Campaign Mode'}
              </h3>
              <p className="text-[10.5px] text-slate-400 font-sans">
                {language === 'zh'
                  ? '决定本次新拼单活动的阶梯降价优惠是按【商品订购数量】还是【全员消费总额】进行触发累计。'
                  : language === 'ms'
                  ? 'Pilih bagaimana diskaun kumpulan akan dikira untuk kempen baru ini.'
                  : 'Choose how neighborhood discount milestones will be computed for this new campaign.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option A: By Items */}
              <button
                type="button"
                onClick={() => {
                  setNewRoomCampaignMode('by_item');
                  setNewRoomDiscountTiers(INITIAL_DISCOUNT_TIERS);
                  setShowModeSelector(false);
                  setShowCreateForm(true);
                  setHomepageLeaderTab('campaigns');
                }}
                className="group flex flex-col p-5 bg-slate-50 hover:bg-emerald-50 border border-slate-200/60 hover:border-emerald-300 rounded-[1.8rem] text-left transition-all cursor-pointer hover:shadow-md font-sans"
              >
                <div className="w-10 h-10 bg-emerald-100 group-hover:bg-emerald-200 rounded-xl flex items-center justify-center text-lg mb-4 transition-colors">
                  📦
                </div>
                <h4 className="font-sans font-black text-slate-850 text-xs uppercase tracking-wider group-hover:text-emerald-900 transition-colors font-sans">
                  {language === 'zh' ? '按单品订购数累计' : language === 'ms' ? 'Kuantiti Produk' : 'Based on Product Qty'}
                </h4>
                <span className="text-[10px] text-emerald-700 font-extrabold mt-0.5">
                  {language === 'zh' ? '单品采购降价 (默认)' : language === 'ms' ? 'Diskaun Item (Lalai)' : 'Item-based (Default)'}
                </span>
                <p className="text-[9.5px] text-slate-450 mt-2 leading-relaxed font-sans">
                  {language === 'zh'
                    ? '根据单品累计认购件数提升触发对应降价（例如累计蔬菜达 10 件、35 件等）。特别适合专门的农场蔬果。'
                    : language === 'ms'
                    ? 'Harga turun mengikut bilangan unit item dipesan (cth. 10 item, 35 item).'
                    : 'Price drops as total pooled item counts grow (e.g. 10 items, 35 items). Best for specialized fresh supplies.'}
                </p>
              </button>

              {/* Option B: By Amount */}
              <button
                type="button"
                onClick={() => {
                  setNewRoomCampaignMode('by_amount');
                  setNewRoomDiscountTiers([
                    { id: 't0', label: 'Base Price', requiredQuantity: 0, discountPercent: 0 },
                    { id: 't1', label: 'Silver Level', requiredQuantity: 150, discountPercent: 5 },
                    { id: 't2', label: 'Gold Level', requiredQuantity: 250, discountPercent: 10 },
                    { id: 't3', label: 'Diamond Group', requiredQuantity: 400, discountPercent: 15 }
                  ]);
                  setShowModeSelector(false);
                  setShowCreateForm(true);
                  setHomepageLeaderTab('campaigns');
                }}
                className="group flex flex-col p-5 bg-slate-50 hover:bg-teal-50 border border-slate-200/60 hover:border-teal-300 rounded-[1.8rem] text-left transition-all cursor-pointer hover:shadow-md font-sans"
              >
                <div className="w-10 h-10 bg-teal-100 group-hover:bg-teal-200 rounded-xl flex items-center justify-center text-lg mb-4 transition-colors">
                  💰
                </div>
                <h4 className="font-sans font-black text-slate-850 text-xs uppercase tracking-wider group-hover:text-teal-900 transition-colors font-sans">
                  {language === 'zh' ? '按全团认购总额累计' : language === 'ms' ? 'Jumlah Pesanan Kasar' : 'Based on Total Amount'}
                </h4>
                <span className="text-[10px] text-teal-700 font-extrabold mt-0.5">
                  {language === 'zh' ? '全场统一折扣折减' : language === 'ms' ? 'Diskaun Wang Am' : 'Global amount-based'}
                </span>
                <p className="text-[9.5px] text-slate-450 mt-2 leading-relaxed font-sans">
                  {language === 'zh'
                    ? '整个团队的成员下单支付总额达标时解锁全团账单最终折扣优惠（例如总共达 RM150/RM250）。适合百货目录。'
                    : language === 'ms'
                    ? 'Diskaun am diaktifkan apabila jumlah terkumpul nilai wang dicapai (cth. RM150/RM250).'
                    : 'Global price drops once combined order purchase value reaches RM goals (e.g. RM150/RM250). Ideal for varied catalogs.'}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⚠️ ROOM NO LONGER EXISTS ALERT MODAL */}
      {nonExistentRoomAlert && (
        <div 
          onClick={() => setNonExistentRoomAlert(null)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[110] flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl border border-rose-100 p-6 text-left relative overflow-hidden"
          >
            {/* Soft decorative background element */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-full -mr-6 -mt-6 -z-0" />

            <div className="relative z-10 flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center text-xl font-bold">
                ⏳
              </div>

              <div className="space-y-1">
                <h4 className="font-sans font-black text-rose-800 text-sm uppercase tracking-wide">
                  {language === 'zh' ? '拼单活动已结束' : language === 'ms' ? 'Kempen Tamat / Tiada' : 'Campaign Closed or Ended'}
                </h4>
                <p className="text-[11px] font-medium text-slate-500 font-sans leading-relaxed">
                  {language === 'zh' 
                    ? `抱歉，您参与的名叫《${nonExistentRoomAlert.roomTitle}》的拼单活动已被团长删除或已结束归档。该房间当前无法进入。`
                    : language === 'ms'
                    ? `Maaf, kempen group buy "${nonExistentRoomAlert.roomTitle}" telah dipadamkan atau tamat oleh penganjur. Bilik ini tidak lagi boleh diakses.`
                    : `Sorry, the group buy campaign "${nonExistentRoomAlert.roomTitle}" has been closed, deleted, or ended by the organizer. This room is no longer accessible.`}
                </p>
                <p className="text-[10px] text-amber-600 font-bold font-sans pt-1">
                  💡 {language === 'zh' ? '但您仍可以点击“账单明细”来浏览您的订单及退款/付款明细。' : language === 'ms' ? 'Namun, anda masih boleh meninjau "Butiran Resit" untuk melihat resit pesanan anda.' : 'You can still view your order details by clicking "Receipt Details" button.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNonExistentRoomAlert(null)}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wide rounded-xl active:scale-95 transition-all cursor-pointer shadow-sm"
              >
                {language === 'zh' ? '我知道了' : language === 'ms' ? 'Faham' : 'Understood'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🧾 BEAUTIFUL REALISTIC RECEIPT MODAL OVERLAY */}
      {viewingReceiptOrder && (() => {
        const order = viewingReceiptOrder;
        const dateStr = order.submittedAt 
          ? new Date(order.submittedAt).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })
          : 'Awaiting submission';
        
        return (
          <div 
            onClick={() => setViewingReceiptOrder(null)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200 cursor-zoom-out"
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-sm w-full bg-linear-to-b from-slate-50 to-amber-50/25 border border-amber-200/50 rounded-[2rem] shadow-2xl p-6 overflow-hidden text-left text-slate-800 font-mono text-[11px] leading-relaxed select-text"
            >
              {/* Close Button */}
              <button 
                onClick={() => setViewingReceiptOrder(null)}
                className="absolute top-5 right-5 hover:bg-slate-100 rounded-full w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs focus:outline-none"
              >
                ✕
              </button>

              <div className="text-center space-y-2 mt-4">
                <span className="text-2xl block">{order.roomEmoji || '🥬'}</span>
                <h3 className="font-sans font-bold tracking-tight text-slate-900 text-sm uppercase">{language === 'zh' ? '拼单电子对账收据' : 'GROUP BUY DIGITAL RECEIPT'}</h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-semibold">
                  {language === 'zh' ? 'EH 邻里拼单平台' : 'EH NEIGHBOURHOOD GROUP BUY'}
                </p>
              </div>

              {/* Dotted border line */}
              <div className="border-t border-dashed border-slate-300 my-4" />

              {/* Detail fields */}
              <div className="space-y-1 font-mono text-[10px] text-slate-500">
                <div className="flex justify-between">
                  <span>ROOM ID:</span>
                  <span className="font-bold text-slate-700 max-w-[180px] truncate text-right">{order.roomId}</span>
                </div>
                <div className="flex justify-between">
                  <span>UNIT NUMBER:</span>
                  <strong className="font-bold text-slate-800">{order.unitNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span>BUYER NAME:</span>
                  <span className="text-slate-700 uppercase">{order.neighbourName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CHECKOUT DATE:</span>
                  <span>{dateStr}</span>
                </div>
                <div className="flex justify-between">
                  <span>PAY STATUS:</span>
                  <span className="uppercase font-bold underline decoration-emerald-500 decoration-2">
                    {order.paymentStatus === 'approved' ? (language === 'zh' ? '已收讫对账' : 'PAID/APPROVED') : (language === 'zh' ? '审核中/待付' : 'PENDING')}
                  </span>
                </div>
              </div>

              {/* Dotted border line */}
              <div className="border-t border-dashed border-slate-300 my-4" />

              {/* Items Breakdown list */}
              <div className="space-y-3">
                <div className="flex justify-between font-bold text-slate-600 text-[10px] border-b border-rose-100 pb-1 uppercase">
                  <span>ITEMIZED DESCRIPTION</span>
                  <span>TOTAL</span>
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item: any, idxOfItem: number) => {
                    const price = item.unitPrice || 0;
                    return (
                      <div key={idxOfItem} className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <span className="text-slate-850 font-bold block leading-tight font-sans text-xs">{item.productName}</span>
                          <span className="text-[10px] text-slate-400">
                            {item.quantity} × RM {price.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-slate-600 font-bold mt-0.5">RM {(price * item.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dotted border line */}
              <div className="border-t border-dashed border-slate-300 my-4" />

              {/* Calculations Surcharges Discounts */}
              <div className="space-y-1.5 text-[10.5px]">
                <div className="flex justify-between text-slate-500">
                  <span>RAW SUBTOTAL:</span>
                  <span>RM {(order.subtotal || order.items.reduce((acc: number, it: any) => acc + (it.unitPrice || 0) * it.quantity, 0)).toFixed(2)}</span>
                </div>

                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-bold">
                    <span>GROUP BUY DISCOUNT:</span>
                    <span>-RM {order.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {order.deliveryFee > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>DELIVERY FEE:</span>
                    <span>+RM {order.deliveryFee.toFixed(2)}</span>
                  </div>
                )}

                {order.coinsUsed > 0 && (
                  <div className="flex justify-between text-indigo-700 font-bold">
                    <span>🪙 {order.coinsUsed} COINS OFFSET:</span>
                    <span>-RM {(order.coinsUsed * 0.1).toFixed(2)}</span>
                  </div>
                )}

                {/* Double Border Line */}
                <div className="border-t-2 border-double border-slate-300 my-2 pt-2" />

                <div className="flex justify-between text-slate-900 font-black text-[12px]">
                  <span>NET PAYABLE:</span>
                  <span className="font-sans">RM {order.totalPayable.toFixed(2)}</span>
                </div>
              </div>

              {/* Dotted border line */}
              <div className="border-t border-dashed border-slate-300 my-4" />

              {/* Simulated barcode using divs for beautiful tactile feel */}
              <div className="space-y-2 text-center mt-3">
                <div className="flex justify-center items-center h-8 gap-0.5 max-w-[160px] mx-auto opacity-70">
                  {Array.from({ length: 42 }).map((_, idxBar) => {
                    const widthClass = idxBar % 3 === 0 ? 'w-1' : idxBar % 5 === 0 ? 'w-1.5' : 'w-0.5';
                    const colorClass = idxBar % 4 === 0 ? 'bg-transparent' : 'bg-slate-700';
                    return <div key={idxBar} className={`h-full ${widthClass} ${colorClass}`} />;
                  })}
                </div>
                <span className="text-[8px] text-slate-400 block tracking-widest uppercase">
                  ID-{order.id.slice(0, 8)} • EH-GBPP-2026
                </span>
                <p className="text-[9.5px] text-slate-450 leading-normal pt-2 font-sans px-4">
                  {language === 'zh' 
                    ? '感谢您参与社区邻里协力拼单，以上账单真实有效。' 
                    : 'Thank you for standing together with our neighbourhood neighbours!'}
                </p>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
