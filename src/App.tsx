import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, ArrowUpRight } from 'lucide-react';
import {
  CATEGORY_IMAGES,
  CategoryId,
  Lang,
  ProductItem,
  SHOP_CONTACT,
  UI_COPY,
  formatEgp,
} from './data/catalog';
import { BikeFastCompactMark } from './components/BikeFastLogo';
import { OpeningIntro } from './components/OpeningIntro';
import { ContactRail } from './components/ContactRail';
import { ProductImage } from './components/ProductImage';
import { ProductModal } from './components/ProductModal';
import { MapModal } from './components/MapModal';
import { ArmorLockVectorArt, LedLightVectorArt } from './components/AccessoryVectorArt';
import { ErrorBoundary } from './components/ErrorBoundary';

const LANG_STORAGE_KEY = 'bikefast_lang';
const CATALOG_STORAGE_KEY = 'bikefast_catalog';

/** Last product list this browser loaded: shown instantly on return visits and if the network fails. */
function readCachedCatalog(): ProductItem[] | null {
  try {
    const items = JSON.parse(window.localStorage.getItem(CATALOG_STORAGE_KEY) || 'null');
    return Array.isArray(items) ? items : null;
  } catch {
    return null;
  }
}

function readInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

// Admin is code-split so shoppers never download it, and it is only reachable at <site>/admin.
const AdminPanel = lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));

const BASE_PATH = import.meta.env.BASE_URL; // e.g. "/bike-fast/" on GitHub Pages

