import { useState, type ReactNode } from 'react';
import {
  MapPin,
  Phone,
  Instagram,
  Facebook,
  ArrowUpRight,
  Copy,
  Check,
  Maximize2,
  MessageCircle,
} from 'lucide-react';
import { Lang, SHOP_CONTACT, UI_COPY } from '../data/catalog';

interface ContactRailProps {
  lang: Lang;
  onExpandMap: () => void;
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const DOCK_ITEM =
  'flex h-[52px] w-full flex-col items-center justify-center gap-1 text-[#8CC9D0] active:bg-[#6EB0B8]/15 transition-colors cursor-pointer';

function DockLabel({ children }: { children: ReactNode }) {
  return <span className="text-[9px] leading-none font-medium text-[#A8B9CC]">{children}</span>;
}

/** Phones only: the same contact fields as one slim strip of icons beside the products. */
function ContactDock({ lang, onExpandMap }: ContactRailProps) {
  const t = UI_COPY[lang];
  const links = [
    { href: `https://wa.me/${SHOP_CONTACT.whatsapp}`, label: 'WhatsApp', icon: <MessageCircle className="w-[18px] h-[18px]" /> },
    { href: SHOP_CONTACT.instagram.url, label: t.fieldInstagram, icon: <Instagram className="w-[18px] h-[18px]" /> },
    { href: SHOP_CONTACT.facebook.url, label: t.fieldFacebook, icon: <Facebook className="w-[18px] h-[18px]" /> },
    { href: SHOP_CONTACT.tiktok.url, label: t.fieldTiktok, icon: <TikTokIcon className="w-[18px] h-[18px]" /> },
  ];

  return (
    <aside
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-label={t.railTitle}
      className="md:hidden w-[52px] shrink-0 sticky top-[68px] self-start"
    >
      <div className="relative bg-[#0E1725] border border-[#243347] divide-y divide-[#1E2E42]">
        <span className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t border-l border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 !border-b border-r !border-[#6EB0B8]/70" />
        <button type="button" onClick={onExpandMap} className={DOCK_ITEM}>
          <MapPin className="w-[18px] h-[18px]" />
          <DockLabel>{t.fieldLocation}</DockLabel>
        </button>
        <a href={`tel:${SHOP_CONTACT.phone}`} className={DOCK_ITEM}>
          <Phone className="w-[18px] h-[18px]" />
          <DockLabel>{t.call}</DockLabel>
        </a>
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={DOCK_ITEM}>
            {l.icon}
            <DockLabel>{l.label}</DockLabel>
          </a>
        ))}
      </div>
    </aside>
  );
}

/** Slim icon strip on phones, full contact panel from tablet size up. */
export function ContactRail(props: ContactRailProps) {
  return (
    <>
      <ContactDock {...props} />
      <ContactPanel {...props} />
    </>
  );
}

/**
 * Right-side rail with all five requested fields in the original stacked design,
 * fitted with its own dedicated vertical up-and-down scrollbar independent of the page.
 */
