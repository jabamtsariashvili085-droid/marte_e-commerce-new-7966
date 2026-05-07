import { useState, useRef, useEffect } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Laptop, Smartphone, Headphones, Watch, Speaker, Zap,
  ArrowRight, ChevronDown, Sparkles, TrendingUp,
} from 'lucide-react';
import { categories, getProductsByCategory } from '../lib/products';

const catIcons: Record<string, React.ElementType> = {
  phones: Smartphone,
  speakers: Speaker,
  headphones: Headphones,
  tablets: Laptop,
  smartwatches: Watch,
  accessories: Zap,
};

// Subtle gradient accent per category
const catAccents: Record<string, string> = {
  phones: 'from-blue-500/20 to-indigo-500/20',
  speakers: 'from-violet-500/20 to-purple-500/20',
  headphones: 'from-rose-500/20 to-pink-500/20',
  tablets: 'from-cyan-500/20 to-sky-500/20',
  smartwatches: 'from-amber-500/20 to-orange-500/20',
  accessories: 'from-emerald-500/20 to-teal-500/20',
};

const catIconBg: Record<string, string> = {
  phones: 'bg-blue-500/15 text-blue-400',
  speakers: 'bg-violet-500/15 text-violet-400',
  headphones: 'bg-rose-500/15 text-rose-400',
  tablets: 'bg-cyan-500/15 text-cyan-400',
  smartwatches: 'bg-amber-500/15 text-amber-400',
  accessories: 'bg-emerald-500/15 text-emerald-400',
};

export default function MegaMenu() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(categories[0].id);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hoveredProducts = getProductsByCategory(hovered).slice(0, 3);
  const hoveredCat = categories.find(c => c.id === hovered)!;
  const HovIcon = catIcons[hovered] || Zap;

  const handleOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const handleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  return (
    <div
      className="relative"
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
    >
      {/* Trigger */}
      <button
        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          open ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {t('nav.categories')}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          <ChevronDown size={13} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full left-0 mt-2 z-50"
            style={{ width: 680 }}
            onMouseEnter={handleOpen}
            onMouseLeave={handleClose}
          >
            {/* Glow */}
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

            <div className="relative bg-card/95 backdrop-blur-xl border border-border/60 rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex">
                {/* Left: Category List */}
                <div className="w-[220px] shrink-0 py-3 border-r border-border/40 bg-muted/20">
                  <p className="px-4 pb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    კატეგორიები
                  </p>
                  {categories.map((cat) => {
                    const Icon = catIcons[cat.id] || Zap;
                    const isActive = hovered === cat.id;
                    return (
                      <Link
                        key={cat.id}
                        href={`/products?category=${cat.id}`}
                        onClick={() => setOpen(false)}
                      >
                        <div
                          onMouseEnter={() => setHovered(cat.id)}
                          className={`flex items-center justify-between mx-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                            isActive
                              ? 'bg-background shadow-sm'
                              : 'hover:bg-background/60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                              isActive ? catIconBg[cat.id] : 'bg-muted text-muted-foreground'
                            }`}>
                              <Icon size={15} />
                            </div>
                            <span className={`text-sm font-medium transition-colors ${
                              isActive ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {t(`categories.${cat.id}`)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-muted-foreground/50">{cat.count}</span>
                            {isActive && (
                              <motion.div
                                layoutId="cat-arrow"
                                className="w-1 h-4 rounded-full bg-primary"
                              />
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}

                  {/* All Products */}
                  <div className="px-2 pt-2 mt-1 border-t border-border/30">
                    <Link href="/products" onClick={() => setOpen(false)}>
                      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-primary/10 transition-colors cursor-pointer group">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <TrendingUp size={14} className="text-primary" />
                        </div>
                        <span className="text-sm font-semibold text-primary">ყველა პროდუქტი</span>
                        <ArrowRight size={13} className="text-primary ml-auto opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 group-hover:translate-x-0 duration-200" />
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Right: Featured Products Preview */}
                <div className="flex-1 p-4">
                  {/* Category Header */}
                  <div className={`flex items-center gap-3 mb-4 p-3 rounded-xl bg-gradient-to-r ${catAccents[hovered]}`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${catIconBg[hovered]}`}>
                      <HovIcon size={18} />
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm">{t(`categories.${hovered}`)}</p>
                      <p className="text-[11px] text-muted-foreground">{hoveredCat.count} პროდუქტი</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70">
                      <Sparkles size={10} /> ტოპ არჩევანი
                    </div>
                  </div>

                  {/* Product Cards */}
                  <div className="space-y-2">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={hovered}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.15 }}
                        className="space-y-2"
                      >
                        {hoveredProducts.length > 0 ? hoveredProducts.map((product) => (
                          <Link
                            key={product.id}
                            href={`/product/${product.id}`}
                            onClick={() => setOpen(false)}
                          >
                            <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/60 transition-all cursor-pointer group">
                              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-muted">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                  {product.name}
                                </p>
                                <p className="text-xs text-muted-foreground">{product.brand}</p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-sm font-bold font-mono">{product.price.toLocaleString()} ₾</p>
                                {product.badge && (
                                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                                    product.badge === 'sale' ? 'bg-red-500/15 text-red-400' : 
                                    product.badge === 'new' ? 'bg-emerald-500/15 text-emerald-400' :
                                    'bg-primary/15 text-primary'
                                  }`}>
                                    {product.badge === 'sale' ? 'ფასდაკლება' : product.badge === 'new' ? 'ახალი' : product.badge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        )) : (
                          <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                            პროდუქტი არ მოიძებნა
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* View All CTA */}
                  <Link href={`/products?category=${hovered}`} onClick={() => setOpen(false)}>
                    <div className="mt-3 pt-3 border-t border-border/30 flex items-center justify-between group cursor-pointer">
                      <span className="text-xs text-muted-foreground">
                        ყველა <span className="text-foreground font-semibold">{t(`categories.${hovered}`)}</span> პროდუქტი
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-primary group-hover:gap-2 transition-all">
                        ნახვა <ArrowRight size={12} />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
