import { useEffect } from 'react';
import { X, ArrowUpRight, MapPin } from 'lucide-react';
import { Lang, SHOP_CONTACT, UI_COPY } from '../data/catalog';

interface MapModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function MapModal({ open, lang, onClose }: MapModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  const t = UI_COPY[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#050910]/85 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.fieldLocation}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div
        className="anim-modal-in w-full max-w-4xl bg-[#0F1826] border border-[#2C3F56] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#203044]">
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-[#6EB0B8] shrink-0" />
            <h3 className="text-base font-semibold text-[#E6EDF5] truncate">
              {t.fieldLocation} — {t.fieldLocationSub}
            </h3>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={SHOP_CONTACT.mapExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#071019] bg-[#6EB0B8] hover:bg-[#85C5CD] transition-colors whitespace-nowrap"
            >
              <span>{t.directions}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center border border-[#2C3F56] text-[#9FB0C4] hover:text-white hover:border-[#6EB0B8]/70 transition-colors cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="w-full h-[65vh] max-h-[540px] bg-[#0A111C]">
          <iframe
            src={SHOP_CONTACT.mapEmbedUrl}
            title="Bike Fast Full Map"
            className="w-full h-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </div>
  );
}
