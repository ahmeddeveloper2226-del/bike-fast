import { useState } from 'react';
import {
  MapPin,
  Phone,
  Instagram,
  Facebook,
  ArrowUpRight,
  Copy,
  Check,
  Maximize2,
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

/**
 * Right-side rail with all five requested fields in the original stacked design,
 * fitted with its own dedicated vertical up-and-down scrollbar independent of the page.
 */
export function ContactRail({ lang, onExpandMap }: ContactRailProps) {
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
      className="w-full lg:w-[342px] xl:w-[366px] shrink-0 lg:sticky lg:top-[84px] lg:self-start"
      aria-label={t.railTitle}
    >
      <div className="relative bg-[#0E1725]/92 border border-[#243347] p-5 flex flex-col lg:max-h-[calc(100vh-108px)]">
        {/* Precision corner registration ticks */}
        <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t border-l border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -top-px -right-px h-3.5 w-3.5 border-t border-r border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b border-l border-[#6EB0B8]/70" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b border-r border-[#6EB0B8]/70" />

        <h2
          className="text-lg font-semibold tracking-tight text-[#E6EDF5] mb-4 shrink-0"
          style={{
            fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-display)',
            fontSize: lang === 'ar' ? '1.15rem' : '1.35rem',
          }}
        >
          {t.railTitle}
        </h2>

        {/* Dedicated independent vertical scroll container strictly for the 5 fields */}
        <div
          dir="ltr"
          className="bf-rail-scroll flex flex-col gap-3.5 max-h-[460px] lg:max-h-[500px] overflow-y-auto pr-2.5 overscroll-contain"
        >
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex flex-col gap-3.5">
            {/* 01. LOCATION */}
            <div className="group bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/55 transition-colors duration-200 overflow-hidden shrink-0">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E2E42]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-medium text-[#6EB0B8] tabular-nums">01</span>
                  <MapPin className="w-4 h-4 text-[#93A5BA] shrink-0" />
                  <span className="text-sm font-medium text-[#E6EDF5] truncate">{t.fieldLocation}</span>
                </div>
                <button
                  type="button"
                  onClick={onExpandMap}
                  className="inline-flex items-center gap-1 text-xs text-[#6EB0B8] hover:text-[#98D4DA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={t.expandMap}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{t.expandMap}</span>
                </button>
              </div>
              <div className="relative h-[205px] w-full bg-[#0A111C]">
                <iframe
                  src={SHOP_CONTACT.mapEmbedUrl}
                  title="Bike Fast Location Map"
                  className="w-full h-full border-0 brightness-[0.88] contrast-[1.08] saturate-[0.8] hover:brightness-100 hover:saturate-100 transition-all duration-200"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div className="flex items-center justify-between px-4 py-2.5 text-xs text-[#93A5BA]">
                <span className="truncate">{t.fieldLocationSub}</span>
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
            <div className="bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/55 transition-colors duration-200 px-4 py-3.5 shrink-0">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-medium text-[#6EB0B8] tabular-nums">02</span>
                  <Phone className="w-4 h-4 text-[#93A5BA] shrink-0" />
                  <span className="text-xs text-[#93A5BA]">{t.fieldPhone}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#93A5BA] hover:text-[#E6EDF5] border border-[#28394F] hover:border-[#6EB0B8]/60 transition-colors cursor-pointer whitespace-nowrap"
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
                    className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-[#93A5BA] hover:text-[#E6EDF5] border border-[#28394F] hover:border-[#6EB0B8]/60 transition-colors whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${SHOP_CONTACT.phone}`}
                    className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors whitespace-nowrap"
                  >
                    {t.call}
                  </a>
                </div>
              </div>
              <a
                href={`tel:${SHOP_CONTACT.phone}`}
                dir="ltr"
                className="block text-base sm:text-lg font-semibold tracking-wider text-[#E6EDF5] hover:text-[#8CC9D0] transition-colors tabular-nums"
              >
                {SHOP_CONTACT.phone}
              </a>
            </div>

            {/* 03. INSTAGRAM */}
            <a
              href={SHOP_CONTACT.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-4 py-3.5 shrink-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] font-medium text-[#6EB0B8] tabular-nums">03</span>
                <span className="flex h-9 w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <Instagram className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldInstagram}</div>
                  <div dir="ltr" className="text-xs text-[#93A5BA] truncate">
                    {SHOP_CONTACT.instagram.handle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>

            {/* 04. FACEBOOK */}
            <a
              href={SHOP_CONTACT.facebook.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-4 py-3.5 shrink-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] font-medium text-[#6EB0B8] tabular-nums">04</span>
                <span className="flex h-9 w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <Facebook className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldFacebook}</div>
                  <div className="text-xs text-[#93A5BA] truncate">{SHOP_CONTACT.facebook.handle}</div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>

            {/* 05. TIKTOK */}
            <a
              href={SHOP_CONTACT.tiktok.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 bg-[#121E30] border border-[#26374D] hover:border-[#6EB0B8]/65 hover:bg-[#16253A] transition-all duration-200 px-4 py-3.5 shrink-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] font-medium text-[#6EB0B8] tabular-nums">05</span>
                <span className="flex h-9 w-9 items-center justify-center bg-[#0C1420] border border-[#243347] text-[#9FB4C9] group-hover:text-[#8CC9D0] group-hover:border-[#6EB0B8]/50 transition-colors shrink-0">
                  <TikTokIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#E6EDF5] leading-tight">{t.fieldTiktok}</div>
                  <div dir="ltr" className="text-xs text-[#93A5BA] truncate">
                    {SHOP_CONTACT.tiktok.handle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#687D96] group-hover:text-[#8CC9D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
