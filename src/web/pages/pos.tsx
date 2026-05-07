import { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'wouter';
import {
  Search, Scan, X, Plus, Minus, Trash2, Printer,
  CreditCard, Banknote, RefreshCw, FileText,
  Calculator, ChevronRight, Check, Home, AlertCircle,
  Download, Camera, Usb
} from 'lucide-react';
import { products } from '../lib/products';
import type { Product } from '../lib/store';
import { generateReceiptPDF } from '../lib/pdf-receipt';
import { useBarcodeInput } from '../hooks/useBarcodeInput';

const BarcodeScanner = lazy(() => import('../components/BarcodeScanner'));

interface SaleItem { product: Product; quantity: number; }

export default function POS() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('card');
  const [showReceipt, setShowReceipt] = useState(false);
  const [showWaybill, setShowWaybill] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [cashInput, setCashInput] = useState('');
  const [accountingStatus, setAccountingStatus] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [receiptNumber] = useState(() => String(Math.floor(Math.random() * 90000 + 10000)));
  const [mobileTab, setMobileTab] = useState<'products' | 'sale'>('products');
  const searchRef = useRef<HTMLInputElement>(null);

  const cats = ['', 'phones', 'speakers', 'headphones', 'tablets', 'accessories'];
  const catLabels: Record<string, string> = {
    '': 'ყველა', phones: '📱', speakers: '🔊', headphones: '🎧', tablets: '📲', accessories: '🔌'
  };

  const filtered = products.filter(p => {
    const q = query.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.sku.toLowerCase().includes(q);
    const matchC = !selectedCat || p.category === selectedCat;
    return matchQ && matchC && p.inStock;
  });

  const addToSale = (product: Product) => {
    setSaleItems(prev => {
      const ex = prev.find(i => i.product.id === product.id);
      if (ex) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
    if (window.innerWidth < 768) setMobileTab('sale');
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) setSaleItems(p => p.filter(i => i.product.id !== id));
    else setSaleItems(p => p.map(i => i.product.id === id ? { ...i, quantity: qty } : i));
  };

  const subtotal = saleItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;
  const cashAmount = parseFloat(cashInput) || 0;
  const change = cashAmount - total;

  const handleBarcodeInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const found = products.find(p => p.barcode === query || p.sku === query);
      if (found) { addToSale(found); setQuery(''); }
    }
  };

  const handleScanResult = useCallback((code: string) => {
    const found = products.find(p => p.barcode === code || p.sku === code);
    if (found) addToSale(found);
    else setQuery(code);
    setShowScanner(false);
  }, []);

  // Global USB barcode scanner — works without opening modal
  useBarcodeInput({
    onScan: useCallback((code: string) => {
      if (showScanner) return; // modal handles it
      const found = products.find(p => p.barcode === code || p.sku === code);
      if (found) {
        addToSale(found);
        // Brief visual flash
        setQuery('');
      } else {
        setQuery(code);
      }
    }, [showScanner]),
    enabled: !showScanner,
  });

  const handlePay = () => { if (saleItems.length > 0) setShowReceipt(true); };

  const handleNewSale = () => {
    setSaleItems([]);
    setShowReceipt(false);
    setCashInput('');
    setAccountingStatus('idle');
    setQuery('');
    setMobileTab('products');
    setTimeout(() => searchRef.current?.focus(), 100);
  };

  const handleDownloadPDF = () => {
    generateReceiptPDF({
      receiptNumber,
      items: saleItems.map(i => ({ name: i.product.name, price: i.product.price, quantity: i.quantity })),
      subtotal, tax, total,
      paymentMethod,
      cashReceived: paymentMethod === 'cash' ? cashAmount : undefined,
      cashChange: paymentMethod === 'cash' ? Math.max(0, change) : undefined,
      date: new Date(),
    });
  };

  const handleAccountingSync = () => {
    setAccountingStatus('syncing');
    setTimeout(() => setAccountingStatus('synced'), 2000);
  };

  useEffect(() => { searchRef.current?.focus(); }, []);

  const quickAmounts = [50, 100, 200, 500, 1000, 2000];

  // ── Shared product tile ──
  const ProductTile = ({ p }: { p: Product }) => {
    const inSale = saleItems.find(i => i.product.id === p.id);
    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => addToSale(p)}
        className={`relative text-left p-2.5 rounded-xl border transition-all ${
          inSale ? 'border-primary bg-primary/5' : 'bg-card border-border hover:border-primary/40 active:bg-muted'
        }`}
      >
        {inSale && (
          <div className="absolute top-1.5 right-1.5 w-5 h-5 gradient-bg rounded-full flex items-center justify-center z-10">
            <span className="text-white text-[10px] font-bold">{inSale.quantity}</span>
          </div>
        )}
        <img src={p.image} alt={p.name} className="w-full aspect-square object-cover rounded-lg mb-2" />
        <p className="text-[11px] font-semibold leading-tight line-clamp-2 mb-0.5">{p.name}</p>
        <p className="text-[10px] text-muted-foreground font-mono mb-0.5">{p.sku}</p>
        <p className="font-mono font-bold text-sm text-primary">{p.price.toLocaleString()} ₾</p>
      </motion.button>
    );
  };

  // ── Sale panel content ──
  const SalePanel = () => (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <span className="font-display font-bold text-base">{t('pos.current_sale')}</span>
        {saleItems.length > 0 && (
          <button onClick={handleNewSale} className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
            <X size={11} /> {t('pos.void')}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {saleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6 py-8">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
              <Calculator size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">პროდუქტი დაამატეთ<br />ან სკანირეთ ბარკოდი</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {saleItems.map(item => (
              <div key={item.product.id} className="flex items-center gap-3 px-4 py-3">
                <img src={item.product.image} alt={item.product.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{item.product.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{item.product.price.toLocaleString()} ₾</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => updateQty(item.product.id, item.quantity - 1)}
                    className="w-6 h-6 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-colors">
                    <Minus size={10} />
                  </button>
                  <span className="font-mono font-bold text-xs w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.product.id, item.quantity + 1)}
                    className="w-6 h-6 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-colors">
                    <Plus size={10} />
                  </button>
                </div>
                <span className="font-mono font-bold text-sm text-primary w-16 text-right shrink-0">
                  {(item.product.price * item.quantity).toLocaleString()}
                </span>
                <button onClick={() => updateQty(item.product.id, 0)}
                  className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="border-t border-border p-4 space-y-1.5 shrink-0">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('pos.subtotal')}</span>
          <span className="font-mono font-bold">{subtotal.toLocaleString()} ₾</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('pos.tax')}</span>
          <span className="font-mono">{tax.toFixed(2)} ₾</span>
        </div>
        <div className="flex justify-between pt-1.5 border-t border-border">
          <span className="font-display font-bold text-base">{t('pos.total')}</span>
          <span className="font-display font-black text-xl gradient-text">{total.toFixed(2)} ₾</span>
        </div>
      </div>

      {/* Payment */}
      <div className="px-4 pb-4 space-y-2.5 shrink-0">
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setPaymentMethod('card')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              paymentMethod === 'card' ? 'gradient-bg text-white shadow-lg shadow-primary/25' : 'border border-border hover:border-primary/40'
            }`}>
            <CreditCard size={15} /> {t('pos.card')}
          </button>
          <button onClick={() => setPaymentMethod('cash')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              paymentMethod === 'cash' ? 'gradient-bg text-white shadow-lg shadow-primary/25' : 'border border-border hover:border-primary/40'
            }`}>
            <Banknote size={15} /> {t('pos.cash')}
          </button>
        </div>

        {paymentMethod === 'cash' && (
          <div className="space-y-2">
            <input value={cashInput} onChange={e => setCashInput(e.target.value)} placeholder="მიღებული თანხა..."
              className="w-full px-3 py-2 rounded-xl border border-border bg-muted text-sm font-mono focus:outline-none focus:border-primary"
              type="number" />
            <div className="grid grid-cols-3 gap-1.5">
              {quickAmounts.map(amt => (
                <button key={amt} onClick={() => setCashInput(String(amt))}
                  className="py-1.5 rounded-lg bg-muted hover:bg-border text-xs font-mono font-bold transition-colors">
                  {amt}₾
                </button>
              ))}
            </div>
            {cashAmount >= total && total > 0 && (
              <div className="p-2 rounded-lg bg-emerald-500/10 flex justify-between text-sm">
                <span className="text-muted-foreground">ხურდა</span>
                <span className="font-mono font-bold text-emerald-500">{change.toFixed(2)} ₾</span>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handlePay}
          disabled={saleItems.length === 0 || (paymentMethod === 'cash' && cashAmount < total && total > 0)}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
            saleItems.length > 0 && (paymentMethod !== 'cash' || cashAmount >= total || total === 0)
              ? 'gradient-bg text-white hover:opacity-90 shadow-lg shadow-primary/30'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          }`}
        >
          {t('pos.pay')} {total > 0 && <span className="font-mono">{total.toFixed(2)} ₾</span>}
        </button>

        <div className="grid grid-cols-3 gap-1.5">
          <button onClick={() => setShowWaybill(true)}
            className="flex flex-col items-center gap-1 py-2 rounded-xl border border-border hover:border-primary/40 transition-colors text-muted-foreground hover:text-foreground">
            <FileText size={14} /><span className="text-[10px]">ზედნადები</span>
          </button>
          <button onClick={handleAccountingSync}
            className={`flex flex-col items-center gap-1 py-2 rounded-xl border transition-colors ${
              accountingStatus === 'synced' ? 'border-emerald-500/30 text-emerald-500' : 'border-border hover:border-primary/40 text-muted-foreground hover:text-foreground'
            }`}>
            <RefreshCw size={14} className={accountingStatus === 'syncing' ? 'animate-spin' : ''} />
            <span className="text-[10px]">FINA</span>
          </button>
          <button onClick={handleNewSale}
            className="flex flex-col items-center gap-1 py-2 rounded-xl border border-border hover:border-primary/40 transition-colors text-muted-foreground hover:text-foreground">
            <RefreshCw size={14} /><span className="text-[10px]">ახალი</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
            <span className="text-white font-display font-black text-sm">M</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-base leading-none">MARTE POS</h1>
            <p className="text-[10px] text-muted-foreground font-mono">
              {new Date().toLocaleString('ka-GE', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
            accountingStatus === 'synced' ? 'bg-emerald-500/10 text-emerald-500' :
            accountingStatus === 'syncing' ? 'bg-amber-500/10 text-amber-500 animate-pulse' :
            'bg-muted text-muted-foreground'
          }`}>
            <RefreshCw size={11} className={accountingStatus === 'syncing' ? 'animate-spin' : ''} />
            {accountingStatus === 'synced' ? 'FINA ✓' : accountingStatus === 'syncing' ? 'სინქრ...' : 'FINA'}
          </div>
          <Link href="/admin">
            <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
              <Home size={16} />
            </button>
          </Link>
        </div>
      </header>

      {/* Mobile tab switcher */}
      <div className="md:hidden flex border-b border-border shrink-0">
        {(['products', 'sale'] as const).map(tab => (
          <button key={tab} onClick={() => setMobileTab(tab)}
            className={`flex-1 py-3 text-sm font-semibold relative transition-colors ${
              mobileTab === tab ? 'text-foreground' : 'text-muted-foreground'
            }`}>
            {tab === 'products' ? '🛍 პროდუქტები' : `🧾 გაყიდვა${saleItems.length > 0 ? ` (${saleItems.length})` : ''}`}
            {mobileTab === tab && (
              <motion.div layoutId="pos-tab" className="absolute bottom-0 left-0 right-0 h-0.5 gradient-bg" />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* ── LEFT: Products ── */}
        <div className={`flex-1 flex-col overflow-hidden ${mobileTab === 'products' ? 'flex' : 'hidden md:flex'}`}>
          {/* Search */}
          <div className="p-3 space-y-2 border-b border-border shrink-0">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={handleBarcodeInput}
                placeholder={`${t('pos.search_product')} · Enter=სკანი`}
                className="w-full pl-9 pr-14 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {/* USB always-on indicator */}
                <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-muted/80 border border-border/50" title="USB სკანერი ჩართულია">
                  <Usb size={11} className="text-emerald-500" />
                  <span className="text-[9px] font-bold text-emerald-500 hidden sm:block">USB</span>
                </div>
                {/* Camera scanner button */}
                <button onClick={() => setShowScanner(true)}
                  className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors" title="კამერით სკანირება">
                  <Camera size={14} />
                </button>
              </div>
            </div>
            <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
              {cats.map(cat => (
                <button key={cat} onClick={() => setSelectedCat(cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedCat === cat ? 'gradient-bg text-white' : 'bg-card border border-border hover:border-primary/40'
                  }`}>
                  {catLabels[cat]} {cat ? t(`categories.${cat}`) : 'ყველა'}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-3 scrollbar-hide">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 gap-2 text-center">
                <p className="text-muted-foreground text-sm">პროდუქტი ვერ მოიძებნა</p>
                <button onClick={() => { setQuery(''); setSelectedCat(''); }} className="text-xs text-primary hover:underline">
                  ფილტრის გასუფთავება
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                {filtered.map(p => <ProductTile key={p.id} p={p} />)}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Sale Panel ── */}
        <div className={`w-full md:w-80 xl:w-96 flex flex-col border-l border-border bg-card overflow-hidden ${
          mobileTab === 'sale' ? 'flex' : 'hidden md:flex'
        }`}>
          <SalePanel />
        </div>
      </div>

      {/* ── Receipt Modal ── */}
      <AnimatePresence>
        {showReceipt && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowReceipt(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-sm mx-auto bg-card border border-border rounded-2xl z-50 overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-border flex items-center justify-between">
                <h3 className="font-display font-bold">{t('pos.fiscal_receipt')}</h3>
                <span className="text-xs font-mono text-muted-foreground">#{receiptNumber}</span>
              </div>

              {/* Receipt preview */}
              <div id="receipt-content" className="p-5 font-mono text-xs space-y-0.5 bg-white dark:bg-gray-950 max-h-72 overflow-y-auto scrollbar-hide">
                <div className="text-center mb-3">
                  <p className="font-bold text-base">MARTE</p>
                  <p className="text-muted-foreground">ს/კ: 405123456</p>
                  <p className="text-muted-foreground">თბილისი, ქართველთა ქ. 4</p>
                  <p className="text-muted-foreground">{new Date().toLocaleString('ka-GE')}</p>
                </div>
                <div className="border-t border-dashed border-muted-foreground pt-2 space-y-0.5">
                  {saleItems.map(item => (
                    <div key={item.product.id} className="flex justify-between gap-2">
                      <span className="flex-1 truncate">{item.product.name}</span>
                      <span className="shrink-0">{item.quantity}×{item.product.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-dashed border-muted-foreground pt-2 space-y-0.5">
                  <div className="flex justify-between"><span>ჯამი</span><span>{subtotal.toLocaleString()} ₾</span></div>
                  <div className="flex justify-between"><span>დღგ 18%</span><span>{tax.toFixed(2)} ₾</span></div>
                  <div className="flex justify-between font-bold border-t border-dashed pt-1">
                    <span>სულ</span><span>{total.toFixed(2)} ₾</span>
                  </div>
                  {paymentMethod === 'cash' && cashAmount > 0 && <>
                    <div className="flex justify-between"><span>მიღებული</span><span>{cashAmount.toFixed(2)} ₾</span></div>
                    <div className="flex justify-between"><span>ხურდა</span><span>{Math.max(0, change).toFixed(2)} ₾</span></div>
                  </>}
                  <div className="flex justify-between"><span>გადახდა</span><span>{paymentMethod === 'cash' ? 'ნაღდი' : 'ბარათი'}</span></div>
                </div>
                <p className="text-center text-muted-foreground mt-3 pt-2 border-t border-dashed">
                  გმადლობთ! · www.marte.ge
                </p>
              </div>

              <div className="p-4 grid grid-cols-2 gap-2">
                <button onClick={handleDownloadPDF}
                  className="gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 col-span-2">
                  <Download size={15} /> PDF გადმოწერა
                </button>
                <button onClick={() => { setShowReceipt(false); }}
                  className="border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-2">
                  <X size={15} /> დახურვა
                </button>
                <button onClick={handleNewSale}
                  className="bg-emerald-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90">
                  <Check size={16} /> ახალი
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Waybill Modal ── */}
      <AnimatePresence>
        {showWaybill && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setShowWaybill(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-card border border-border rounded-2xl z-50 overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText size={18} className="text-primary" />
                  <div>
                    <h3 className="font-display font-bold">{t('pos.waybill')}</h3>
                    <p className="text-xs text-muted-foreground">Revenue Service Georgia — RS.GE</p>
                  </div>
                </div>
                <button onClick={() => setShowWaybill(false)} className="p-2 rounded-lg hover:bg-muted"><X size={16} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
                  <AlertCircle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    RS.GE API Placeholder — Settings-ში ჩაწერეთ credentials
                  </p>
                </div>
                {[
                  { label: 'გამგზავნი', value: 'Marte (405123456)', readOnly: true },
                  { label: 'მიმღები', value: '' },
                  { label: 'მიმღების ს/კ', value: '' },
                  { label: 'მიწოდების მისამართი', value: '' },
                  { label: 'ტრანსპორტის ნომერი', value: '' },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">{f.label}</label>
                    <input defaultValue={f.value} readOnly={f.readOnly}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm" />
                  </div>
                ))}
                <div className="flex gap-2">
                  <button onClick={() => setShowWaybill(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">
                    გაუქმება
                  </button>
                  <button className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold hover:opacity-90 flex items-center justify-center gap-2">
                    <ChevronRight size={16} /> RS.GE-ზე გაგზავნა
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Camera Scanner ── */}
      <AnimatePresence>
        {showScanner && (
          <Suspense fallback={null}>
            <BarcodeScanner onScan={handleScanResult} onClose={() => setShowScanner(false)} />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}
