import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Search, ShoppingCart, Sun, Moon, Monitor, Menu, X,
} from 'lucide-react';
import { useCartStore, useThemeStore, useLanguageStore, useUIStore } from '../lib/store';
import i18n from '../lib/i18n';
import MegaMenu from './MegaMenu';

export default function Navbar() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { itemCount } = useCartStore();
  const { theme, setTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const { setCartOpen, setSearchOpen, menuOpen, setMenuOpen } = useUIStore();

  const count = itemCount();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const handleLang = (lang: 'ka' | 'en' | 'ru') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const themeIcons = { light: Sun, dark: Moon, system: Monitor };
  const ThemeIcon = themeIcons[theme];

  const isAdmin = location.startsWith('/admin') || location.startsWith('/pos');

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/95 backdrop-blur-xl border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link href="/">
            <motion.div
              whileHover={{ scale: 1.03 }}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
                <span className="text-white font-display font-black text-sm">M</span>
              </div>
              <span className="font-display font-black text-xl tracking-tight">MARTE</span>
            </motion.div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/">
              <motion.span
                whileHover={{ scale: 1.03 }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  location === '/' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t('nav.home')}
              </motion.span>
            </Link>

            {/* Categories Mega Menu */}
            <MegaMenu />

            <Link href="/products">
              <motion.span
                whileHover={{ scale: 1.03 }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  location === '/products' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t('nav.products')}
              </motion.span>
            </Link>

            {!isAdmin && (
              <>
                <Link href="/admin">
                  <motion.span
                    whileHover={{ scale: 1.03 }}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {t('nav.admin')}
                  </motion.span>
                </Link>
                <Link href="/pos">
                  <motion.span
                    whileHover={{ scale: 1.03 }}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {t('nav.pos')}
                  </motion.span>
                </Link>
              </>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Search size={18} />
            </motion.button>

            {/* Theme */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                const next = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
                setTheme(next);
              }}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <ThemeIcon size={18} />
            </motion.button>

            {/* Language */}
            <div className="hidden sm:flex items-center bg-muted rounded-lg overflow-hidden">
              {(['ka', 'en', 'ru'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLang(lang)}
                  className={`px-2 py-1.5 text-xs font-mono font-bold uppercase transition-colors ${
                    language === lang
                      ? 'bg-primary text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Cart */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <ShoppingCart size={18} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-0.5 -right-0.5 w-4 h-4 gradient-bg text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {count > 9 ? '9+' : count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Mobile Menu */}
            <button
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {[
                { href: '/', label: t('nav.home') },
                { href: '/products', label: t('nav.products') },
                { href: '/admin', label: t('nav.admin') },
                { href: '/pos', label: t('nav.pos') },
              ].map(item => (
                <Link key={item.href} href={item.href}>
                  <div
                    className="px-4 py-3 rounded-lg hover:bg-muted text-sm font-medium cursor-pointer"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </div>
                </Link>
              ))}
              <div className="pt-2 border-t border-border flex gap-2">
                {(['ka', 'en', 'ru'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => { handleLang(lang); setMenuOpen(false); }}
                    className={`flex-1 py-2 text-xs font-mono font-bold uppercase rounded-lg transition-colors ${
                      language === lang ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
