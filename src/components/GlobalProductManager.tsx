import React, { useState, useMemo } from 'react';
import { 
  Plus, Edit3, Trash2, Search, Check, X, FolderPlus, Tag, Package, Image, AlertCircle, Sparkles, TrendingUp
} from 'lucide-react';
import { Product, GroupBuyRoom } from '../types';

interface GlobalProductManagerProps {
  globalProducts: Product[];
  globalCategories: string[];
  allRooms: GroupBuyRoom[];
  onAddProduct: (newProduct: Omit<Product, 'id'>, alsoAddToActiveRoom: boolean) => void;
  onUpdateProductPrice: (productId: string, newPrice: number) => void;
  onAddCategory: (category: string) => void;
  onDeleteProduct: (productId: string) => void;
  // A new handler to support complete updates of other product fields natively
  onUpdateProductDetails?: (updatedProduct: Product) => void;
  onRestoreProduct?: (productId: string) => void;
  onPermanentDeleteProduct?: (productId: string) => void;
  language?: 'en' | 'zh' | 'ms';
  onEditCategory?: (oldCatName: string, newCatName: string) => void;
  onDeleteCategory?: (catName: string) => void;
}

export default function GlobalProductManager({
  globalProducts,
  globalCategories,
  allRooms,
  onAddProduct,
  onUpdateProductPrice,
  onAddCategory,
  onDeleteProduct,
  onUpdateProductDetails,
  onRestoreProduct,
  onPermanentDeleteProduct,
  language = 'en',
  onEditCategory,
  onDeleteCategory
}: GlobalProductManagerProps) {
  // --- Search & Filter state ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // --- Add Product Form states ---
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [categorySelectionMode, setCategorySelectionMode] = useState<'existing' | 'new'>('existing');
  const [newProdCategory, setNewProdCategory] = useState(globalCategories[0] || 'Vegetables');
  const [newProdCustomCategory, setNewProdCustomCategory] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCostPrice, setNewProdCostPrice] = useState('');
  const [newProdUnit, setNewProdUnit] = useState('');
  const [newProdDescription, setNewProdDescription] = useState('');
  const [newProdImageOption, setNewProdImageOption] = useState<'url' | 'upload'>('url');
  const [newProdImageUrl, setNewProdImageUrl] = useState('');
  const [newProdImageBase64, setNewProdImageBase64] = useState('');

  // --- Edit Product Form states ---
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editPriceValue, setEditPriceValue] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editImageOption, setEditImageOption] = useState<'url' | 'upload'>('url');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editImageBase64, setEditImageBase64] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // --- Quick price edit states ---
  const [quickPriceEditingId, setQuickPriceEditingId] = useState<string | null>(null);
  const [quickPriceValue, setQuickPriceValue] = useState('');

  // --- Quick category creation state ---
  const [newCategoryName, setNewCategoryName] = useState('');

  // --- Inline delete helper state ---
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // --- Calulate Stats for each product in Master Catalog ---
  const getProductHistoricalStats = (prodId: string, prodName: string) => {
    let totalSold = 0;
    const priceSet = new Set<number>();
    
    allRooms.forEach(room => {
      room.orders.forEach(order => {
        if (order.paymentStatus === 'approved' || order.paymentStatus === 'paid_submitted') {
          order.items.forEach(item => {
            if (
              item.productId === prodId || 
              item.productName.trim().toLowerCase() === prodName.trim().toLowerCase()
            ) {
              totalSold += item.quantity;
              priceSet.add(item.unitPrice);
            }
          });
        }
      });
    });

    return {
      totalSold,
      pastPrices: Array.from(priceSet)
    };
  };

  // --- Submit Add Product ---
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice || !newProdUnit.trim()) {
      alert('Please fill out all required fields marked with *');
      return;
    }

    const finalCategory = categorySelectionMode === 'new' && newProdCustomCategory.trim()
      ? newProdCustomCategory.trim()
      : newProdCategory;

    const finalImage = newProdImageOption === 'url' && newProdImageUrl.trim()
      ? newProdImageUrl.trim()
      : newProdImageBase64 || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23E2E8F0"><rect width="100%" height="100%"/><text x="50%" y="55%" text-anchor="middle" font-family="sans-serif" font-size="10" fill="%2394A3B8">No Image</text></svg>';

    const parsedPrice = parseFloat(newProdPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      alert('Sourcing unit price must be higher than RM 0.00!');
      return;
    }

    const parsedCostPrice = parseFloat(newProdCostPrice) || 0;

    onAddProduct({
      name: newProdName.trim(),
      category: finalCategory,
      price: parsedPrice,
      costPrice: parsedCostPrice,
      unit: newProdUnit.trim(),
      description: newProdDescription.trim() || 'No description provided.',
      image: finalImage
    }, false); // don't auto-link to arbitrary active campaign, let leader choose inside room

    // Clear and collapse
    setNewProdName('');
    setNewProdPrice('');
    setNewProdCostPrice('');
    setNewProdUnit('');
    setNewProdDescription('');
    setNewProdImageUrl('');
    setNewProdImageBase64('');
    setIsAddingProduct(false);
  };

  // --- Submit Edit Product Details ---
  const handleSaveProductEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editName.trim() || !editPriceValue || !editUnit.trim()) {
      alert('Required values cannot be blank!');
      return;
    }

    const parsedPrice = parseFloat(editPriceValue);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      alert('Retail price must be positive balance.');
      return;
    }

    const parsedCostPrice = parseFloat(editCostPrice) || 0;

    const finalImage = editImageOption === 'url' && editImageUrl.trim()
      ? editImageUrl.trim()
      : editImageBase64 || editingProduct.image;

    const updated: Product = {
      ...editingProduct,
      name: editName.trim(),
      category: editCategory,
      price: parsedPrice,
      costPrice: parsedCostPrice,
      unit: editUnit.trim(),
      image: finalImage,
      description: editDescription.trim()
    };

    if (onUpdateProductDetails) {
      onUpdateProductDetails(updated);
    } else {
      // Fallback if App.tsx handler is not yet re-routed
      onUpdateProductPrice(editingProduct.id, parsedPrice);
    }

    setEditingProduct(null);
  };

  // --- Quick category creation ---
  const handleQuickCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    onAddCategory(newCategoryName.trim());
    setNewCategoryName('');
  };

  // --- Filter and group products ---
  const activeProducts = useMemo(() => {
    return globalProducts.filter(p => !p.deletedAt);
  }, [globalProducts]);

  const filteredProducts = useMemo(() => {
    return activeProducts.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [activeProducts, searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      
      {/* 📊 MASTER STOICHEOMETRY SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white border border-slate-200/60 rounded-2xl p-4.5 text-left flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Master Inventory size</span>
            <span className="text-xl font-sans font-black text-slate-800">{activeProducts.length} Items listed</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            📦
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-2xl p-4.5 text-left flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Active Folders (Categories)</span>
            <span className="text-xl font-sans font-black text-slate-800">{globalCategories.length} Catalogs</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            📂
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-2xl p-4.5 text-left flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Community Cumulative Sales</span>
            <span className="text-xl font-sans font-black text-slate-800">
              {activeProducts.reduce((sum, p) => sum + getProductHistoricalStats(p.id, p.name).totalSold, 0)} Units Sold
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold font-mono">
            📈
          </div>
        </div>

      </div>

      {/* 🚀 QUICK ACTION PANEL (Add product/category directly) */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Search and Catalog directory selector */}
        <div className="flex items-center gap-2.5 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search master catalog... (搜索大库商品)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200/85 pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-hidden focus:border-emerald-600 font-medium"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-200/85 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-hidden"
          >
            <option value="all">📁 All Categories (全部分类)</option>
            {globalCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => setIsAddingProduct(!isAddingProduct)}
            className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isAddingProduct ? '✕ Close Sourcing' : '➕ List New Master Produce (上架新品)'}
          </button>
        </div>

      </div>

      {/* COLLAPSIBLE FORM: ADD NEW PRODUCT */}
      {isAddingProduct && (
        <form onSubmit={handleAddProductSubmit} className="bg-gradient-to-br from-[#F4F7F2] to-emerald-50/20 border-2 border-emerald-100/60 rounded-[2rem] p-6 space-y-4 text-left animate-in fade-in duration-200">
          <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
            <h4 className="font-serif font-black text-emerald-950 text-sm">List New Produce to Global Inventory Catalog</h4>
            <button type="button" onClick={() => setIsAddingProduct(false)} className="text-slate-400 hover:text-slate-600 text-xs font-bold">✕ Close</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Product Name * (商品名称)</label>
              <input 
                type="text"
                required
                placeholder="e.g. Organic Cameroon Highland Romaine Lettuce"
                value={newProdName}
                onChange={e => setNewProdName(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-semibold text-slate-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 block">Category Folder Catalog * (大类目录)</label>
              <div className="flex items-center gap-4 bg-white/70 p-1.5 border border-slate-100 rounded-xl">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                  <input
                    type="radio"
                    name="catMode"
                    checked={categorySelectionMode === 'existing'}
                    onChange={() => setCategorySelectionMode('existing')}
                    className="accent-emerald-700"
                  />
                  Existing Folder
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                  <input
                    type="radio"
                    name="catMode"
                    checked={categorySelectionMode === 'new'}
                    onChange={() => {
                      setCategorySelectionMode('new');
                      if (globalCategories.length > 0 && !newProdCategory) {
                        setNewProdCategory(globalCategories[0]);
                      }
                    }}
                    className="accent-emerald-700"
                  />
                  Create New Folder (新建目录)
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
                  placeholder="Type new folder name... (例如: Bakery, Imported Seafood)"
                  value={newProdCustomCategory}
                  onChange={e => setNewProdCustomCategory(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-bold text-slate-700"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Retail Base Price * (批发/起拍单价)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400 text-xs font-mono font-bold">RM</span>
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="12.50"
                  value={newProdPrice}
                  onChange={e => setNewProdPrice(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Cost Price (进货成本/底线单价)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400 text-xs font-mono font-bold">RM</span>
                <input 
                  type="number"
                  step="0.01"
                  placeholder="8.00"
                  value={newProdCostPrice}
                  onChange={e => setNewProdCostPrice(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Standard Selling Unit * (打包规格单位)</label>
              <input 
                type="text"
                required
                placeholder="e.g. tray of 30, bundle of 500g, kg, bucket"
                value={newProdUnit}
                onChange={e => setNewProdUnit(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-bold text-slate-700"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Product Description (商品简述)</label>
              <input 
                type="text"
                placeholder="e.g. Organic certified, freshly harvested, delivered chilled."
                value={newProdDescription}
                onChange={e => setNewProdDescription(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-semibold text-slate-600"
              />
            </div>
          </div>

          {/* COVER IMAGE ACCELERATOR FOR NEW MASTER LISTINGS */}
          <div className="space-y-2 border-t border-emerald-100 pt-3">
            <span className="text-[11px] font-bold text-slate-500 block">Product Cover Photo (上传/添加封面图)</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-4 bg-white/70 p-1.5 border border-slate-100 rounded-xl">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                    <input
                      type="radio"
                      name="newCoverMode"
                      checked={newProdImageOption === 'url'}
                      onChange={() => setNewProdImageOption('url')}
                      className="accent-emerald-700"
                    />
                    Copy Unsplash / Web URL Link
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                    <input
                      type="radio"
                      name="newCoverMode"
                      checked={newProdImageOption === 'upload'}
                      onChange={() => setNewProdImageOption('upload')}
                      className="accent-emerald-700"
                    />
                    Upload Local Device Image
                  </label>
                </div>

                {newProdImageOption === 'url' ? (
                  <input
                    type="url"
                    placeholder="Paste high-res cover image URL link..."
                    value={newProdImageUrl}
                    onChange={e => setNewProdImageUrl(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs focus:outline-hidden font-medium text-slate-700"
                  />
                ) : (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setNewProdImageBase64(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    onClick={() => document.getElementById('new-master-image-picker')?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-4 text-center cursor-pointer bg-white hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-1"
                  >
                    <span className="text-lg">📷</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Drag Image Here or Click</span>
                    <span className="text-[9px] text-slate-400">Supports JPG, PNG (Max 1MB)</span>
                    <input
                      id="new-master-image-picker"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setNewProdImageBase64(reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {/* COVER IMAGE PREVIEW PANEL */}
              <div className="bg-white/70 border border-slate-200/50 rounded-2xl p-3 flex items-center justify-start gap-4">
                <div className="w-[70px] h-[70px] rounded-xl bg-slate-100 border border-slate-200/60 overflow-hidden flex items-center justify-center shrink-0">
                  {newProdImageOption === 'url' && newProdImageUrl.trim() ? (
                    <img src={newProdImageUrl.trim()} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                  ) : newProdImageOption === 'upload' && newProdImageBase64 ? (
                    <img src={newProdImageBase64} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <span className="text-[9px] uppercase font-black text-slate-400 text-center leading-tight">No Image Ready</span>
                  )}
                </div>
                <div>
                  <span className="inline-block px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider rounded-md mb-1">Catalog Banner View</span>
                  <div className="text-xs font-black text-slate-800 truncate" style={{ maxWidth: '180px' }}>{newProdName || '(Specify product name above)'}</div>
                  <div className="text-[10px] text-slate-400 font-medium">Category: {categorySelectionMode === 'new' && newProdCustomCategory.trim() ? newProdCustomCategory.trim() : newProdCategory}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-emerald-100">
            <button
              type="button"
              onClick={() => setIsAddingProduct(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-md cursor-pointer"
            >
              ✓ List Product Globally
            </button>
          </div>
        </form>
      )}

      {/* 📂 STANDALONE CATEGORIES DIRECTORY SPECS WITH MANAGEMENT */}
      <div className="bg-slate-50 border border-slate-200/50 rounded-[1.5rem] p-5 text-left space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-100 pb-3">
          <div>
            <h5 className="text-xs font-extrabold text-slate-800">
              {language === 'zh' ? '📁 选品大库品类与目录管理' : language === 'ms' ? '📁 Pengurusan Kategori & Folder' : '📁 Category Folder & Catalog Management'}
            </h5>
            <p className="text-[10px] text-slate-400">
              {language === 'zh' ? '在此管理商品分类。修改分类名称将同步更新大库及拼单内已有商品所属的品类标签。' : language === 'ms' ? 'Urus folder produk di sini. Mengedit kategori akan mengemas kini barangan sedia ada.' : 'Urus your category structures. Renaming synchronizes all existing products using that label dynamically.'}
            </p>
          </div>

          <form onSubmit={handleQuickCategorySubmit} className="flex items-center gap-1.5 w-full sm:w-auto shrink-0">
            <input
              type="text"
              placeholder={language === 'zh' ? '输入分类名...例如：烘焙甜点' : language === 'ms' ? 'Nama folder baru...' : 'Type new folder... (e.g. Bakery)'}
              value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs w-full sm:w-48 focus:outline-hidden font-semibold text-slate-700"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap border-none leading-none shadow-3xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              {language === 'zh' ? '添加品类' : language === 'ms' ? 'Tambah' : 'Create'}
            </button>
          </form>
        </div>

        {/* Categories Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {globalCategories.map(cat => {
            const count = (globalProducts || []).filter(p => !p.deletedAt && p.category === cat).length;
            return (
              <CategoryItemRow
                key={cat}
                category={cat}
                productCount={count}
                onEditCategory={onEditCategory}
                onDeleteCategory={onDeleteCategory}
                language={language as any}
              />
            );
          })}
        </div>
      </div>

      {/* 📋 GLOBAL MAIN PRODUCTS GRID LIST */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            📋 Master Database Listings ({filteredProducts.length} items found)
          </span>
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }} 
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Clear current search filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {filteredProducts.map(p => {
            const stats = getProductHistoricalStats(p.id, p.name);
            return (
              <div key={p.id} className="bg-white border border-slate-200/50 hover:border-emerald-300 rounded-3xl p-4 flex gap-4 justify-between items-start transition-all duration-300 shadow-3xs hover:shadow-xs group relative">
                
                <div className="flex gap-4 min-w-0">
                  {/* Photo Cover thumbnail */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border border-slate-100/80 overflow-hidden shrink-0 flex items-center justify-center">
                    {p.image && (p.image.startsWith('http') || p.image.startsWith('data:image')) ? (
                      <img src={p.image} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={p.name} />
                    ) : (
                      <div className="text-[10px] text-slate-400 font-mono font-bold text-center leading-tight">No Pic</div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-black uppercase tracking-wider rounded-md mb-1">{p.category}</span>
                    <h5 className="font-serif font-black text-sm text-slate-800 break-words whitespace-normal leading-normal" title={p.name}>{p.name}</h5>
                    
                    <div className="text-xs text-slate-400 mt-1 space-y-0.5 leading-normal">
                      <p className="line-clamp-1">{p.description}</p>
                      
                      <div className="flex items-center gap-3 pt-1 text-[10px]">
                        <span className="text-slate-500">
                          Package spec: <strong className="text-slate-800 font-semibold uppercase">{p.unit}</strong>
                        </span>
                        <span>•</span>
                        <span className="text-emerald-700 font-bold">
                          🛒 Combined Sold: {stats.totalSold} {p.unit}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 pt-1.5 font-mono text-[10px] font-bold">
                        <span className="text-emerald-700">Retail: RM {p.price.toFixed(2)}</span>
                        <span className="text-slate-300">|</span>
                        <span className="text-slate-500">Cost: RM {(p.costPrice || 0).toFixed(2)}</span>
                        <span className="text-slate-300">|</span>
                        <span className="text-orange-600">Profit: RM {(p.price - (p.costPrice || 0)).toFixed(2)} ({p.price > 0 ? (((p.price - (p.costPrice || 0)) / p.price) * 100).toFixed(1) : '0.0'}%)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing Edit trigger & Permanently Delete Controls */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="text-right">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold block">Retail Price</span>
                    <span className="font-mono text-base font-black text-emerald-800">
                      RM {p.price.toFixed(2)}
                    </span>
                  </div>

                  {quickPriceEditingId === p.id ? (
                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
                      <input
                        type="number"
                        step="0.01"
                        value={quickPriceValue}
                        onChange={e => setQuickPriceValue(e.target.value)}
                        className="bg-white w-16 border-none px-1.5 py-1 text-xs text-center font-bold font-mono focus:outline-hidden text-slate-800"
                        placeholder="RM"
                      />
                      <button
                        onClick={() => {
                          const parsed = parseFloat(quickPriceValue);
                          if (!isNaN(parsed) && parsed > 0) {
                            onUpdateProductPrice(p.id, parsed);
                          }
                          setQuickPriceEditingId(null);
                        }}
                        className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md cursor-pointer"
                        title="Save price"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setQuickPriceEditingId(null)}
                        className="p-1.5 bg-slate-200 text-slate-500 rounded-md cursor-pointer hover:bg-slate-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 pt-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      
                      {/* Fully Modify Product details */}
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setEditName(p.name);
                          setEditCategory(p.category);
                          setEditPriceValue(p.price.toString());
                          setEditCostPrice(p.costPrice ? p.costPrice.toString() : '');
                          setEditUnit(p.unit);
                          setEditDescription(p.description || '');
                          if (p.image && p.image.startsWith('http')) {
                            setEditImageOption('url');
                            setEditImageUrl(p.image);
                          } else {
                            setEditImageOption('upload');
                            setEditImageBase64(p.image || '');
                          }
                        }}
                        className="p-1.5 hover:bg-emerald-50 text-slate-400 hover:text-emerald-700 rounded-lg border border-slate-100 hover:border-emerald-200 transition-all cursor-pointer"
                        title="Edit Master Product Details (编辑详细参数)"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          setQuickPriceEditingId(p.id);
                          setQuickPriceValue(p.price.toFixed(2));
                        }}
                        className="p-1 px-2 border border-slate-200 hover:border-emerald-200 bg-slate-50 hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                        title="Fast Overwrite Base Price"
                      >
                        $ Price
                      </button>

                      {confirmDeleteId === p.id ? (
                        <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg p-0.5 animate-in fade-in duration-100">
                          <span className="text-[9px] font-black text-red-700 px-1 font-sans">Delete?</span>
                          <button
                            onClick={() => {
                              onDeleteProduct(p.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-1.5 py-0.5 bg-red-600 hover:bg-red-750 text-white text-[9px] font-extrabold rounded-md cursor-pointer font-sans"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[9px] font-extrabold rounded-md cursor-pointer font-sans"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setConfirmDeleteId(p.id);
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg border border-transparent hover:border-red-150 transition-all cursor-pointer"
                          title="Delete Permanently (永久删除此商品)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                    </div>
                  )}

                </div>

              </div>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="col-span-full border border-dashed border-slate-200 bg-white rounded-3xl p-10 text-center text-slate-400">
              <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold">No direct product listings fall under this filters.</p>
              <p className="text-[10px] text-slate-400 mt-1">Try to refine search terms, reset category directory filters, or tap Sourcing to register brand new produce!</p>
            </div>
          )}
        </div>
      </div>

      {/* 🍎 Recently Deleted Products Section inside Material Directory */}
      {(() => {
        const deletedProducts = globalProducts.filter(p => !!p.deletedAt);
        if (deletedProducts.length === 0) return null;
        return (
          <div className="bg-slate-100/80 border border-slate-200/60 rounded-[2rem] p-6 space-y-4 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
              <div>
                <h4 className="font-sans font-black text-rose-800 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  {language === 'zh'
                    ? '🗑️ 最近已删除的商品 (30天内可恢复)'
                    : language === 'ms'
                    ? '🗑️ Barangan Dipadam Baru-baru Ini (Simpan 30 hari)'
                    : '🗑️ Recently Deleted Products (Kept for 30 days)'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  {language === 'zh'
                    ? '已删除的商品将安全保留30天，期满未恢复（点击恢复按钮）的商品将被自动永久删除。'
                    : language === 'ms'
                    ? 'Barangan dipadam disimpan selama 30 hari sebelum dibuang selama-lamanya.'
                    : 'Deleted products can be restored to the master catalog or permanently deleted.'}
                </p>
              </div>
              <span className="bg-slate-200 text-slate-700 text-[10px] font-black font-mono px-3 py-1 rounded-full shrink-0">
                {deletedProducts.length} Pending Clear
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {deletedProducts.map(dp => {
                const deletedDate = new Date(dp.deletedAt || '');
                const daysRemaining = Math.max(1, 30 - Math.floor((Date.now() - deletedDate.getTime()) / (1000 * 60 * 60 * 24)));
                return (
                  <div key={dp.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs flex flex-col justify-between hover:border-slate-350 transition-all">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 font-sans">
                        <span className="text-xl">📦</span>
                        <h5 className="font-sans font-black text-xs text-slate-800 break-words whitespace-normal leading-normal flex-1">{dp.name}</h5>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium">Category: {dp.category || 'Uncategorized'}</p>
                      <p className="text-[10px] text-emerald-800 font-bold">Price: RM {dp.price.toFixed(2)} / {dp.unit}</p>
                      <span className="inline-block bg-orange-50 text-orange-750 text-[9px] font-bold px-2 py-0.5 rounded border border-orange-150 font-mono">
                        ⏱️ {daysRemaining} days remaining till purge
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-3">
                      <button
                        type="button"
                        onClick={() => onRestoreProduct?.(dp.id)}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-700 font-black text-[9.5px] rounded-full transition-colors cursor-pointer"
                      >
                        ♻️ Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => onPermanentDeleteProduct?.(dp.id)}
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
        );
      })()}


      {/* ========================================== */}
      {/* 🏆 FULL PRODUCT DETAILED EDIT MODAL DRAWER */}
      {/* ========================================== */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div 
            className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden text-left flex flex-col max-h-[90vh]"
            onClick={e => e.stopPropagation()}
            id="master-product-edit-modal"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white px-6 py-4.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-200" />
                <h3 className="font-serif font-black text-sm">
                  Modify Master Product Parameters (编辑商品参数)
                </h3>
              </div>
              <button 
                onClick={() => setEditingProduct(null)}
                className="p-1 bg-white/10 hover:bg-white/20 rounded-full text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="p-6 space-y-4 overflow-y-auto">
              
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Product Title name (商品名称)</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Directory category</label>
                  <select
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs focus:outline-hidden font-bold text-slate-705"
                  >
                    {globalCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Selling Pack unit</label>
                  <input
                    type="text"
                    required
                    value={editUnit}
                    onChange={e => setEditUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Base Price (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editPriceValue}
                    onChange={e => setEditPriceValue(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden font-mono font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Cost Price (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={editCostPrice}
                    onChange={e => setEditCostPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden font-mono font-bold text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Short Description</label>
                <textarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden font-medium text-slate-600"
                />
              </div>

              {/* IMAGE SETUP SETUP IN EDIT MODAL */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Update Cover Picture (更新商品图片)</span>
                
                <div className="flex items-center gap-4 bg-slate-50 p-1.5 border border-slate-200/50 rounded-xl">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                    <input
                      type="radio"
                      name="editCoverMode"
                      checked={editImageOption === 'url'}
                      onChange={() => setEditImageOption('url')}
                      className="accent-emerald-700"
                    />
                    Web Image Link URL
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 select-none">
                    <input
                      type="radio"
                      name="editCoverMode"
                      checked={editImageOption === 'upload'}
                      onChange={() => setEditImageOption('upload')}
                      className="accent-emerald-700"
                    />
                    Upload Local File
                  </label>
                </div>

                {editImageOption === 'url' ? (
                  <input
                    type="url"
                    value={editImageUrl}
                    onChange={e => setEditImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden font-medium text-slate-705"
                    placeholder="Verify cover picture link URL address..."
                  />
                ) : (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setEditImageBase64(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    onClick={() => document.getElementById('edit-master-image-picker')?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-2xl p-3.5 text-center cursor-pointer bg-slate-50 hover:bg-slate-100/55 transition-all flex flex-col items-center justify-center gap-1"
                  >
                    <span className="text-lg">📷</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Drag File or Click here</span>
                    <input
                      id="edit-master-image-picker"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setEditImageBase64(reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 flex items-center justify-start gap-4">
                  <div className="w-12 h-12 bg-white rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    {editImageOption === 'url' && editImageUrl.trim() ? (
                      <img src={editImageUrl.trim()} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                    ) : editImageOption === 'upload' && editImageBase64 ? (
                      <img src={editImageBase64} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <span className="text-[9px] uppercase font-bold text-slate-400 text-center leading-none">Original</span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold leading-tight">Live Preview Thumbnail</span>
                    <span className="text-xs text-slate-700 font-bold leading-tight truncate block" style={{ maxWidth: '240px' }}>{editName}</span>
                  </div>
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-150 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md cursor-pointer"
                >
                  ✓ Apply Master Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function CategoryItemRow({
  category,
  productCount,
  onEditCategory,
  onDeleteCategory,
  language
}: {
  key?: string;
  category: string;
  productCount: number;
  onEditCategory?: (oldCat: string, newCat: string) => void;
  onDeleteCategory?: (cat: string) => void;
  language: 'en' | 'zh' | 'ms';
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(category);

  // Sync editedName when category changes
  React.useEffect(() => {
    setEditedName(category);
  }, [category]);

  const handleSave = () => {
    const trimName = editedName.trim();
    if (!trimName) return;
    if (trimName !== category && onEditCategory) {
      onEditCategory(category, trimName);
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-xl p-3 flex items-center justify-between gap-2 shadow-3xs group/item">
      {isEditing ? (
        <div className="flex items-center gap-1.5 w-full">
          <input
            type="text"
            value={editedName}
            onChange={e => setEditedName(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:border-emerald-500"
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') {
                setEditedName(category);
                setIsEditing(false);
              }
            }}
          />
          <button
            onClick={handleSave}
            className="p-1 px-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md cursor-pointer"
            title="Save changes"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setEditedName(category);
              setIsEditing(false);
            }}
            className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-md cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <span className="font-bold text-slate-800 text-xs truncate block" title={category}>{category}</span>
            <span className="text-[10px] text-slate-400 font-medium block">
              {productCount} {language === 'zh' ? '件商品大库关联' : language === 'ms' ? 'item berkaitan' : 'items linked'}
            </span>
          </div>

          <div className="flex items-center gap-1 opacity-60 group-hover/item:opacity-100 transition-opacity">
            <button
              onClick={() => {
                setEditedName(category);
                setIsEditing(true);
              }}
              className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-transparent hover:border-emerald-100 transition-all cursor-pointer"
              title={language === 'zh' ? '编辑品类名称' : language === 'ms' ? 'Edit kategori' : 'Rename category'}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                const confirmed = window.confirm(
                  language === 'zh' 
                    ? `您确定想删除品类文件夹 "${category}" 吗？该品类下的所有商品都将被自动移入其它可用品类中，该操作不可逆，所有商品参数依然保留。`
                    : language === 'ms'
                    ? `Adakah anda pasti mahu memadam folder "${category}"? Semua item didalamnya akan dipindahkan ke kategori lalai lain.`
                    : `Are you sure you want to delete category folder "${category}"? All products under this folder will remain but moved securely to another catalog.`
                );
                if (confirmed && onDeleteCategory) {
                  onDeleteCategory(category);
                }
              }}
              className="p-1 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100 transition-all cursor-pointer"
              title={language === 'zh' ? '删除该分类' : language === 'ms' ? 'Padam kategori' : 'Delete category'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
