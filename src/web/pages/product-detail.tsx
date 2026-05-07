import { useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'wouter';
import {
  ShoppingCart, Heart, Star, ChevronRight, Package,
  Shield, Truck, Check, Share2
} from 'lucide-react';
import { products } from '../lib/products';
import { useCartStore, useLanguageStore } from '../lib/store';
import ProductCard from '../components/ProductCard';

const Product3DViewer = lazy(() => import('../components/Product3DViewer'));

export default function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const product = products.find(p => p.id === id);
  const { addItem } = useCartStore();
  const { language } = useLanguageStore();
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState<'specs' | 'description' | 'reviews'>('description');
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="font-display font-black text-4xl mb-4">404</p>
          <p className="text-muted-foreground mb-6">პროდუქტი ვერ მოიძებნა</p>
          <Link href="/products">
            <button className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold">
              ყველა პროდუქტი
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const description = language === 'ka' ? product.descriptionKa : language === 'ru' ? product.descriptionRu : product.descriptionEn;
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-8">
          <Link href="/"><span className="hover:text-foreground cursor-pointer transition-colors">{t('nav.home')}</span></Link>
          <ChevronRight size={12} />
          <Link href="/products"><span className="hover:text-foreground cursor-pointer transition-colors">{t('nav.products')}</span></Link>
          <ChevronRight size={12} />
          <span className="text-foreground font-medium">{product.name}</span>
        </div>

        {/* Product Layout */}
        <div className="grid md:grid-cols-2 gap-12 mb-20">
          {/* Gallery — 3D tilt card is the primary view */}
          <div className="space-y-4">
            {/* 3D tilt card — main image */}
            <Suspense fallback={
              <div className="aspect-square rounded-2xl bg-muted animate-pulse flex items-center justify-center">
                <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              </div>
            }>
              <Product3DViewer product={product} />
            </Suspense>

            {/* Badge row */}
            {(product.badge || product.originalPrice) && (
              <div className="flex items-center gap-2">
                {product.badge && (
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    product.badge === 'new' ? 'bg-emerald-500 text-white' :
                    product.badge === 'sale' ? 'gradient-bg text-white' :
                    'bg-amber-500 text-white'
                  }`}>
                    {product.badge === 'sale' && discount ? `-${discount}%` : t(`products.${product.badge}`)}
                  </span>
                )}
                <span className="text-xs text-muted-foreground font-mono">
                  Hover to tilt · Click to open 3D viewer
                </span>
              </div>
            )}

            {/* Thumbnail strip — alternate angles */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
                      i === activeImg ? 'border-primary' : 'border-border hover:border-muted-foreground'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            <div>
              <p className="text-xs text-primary font-mono font-bold uppercase tracking-widest mb-2">{product.brand}</p>
              <h1 className="font-display font-black text-3xl md:text-4xl leading-tight">{product.name}</h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted'} />
                ))}
              </div>
              <span className="font-mono text-sm font-bold">{product.rating}</span>
              <span className="text-muted-foreground text-sm">({product.reviewCount} შეფასება)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="font-display font-black text-4xl gradient-text">
                {product.price.toLocaleString()} ₾
              </span>
              {product.originalPrice && (
                <span className="text-muted-foreground line-through font-mono text-xl">
                  {product.originalPrice.toLocaleString()} ₾
                </span>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-destructive'}`} />
              <span className={`text-sm font-medium ${product.inStock ? 'text-emerald-500' : 'text-destructive'}`}>
                {product.inStock ? `${t('products.in_stock')} (${product.stockCount})` : t('products.out_of_stock')}
              </span>
            </div>

            {/* Quantity */}
            {product.inStock && (
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors text-lg font-bold"
                  >−</button>
                  <span className="w-12 text-center font-mono font-bold">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(product.stockCount, qty + 1))}
                    className="w-11 h-11 flex items-center justify-center hover:bg-muted transition-colors text-lg font-bold"
                  >+</button>
                </div>
                <span className="text-xs text-muted-foreground font-mono">
                  სულ: {(product.price * qty).toLocaleString()} ₾
                </span>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex gap-3">
              <motion.button
                onClick={handleAdd}
                disabled={!product.inStock}
                whileTap={{ scale: 0.97 }}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all ${
                  added
                    ? 'bg-emerald-500 text-white'
                    : product.inStock
                    ? 'gradient-bg text-white hover:opacity-90 shadow-lg shadow-primary/30'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
              >
                <AnimatePresence mode="wait">
                  {added ? (
                    <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                      <Check size={18} /> დამატებულია!
                    </motion.span>
                  ) : (
                    <motion.span key="add" className="flex items-center gap-2">
                      <ShoppingCart size={18} /> {t('products.add_to_cart')}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              <button className="w-14 h-14 rounded-xl border border-border hover:border-primary/40 flex items-center justify-center transition-colors group">
                <Heart size={18} className="text-muted-foreground group-hover:text-red-500 transition-colors" />
              </button>
              <button className="w-14 h-14 rounded-xl border border-border hover:border-primary/40 flex items-center justify-center transition-colors">
                <Share2 size={18} className="text-muted-foreground" />
              </button>
            </div>

            {/* SKU */}
            <p className="text-xs text-muted-foreground font-mono">SKU: {product.sku} | Barcode: {product.barcode}</p>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: Truck, label: 'სწრაფი მიწოდება' },
                { icon: Shield, label: 'ოფიციალური გარანტია' },
                { icon: Package, label: 'ორიგინალი' },
              ].map(item => (
                <div key={item.label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted text-center">
                  <item.icon size={16} className="text-primary" />
                  <span className="text-xs text-muted-foreground leading-tight">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-16">
          <div className="flex gap-1 border-b border-border mb-8">
            {(['description', 'specs', 'reviews'] as const).map(tabId => (
              <button
                key={tabId}
                onClick={() => setTab(tabId)}
                className={`px-6 py-3 text-sm font-semibold relative transition-colors ${
                  tab === tabId ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t(`products.${tabId}`)}
                {tab === tabId && (
                  <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 gradient-bg" />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === 'description' && (
              <motion.div key="desc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="text-muted-foreground leading-relaxed max-w-2xl">{description}</p>
              </motion.div>
            )}
            {tab === 'specs' && (
              <motion.div key="specs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="overflow-hidden rounded-2xl border border-border max-w-2xl">
                  {Object.entries(product.specs).map(([key, val], i) => (
                    <div
                      key={key}
                      className={`flex items-center gap-4 px-6 py-4 ${i % 2 === 0 ? 'bg-muted/40' : ''}`}
                    >
                      <span className="text-sm font-semibold w-40 shrink-0">{key}</span>
                      <span className="text-sm text-muted-foreground font-mono">{val}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
            {tab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-8 mb-8">
                  <div className="text-center">
                    <p className="font-display font-black text-6xl gradient-text">{product.rating}</p>
                    <div className="flex gap-0.5 justify-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted'} />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{product.reviewCount} შეფასება</p>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm">შეფასებები მომხმარებლებისგან...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display font-black text-3xl mb-8">{t('products.related')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