function ContactPanel({ lang, onExpandMap }: ContactRailProps) {
  const t = UI_COPY[lang];
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_CONTACT.phone);
    } catch {
      const el = document.createElement('textarea');
      el.value = SHOP_CONTACT.phone;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <aside
      id="contact-rail"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="hidden md:block w-[29vw] lg:w-[342px] xl:w-[366px] shrink-0 sticky top-[66px] lg:top-[84px] self-start"
      aria-label={t.railTitle}
    >
      <div className="relative bg-[#0E1725]/92 border border-[#243347] p-1.5 sm:p-3 lg:p-5 flex flex-col max-h-[calc(100dvh-76px)] lg:max-h-[calc(100vh-108px)]">
        {/* Precision corner registration ticks */}
        <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t border-l border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -top-px -right-px h-3.5 w-3.5 border-t border-r border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b border-l border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b border-r border-[#6EB0B8]/70" />

        <h2
          className="font-semibold leading-tight tracking-tight text-[#E6EDF5] mt-0.5 mb-2 lg:mb-4 shrink-0"
          style={{
            fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)',
            fontSize: lang === 'ar' ? 'clamp(0.8rem, 2vw, 1.15rem)' : 'clamp(0.95rem, 2.4vw, 1.35rem)',
          }}
        >
          {t.railTitle}
        </h2>

        {/* Dedicated independent vertical scroll container strictly for the 5 fields */}
        <div
          dir="ltr"
          className="bf-rail-scroll flex flex-col gap-3.5 min-h-0 lg:max-h-[500px] overflow-y-auto overflow-x-hidden lg:[scrollbar-gutter:stable] lg:pr-2.5 lg:overscroll-contain"
        >
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex flex-col gap-1.5 sm:gap-2.5 lg:gap-3.5">
            {/* 01. LOCATION */}
            <div className="group bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/55 transition-colors duration-200 overflow-hidden shrink-0">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 px-1.5 py-1.5 sm:px-3 sm:py-2 lg:px-4 lg:py-3 border-b border-[#1E2E42]">
                <div className="flex items-center gap-1 sm:gap-2.5 min-w-0">
                  <span className="text-[9px] lg:text-[11px] font-medium text-[#6EB0B8] tabular-nums">01</span>
                  <MapPin className="w-3 h-3 lg:w-4 lg:h-4 text-[#93A5BA] shrink-0" />
                  <span className="text-[11px] sm:text-sm font-medium text-[#E6EDF5] truncate">{t.fieldLocation}</span>
                </div>
                <button
                  type="button"
                  onClick={onExpandMap}
                  className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-[#6EB0B8] hover:text-[#98D4DA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={t.expandMap}
                >
                  <Maximize2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                  <span>{t.expandMap}</span>
                </button>
              </div>
              <div className="relative h-[96px] sm:h-[150px] lg:h-[205px] w-full overflow-hidden bg-[#0A111C]">
                <iframe
                  src={SHOP_CONTACT.mapEmbedUrl}
                  title="Bike Fast Location Map"
                  className="absolute top-0 left-0 w-[200%] h-[200%] origin-top-left scale-50 lg:w-full lg:h-full lg:scale-100 border-0 brightness-[0.88] contrast-[1.08] saturate-[0.8] hover:brightness-100 hover:saturate-100 transition-all duration-200"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
                {/* On phones the map is a preview: tapping opens the full map, and swiping scrolls the page */}
                <button
                  type="button"
                  onClick={onExpandMap}
                  className="absolute inset-0 lg:hidden cursor-pointer"
                  aria-label={t.expandMap}
                />
              </div>
              <div className="flex items-center justify-between px-1.5 py-1.5 sm:px-3 lg:px-4 lg:py-2.5 text-[10px] sm:text-xs text-[#93A5BA]">
                <span className="hidden lg:block truncate">{t.fieldLocationSub}</span>
                <a
                  href={SHOP_CONTACT.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#E6EDF5] hover:text-[#8CC9D0] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.directions}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* 02. PHONE NUMBER */}
            <div className="bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/55 transition-colors duration-200 px-1.5 py-2 sm:px-3 lg:px-4 lg:py-3.5 shrink-0">
              <div className="flex flex-col gap-1.5 lg:gap-3 mb-1.5 lg:mb-2.5">
                <div className="flex items-center gap-1 sm:gap-2.5">
                  <span className="text-[9px] lg:text-[11px] font-medium text-[#6EB0B8] tabular-nums">02</span>
                  <Phone className="w-3 h-3 lg:w-4 lg:h-4 text-[#93A5BA] shrink-0" />
                  <span className="text-[10px] sm:text-xs text-[#93A5BA]">{t.fieldPhone}</span>
                </div>
                <div className="flex flex-col lg:grid lg:grid-cols-3 gap-1 lg:gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center justify-center gap-1 px-2 py-1.5 lg:py-1 text-[10px] lg:text-[11px] font-medium text-[#93A5BA] hover:text-[#E6EDF5] border border-[#28394F] hover:border-[#6EB0B8]/60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-[#6EB0B8]" />
                        <span className="text-[#8CC9D0]">{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{t.copy}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/${SHOP_CONTACT.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-2 py-1.5 lg:py-1 text-[10px] lg:text-[11px] font-medium text-[#93A5BA] hover:text-[#E6EDF5] border border-[#28394F] hover:border-[#6EB0B8]/60 transition-colors whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${SHOP_CONTACT.phone}`}
                    className="inline-flex items-center justify-center px-2.5 py-1.5 lg:py-1 text-[10px] lg:text-[11px] font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors whitespace-nowrap"
                  >
                    {t.call}
                  </a>
                </div>
              </div>
              <a
                href={`tel:${SHOP_CONTACT.phone}`}
                dir="ltr"
                className="block text-center lg:text-start text-[11px] sm:text-base lg:text-lg font-semibold lg:tracking-wider text-[#E6EDF5] hover:text-[#8CC9D0] transition-colors tabular-nums"
              >
                {SHOP_CONTACT.phone}
              </a>
            </div>

            {/* 03. INSTAGRAM */}
            <a
              href={SHOP_CONTACT.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-1 lg:gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-1.5 py-2 sm:px-3 lg:px-4 lg:py-3.5 shrink-0"
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-1.5 gap-y-1 sm:gap-3 min-w-0 w-full">
                <span className="text-[9px] lg:text-[11px] font-medium text-[#6EB0B8] tabular-nums">03</span>
                <span className="flex h-6 w-6 lg:h-9 lg:w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <Instagram className="w-3 h-3 lg:w-4 lg:h-4" />
                </span>
                <div className="min-w-0 basis-full sm:basis-auto">
                  <div className="text-[10px] sm:text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldInstagram}</div>
                  <div dir="ltr" className="text-[9px] sm:text-xs text-[#93A5BA] truncate">
                    {SHOP_CONTACT.instagram.handle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="hidden sm:block w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>

            {/* 04. FACEBOOK */}
            <a
              href={SHOP_CONTACT.facebook.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-1 lg:gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-1.5 py-2 sm:px-3 lg:px-4 lg:py-3.5 shrink-0"
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-1.5 gap-y-1 sm:gap-3 min-w-0 w-full">
                <span className="text-[9px] lg:text-[11px] font-medium text-[#6EB0B8] tabular-nums">04</span>
                <span className="flex h-6 w-6 lg:h-9 lg:w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <Facebook className="w-3 h-3 lg:w-4 lg:h-4" />
                </span>
                <div className="min-w-0 basis-full sm:basis-auto">
                  <div className="text-[10px] sm:text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldFacebook}</div>
                  <div className="text-[9px] sm:text-xs text-[#93A5BA] truncate">{SHOP_CONTACT.facebook.handle}</div>
                </div>
              </div>
              <ArrowUpRight className="hidden sm:block w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>

            {/* 05. TIKTOK */}
            <a
              href={SHOP_CONTACT.tiktok.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-1 lg:gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-1.5 py-2 sm:px-3 lg:px-4 lg:py-3.5 shrink-0"
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-1.5 gap-y-1 sm:gap-3 min-w-0 w-full">
                <span className="text-[9px] lg:text-[11px] font-medium text-[#6EB0B8] tabular-nums">05</span>
                <span className="flex h-6 w-6 lg:h-9 lg:w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <TikTokIcon className="w-3 h-3 lg:w-4 lg:h-4" />
                </span>
                <div className="min-w-0 basis-full sm:basis-auto">
                  <div className="text-[10px] sm:text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldTiktok}</div>
                  <div dir="ltr" className="text-[9px] sm:text-xs text-[#93A5BA] truncate">
                    {SHOP_CONTACT.tiktok.handle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="hidden sm:block w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
