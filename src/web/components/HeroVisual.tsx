import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Star, Zap, Shield, ArrowUpRight, TrendingUp } from 'lucide-react';

// Premium product images from Unsplash — high quality, dark/moody aesthetic
const slides = [
  {
    id: 'iphone',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900&q=90',
    label: 'iPhone 15 Pro',
    sub: 'Titanium. So strong. So light.',
    price: '3,299 ₾',
    badge: 'ტოპ გაყიდვადი',
    badgeColor: 'from-blue-500 to-indigo-600',
    accent: '#6366f1',
    href: '/product/iphone-15-pro',
  },
  {
    id: 'headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=90',
    label: 'Sony WH-1000XM5',
    sub: 'Industry-leading noise canceling.',
    price: '1,099 ₾',
    badge: 'ახალი',
    badgeColor: 'from-emerald-500 to-teal-600',
    accent: '#10b981',
    href: '/product/sony-wh1000xm5',
  },
  {
    id: 'watch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=90',
    label: 'Samsung Galaxy Watch',
    sub: 'Your health. Your style.',
    price: '699 ₾',
    badge: 'ფასდაკლება',
    badgeColor: 'from-rose-500 to-pink-600',
    accent: '#f43f5e',
    href: '/products',
  },
];

function FloatingCard({ children, className, delay = 0 }: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function HeroVisual() {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Tilt effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 80, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 80, damping: 20 });
  const rotateY = useTransform(springX, [-200, 200], [-6, 6]);
  const rotateX = useTransform(springY, [-200, 200], [4, -4]);

  const slide = slides[current];

  // Auto advance
  useEffect(() => {
    if (isHovered) return;
    const t = setInterval(() => setCurrent(c => (c + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, [isHovered]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main card with tilt */}
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 1200, transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[420px] aspect-[3/4] rounded-3xl overflow-hidden select-none"
      >
        {/* Image layer */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.label}
              className="w-full h-full object-cover"
              draggable={false}
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
            <div
              className="absolute inset-0 opacity-20"
              style={{ background: `radial-gradient(ellipse at 70% 20%, ${slide.accent}40, transparent 70%)` }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Top badge */}
        <div className="absolute top-5 left-5 right-5 flex items-start justify-between" style={{ transform: 'translateZ(20px)' }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={slide.id + '-badge'}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.35 }}
              className={`text-[11px] font-bold uppercase tracking-widest text-white px-3 py-1.5 rounded-full bg-gradient-to-r ${slide.badgeColor} shadow-lg`}
            >
              {slide.badge}
            </motion.span>
          </AnimatePresence>

          {/* Rating pill */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-1 bg-white/15 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1.5 rounded-full border border-white/20"
          >
            <Star size={10} fill="currentColor" className="text-amber-400" />
            4.9
          </motion.div>
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-5 left-5 right-5" style={{ transform: 'translateZ(20px)' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + '-info'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-white/60 text-xs font-medium mb-1">{slide.sub}</p>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-white font-display font-black text-xl leading-tight">{slide.label}</p>
                  <p className="text-white/90 font-mono font-bold text-lg mt-0.5">{slide.price}</p>
                </div>
                <a href={slide.href}>
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white"
                  >
                    <ArrowUpRight size={16} />
                  </motion.div>
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5" style={{ transform: 'translateZ(20px) translateX(-50%)' }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`rounded-full transition-all duration-300 ${
                i === current ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      </motion.div>

      {/* Floating stat cards */}
      <FloatingCard
        delay={0.5}
        className="absolute -left-4 top-1/4 hidden lg:block"
      >
        <div className="bg-card/90 backdrop-blur-xl border border-border/60 rounded-2xl p-3 shadow-xl w-40">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <TrendingUp size={13} className="text-emerald-400" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground">გაყიდვები</span>
          </div>
          <p className="font-display font-black text-lg">+124%</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">ამ კვირაში</p>
          <div className="mt-2 flex gap-0.5">
            {[30, 50, 40, 70, 60, 90, 80].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-emerald-500/60"
                style={{ height: `${h * 0.28}px` }}
              />
            ))}
          </div>
        </div>
      </FloatingCard>

      <FloatingCard
        delay={0.7}
        className="absolute -right-6 top-1/3 hidden lg:block"
      >
        <div className="bg-card/90 backdrop-blur-xl border border-border/60 rounded-2xl p-3 shadow-xl w-44">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
              <Zap size={13} className="text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground">ახალი შეკვეთა</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              G
            </div>
            <div>
              <p className="text-xs font-semibold">გიორგი მ.</p>
              <p className="text-[10px] text-muted-foreground">iPhone 15 Pro</p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">2 წუთის წინ</span>
            <span className="text-[10px] font-bold text-emerald-400">3,299 ₾</span>
          </div>
        </div>
      </FloatingCard>

      <FloatingCard
        delay={0.9}
        className="absolute -right-2 bottom-1/4 hidden lg:block"
      >
        <div className="bg-card/90 backdrop-blur-xl border border-border/60 rounded-2xl px-3 py-2.5 shadow-xl flex items-center gap-2.5 w-40">
          <div className="w-7 h-7 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0">
            <Shield size={13} className="text-blue-400" />
          </div>
          <div>
            <p className="text-xs font-semibold">2 წლიანი</p>
            <p className="text-[10px] text-muted-foreground">გარანტია</p>
          </div>
        </div>
      </FloatingCard>

      {/* Background glow matching current slide accent */}
      <AnimatePresence>
        <motion.div
          key={slide.id + '-glow'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${slide.accent}18 0%, transparent 70%)`,
          }}
        />
      </AnimatePresence>
    </div>
  );
}
