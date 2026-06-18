/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, CheckCircle2, DollarSign, Settings, 
  Trash2, AlertCircle, TrendingUp, Check, X, ShieldAlert, Eye, Search, Package, Truck, ArrowRight, UserCheck, Download
} from 'lucide-react';
import { NeighbourOrder, Product, GroupBuySettings, DiscountTier, GroupBuyRoom, ActivityLog } from '../types';
import ImageZoomModal from './ImageZoomModal';

interface LeaderViewProps {
  products: Product[];
  orders: NeighbourOrder[];
  settings: GroupBuySettings;
  discountTiers: DiscountTier[];
  onUpdateStatus: (status: GroupBuySettings['status']) => void;
  onApproveOrderPayment: (orderId: string) => void;
  onRejectOrderPayment: (orderId: string) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateProductPrice: (productId: string, newPrice: number) => void;
  onUpdateSettings: (newSettings: Partial<GroupBuySettings>) => void;
  onAddProduct: (newProduct: Omit<Product, 'id'>, alsoAddToActiveRoom?: boolean) => void;
  onUpdateDiscountTiers: (newTiers: DiscountTier[]) => void;

  // Real-time Display Mode settings inside organizer tab
  productDisplayMode?: 'all' | 'catalog' | 'single' | 'custom';
  selectedCatalogName?: string;
  selectedProductId?: string;
  allowedProductIds?: string[];
  allRooms?: GroupBuyRoom[];
  onUpdateProductDisplay?: (
    displayMode: 'all' | 'catalog' | 'single' | 'custom',
    selectedCatalog?: string,
    selectedProductId?: string,
    allowedProductIds?: string[]
  ) => void;

  // Global listing props passed down from App.tsx
  globalProducts: Product[];
  globalCategories: string[];
  onAddCategory: (cat: string) => void;
  onDeleteProduct: (prodId: string) => void;
  campaignMode?: 'by_item' | 'by_amount';
  language?: 'en' | 'zh' | 'ms';
  activeRoomId?: string;
  onToggleOrderCollected?: (roomId: string, orderId: string, collected: boolean) => void;
  activityLogs?: ActivityLog[];
}