/** Path relative to the deploy base, always starting with "/". */
function relativePath(): string {
  const path = window.location.pathname;
  const rel = path.toLowerCase().startsWith(BASE_PATH.toLowerCase()) ? path.slice(BASE_PATH.length) : path.replace(/^\//, '');
  return `/${rel}`;
}

function isAdminPathRoute(): boolean {
  return /^\/admin\/?$/i.test(relativePath());
}

function setRobotsNoIndex(enabled: boolean) {
  let tag = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (enabled) {
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'robots';
      document.head.appendChild(tag);
    }
    tag.content = 'noindex, nofollow';
  } else if (tag) {
    tag.remove();
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang);
  // Private hidden route: only opens when the URL path ends with /admin (no visible link for shoppers)
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isAdminPathRoute);
  const [showIntro, setShowIntro] = useState<boolean>(() => !isAdminPathRoute());
  const [introKey, setIntroKey] = useState(0);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('bikes');
  const [activeSubFilter, setActiveSubFilter] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  // null = not loaded yet; [] = the shop really has no products
  const [catalog, setCatalog] = useState<ProductItem[] | null>(readCachedCatalog);
  const [catalogFailed, setCatalogFailed] = useState(false);
  const catalogProducts = useMemo(() => catalog ?? [], [catalog]);

  const t = UI_COPY[lang];

  useEffect(() => {
    // Unknown paths (e.g. a mistyped link served via 404.html) fall back to the showroom URL.
    if (!isAdminPathRoute() && relativePath() !== '/' && relativePath() !== '/index.html') {
      window.history.replaceState(null, '', `${BASE_PATH}${window.location.search}${window.location.hash}`);
    }
    const onPopState = () => {
      const adminOpen = isAdminPathRoute();
      setIsAdminRoute(adminOpen);
      if (adminOpen) setShowIntro(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    setRobotsNoIndex(isAdminRoute);
    document.title = isAdminRoute ? 'Admin — Bike Fast' : 'Bike Fast — Bicycles & Accessories Showroom';
  }, [isAdminRoute]);

  const loadProducts = useCallback(async () => {
    setCatalogFailed(false);
    try {
      const { fetchProducts } = await import('./lib/apiClient');
      const items = await fetchProducts();
      setCatalog(items);
      try {
        window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // Ignore storage errors
      }
    } catch {
      setCatalogFailed(true);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const exitAdminToShowroom = () => {
    if (isAdminPathRoute()) window.history.pushState(null, '', BASE_PATH);
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayIntro = () => {
    if (isAdminRoute) exitAdminToShowroom();
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const selectCategoryAndScroll = (category: CategoryId) => {
    if (isAdminRoute) exitAdminToShowroom();
    setActiveCategory(category);
    setActiveSubFilter('all');
    window.setTimeout(() => {
      const el = document.getElementById('showcase');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const subFilters = useMemo(() => {
    const items = catalogProducts.filter((p) => p.category === activeCategory);
    const seen = new Map<string, string>();
    for (const item of items) {
      if (!seen.has(item.subCategory)) {
        seen.set(item.subCategory, item.subCategoryLabel[lang]);
      }
    }
    return [
      { id: 'all', label: t.filterAll },
      ...Array.from(seen.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [catalogProducts, activeCategory, lang, t.filterAll]);

  useEffect(() => {
    if (!subFilters.some((f) => f.id === activeSubFilter)) setActiveSubFilter('all');
  }, [subFilters, activeSubFilter]);

  const visibleProducts = useMemo(() => {
    return catalogProducts.filter(
      (p) =>
        p.category === activeCategory &&
        (activeSubFilter === 'all' || p.subCategory === activeSubFilter)
    );
  }, [catalogProducts, activeCategory, activeSubFilter]);

  const handleImageError = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <ErrorBoundary>
      <div id="top" className="min-h-screen carbon-surface text-[#E6EDF5] flex flex-col">
        {/* Signature Opening Animation: BIKE FAST from right + spinning realistic brake disc rotor from left */}
        {showIntro && !isAdminRoute && (
          <OpeningIntro key={introKey} onComplete={handleIntroComplete} lang={lang} />
        )}

        {/* Clean 3-Zone Top Bar — zero Admin tab or link visible to shoppers */}
        <header
          dir="ltr"
          className="sticky top-0 z-40 h-14 lg:h-16 border-b border-[#1E2E42] bg-[#0A111C]/90 backdrop-blur-md"
        >
          <div className="max-w-[1440px] mx-auto h-full px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-2 lg:gap-8">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                if (isAdminRoute) window.scrollTo({ top: 0, behavior: 'smooth' });
                else exitAdminToShowroom();
              }}
              className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EB0B8]"
              aria-label="Bike Fast Home"
            >
              <BikeFastCompactMark className="h-6 min-[360px]:h-8 sm:h-9 lg:h-10 w-auto" />
            </a>

            {/* Shop tabs are hidden in the admin panel so a click never leaves it by accident */}
            {!isAdminRoute && (
            <nav className="flex items-center gap-2.5 min-[360px]:gap-3.5 sm:gap-7 text-[11px] min-[360px]:text-xs sm:text-sm font-medium text-[#9FB0C4]">
              <button
                type="button"
                onClick={exitAdminToShowroom}
                className="hover:text-[#E6EDF5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 lg:pt-0 lg:pb-0.5 border-b border-transparent"
              >
                {t.navHome}
              </button>
              <button
                type="button"
                onClick={() => selectCategoryAndScroll('bikes')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 lg:pt-0 lg:pb-0.5 ${
                  activeCategory === 'bikes'
                    ? 'text-[#E6EDF5] border-b border-[#6EB0B8]'
                    : 'hover:text-[#E6EDF5] border-b border-transparent'
                }`}
              >
                {t.navBikes}
              </button>
              <button
                type="button"
                onClick={() => selectCategoryAndScroll('accessories')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 lg:pt-0 lg:pb-0.5 ${
                  activeCategory === 'accessories'
                    ? 'text-[#E6EDF5] border-b border-[#6EB0B8]'
                    : 'hover:text-[#E6EDF5] border-b border-transparent'
                }`}
              >
                {t.navAccessories}
              </button>
            </nav>
            )}

            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                className="px-2.5 py-1.5 lg:px-4 lg:py-2 text-[11px] lg:text-xs font-semibold tracking-wide text-[#E6EDF5] bg-[#132033] hover:bg-[#192A42] border border-[#2C3F56] hover:border-[#6EB0B8]/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.langSwitch}
              </button>
            </div>
          </div>
        </header>

        {isAdminRoute ? (
          <main className="flex-1 w-full">
            <Suspense
              fallback={
                <div className="max-w-md mx-auto py-24 px-5 text-center text-sm text-[#93A5BA]">
                  {lang === 'ar' ? 'جاري تحميل لوحة التحكم...' : 'Loading admin access...'}
                </div>
              }
            >
              <AdminPanel
                lang={lang}
                products={catalogProducts}
                productsLoading={catalog === null && !catalogFailed}
                productsFailed={catalogFailed}
                onProductsChanged={loadProducts}
                onBackToShowroom={exitAdminToShowroom}
              />
            </Suspense>
          </main>
        ) : (
          <main
            dir="ltr"
            className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 py-4 lg:py-10 flex flex-row gap-3 sm:gap-5 lg:gap-8 xl:gap-10 items-start"
          >
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className="w-full flex-1 min-w-0 flex flex-col gap-7 lg:gap-14"
            >
              <section aria-label="Bike Fast Categories">
                <div className="flex flex-row flex-wrap lg:flex-nowrap items-end justify-between gap-2 lg:gap-4 mb-5 lg:mb-7">
                  <div className="max-w-2xl">
                    <h1
                      className="text-balance font-bold tracking-tight text-[#E6EDF5] leading-[1.06]"
                      style={{
                        fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)',
                        fontSize: lang === 'ar' ? 'clamp(1.35rem, 3.6vw, 3rem)' : 'clamp(1.9rem, 4.4vw, 3.85rem)',
                      }}
                    >
                      {t.heroHeadline}
                    </h1>
                    <p className="mt-2 lg:mt-3 text-[13px] sm:text-sm lg:text-base text-[#93A5BA] leading-relaxed max-w-xl">
                      {t.heroSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReplayIntro}
                    className="hidden md:inline-flex items-center gap-1.5 lg:gap-2 self-end text-[11px] lg:text-xs font-medium text-[#93A5BA] hover:text-[#8CC9D0] transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.replayIntro}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:gap-6 items-stretch">
                  {(['bikes', 'accessories'] as CategoryId[]).map((cat) => {
                    const isSelected = activeCategory === cat;
                    const title = cat === 'bikes' ? t.catBikesTitle : t.catAccTitle;
                    const desc = cat === 'bikes' ? t.catBikesDesc : t.catAccDesc;
                    const action = cat === 'bikes' ? t.catBikesAction : t.catAccAction;
                    const imgSrc = CATEGORY_IMAGES[cat];

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => selectCategoryAndScroll(cat)}
                        className={`group relative text-start aspect-[3/4] sm:aspect-[4/3] w-full overflow-hidden border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EB0B8] ${
                          isSelected
                            ? 'border-[#6EB0B8]/80 bg-[#121F31]'
                            : 'border-[#243347] hover:border-[#4B637E] bg-[#101A29]'
                        }`}
                      >
                        {!imgErrors[`cat-${cat}`] ? (
                          <img
                            src={imgSrc}
                            alt={title}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => handleImageError(`cat-${cat}`)}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#16263A] to-[#0A111C]" />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#070D16] via-[#070D16]/55 to-transparent to-75% md:from-[#070D16]/94 md:via-[#070D16]/40 md:to-100%" />

                        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-7 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 lg:gap-y-2">
                          <div>
                            <p className="hidden sm:block text-xs text-[#9FB4C9] leading-snug lg:tracking-wide mb-1 lg:mb-1.5">{desc}</p>
                            <h2
                              className={`${
                                lang === 'ar' ? 'text-base min-[360px]:text-xl' : 'text-xl min-[360px]:text-[1.75rem]'
                              } sm:text-3xl lg:text-4xl font-bold text-[#F0F5FA] tracking-tight leading-tight lg:leading-none`}
                              style={{ fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)' }}
                            >
                              {title}
                            </h2>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 lg:gap-1.5 text-[10px] sm:text-xs font-semibold transition-colors sm:whitespace-nowrap sm:shrink-0 lg:pb-1 ${
                              isSelected ? 'text-[#8CC9D0]' : 'text-[#E6EDF5] group-hover:text-[#8CC9D0]'
                            }`}
                          >
                            <span>{action}</span>
                            <ArrowRight
                              className={`hidden min-[375px]:block w-3 h-3 lg:w-4 lg:h-4 shrink-0 transition-transform duration-200 ${
                                lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'
                              }`}
                            />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section id="showcase" className="scroll-mt-24 pt-2 border-t border-[#1D2B3E]">
                <div className="flex flex-row flex-wrap items-center justify-between gap-2.5 lg:gap-4 pt-3 lg:pt-6 mb-4 lg:mb-7">
                  <div className="flex items-baseline gap-3">
                    <h2
                      className="text-2xl lg:text-3xl font-bold text-[#E6EDF5] tracking-tight"
                      style={{ fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)' }}
                    >
                      {activeCategory === 'bikes' ? t.catalogBikesHeading : t.catalogAccHeading}
                    </h2>
                    <span className="text-xs text-[#687D96] tabular-nums">
                      {catalog !== null && `(${visibleProducts.length})`}
                    </span>
                  </div>

                  <div
                    className="flex items-center lg:gap-1 w-full sm:w-auto p-1 bg-[#0E1725] border border-[#1E2E42] overflow-x-auto max-w-full"
                    role="tablist"
                    aria-label="Filter items"
                  >
                    {subFilters.map((f) => {
                      const active = activeSubFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveSubFilter(f.id)}
                          className={`flex-1 sm:flex-none px-2 py-2 sm:py-1.5 sm:px-3.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#6EB0B8] text-[#071019] font-semibold'
                              : 'text-[#93A5BA] hover:text-[#E6EDF5]'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {catalog === null && !catalogFailed && (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:gap-6" role="status" aria-label={t.catalogLoading}>
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="bg-[#101927] border border-[#223246] animate-pulse">
                        <div className="aspect-[4/3] bg-[#16233A]/60" />
                        <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-3">
                          <div className="h-3 w-1/3 bg-[#1B2A40]" />
                          <div className="h-5 w-3/4 bg-[#1B2A40]" />
                          <div className="h-4 w-1/2 bg-[#1B2A40]" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {catalog === null && catalogFailed && (
                  <div className="px-5 py-12 text-center bg-[#0E1725] border border-[#223246]">
                    <p className="text-sm text-[#A8B9CC]">{t.catalogFailed}</p>
                    <button
                      type="button"
                      onClick={loadProducts}
                      className="mt-4 px-5 py-2.5 text-xs font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors cursor-pointer"
                    >
                      {t.tryAgain}
                    </button>
                  </div>
                )}

                {catalog !== null && visibleProducts.length === 0 && (
                  <div className="px-5 py-12 text-center bg-[#0E1725] border border-[#223246]">
                    <p className="text-base font-semibold text-[#E6EDF5]">{t.catalogEmpty}</p>
                    <p className="mt-1.5 text-sm text-[#93A5BA]">{t.catalogEmptySub}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:gap-6 items-stretch">
                  {visibleProducts.map((product) => (
                    <article
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedProduct(product);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${product.name[lang]} — ${t.quickView}`}
                      className="group flex flex-col bg-[#101927] border border-[#223246] hover:border-[#6EB0B8]/65 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(110,176,184,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EB0B8]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A111C] border-b border-[#1D2B3E]">
                        {product.image && !imgErrors[product.image] ? (
                          <ProductImage
                            src={product.image}
                            alt={product.name[lang]}
                            onError={() => handleImageError(product.image!)}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        ) : product.vectorArt === 'light' ? (
                          <LedLightVectorArt className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                        ) : (
                          <ArmorLockVectorArt className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                        )}
                      </div>

                      <div className="flex-1 p-3 sm:p-4 lg:p-6 flex flex-col justify-between gap-2 lg:gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-1 lg:gap-x-2 text-[10px] sm:text-xs text-[#93A5BA] mb-1 lg:mb-2">
                            <span>{product.subCategoryLabel[lang]}</span>
                            <span aria-hidden="true" className="hidden sm:inline">·</span>
                            <span className="hidden sm:inline">{product.availability[lang]}</span>
                          </div>
                          <h3
                            className="leading-tight lg:leading-7 font-semibold text-[#E6EDF5] group-hover:text-[#98D4DA] transition-colors tracking-tight"
                            style={{
                              fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)',
                              fontSize: lang === 'ar' ? 'clamp(0.9rem, 2.4vw, 1.2rem)' : 'clamp(1.2rem, 2.8vw, 1.45rem)',
                            }}
                          >
                            {product.name[lang]}
                          </h3>
                          <p className="mt-1 line-clamp-2 lg:line-clamp-none text-[11px] sm:text-xs lg:text-sm leading-snug text-[#8A9EB5]">
                            {product.quickSpecs[lang]}
                          </p>
                        </div>

                        <div className="pt-2 lg:pt-3.5 border-t border-[#1D2B3E] flex sm:flex-wrap items-center justify-between gap-x-1 sm:gap-x-4 gap-y-1">
                          <span className="text-[13px] sm:text-base font-semibold text-[#E6EDF5] tabular-nums whitespace-nowrap">
                            {formatEgp(product.priceEgp, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-medium text-[#6EB0B8] group-hover:text-[#98D4DA] transition-colors whitespace-nowrap shrink-0">
                            <span className="hidden sm:inline">{t.quickView}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <ContactRail lang={lang} onExpandMap={() => setMapExpanded(true)} />
          </main>
        )}

        {/* Quiet Minimal Footer — zero Admin link visible */}
        <footer
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="mt-8 border-t border-[#1B283A] bg-[#080E17]"
        >
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 py-5 lg:py-6 flex flex-col sm:flex-row items-center justify-between gap-3.5 lg:gap-4">
            <div className="flex items-center gap-2.5 lg:gap-3.5 min-w-0">
              <img
                src={SHOP_CONTACT.logoPath}
                alt="Bike Fast"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-7 w-7 lg:h-9 lg:w-9 shrink-0 object-cover border border-[#26374D]"
              />
              <span className="text-xs text-[#8A9EB5]">
                © {new Date().getFullYear()} {t.footerCopy}
              </span>
            </div>
            {!isAdminRoute && (
            <div className="flex items-center gap-6 text-xs text-[#93A5BA] whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => selectCategoryAndScroll('bikes')}
                className="hover:text-[#E6EDF5] transition-colors cursor-pointer"
              >
                {t.navBikes}
              </button>
              <button
                type="button"
                onClick={() => selectCategoryAndScroll('accessories')}
                className="hover:text-[#E6EDF5] transition-colors cursor-pointer"
              >
                {t.navAccessories}
              </button>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="hover:text-[#8CC9D0] transition-colors cursor-pointer"
              >
                {t.replayIntro}
              </button>
            </div>
            )}
          </div>
        </footer>

        <ProductModal
          product={selectedProduct}
          lang={lang}
          onClose={() => setSelectedProduct(null)}
          onViewLocation={() => setMapExpanded(true)}
        />

        <MapModal open={mapExpanded} lang={lang} onClose={() => setMapExpanded(false)} />
      </div>
    </ErrorBoundary>
  );
}
