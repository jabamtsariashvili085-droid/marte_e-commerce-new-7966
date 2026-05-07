import { useRef, useCallback, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { Product, useCartStore } from '../lib/store';
import { Link } from 'wouter';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { t } = useTranslation();
  const { addItem } = useCartStore();
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Tilt values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), { stiffness: 300, damping: 30 });
  const glowX = useTransform(mouseX, [-0.5, 0.5], ['20%', '80%']);
  const glowY = useTransform(mouseY, [-0.5, 0.5], ['20%', '80%']);
  const shadowOpacity = useSpring(0, { stiffness: 200, damping: 25 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    shadowOpacity.set(1);
  }, [mouseX, mouseY, shadowOpacity]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
    shadowOpacity.set(0);
  }, [mouseX, mouseY, shadowOpacity]);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      style={{ perspective: 800 }}
    >
      <Link href={`/product/${product.id}`}>
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="group bg-card border border-border rounded-2xl overflow-hidden cursor-pointer hover:border-primary/30 transition-colors duration-300 relative"
        >
          {/* Dynamic shine overlay */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{
              background: useTransform(
                [glowX, glowY],
                ([gx, gy]) => `radial-gradient(circle at ${gx} ${gy}, rgba(99,102,241,0.12) 0%, transparent 65%)`
              ),
            }}
          />

          {/* Drop shadow that follows tilt */}
          <motion.div
            className="absolute -inset-0.5 rounded-2xl -z-10 blur-sm"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              opacity: useTransform(shadowOpacity, [0, 1], [0, 0.2]),
            }}
          />

          {/* Image */}
          <div className="relative aspect-square overflow-hidden bg-muted">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
              style={{ transform: 'translateZ(10px)' }}
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.badge && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${
                  product.badge === 'new' ? 'bg-emerald-500 text-white' :
                  product.badge === 'sale' ? 'gradient-bg text-white' :
                  'bg-amber-500 text-white'
                }`}>
                  {product.badge === 'new' ? t('products.new') :
                   product.badge === 'sale' ? t('products.sale') :
                   t('products.popular')}
                </span>
              )}
              {discount && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-destructive text-white">
                  -{discount}%
                </span>
              )}
            </div>

            {/* Wishlist */}
            <button
              onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
            >
              <Heart size={14} className={liked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'} />
            </button>

            {/* Out of stock */}
            {!product.inStock && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                <span className="font-semibold text-sm text-muted-foreground">{t('products.out_of_stock')}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4 space-y-2" style={{ transform: 'translateZ(5px)' }}>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.brand}</p>
              <h3 className="font-display font-bold text-sm leading-tight mt-0.5 line-clamp-2">{product.name}</h3>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={11} className={i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted'} />
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-mono">({product.reviewCount})</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="font-display font-black text-lg">{product.price.toLocaleString()} ₾</span>
                {product.originalPrice && (
                  <span className="text-xs text-muted-foreground line-through ml-2 font-mono">
                    {product.originalPrice.toLocaleString()} ₾
                  </span>
                )}
              </div>
              {product.inStock && (
                <motion.button
                  onClick={handleAdd}
                  whileTap={{ scale: 0.88 }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                    added ? 'bg-emerald-500 text-white scale-110' : 'gradient-bg text-white hover:opacity-90'
                  }`}
                >
                  {added ? '✓' : <ShoppingCart size={15} />}
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