export default function LeaderView({
  products,
  orders,
  settings,
  discountTiers,
  onUpdateStatus,
  onApproveOrderPayment,
  onRejectOrderPayment,
  onDeleteOrder,
  onUpdateProductPrice,
  onUpdateSettings,
  onAddProduct,
  onUpdateDiscountTiers,

  productDisplayMode = 'all',
  selectedCatalogName = '',
  selectedProductId = '',
  allowedProductIds = [],
  allRooms = [],
  onUpdateProductDisplay,

  globalProducts,
  globalCategories,
  onAddCategory,
  onDeleteProduct,
  campaignMode = 'by_item',
  language = 'en',
  activeRoomId = '',
  onToggleOrderCollected,
  activityLogs = [],
}: LeaderViewProps) {
  const tLeader = useMemo(() => {
    const dict = {
      en: {
        activeCampaignProds: 'Active Campaign Products',
        activeProdsDesc: 'These are the products neighbors are currently pooling for discounts',
        manageProdsBtn: 'Manage Products & Prices ⚙️',
        noProds: 'No products activated for this campaign. Click \'Manage Products\' to activate.',
        tabPayments: '👥 Neighbour Payments',
        tabSupplierList: '📋 Packing & Picking List',
        tabPickupChecklist: '🎯 Lobby Pickup Checklist',
        tabProductManager: '📦 Product Manager & Prices',
        tabConfigs: '⚙️ Campaign Configs',
        tabLogs: '📜 Activity Logs',
        addProduceTitle: 'Add New Produce to Master Directory',
        linkCampaign: 'Link directly to this campaign?',
        linkCampaignDesc: 'Also sell in current live store tab',
        coverSetup: 'Product Cover Picture Setup',
        nameLabel: 'Product Name',
        catLabel: 'Category Catalog Options',
        existCat: 'Existing Catalog',
        createCat: 'Create New Folder',
        priceLabel: 'Retail Base Price',
        unitLabel: 'Selling Pack Unit',
        descLabel: 'Short Sourcing Description',
        cancel: 'Cancel',
        publish: '✓ Publish / List Product',
        editCampaignTitle: 'Configure Community Campaign',
        sourcingMerchant: 'Sourcing Merchant / Farm Name',
        deadlineLabel: 'Campaign Deadline Date-time',
        feeLabel: 'Combined Logistics Fee (Per Neighbour)',
        organizerName: 'Organizer Coordinator Name',
        organizerPhone: 'Organizer Touch \'n Go Phone Number',
        saveConfigs: 'Save Configurations',
        prmHeader: 'Choose Campaign Merchandising',
        prmDesc: 'Tick products to sell inside this specific group buy. Active choices display inside the neighbor client view in real-time.',
        prmCheckAll: 'Check All Products',
        prmClearAll: 'Clear Selections',
        prmGlobal: 'Product catalog is now independent! Manage items in the main Catalog tab.',
        prmAddCustom: '➕ Publish New item to local Catalog'
      },
      zh: {
        activeCampaignProds: '当前拼团销售商品',
        activeProdsDesc: '这些是邻居们目前正在拼单并累积折扣的商品',
        manageProdsBtn: '选品上架 & 商品管理 ⚙️',
        noProds: '本场拼单尚未选定任何商品。请点击“选品上架”进行选定。',
        tabPayments: '👥 邻居付款核对',
        tabSupplierList: '📋 汇总采购/分拣清单',
        tabPickupChecklist: '🎯 邻里大厅取件核销',
        tabProductManager: '📦 发起选品上架管理',
        tabConfigs: '⚙️ 拼团规则设置',
        tabLogs: '📜 邻居动态日志',
        addProduceTitle: '上架全新商品到品类大库',
        linkCampaign: '直接关联并在此拼单中上架？',
        linkCampaignDesc: '同时在当前进行的拼单店铺页面上架销售',
        coverSetup: '商品封面图片设置',
        nameLabel: '商品名称',
        catLabel: '品类目录选择',
        existCat: '选择已有分类',
        createCat: '创建新分类目录',
        priceLabel: '零售单价',
        unitLabel: '商品规格打包单位',
        descLabel: '商品货源简明说明',
        cancel: '取消',
        publish: '✓ 确认上架发布商品',
        editCampaignTitle: '设置本场社区拼单规则',
        sourcingMerchant: '货源产地商家 / 农场名称',
        deadlineLabel: '拼单截止日期时间',
        feeLabel: '分摊运输及分拣服务费 (按每户收)',
        organizerName: '团购活动负责人姓名',
        organizerPhone: '负责人 Touch \'n Go 收款绑定的手机号',
        saveConfigs: '保存规则设置',
        prmHeader: '选定本场拼团销售商品',
        prmDesc: '在下方勾选您希望在这一场拼团中向邻居们销售的商品。勾选的项目将实时呈现在邻居买家界面上。',
        prmCheckAll: '全选所有商品',
        prmClearAll: '清除所有勾选',
        prmGlobal: '品类大库目前已独立！您可以在主页顶部的“選品大庫(Catalog)”标签中进行商品的新增、删减及永久删除管理。',
        prmAddCustom: '➕ 快速上架并发布全新分类商品'
      },
      ms: {
        activeCampaignProds: 'Produk Kempen Aktif',
        activeProdsDesc: 'Produk ini sedang dibeli secara berkumpulan oleh jiran-jiran',
        manageProdsBtn: 'Urus Produk & Harga ⚙️',
        noProds: 'Tiada produk diaktifkan untuk kempen ini. Klik \'Urus Produk\' untuk aktifkan.',
        tabPayments: '👥 Pembayaran Jiran',
        tabSupplierList: '📋 Senarai Pembungkusan & Pengambilan',
        tabPickupChecklist: '🎯 Semakan Pengambilan Lobi',
        tabProductManager: '📦 Urusan Produk & Harga',
        tabConfigs: '⚙️ Konfigurasi Kumpulan',
        tabLogs: '📜 Log Aktiviti Jiran',
        addProduceTitle: 'Tambah Produk Baru ke Direktori Induk',
        linkCampaign: 'Pautkan terus ke kempen ini?',
        linkCampaignDesc: 'Serta jual dalam tab kedai langsung sekarang',
        coverSetup: 'Penyediaan Gambar Muka Produk',
        nameLabel: 'Nama Produk',
        catLabel: 'Pilihan Katalog Kategori',
        existCat: 'Katalog Sedia Ada',
        createCat: 'Cipta Folder Kategori Baru',
        priceLabel: 'Harga Runcit Asas',
        unitLabel: 'Unit Pek Jualan',
        descLabel: 'Penerangan Sourcing Produk Pekat',
        cancel: 'Batal',
        publish: '✓ Terbitkan / Senaraikan Produk',
        editCampaignTitle: 'Konfigurasi Kempen Komuniti',
        sourcingMerchant: 'Nama Pihak Pembekal / Ladang',
        deadlineLabel: 'Tarikh & Masa Tamat Kempen',
        feeLabel: 'Yuran Logistik Bersama (Per Jiran)',
        organizerName: 'Nama Penyelaras Penganjur',
        organizerPhone: 'Nombor Telefon Touch \'n Go Penganjur',
        saveConfigs: 'Simpan Konfigurasi',
        prmHeader: 'Pilih Barangan Jualan Kempen',
        prmDesc: 'Tandakan produk untuk dijual dalam kempen ini. Pilihan aktif akan dipaparkan pada pelayar jiran pembeli dlm masa nyata.',
        prmCheckAll: 'Klik Semua Produk',
        prmClearAll: 'Padam Semua Pilihan',
        prmGlobal: 'Katalog produk kini bebas! Urus produk dalam tab Katalog utama di atas.',
        prmAddCustom: '➕ Urus & Terbitkan Produk Baru'
      }
    };
    return dict[language] || dict['en'];
  }, [language]);

  // UI states
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'checklist' | 'supplier' | 'products' | 'settings' | 'logs'>('orders');
  const [selectedOrderForSlip, setSelectedOrderForSlip] = useState<NeighbourOrder | null>(null);
  const [priceEditingProductId, setPriceEditingProductId] = useState<string | null>(null);
  const [priceEditingValue, setPriceEditingValue] = useState<string>('');
  
  // Local bindings for settings edit
  const [editedMerchant, setEditedMerchant] = useState(settings.merchantName);
  const [editedDeadline, setEditedDeadline] = useState(settings.deadline);
  const [editedFee, setEditedFee] = useState(settings.deliveryFeePerPerson.toString());
  const [editedOrgName, setEditedOrgName] = useState(settings.organizerName);
  const [editedOrgPhone, setEditedOrgPhone] = useState(settings.organizerPhone);

  const [orderSearchText, setOrderSearchText] = useState('');

  // States for listing a new product and managing covers/categories
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [categorySelectionMode, setCategorySelectionMode] = useState<'existing' | 'new'>('existing');
  const [newProdCategory, setNewProdCategory] = useState('Groceries');
  const [newProdCustomCategory, setNewProdCustomCategory] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdUnit, setNewProdUnit] = useState('pack');
  const [newProdDescription, setNewProdDescription] = useState('');
  const [newProdImageOption, setNewProdImageOption] = useState<'url' | 'upload'>('url');
  const [newProdImageUrl, setNewProdImageUrl] = useState('');
  const [newProdImageBase64, setNewProdImageBase64] = useState('');
  const [alsoAddToActiveCampaign, setAlsoAddToActiveCampaign] = useState(true);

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

  // States for discount tiers editing
  const [newTierLabel, setNewTierLabel] = useState('');
  const [newTierQty, setNewTierQty] = useState('');
  const [newTierPercent, setNewTierPercent] = useState('');
  const [selectedMarginTierId, setSelectedMarginTierId] = useState<string>('base');

  // Download Excel Picking list in CSV format
  const handleDownloadPickingList = () => {
    const BOM = "\uFEFF";
    let csvContent = "";

    // Header info
    csvContent += `Campaign Title,${settings.merchantName || 'Kampung Fresh Sourcing'}\n`;
    csvContent += `Organizer,${settings.organizerName} (${settings.organizerPhone} / ${settings.organizerUnit})\n`;
    csvContent += `Generated Date,${new Date().toLocaleString()}\n\n`;

    // Section 1: Aggregate Products Sourcing Checklist
    csvContent += "=== CONSOLIDATED BASKET TOTALS (起配备货总量) ===\n";
    csvContent += "Product ID,Product Name,Category,Total Units Needed,Original Subtotal (RM),Wholesale Discount Price (RM)\n";
    supplierChecklist.forEach(item => {
      csvContent += `"${item.productId}","${item.name}","${item.category}",${item.quantity} ${item.unit},RM ${(item.quantity * item.basePrice).toFixed(2)},RM ${item.wholesaleTotal.toFixed(2)}\n`;
    });
    csvContent += "\n";

    // Section 2: Detailed Neighbor Packing Rows
    csvContent += "=== NEIGHBOUR PACKING LIST (楼层分包明细清单) ===\n";
    csvContent += "Ticket ID,Neighbour Name,Unit Number,Ordered Items,Total Payable (RM),Payment Status,Submitted Date\n";
    
    orders.forEach(o => {
      const itemsFormatted = o.items.map(it => `${it.productName} (x${it.quantity})`).join('; ');
      csvContent += `"#${o.id}","${o.neighbourName}","${o.unitNumber}","${itemsFormatted}",RM ${o.totalPayable.toFixed(2)},"${o.paymentStatus}","${o.submittedAt ? new Date(o.submittedAt).toLocaleDateString() : ''}"\n`;
    });

    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `picking_list_${settings.merchantName || 'group_buy'}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Global historical statistics calculator for leaderboards/accounting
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

  // Sourcing & calculations
  const summaryStats = useMemo(() => {
    const totalOrdersCount = orders.length;
    const pendingReviewCount = orders.filter(o => o.paymentStatus === 'paid_submitted').length;
    const paidApprovedCount = orders.filter(o => o.paymentStatus === 'approved').length;
    const pendingPaymentCount = orders.filter(o => o.paymentStatus === 'pending_payment').length;

    // Sum of items for paid or approved orders
    let totalItemsOrdered = 0;
    let poolSubtotalGross = 0;
    
    orders.forEach(o => {
      // Sum group buy progress units for all orders placed (even unpaid or pending verified, excluding rejected)
      if (o.paymentStatus !== 'rejected') {
        o.items.forEach(item => {
          totalItemsOrdered += item.quantity;
          poolSubtotalGross += item.quantity * item.unitPrice;
        });
      }
    });

    // Find our current discount tier percent
    let activeDiscount = 0;
    const sortedTiers = [...discountTiers].sort((a,b) => b.requiredQuantity - a.requiredQuantity);
    const metricValue = (campaignMode === 'by_amount') ? poolSubtotalGross : totalItemsOrdered;
    for (const tier of sortedTiers) {
      if (metricValue >= tier.requiredQuantity) {
        activeDiscount = tier.discountPercent;
        break;
      }
    }

    // Dynamic cost calculated according to true pool pricing
    const poolDiscountSaved = Number(((poolSubtotalGross * activeDiscount) / 100).toFixed(2));
    const collectedCashAmount = orders.reduce((sum, o) => {
      if (o.paymentStatus === 'approved') return sum + o.totalPayable;
      return sum;
    }, 0);
    const lockedInTotalAmount = orders.reduce((sum, o) => {
      if (o.paymentStatus !== 'rejected') {
        return sum + o.totalPayable;
      }
      return sum;
    }, 0);

    return {
      totalOrdersCount,
      pendingReviewCount,
      paidApprovedCount,
      pendingPaymentCount,
      totalItemsOrdered,
      poolSubtotalGross,
      poolDiscountSaved,
      collectedCashAmount,
      lockedInTotalAmount,
      activeDiscount
    };
  }, [orders, discountTiers]);

  // Aggregate item quantities for supplier (团长收货清单)
  const supplierChecklist = useMemo(() => {
    const counts: Record<string, { name: string; category: string; quantity: number; unit: string; basePrice: number }> = {};
    
    // Sum from all active orders (including unpaid, excluding rejected)
    orders.forEach(o => {
      if (o.paymentStatus !== 'rejected') {
        o.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          if (!counts[item.productId]) {
            counts[item.productId] = {
              name: item.productName,
              category: prod?.category || 'Essentials',
              quantity: 0,
              unit: prod?.unit || 'unit',
              basePrice: item.unitPrice
            };
          }
          counts[item.productId].quantity += item.quantity;
        });
      }
    });

    return Object.entries(counts).map(([id, stats]) => ({
      productId: id,
      ...stats,
      wholesaleTotal: stats.quantity * stats.basePrice * (1 - summaryStats.activeDiscount / 100)
    }));
  }, [orders, products, summaryStats.activeDiscount]);

  // Filter orders by search text
  const filteredOrders = useMemo(() => {
    return orders.filter(o => 
      o.neighbourName.toLowerCase().includes(orderSearchText.toLowerCase()) ||
      o.unitNumber.toLowerCase().includes(orderSearchText.toLowerCase()) ||
      o.id.includes(orderSearchText)
    );
  }, [orders, orderSearchText]);

  // Save general settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      merchantName: editedMerchant,
      deadline: editedDeadline,
      deliveryFeePerPerson: parseFloat(editedFee) || 0,
      organizerName: editedOrgName,
      organizerPhone: editedOrgPhone,
    });
    alert('Group buy configurations saved successfully!');
  };

  // Edit item retail price
  const saveProductPrice = (id: string) => {
    const price = parseFloat(priceEditingValue);
    if (!isNaN(price) && price >= 0) {
      onUpdateProductPrice(id, price);
      setPriceEditingProductId(null);
    } else {
      alert('Must be a positive number price');
    }
  };

  const handleAddNewProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(newProdPrice);
    if (!newProdName.trim() || isNaN(price) || price < 0 || !newProdUnit.trim()) {
      alert('Must provide a valid product name, price, and packing unit.');
      return;
    }

    const resolvedCategory = categorySelectionMode === 'new' && newProdCustomCategory.trim()
      ? newProdCustomCategory.trim()
      : newProdCategory;

    if (!resolvedCategory) {
      alert('Please specify a category for the product.');
      return;
    }

    const resolvedImage = newProdImageOption === 'url' ? newProdImageUrl.trim() : newProdImageBase64;

    onAddProduct({
      name: newProdName.trim(),
      category: resolvedCategory,
      price: price,
      unit: newProdUnit.trim(),
      description: newProdDescription.trim() || undefined,
      image: resolvedImage || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=60'
    }, alsoAddToActiveCampaign);

    // Reset fields
    setNewProdName('');
    setNewProdPrice('');
    setNewProdUnit('pack');
    setNewProdDescription('');
    setNewProdImageUrl('');
    setNewProdImageBase64('');
    setNewProdCustomCategory('');
    setCategorySelectionMode('existing');
    setIsAddingProduct(false);
  };

  const handleAddTierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(newTierQty);
    const pct = parseFloat(newTierPercent);
    if (!newTierLabel.trim() || isNaN(qty) || qty < 0 || isNaN(pct) || pct < 0 || pct > 100) {
      alert('Must provide a valid tier name, required quantity, and discount percentage (0-100).');
      return;
    }
    const newTier: DiscountTier = {
      id: 'dt-' + Date.now() + Math.random().toString(36).slice(-3),
      label: newTierLabel.trim(),
      requiredQuantity: qty,
      discountPercent: pct
    };
    onUpdateDiscountTiers([...discountTiers, newTier].sort((a,b) => a.requiredQuantity - b.requiredQuantity));
    setNewTierLabel('');
    setNewTierQty('');
    setNewTierPercent('');
  };

  const handleDeleteTier = (id: string) => {
    onUpdateDiscountTiers(discountTiers.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: LEADER TOP QUICK STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-wider block">Neighbour Orders</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{summaryStats.totalOrdersCount}</span>
              <span className="text-[10px] text-slate-400 font-bold">Total</span>
            </div>
            {summaryStats.pendingReviewCount > 0 && (
              <span className="text-[10px] text-amber-600 font-black font-mono">⚡ {summaryStats.pendingReviewCount} Slips Verifying</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-orange-50 text-orange-600 rounded-2xl shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-wider block">Bulk Product Units</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{summaryStats.totalItemsOrdered}</span>
              <span className="text-[10px] text-slate-400 font-bold">Units</span>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full">
              {summaryStats.activeDiscount}% Off Tier
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-wider block">Locked Cash Pool</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-emerald-700 font-mono">RM {summaryStats.lockedInTotalAmount.toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-slate-400">
              Approved: <span className="font-bold text-slate-600">RM {summaryStats.collectedCashAmount.toFixed(2)}</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-yellow-50 text-yellow-600 rounded-2xl shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-wider block">Community Savings</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-yellow-600 font-mono">RM {summaryStats.poolDiscountSaved.toFixed(2)}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">Saved buying collectively!</span>
          </div>
        </div>

      </div>

      {/* SECTION 2: STATUS BROADCASTER (STRETCHED ACTIONS) */}
      <div className="bg-linear-to-tr from-emerald-800 to-emerald-950 text-white rounded-[2rem] p-6 sm:p-8 shadow-md flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div>
          <span className="text-emerald-300 text-[10px] font-black uppercase tracking-widest block">🟢 DISPATCH & STAGES BROADCASTER PANEL</span>
          <h3 className="font-sans font-black text-lg mt-1">Where is the neighborhood bulk shipment today?</h3>
          <p className="text-xs text-emerald-100/80 mt-1">Set the status below. Neighbors instantly see this state in real-time in their timelines.</p>
        </div>

        {/* Action Toggle buttons */}
        <div className="flex flex-wrap gap-2.5">
          {/* Status 1: Gathering */}
          <button
            onClick={() => onUpdateStatus('gathering')}
            className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              settings.status === 'gathering'
                ? 'bg-amber-400 text-emerald-950 shadow-md scale-102 ring-2 ring-amber-300'
                : 'bg-emerald-800/65 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            🛒 1. Gathering
          </button>

          {/* Status 2: Ordered */}
          <button
            onClick={() => onUpdateStatus('ordered')}
            className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              settings.status === 'ordered'
                ? 'bg-orange-400 text-emerald-950 shadow-md scale-102 ring-2 ring-orange-300'
                : 'bg-emerald-800/65 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            📦 2. Ordered
          </button>

          {/* Status 3: Delivering */}
          <button
            onClick={() => onUpdateStatus('delivering')}
            className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              settings.status === 'delivering'
                ? 'bg-purple-300 text-emerald-950 shadow-md scale-102 ring-2 ring-purple-200'
                : 'bg-emerald-800/65 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            🚚 3. Out/Transit
          </button>

          {/* Status 4: Arrived */}
          <button
            onClick={() => onUpdateStatus('arrived')}
            className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              settings.status === 'arrived'
                ? 'bg-teal-300 text-emerald-950 shadow-md scale-102 ring-2 ring-teal-200'
                : 'bg-emerald-800/65 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            📍 4. Arrived Lobby
          </button>

          {/* Status 5: Completed */}
          <button
            onClick={() => onUpdateStatus('completed')}
            className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              settings.status === 'completed'
                ? 'bg-emerald-400 text-emerald-950 shadow-md scale-102 ring-2 ring-emerald-300'
                : 'bg-emerald-800/65 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            ✅ 5. Completed
          </button>
        </div>
      </div>

      {/* ACTIVE PRODUCTS SHOWCASE CARD - 1st impression */}
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-[2rem] p-5 shadow-3xs text-left">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-emerald-100/60 pb-3 mb-3 gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🛒</span>
            <div>
              <h4 className="font-sans font-black text-slate-805 text-xs sm:text-sm tracking-wide uppercase">
                {tLeader.activeCampaignProds} ({campaignProducts.length})
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5">{tLeader.activeProdsDesc}</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setActiveTab('products')}
            className="text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-3 py-1.5 rounded-xl transition-all shadow-3xs cursor-pointer inline-flex items-center gap-1 shrink-0"
          >
            {tLeader.manageProdsBtn}
          </button>
        </div>

        {campaignProducts.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2 text-center">{tLeader.noProds}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 max-h-48 overflow-y-auto pr-1">
            {campaignProducts.map(p => (
              <div key={p.id} className="bg-white rounded-2xl p-2.5 border border-slate-100/80 flex flex-col gap-1.5 items-center justify-between text-center shadow-3xs">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center">
                  {p.image ? (
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform" 
                      referrerPolicy="no-referrer" 
                      onClick={() => setZoomedImage(p.image)}
                    />
                  ) : (
                    <span className="text-lg">🥬</span>
                  )}
                </div>
                <div className="w-full">
                  <p className="text-[10.5px] font-black text-slate-800 break-words whitespace-normal leading-tight" title={p.name}>{p.name}</p>
                  <p className="text-[9px] font-mono text-emerald-700 font-extrabold mt-0.5">RM {p.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: NAVIGATION TABS FOR SPECIFIC CHECKS */}
      <div className="bg-white rounded-[2rem] border border-slate-200/60 overflow-hidden shadow-sm">
        
        {/* Tab Headers */}
        <div className="bg-slate-50 border-b border-slate-100 flex overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'orders'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabPayments} ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab('supplier')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'supplier'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabSupplierList} ({supplierChecklist.length} items)
          </button>

          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'checklist'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabPickupChecklist}
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'products'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabProductManager}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'settings'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabConfigs}
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`px-6 py-4.5 text-xs font-black border-b-2 whitespace-nowrap transition-all ${
              activeTab === 'logs'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-850'
            }`}
          >
            {tLeader.tabLogs}
          </button>
        </div>

        {/* Tab Body Contents */}
        <div className="p-6">

          {/* TAB 1: NEIGHBOUR ORDERS & SLIPS REVIEW */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Neighbours Verification Standby</h4>
                  <p className="text-xs text-slate-400">Approve transaction slips submitted by neighborhood people.</p>
                </div>

                {/* Sub search search input */}
                <div className="relative w-full md:w-64">
                  <input
                    type="text"
                    value={orderSearchText}
                    onChange={e => setOrderSearchText(e.target.value)}
                    placeholder="Search name, unit, phone..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 focus:outline-hidden text-xs focus:border-blue-500"
                  />
                  <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>

              {/* Orders Table */}
              {filteredOrders.length === 0 ? (
                <div className="text-center text-slate-400 py-12">
                  <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-xs">No matching neighbour orders logged in database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl bg-white">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                        <th className="p-4">Neighbour / Ticket</th>
                        <th className="p-4">Unit #</th>
                        <th className="p-4">Items / Counts</th>
                        <th className="p-4">Total Price</th>
                        <th className="p-4">Slip Attachment</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredOrders.map(o => (
                        <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <span className="font-bold text-slate-800 block">{o.neighbourName}</span>
                            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">ID: #{o.id}</span>
                          </td>
                          <td className="p-4 font-semibold text-slate-600">{o.unitNumber}</td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1 max-w-[280px]">
                              {o.items.map((it, idx) => (
                                <div key={idx} className="bg-slate-50 border border-slate-150/40 py-1 px-2 rounded-lg flex justify-between items-center gap-2 leading-tight break-words whitespace-normal text-[11.5px]">
                                  <span className="font-semibold text-slate-700">{it.productName}</span>
                                  <span className="font-extrabold font-mono text-slate-500 shrink-0 bg-slate-200/50 px-1 py-0.5 rounded text-[10px]">x{it.quantity}</span>
                                </div>
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Total Units: {o.items.reduce((acc, current) => acc + current.quantity, 0)} items
                            </span>
                          </td>
                          <td className="p-4 font-mono text-slate-800">
                            <span className="font-bold text-slate-800 block">RM {o.totalPayable.toFixed(2)}</span>
                            {o.previousPaidAmount && o.previousPaidAmount > 0 ? (
                              <div className="text-[9px] text-slate-400 mt-1 space-y-0.5 leading-tight select-none">
                                <span className="text-emerald-600 block">✓ RM {o.previousPaidAmount.toFixed(2)} paid</span>
                                <span className="text-amber-600 font-bold block">➕ RM {(o.additionalAmountPayable ?? (o.totalPayable - o.previousPaidAmount)).toFixed(2)} add-on</span>
                              </div>
                            ) : null}
                          </td>
                          <td className="p-4">
                            {o.paymentStatus === 'approved' ? (
                              <button
                                type="button"
                                onClick={() => setSelectedOrderForSlip(o)}
                                className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-black cursor-pointer transition-colors"
                              >
                                <Check className="w-3 h-3" /> Approved / Checked
                              </button>
                            ) : o.paymentStatus === 'paid_submitted' ? (
                              <button
                                type="button"
                                onClick={() => setSelectedOrderForSlip(o)}
                                className="inline-flex items-center gap-1.5 text-[10px] bg-amber-50 hover:bg-amber-100 text-amber-750 border border-amber-200 hover:border-amber-300 px-2.5 py-1 rounded-full font-black transition-all animate-pulse cursor-pointer"
                              >
                                <Eye className="w-3 h-3 text-amber-500 animate-bounce" /> Review Attached Slip
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedOrderForSlip(o)}
                                className="inline-flex items-center gap-1 text-[10px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1 rounded-full font-black cursor-pointer hover:border-red-300 transition-colors"
                                title="Inspect slip or manually update status"
                              >
                                <AlertCircle className="w-3 h-3" /> Unpaid / Checking (Inspect)
                              </button>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              {o.paymentStatus !== 'approved' ? (
                                <>
                                  <button
                                    onClick={() => onApproveOrderPayment(o.id)}
                                    className="p-1 px-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[10px] border border-emerald-205 cursor-pointer"
                                    title="Approve immediately"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => onRejectOrderPayment(o.id)}
                                    className="p-1 px-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-800 font-bold text-[10px] border border-red-200 cursor-pointer"
                                    title="Reject or reset payment"
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => onRejectOrderPayment(o.id)}
                                  className="p-1 px-1.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-[10px] border border-slate-200 cursor-pointer"
                                  title="Reset order payment back to Unmarked status"
                                >
                                  Undo Approve
                                </button>
                              )}
                              <button
                                onClick={() => onDeleteOrder(o.id)}
                                className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100 transition-colors"
                                title="Remove Order Ticket"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* OVERLAY: Payment receipt pop-up inspector */}
              {selectedOrderForSlip && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  {/* Backdrop */}
                  <div 
                    onClick={() => setSelectedOrderForSlip(null)} 
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" 
                  />
                  
                  {/* Overlay Modal */}
                  <div className="relative z-10 w-full max-w-sm overflow-hidden bg-white shadow-2xl rounded-2xl border border-slate-100">
                    <div className="bg-slate-900 text-white px-5 py-4 flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-sm">{selectedOrderForSlip.neighbourName} TNG Payment Slip</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Unit No: {selectedOrderForSlip.unitNumber}</p>
                      </div>
                      <button 
                        onClick={() => setSelectedOrderForSlip(null)}
                        className="p-1 text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5 flex flex-col items-center">
                      {/* Cost Info Panel */}
                      <div className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl p-3 mb-4 space-y-1">
                        {selectedOrderForSlip.previousPaidAmount && selectedOrderForSlip.previousPaidAmount > 0 ? (
                          <>
                            <div className="flex justify-between">
                              <span>Total Order Value:</span>
                              <span className="font-bold font-mono text-slate-800">RM {selectedOrderForSlip.totalPayable.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>Paid Previously (已付余额):</span>
                              <span className="font-mono">RM {selectedOrderForSlip.previousPaidAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-amber-700 font-extrabold border-t border-dashed border-slate-200 pt-1.5 mt-1.5">
                              <span>Add-on Payment Due (追加需付):</span>
                              <span className="font-mono text-sm leading-none">RM {(selectedOrderForSlip.additionalAmountPayable ?? (selectedOrderForSlip.totalPayable - selectedOrderForSlip.previousPaidAmount)).toFixed(2)}</span>
                            </div>
                          </>
                        ) : (
                          <div className="flex justify-between">
                            <span>Neighbor Due:</span>
                            <span className="font-bold font-mono text-slate-800">RM {selectedOrderForSlip.totalPayable.toFixed(2)}</span>
                          </div>
                        )}
                        {selectedOrderForSlip.paymentSlipName && (
                          <div className="flex justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/50 mt-1">
                            <span>Filename:</span>
                            <span className="font-mono max-w-[150px] truncate">{selectedOrderForSlip.paymentSlipName}</span>
                          </div>
                        )}
                      </div>

                      {/* Actual slip zoom rendering */}
                      {selectedOrderForSlip.paymentSlipUrl ? (
                        <div className="w-full aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden shadow-inner relative border border-slate-300 flex flex-col items-center justify-center p-4">
                          {selectedOrderForSlip.paymentSlipUrl.startsWith('data:application/pdf') || selectedOrderForSlip.paymentSlipName?.toLowerCase().endsWith('.pdf') ? (
                            <div className="text-center p-4 space-y-4">
                              <span className="text-6xl block animate-pulse">📄</span>
                              <p className="text-xs font-bold text-slate-700">{selectedOrderForSlip.paymentSlipName || 'payment_receipt.pdf'}</p>
                              <a
                                href={selectedOrderForSlip.paymentSlipUrl}
                                download={selectedOrderForSlip.paymentSlipName || 'payment_receipt.pdf'}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
                              >
                                📥 Download & View PDF Receipt
                              </a>
                            </div>
                          ) : (
                            <img
                              src={selectedOrderForSlip.paymentSlipUrl}
                              alt="Neighbor Screenshot upload"
                              className="w-full h-full object-contain cursor-zoom-in hover:opacity-90 transition-opacity"
                              referrerPolicy="no-referrer"
                              onClick={() => setZoomedImage(selectedOrderForSlip.paymentSlipUrl)}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-full py-12 text-center text-slate-400 bg-slate-50 border border-dashed rounded-xl border-slate-300">
                          <ShieldAlert className="w-8 h-8 mx-auto text-amber-500 mb-2 animate-bounce" />
                          <p className="text-xs">No screenshot slip was detected for this item.</p>
                        </div>
                      )}

                      {/* Footer Actions */}
                      <div className="grid grid-cols-2 gap-3.5 w-full mt-5">
                        <button
                          onClick={() => {
                            onApproveOrderPayment(selectedOrderForSlip.id);
                            setSelectedOrderForSlip(null);
                          }}
                          className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-100 flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve Payment
                        </button>
                        <button
                          onClick={() => {
                            onRejectOrderPayment(selectedOrderForSlip.id);
                            setSelectedOrderForSlip(null);
                          }}
                          className="py-2.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-xl font-bold text-xs border border-red-200"
                        >
                          Reject Slip
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PACKING & PICKING LIST WITH EXCEL EXPORT */}
          {activeTab === 'supplier' && (
            <div className="space-y-6">
              {/* Top Banner Guide with Download Action */}
              <div className="bg-gradient-to-r from-teal-800 to-emerald-900 text-white p-6 rounded-[2rem] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-1.5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/20 rounded-full text-[9px] font-black uppercase text-emerald-200">
                    📋 Ready for preparation (分货备货清单)
                  </div>
                  <h4 className="font-sans font-black text-lg">Integrated Packing & Picking List</h4>
                  <p className="text-xs text-emerald-100/80 leading-relaxed font-semibold max-w-xl">
                    Consolidate all group orders for bulk merchant stock-up, and inspect individual neighbor bags. Download the spreadsheet in Excel format to prepare your boxes.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={handleDownloadPickingList}
                  className="px-6 py-3 bg-emerald-550 hover:bg-emerald-600 text-white rounded-full font-black text-xs uppercase tracking-wider transition-all duration-150 flex items-center gap-2 cursor-pointer shadow-md select-none border border-emerald-400/40 active:scale-95 shrink-0"
                >
                  <Download className="w-4 h-4 text-emerald-100" />
                  📥 Download Excel Picking List
                </button>
              </div>

              {/* TWO COLUMN SUMMARY: TOTALS VS DETAILS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT: Consolidated Wholesale basket totals (lg:col-span-4) */}
                <div className="lg:col-span-5 bg-slate-50 border border-slate-200/50 rounded-3xl p-5 space-y-4 text-left">
                  <div>
                    <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      🍎 Wholesale Bulk Sourcing Totals (起配备货总量)
                    </h5>
                    <p className="text-[10px] text-slate-400 mt-1">Aggregated item amounts needed for this campaign.</p>
                  </div>

                  {supplierChecklist.length === 0 ? (
                    <div className="text-center py-10 bg-white border border-dashed border-slate-200 rounded-2xl text-slate-400">
                      <Package className="w-8 h-8 mx-auto text-slate-300 mb-1" />
                      <p className="text-[10px] font-bold">No items found.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {supplierChecklist.map(item => (
                        <div key={item.productId} className="bg-white border border-slate-200/40 rounded-xl p-3 flex items-center justify-between gap-2 shadow-2xs font-sans">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-800 text-xs">{item.name}</span>
                            <span className="text-[9px] text-slate-400 block uppercase font-mono font-bold">{item.category}</span>
                          </div>
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-150 text-xs font-black font-mono px-2.5 py-1 rounded-lg shrink-0">
                            {item.quantity} {item.unit}s
                          </span>
                        </div>
                      ))}

                      {/* Bill Math summary */}
                      <div className="pt-3 border-t border-slate-200 space-y-1.5 text-[10.5px] font-mono leading-relaxed text-slate-500">
                        <div className="flex justify-between">
                          <span>Standard Retail total:</span>
                          <span>RM {summaryStats.poolSubtotalGross.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 font-bold">
                          <span>Group discounts Saved (-{summaryStats.activeDiscount}%):</span>
                          <span>-RM {summaryStats.poolDiscountSaved.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-800 font-black text-xs pt-1.5 border-t border-dashed border-slate-250 mt-1.5">
                          <span>Total Wholesaler Cost:</span>
                          <span>RM {(summaryStats.poolSubtotalGross - summaryStats.poolDiscountSaved).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT: Neighbor separation list (lg:col-span-8) */}
                <div className="lg:col-span-7 bg-white border border-slate-200/50 rounded-3xl p-5 space-y-4 text-left shadow-2xs">
                  <div>
                    <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      👥 Neighbour Order Tickets & Handout Profiles (邻居分货及客户明细)
                    </h5>
                    <p className="text-[10px] text-slate-400 mt-1">Directly pakaging and deliver based on these neighbor slots.</p>
                  </div>

                  {orders.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-250 rounded-2xl text-slate-450 bg-slate-50">
                      <Users className="w-10 h-10 mx-auto text-slate-300 mb-2 font-black" />
                      <p className="text-xs font-black uppercase">No neighbour orders logged.</p>
                      <p className="text-[10px] text-slate-400 mt-1">Buyers will appear here once they check out their carts.</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                      {orders.map(o => (
                        <div key={o.id} className="border border-slate-200/60 hover:border-slate-300 rounded-2xl p-4 space-y-3 shadow-3xs transition-all bg-slate-50/20">
                          {/* Heading: Name & Floor */}
                          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-slate-800 text-xs">{o.neighbourName}</span>
                                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black font-sans px-2 py-0.5 rounded-full">
                                  {o.unitNumber}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-400 font-mono font-bold block uppercase mt-0.5">Ticket ID: #{o.id}</span>
                            </div>

                            <span className={`px-2 py-0.5 border rounded-full text-[9px] font-black uppercase font-sans ${
                              o.paymentStatus === 'approved' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/30'
                                : o.paymentStatus === 'paid_submitted' 
                                  ? 'bg-amber-50 text-amber-700 border-amber-200/30'
                                  : 'bg-red-50 text-red-700 border-red-200/30'
                            }`}>
                              {o.paymentStatus === 'approved' ? 'Paid (已核算)' : o.paymentStatus === 'paid_submitted' ? 'Review Slip' : 'Unpaid'}
                            </span>
                          </div>

                          {/* Items Ordered List list */}
                          <div className="space-y-1 text-slate-700 text-xs">
                            {o.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between items-center bg-white/70 border border-slate-150/40 p-2 rounded-xl gap-2 font-sans">
                                <span className="font-bold text-slate-700 break-words whitespace-normal leading-normal text-[11px] flex-1">{it.productName}</span>
                                <span className="font-black font-mono text-slate-750 bg-slate-100 px-2 py-0.5 rounded text-[10.5px] shrink-0">
                                  x{it.quantity}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Foot total */}
                          <div className="flex justify-between items-center text-xs font-semibold select-none pt-1">
                            <span className="text-slate-450 uppercase text-[9.5px] font-mono">Invoice Due</span>
                            <span className="font-black text-slate-800 font-mono text-xs">RM {o.totalPayable.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: NEIGHBOURHOOD LOBBY PICKUP CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="space-y-4">
                  <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Organized Delivery Handouts</h4>
                  <p className="text-xs text-slate-400">Mark off neighbours when they come down to the lobby / doorstep to self-collect.</p>
                </div>
                <span className="text-xs text-slate-400 block font-mono">Status: <strong className="text-emerald-700 uppercase">{settings.status}</strong></span>
              </div>

              {orders.length === 0 ? (
                <div className="py-12 border border-dashed text-slate-400 text-center rounded-2xl bg-slate-50">
                  <UserCheck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-xs">No active orders available to dispatch.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orders.map(o => {
                    const totalQty = o.items.reduce((acc, c) => acc + c.quantity, 0);
                    const collectedItems = o.items.filter(item => item.collected !== false);
                    const collectedSubtotal = collectedItems.reduce((sum, item) => {
                      const actualQty = item.collectedQty !== undefined ? item.collectedQty : item.quantity;
                      return sum + (actualQty * item.unitPrice);
                    }, 0);
                    const orderDiscountAmount = Number(((collectedSubtotal * summaryStats.activeDiscount) / 100).toFixed(2));
                    const hasAnyCollected = collectedItems.length > 0;
                    const orderDeliveryFee = hasAnyCollected ? o.deliveryFee : 0;
                    const orderCoinDiscount = o.coinDiscount || 0;
                    const orderFinalGrandTotal = Math.max(0, collectedSubtotal - orderDiscountAmount + orderDeliveryFee - orderCoinDiscount);
                    
                    const hasUncollected = o.items.some(item => {
                      const actualQty = item.collectedQty !== undefined ? item.collectedQty : item.quantity;
                      return item.collected === false || actualQty < item.quantity;
                    });

                    return (
                      <div 
                        key={o.id} 
                        className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start border-b border-slate-50 pb-2.5 mb-2.5">
                            <div>
                               <span className="font-bold text-slate-800 text-sm">{o.neighbourName}</span>
                              <span className="text-[10px] text-slate-400 block font-mono">Room Block No: {o.unitNumber}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                              o.paymentStatus === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              o.paymentStatus === 'paid_submitted' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              'bg-red-50 text-red-700 border border-red-100'
                            }`}>
                              {o.paymentStatus === 'approved' ? 'Paid & Audited' :
                               o.paymentStatus === 'paid_submitted' ? 'Slide verifying' :
                               'Unpaid'}
                            </span>
                          </div>

                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Assortment Checklist</span>
                          <div className="space-y-1">
                            {o.items.map(item => {
                              const isCollected = item.collected !== false;
                              const actualQty = item.collectedQty !== undefined ? item.collectedQty : item.quantity;
                              const hasShortage = isCollected && actualQty < item.quantity;
                              return (
                                <div key={item.productId} className={`flex justify-between text-xs font-medium ${isCollected ? 'text-slate-600' : 'text-rose-500 bg-rose-50/50 p-1 rounded line-through'}`}>
                                  <span className="break-words whitespace-normal leading-normal pr-3 flex-1 text-left">
                                    {isCollected ? '• ' : '❌ [' + (language === 'zh' ? '缺货/未领' : 'OOS') + '] '} 
                                    {item.productName}
                                    {hasShortage && (
                                      <span className="text-[10px] text-amber-750 font-extrabold ml-1.5 bg-amber-50 border border-amber-100 px-1 rounded uppercase tracking-tight">
                                        {language === 'zh' ? `设缺 ${item.quantity - actualQty} 件` : `Short -${item.quantity - actualQty}`}
                                      </span>
                                    )}
                                  </span>
                                  <span className={`font-bold font-mono ${isCollected ? 'text-slate-800' : 'text-rose-650'}`}>
                                    x{isCollected ? actualQty : item.quantity}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Slide to delivery check toggles */}
                        <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-xs text-slate-400 text-left leading-tight">
                            {language === 'zh' ? '最终实付: ' : 'Final payable: '}
                            <strong className={`font-mono text-xs block sm:inline ${hasUncollected ? 'text-rose-600 font-black text-sm' : 'text-slate-750'}`}>
                              RM {orderFinalGrandTotal.toFixed(2)}
                            </strong>
                            {hasUncollected && (
                              <span className="text-[8.5px] text-amber-600 block font-sans">
                                ({language === 'zh' ? '已扣减缺货' : 'OOS items excluded'})
                              </span>
                            )}
                          </span>
                          
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-605 cursor-not-allowed select-none opacity-90">
                            <input 
                              type="checkbox"
                              checked={!!o.collected}
                              disabled={true}
                              className="w-4.5 h-4.5 rounded-sm border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-not-allowed"
                            />
                            <span className={o.collected ? "text-emerald-700 font-extrabold" : "text-amber-600 font-bold"}>
                              {o.collected 
                                ? (language === 'zh' ? '✓ 物品已签收' : language === 'ms' ? '✓ Selesai Diambil' : '✓ Item Collected') 
                                : (language === 'zh' ? '⏳ 等待自提签收' : language === 'ms' ? '⏳ Menunggu Kutipan' : '⏳ Pending Collection')
                              }
                            </span>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: EDIT PRODUCT RETAIL CATALOG PRICES */}
          {activeTab === 'products' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4 text-left">
                <h4 className="font-serif font-black text-slate-850 text-base flex items-center gap-2">
                  <span>🎯 {tLeader.prmHeader}</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1">{tLeader.prmDesc}</p>
                   <div>
                  <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-805 text-[10px] font-black uppercase tracking-wider rounded-md font-sans">
                    🎯 {language === 'zh' ? '勾选拼团销售商品' : language === 'ms' ? 'Tandakan Produk Kempen' : 'Tick Products to Show in Campaign'}
                  </span>
                  <h4 className="font-bold text-slate-800 text-sm mt-1 font-sans">
                    {language === 'zh' ? '设置本场拼商品范围' : language === 'ms' ? 'Laraskan Barangan Kempen' : 'Add / Remove Campaign Products'}
                  </h4>
                  <p className="text-xs text-emerald-700 leading-relaxed font-sans">{tLeader.prmDesc}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-white p-4 sm:p-6 rounded-[1.5rem] border border-slate-150 shadow-3xs max-h-[500px] overflow-y-auto w-full">
                  {products.map(prod => {
                    const isChecked = allowedProductIds.includes(prod.id);
                    return (
                      <label 
                        key={prod.id} 
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer select-none font-sans ${
                          isChecked 
                            ? 'bg-emerald-50/50 border-emerald-500 shadow-3xs' 
                            : 'bg-slate-50/50 hover:bg-slate-100/50 border-slate-200/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const nextAllowed = isChecked
                              ? allowedProductIds.filter(id => id !== prod.id)
                              : [...allowedProductIds, prod.id];
                            onUpdateProductDisplay?.('custom', selectedCatalogName, selectedProductId, nextAllowed);
                          }}
                          className="w-4.5 h-4.5 accent-emerald-700 rounded-sm cursor-pointer"
                        />
                        <div className="w-11 h-11 rounded-xl bg-white overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center">
                          {prod.image ? (
                            <img 
                              src={prod.image} 
                              alt={prod.name} 
                              className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform" 
                              referrerPolicy="no-referrer" 
                              onClick={() => setZoomedImage(prod.image)} 
                            />
                          ) : (
                            <span className="text-lg">🥬</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 font-sans">
                          <div className="text-xs font-black text-slate-800 break-words whitespace-normal leading-normal font-sans" title={prod.name}>{prod.name}</div>
                          <div className="text-[10px] text-emerald-700 font-extrabold font-mono mt-0.5">RM {prod.price.toFixed(2)}</div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-sans">{prod.category}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible form to create new product */}
              {isAddingProduct && (
                <form onSubmit={handleAddNewProductSubmit} className="bg-[#F4F7F2]/60 border border-emerald-100 rounded-3xl p-6 space-y-4 font-sans">
                  <h5 className="font-black text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <span>📦 Add New Produce to Master Directory (上架新分类商品)</span>
                  </h5>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Product Name * (商品名称)</label>
                      <input 
                        type="text"
                        required
                        placeholder="e.g. Organic Cameron Highland Romaine Lettuce"
                        value={newProdName}
                        onChange={e => setNewProdName(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-semibold text-slate-700"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 block">Category Catalog Options * (品类选择/创建)</label>
                      <div className="flex items-center gap-4 bg-white/70 p-1.5 border border-slate-100 rounded-xl">
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                          <input
                            type="radio"
                            name="catMode"
                            checked={categorySelectionMode === 'existing'}
                            onChange={() => setCategorySelectionMode('existing')}
                            className="accent-emerald-700"
                          />
                          Existing Catalog (选择已有)
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                          <input
                            type="radio"
                            name="catMode"
                            checked={categorySelectionMode === 'new'}
                            onChange={() => setCategorySelectionMode('new')}
                            className="accent-emerald-700"
                          />
                          Create New Folder (创建新类目)
                        </label>
                      </div>

                      {categorySelectionMode === 'existing' ? (
                        <select
                          value={newProdCategory}
                          onChange={e => setNewProdCategory(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-bold text-slate-700"
                        >
                          {globalCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          required
                          placeholder="Type new category name... (例如: Cold Brew, Cakes)"
                          value={newProdCustomCategory}
                          onChange={e => setNewProdCustomCategory(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-bold text-slate-700"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Retail Base Price * (单价价格)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-slate-400 text-xs font-mono font-bold">RM</span>
                        <input 
                          type="number"
                          step="0.01"
                          required
                          placeholder="12.50"
                          value={newProdPrice}
                          onChange={e => setNewProdPrice(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden font-mono font-bold text-slate-700"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">Selling Pack Unit * (零售打包单位)</label>
                      <input 
                        type="text"
                        required
                        placeholder="e.g. pack, tray, kg, bag, bundle"
                        value={newProdUnit}
                        onChange={e => setNewProdUnit(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-bold text-slate-700"
                      />
                    </div>

                    <div className="flex items-center pt-5">
                      <label className="flex items-center gap-2 cursor-pointer p-2 bg-white/50 hover:bg-white rounded-xl border border-slate-200/60 select-none">
                        <input
                          type="checkbox"
                          checked={alsoAddToActiveCampaign}
                          onChange={e => setAlsoAddToActiveCampaign(e.target.checked)}
                          className="accent-emerald-700 w-4 h-4 rounded"
                        />
                        <div className="text-left">
                          <span className="text-[11px] font-bold text-slate-700 block leading-tight">Link directly to this campaign?</span>
                          <span className="text-[9px] text-slate-400 block leading-tight">Also sell in current live store tab</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* HIGH-END PRODUCT COVER UPLOADER */}
                  <div className="space-y-2 border-t border-slate-200/50 pt-3">
                    <span className="text-[11px] font-bold text-slate-500 block">Product Cover Picture Setup (上架商品封面图)</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Selection tabs */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4 bg-white/70 p-1.5 border border-slate-100 rounded-xl font-sans">
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                            <input
                              type="radio"
                              name="coverMode"
                              checked={newProdImageOption === 'url'}
                              onChange={() => setNewProdImageOption('url')}
                              className="accent-emerald-700 font-bold"
                            />
                            Direct Image link/URL
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                            <input
                              type="radio"
                              name="coverMode"
                              checked={newProdImageOption === 'upload'}
                              onChange={() => setNewProdImageOption('upload')}
                              className="accent-emerald-700 font-bold"
                            />
                            Upload Device Cover Image
                          </label>
                        </div>

                        {newProdImageOption === 'url' ? (
                          <div className="space-y-1">
                            <input
                              type="url"
                              placeholder="Paste cover photo URL link (e.g., https://images.unsplash.com/...)"
                              value={newProdImageUrl}
                              onChange={e => setNewProdImageUrl(e.target.value)}
                              className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-medium text-slate-700"
                            />
                            <p className="text-[9.5px] text-slate-400 font-sans">Unsplash has excellent free high-ref pictures for veggies & meats.</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {/* Drag and Drop Zone */}
                            <div
                              onDragOver={(e) => {
                                e.preventDefault();
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    setNewProdImageBase64(reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              onClick={() => {
                                document.getElementById('device-image-picker')?.click();
                              }}
                              className="border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-4 text-center cursor-pointer bg-white/40 hover:bg-white transition-all flex flex-col items-center justify-center gap-1 font-sans"
                            >
                              <span className="text-lg">📷</span>
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Drag cover image here or click</span>
                              <span className="text-[9px] text-slate-400">Supports JPG, PNG (Max 2MB)</span>
                              <input
                                id="device-image-picker"
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setNewProdImageBase64(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Cover Preview Rendering Area */}
                      <div className="bg-white/40 border border-slate-200/50 rounded-2xl p-3 flex items-center justify-center gap-3 font-sans">
                        <div className="w-[80px] h-[80px] rounded-xl bg-slate-100 border border-slate-200/60 overflow-hidden shrink-0 flex items-center justify-center">
                          {newProdImageOption === 'url' && newProdImageUrl.trim() ? (
                            <img src={newProdImageUrl.trim()} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="Preview Output" />
                          ) : newProdImageOption === 'upload' && newProdImageBase64 ? (
                            <img src={newProdImageBase64} className="w-full h-full object-cover" alt="Preview Output" />
                          ) : (
                            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 text-center p-1 leading-tight font-sans">No Cover Preview</span>
                          )}
                        </div>
                        <div className="text-left min-w-0">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-0.5 font-sans">COVER IMAGE PREVIEW</span>
                          <span className="text-xs font-bold text-slate-800 block truncate font-sans" style={{ maxWidth: '180px' }}>
                            {newProdName || '(Provide Product Name)'}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5 font-sans">
                            Category: {categorySelectionMode === 'new' && newProdCustomCategory.trim() ? newProdCustomCategory.trim() : newProdCategory}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Short Sourcing Description (商品说明简述)</label>
                    <input 
                      type="text"
                      placeholder="e.g. Sourced fresh at dawn, pesticide-free, quality guaranteed."
                      value={newProdDescription}
                      onChange={e => setNewProdDescription(e.target.value)}
                      className="w-full bg-white border border-slate-200/50 focus:border-emerald-505 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-medium text-slate-700"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-emerald-100 font-sans">
                    <button
                      type="button"
                      onClick={() => setIsAddingProduct(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full font-bold text-xs cursor-pointer text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-xs uppercase tracking-widest shadow-md cursor-pointer"
                    >
                      ✓ Publish / List Product
                    </button>
                  </div>
                </form>
              )}

            </div>
          )}

          {/* TAB 5: GROUP BUY CAMPAIGN CONFIGS 编辑面板 */}
          {activeTab === 'settings' && (
            <div className="max-w-xl">
              <form onSubmit={handleSaveSettings} className="space-y-5">
                <h4 className="font-black text-slate-800 text-xs uppercase tracking-wide border-b border-slate-100 pb-3">Configure Community Campaign</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Sourcing Merchant / Farm Name</label>
                    <input
                      type="text"
                      required
                      value={editedMerchant}
                      onChange={e => setEditedMerchant(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white transition-all rounded-xl px-3 py-2.5 text-xs focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Order Deadline Cutoff</label>
                    <input
                      type="datetime-local"
                      required
                      value={editedDeadline}
                      onChange={e => setEditedDeadline(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white transition-all rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Handling Fee per Neighbour (RM)</label>
                    <input
                      type="number"
                      step="0.05"
                      required
                      value={editedFee}
                      onChange={e => setEditedFee(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white transition-all rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Organizer Phone (DuitNow/TNG Target)</label>
                    <input
                      type="text"
                      required
                      value={editedOrgPhone}
                      onChange={e => setEditedOrgPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white transition-all rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Organizer Representative Full Name</label>
                  <input
                    type="text"
                    required
                    value={editedOrgName}
                    onChange={e => setEditedOrgName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white transition-all rounded-xl px-3 py-2.5 text-xs focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-750 text-white rounded-full font-black text-xs uppercase tracking-widest shadow-md transition-all cursor-pointer"
                >
                  Save Group Configurations
                </button>
              </form>

              {/* Divider */}
              <div className="my-8 border-t border-slate-100" />

              {/* SECTION: Bulk Quantity Discount Tiers Manager */}
              <div className="space-y-6">
                <div>
                  <h4 className="font-black text-slate-800 text-xs uppercase tracking-wide">🏷️ Configure Bulk Qty Discount Tiers & Milestones (折扣阶梯与起航线设定)</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    {campaignMode === 'by_amount' 
                      ? 'Set combined purchase values (RM) required to trigger tiered discount off the original base product prices.'
                      : 'Set total group ordered quantities required to trigger tiered discount off the original base product prices.'}
                  </p>
                </div>

                {/* List of current discount tiers */}
                <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-4 divide-y divide-slate-100 space-y-1">
                  <div className="grid grid-cols-12 text-[10px] font-extrabold text-slate-400 tracking-wider uppercase pb-2 px-1">
                    <span className="col-span-4 text-left">Tier Name / Label</span>
                    <span className="col-span-4 text-center">Required Target ({campaignMode === 'by_amount' ? 'RM' : 'units'})</span>
                    <span className="col-span-3 text-center">Discount (%)</span>
                    <span className="col-span-1 text-right">Delete</span>
                  </div>
                  
                  {discountTiers.map((tier, idx) => (
                    <div key={tier.id} className="grid grid-cols-12 gap-2 items-center py-2 px-1 text-xs text-slate-700">
                      {/* Label Input */}
                      <div className="col-span-4">
                        <input
                          type="text"
                          value={tier.label}
                          onChange={(e) => {
                            const updated = [...discountTiers];
                            updated[idx] = { ...tier, label: e.target.value };
                            onUpdateDiscountTiers(updated);
                          }}
                          className="bg-white border border-slate-200 focus:border-emerald-500 text-[11px] font-bold rounded-lg px-2 py-1 w-full focus:outline-hidden"
                          title="Rename Discount Tier"
                        />
                      </div>

                      {/* Required Metric value */}
                      <div className="col-span-4 flex items-center justify-center gap-1.5 font-mono">
                        {tier.requiredQuantity === 0 ? (
                          <span className="text-[10px] font-extrabold text-slate-400 select-none italic text-center w-full">Base Price (无门槛)</span>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            {campaignMode === 'by_amount' && <span className="text-slate-405 font-sans font-bold">RM</span>}
                            <input
                              type="number"
                              min="1"
                              value={tier.requiredQuantity}
                              onChange={(e) => {
                                let val = parseInt(e.target.value, 10);
                                if (isNaN(val)) val = 0;
                                const updated = [...discountTiers];
                                updated[idx] = { ...tier, requiredQuantity: val };
                                // Sort has to be done after or simple edit
                                onUpdateDiscountTiers(updated);
                              }}
                              className="bg-white border border-slate-200 focus:border-emerald-500 font-bold rounded-lg px-2 py-1 text-center w-20 focus:outline-hidden"
                              title="Set target group order milestone"
                            />
                            {campaignMode !== 'by_amount' && <span className="text-[9px] text-slate-400 font-sans font-medium">items</span>}
                          </div>
                        )}
                      </div>

                      {/* Discount percentage edit */}
                      <div className="col-span-3 flex items-center justify-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={tier.discountPercent}
                          onChange={(e) => {
                            let val = parseFloat(e.target.value);
                            if (isNaN(val)) val = 0;
                            if (val > 100) val = 100;
                            const updated = [...discountTiers];
                            updated[idx] = { ...tier, discountPercent: val };
                            onUpdateDiscountTiers(updated);
                          }}
                          className="bg-white border border-slate-200 focus:border-orange-500 font-bold text-center w-14 rounded-lg px-2 py-1 focus:outline-hidden"
                        />
                        <span className="text-[10px] font-black text-orange-600">% OFF</span>
                      </div>

                      {/* Action */}
                      <div className="col-span-1 text-right">
                        {tier.requiredQuantity === 0 ? (
                          <span className="text-[10px] font-bold text-slate-300 italic select-none pr-2">-</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteTier(tier.id)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer pr-2"
                            title="Delete tier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {discountTiers.length === 0 && (
                    <p className="text-center text-xs text-slate-400 py-4">No discount tiers configured. Base price will apply.</p>
                  )}
                </div>

                {/* Real-time Profit Margin Table of Tiers */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 font-sans shadow-3xs">
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide">📊 Real-time Profit Margin Overview (阶梯利润率即时核算)</h5>
                    <p className="text-[10px] text-slate-400">Direct breakdown of all wholesale margins and discounted prices for each discount tier.</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px] font-semibold text-slate-600">
                      <thead>
                        <tr className="border-b border-slate-200 text-[9.5px] uppercase text-slate-400">
                          <th className="py-2 pr-2">Item Specifications / Costs</th>
                          <th className="py-2 text-center bg-slate-50 border-l border-slate-100">Base Price (Retail)</th>
                          {discountTiers.filter(t => t.requiredQuantity > 0).map(t => (
                            <th key={t.id} className="py-2 text-center border-l border-slate-100 bg-emerald-50/25">
                              {t.label} (-{t.discountPercent}%)
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {campaignProducts.map(prod => {
                          const cost = prod.costPrice || 0;
                          const baseProfit = prod.price - cost;
                          const baseMargin = prod.price > 0 ? (baseProfit / prod.price) * 100 : 0;
                          
                          return (
                            <tr key={prod.id} className="hover:bg-slate-50/50">
                              <td className="py-2.5 pr-2 text-left">
                                <span className="font-bold text-slate-855 block">{prod.name}</span>
                                <span className="text-[9px] text-slate-400 uppercase tracking-wide">
                                  Cost: RM {cost.toFixed(2)} • Retail Price: RM {prod.price.toFixed(2)} / {prod.unit}
                                </span>
                              </td>
                              {/* Base Price Column */}
                              <td className="py-2.5 text-center bg-slate-50/40 border-l border-slate-100 font-mono">
                                <span className="font-extrabold text-slate-700 block text-xs">RM {prod.price.toFixed(2)}</span>
                                <span className={`text-[10px] font-bold block ${baseProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                  RM {baseProfit.toFixed(2)} ({baseMargin.toFixed(0)}%)
                                </span>
                              </td>
                              {/* Dynamic Tier Columns */}
                              {discountTiers.filter(t => t.requiredQuantity > 0).map(t => {
                                const discPrice = prod.price * (1 - t.discountPercent / 100);
                                const profit = discPrice - cost;
                                const margin = discPrice > 0 ? (profit / discPrice) * 100 : 0;
                                const isPositive = profit >= 0;
                                return (
                                  <td key={t.id} className="py-2.5 text-center border-l border-slate-100 font-mono">
                                    <span className="font-extrabold text-emerald-800 block text-xs">RM {discPrice.toFixed(2)}</span>
                                    <span className={`text-[10px] font-bold block ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                                      RM {profit.toFixed(2)} ({margin.toFixed(0)}%)
                                    </span>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Add new discount tier form */}
                <form onSubmit={handleAddTierSubmit} className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 space-y-4">
                  <h5 className="font-extrabold text-emerald-950 text-xs uppercase tracking-wider">➕ Add Custom Discount Tier (新增折扣阶梯)</h5>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 block mb-1">Tier Name (e.g. Bronze Tier)</label>
                      <input 
                        type="text"
                        required
                        placeholder="Bronze Tier"
                        value={newTierLabel}
                        onChange={e => setNewTierLabel(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs focus:outline-hidden"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 block mb-1">
                        {campaignMode === 'by_amount' ? 'Required Min Purchase (RM)' : 'Required Min Joint Qty (items)'}
                      </label>
                      <input 
                        type="number"
                        required
                        min="1"
                        placeholder={campaignMode === 'by_amount' ? "250" : "35"}
                        value={newTierQty}
                        onChange={e => setNewTierQty(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-xs focus:outline-hidden font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 block mb-1">Discount Percent (%)</label>
                      <div className="relative">
                        <input 
                          type="number"
                          required
                          min="0"
                          max="100"
                          step="0.5"
                          placeholder="8"
                          value={newTierPercent}
                          onChange={e => setNewTierPercent(e.target.value)}
                          className="w-full bg-white border border-slate-200 pl-3 pr-7 py-2 text-xs focus:border-emerald-500 rounded-xl focus:outline-hidden font-mono"
                        />
                        <span className="absolute right-3 top-2 text-slate-400 text-xs font-mono">%</span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Real-time Profit Margin Preview */}
                  {newTierPercent && !isNaN(parseFloat(newTierPercent)) && (
                    <div className="bg-white rounded-xl p-3 border border-emerald-100/60 mt-2 space-y-2 font-sans">
                      <span className="text-[10px] font-bold text-orange-850 bg-orange-50 self-start px-2 py-0.5 rounded uppercase block">
                        📊 Real-time Profit Margin at {parseFloat(newTierPercent)}% Discount (即时利润试算表)
                      </span>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px] font-semibold text-slate-600">
                          <thead>
                            <tr className="border-b border-slate-100 text-[10px] uppercase text-slate-400">
                              <th className="py-1">Product Name</th>
                              <th className="py-1 text-center">Cost (RM)</th>
                              <th className="py-1 text-center">Base Price (RM)</th>
                              <th className="py-1 text-center">Discounted Price</th>
                              <th className="py-1 text-right">Profit Margin (RM & %)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {campaignProducts.map(prod => {
                              const cost = prod.costPrice || 0;
                              const discPct = parseFloat(newTierPercent) || 0;
                              const discPrice = prod.price * (1 - discPct / 100);
                              const profitRM = discPrice - cost;
                              const marginPct = discPrice > 0 ? (profitRM / discPrice) * 100 : 0;
                              const isPositive = profitRM >= 0;

                              return (
                                <tr key={prod.id} className="hover:bg-slate-50/50">
                                  <td className="py-1.5 font-bold text-slate-750">{prod.name}</td>
                                  <td className="py-1.5 text-center font-mono font-bold text-slate-500">RM {cost.toFixed(2)}</td>
                                  <td className="py-1.5 text-center font-mono font-bold text-slate-500">RM {prod.price.toFixed(2)}</td>
                                  <td className="py-1.5 text-center font-mono font-bold text-emerald-800">RM {discPrice.toFixed(2)}</td>
                                  <td className={`py-1.5 text-right font-mono font-black ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                                    RM {profitRM.toFixed(2)} ({marginPct.toFixed(1)}%)
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-[11px] uppercase tracking-wider shadow-sm cursor-pointer"
                    >
                      ✓ Create Tier
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 6: NEIGHBOR ACTIVITY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {language === 'zh' ? '实时邻居进驻 & 下单活动流' : 'Live Neighbors Feed & Order Activities'}
                </h4>
                <p className="text-xs text-slate-400">
                  {language === 'zh' ? '查看本房间内的所有下单、废单、改单以及确认拿货的时间记录' : 'Review live timestamps of placing, modifying, canceling and collecting orders inside this campaign.'}
                </p>
              </div>

              {/* Activity Log list */}
              {(() => {
                const roomLogs = (activityLogs || []).filter(log => log.roomId === activeRoomId);

                if (roomLogs.length === 0) {
                  return (
                    <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-8 text-center text-slate-450 italic text-xs font-sans">
                      {language === 'zh' ? '暂无本场活动动态日志。' : 'No activity logs in this campaign room yet.'}
                    </div>
                  );
                }

                return (
                  <div className="border border-slate-200/60 bg-white rounded-2xl p-4 divide-y divide-slate-100 max-h-[500px] overflow-y-auto shadow-3xs text-left">
                    {roomLogs.map((log) => {
                      // Determine elegant colors based on text keywords/types
                      const isOrder = log.message.includes('order') || log.message.includes('Order') || log.message.includes('订单') || log.message.includes('Pesanan');
                      const isDelete = log.message.includes('Canceled') || log.message.includes('Deleted') || log.message.includes('canceled') || log.message.includes('cancel') || log.message.includes('取消') || log.message.includes('Batal');
                      const isPayment = log.message.includes('payment') || log.message.includes('Paid') || log.message.includes('paid') || log.message.includes('approved') || log.message.includes('Pay') || log.message.includes('付款') || log.message.includes('Bayar');
                      const isEdit = log.message.includes('modified') || log.message.includes('edited') || log.message.includes('modified') || log.message.includes('修改') || log.message.includes('Kemaskini');

                      let badgeClass = 'bg-blue-50 text-blue-700';
                      let label = 'System';

                      if (isDelete) {
                        badgeClass = 'bg-rose-50 text-rose-700 border border-rose-100';
                        label = language === 'zh' ? '废单/取消' : 'Cancel';
                      } else if (isEdit) {
                        badgeClass = 'bg-amber-50 text-amber-700 border border-amber-100';
                        label = language === 'zh' ? '改单' : 'Update';
                      } else if (isPayment) {
                        badgeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                        label = language === 'zh' ? '款项审核' : 'Payment';
                      } else if (isOrder) {
                        badgeClass = 'bg-indigo-50 text-indigo-700 border border-indigo-100';
                        label = language === 'zh' ? '拼单下单' : 'Order';
                      }

                      return (
                        <div key={log.id} className="py-3 flex items-start gap-3 text-xs font-sans">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${badgeClass}`}>
                            {label}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-slate-855 font-medium leading-relaxed break-words whitespace-normal font-sans">
                              {log.message}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-1">
                              {new Date(log.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

        </div>
      </div>

      {zoomedImage && (
        <ImageZoomModal src={zoomedImage} onClose={() => setZoomedImage(null)} />
      )}

    </div>
  );
}
