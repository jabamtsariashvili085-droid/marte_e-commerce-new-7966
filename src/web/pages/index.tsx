import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronRight, Zap, Shield, Truck, Headphones } from 'lucide-react';
import { Link } from 'wouter';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../lib/products';
import HeroVisual from '../components/HeroVisual';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
};

export default function Index() {
  const { t } = useTranslation();
  const featured = products.filter(p => p.badge).slice(0, 8);
  const newArrivals = products.filter(p => p.badge === 'new').slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-violet/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center min-h-[85vh]">
            {/* Text */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-6 z-10"
            >
              <motion.div variants={itemVariants}>
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-mono font-bold uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  {t('hero.badge')}
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="font-display font-black text-5xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-tight"
              >
                {t('hero.title').split('\n').map((line, i) => (
                  <span key={i} className={`block ${i === 1 ? 'gradient-text' : ''}`}>{line}</span>
                ))}
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-muted-foreground text-lg leading-relaxed max-w-md"
              >
                {t('hero.subtitle')}
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
                <Link href="/products">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="gradient-bg text-white px-8 py-4 rounded-xl font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-primary/30"
                  >
                    {t('hero.cta_primary')}
                    <ArrowRight size={18} />
                  </motion.button>
                </Link>
                <Link href="/products">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="gradient-border px-8 py-4 rounded-xl font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    {t('hero.cta_secondary')}
                  </motion.button>
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div variants={itemVariants} className="flex gap-8 pt-4">
                {[
                  { label: 'პროდუქტი', value: '500+' },
                  { label: 'ბრენდი', value: '50+' },
                  { label: 'კლიენტი', value: '10K+' },
                ].map(s => (
                  <div key={s.label}>
                    <p className="font-display font-black text-2xl gradient-text">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* 3D Canvas */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="hidden md:block h-[600px] relative"
            >
              <HeroVisual />
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-px h-12 bg-gradient-to-b from-transparent to-border" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        </motion.div>
      </section>

      {/* Category Strip */}
      <section className="py-16 border-y border-border overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="shrink-0"
              >
                <Link href={`/products?category=${cat.id}`}>
                  <div className="flex flex-col items-center gap-2 px-6 py-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group min-w-[100px]">
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors whitespace-nowrap">
                      {t(`categories.${cat.id}`)}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground/50">{cat.count}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <p className="text-xs text-primary font-mono font-bold uppercase tracking-widest mb-2">
                Collection
              </p>
              <h2 className="font-display font-black text-4xl md:text-5xl">
                {t('featured.title')}
              </h2>
            </div>
            <Link href="/products">
              <button className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                {t('common.view_all')} <ChevronRight size={16} />
              </button>
            </Link>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>

          <div className="flex justify-center mt-10 md:hidden">
            <Link href="/products">
              <button className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                {t('common.view_all')} <ChevronRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Banner */}
      <section className="py-8">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden gradient-bg p-12 md:p-20"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-black/20 rounded-full blur-3xl" />
            </div>
            <div className="relative z-10 max-w-xl">
              <p className="text-white/60 font-mono text-xs uppercase tracking-widest mb-4">New Arrivals 2025</p>
              <h2 className="font-display font-black text-4xl md:text-6xl text-white leading-tight mb-6">
                iPhone 15 Pro.<br />ტიტანი. Pro.
              </h2>
              <p className="text-white/70 mb-8 max-w-sm">
                A17 Pro ჩიპი, ტიტანის ჩარჩო, 48MP პროფესიული კამერა.
              </p>
              <Link href="/product/iphone-15-pro">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-white text-primary font-bold px-8 py-4 rounded-xl flex items-center gap-2 hover:bg-white/90 transition-colors"
                >
                  გაიგე მეტი <ArrowRight size={18} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-20">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <p className="text-xs text-primary font-mono font-bold uppercase tracking-widest mb-2">Just In</p>
              <h2 className="font-display font-black text-4xl md:text-5xl">ახალი პროდუქტები</h2>
            </div>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {newArrivals.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="py-16 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'სწრაფი მიწოდება', sub: 'თბილისში 1-2 დღეში' },
              { icon: Shield, title: 'ოფიციალური გარანტია', sub: '12-24 თვე' },
              { icon: Headphones, title: '24/7 მხარდაჭერა', sub: '0322 12 12 12' },
              { icon: Zap, title: 'ორიგინალი პროდუქტი', sub: '100% ავთენტური' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 p-6 rounded-2xl bg-card border border-border"
              >
                <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center shrink-0">
                  <item.icon size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
                <span className="text-white font-display font-black text-xs">M</span>
              </div>
              <span className="font-display font-black">MARTE</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              © 2025 Marte. ყველა უფლება დაცულია. | თბილისი, საქართველო
            </p>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="hover:text-foreground cursor-pointer transition-colors">კონფიდენციალურობა</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">პირობები</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">კონტაქტი</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
