import { useEffect, useState, type FormEvent } from 'react';
import { X, Phone, MapPin, ShoppingBag, ArrowLeft, CheckCircle2, Minus, Plus, MessageCircle } from 'lucide-react';
import { Lang, ProductItem, SHOP_CONTACT, UI_COPY, formatEgp } from '../data/catalog';
import { ArmorLockVectorArt, LedLightVectorArt } from './AccessoryVectorArt';

const SAFE_PHONE_REGEX = /^[0-9+\-\s]+$/;

interface OrderMessageInput {
  product: ProductItem;
  lang: Lang;
  quantity: number;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  notes: string;
  orderRef: string;
}

/** Builds the pre-filled WhatsApp message the customer sends to the shop. */
function buildOrderMessage(o: OrderMessageInput): string {
  const isAr = o.lang === 'ar';
  const total = Math.round(o.product.priceEgp) * o.quantity;
  const lines = isAr
    ? [
        'مرحباً بايك فاست 👋',
        'أريد تأكيد هذا الطلب:',
        '',
        `🚲 المنتج: ${o.product.name.ar}`,
        `💰 السعر: ${formatEgp(o.product.priceEgp, 'ar')}`,
        `🔢 الكمية: ${o.quantity}`,
        `💵 الإجمالي: ${formatEgp(total, 'ar')}`,
        '',
        '👤 بيانات العميل:',
        `الاسم: ${o.clientName.trim()}`,
        `الهاتف: ${o.clientPhone.trim()}`,
        `العنوان: ${o.clientAddress.trim()}`,
        ...(o.notes.trim() ? [`ملاحظات: ${o.notes.trim()}`] : []),
        '',
        `رقم الطلب: ${o.orderRef}`,
      ]
    : [
        'Hello Bike Fast 👋',
        'I want to confirm this order:',
        '',
        `🚲 Product: ${o.product.name.en}`,
        `💰 Price: ${formatEgp(o.product.priceEgp, 'en')}`,
        `🔢 Quantity: ${o.quantity}`,
        `💵 Total: ${formatEgp(total, 'en')}`,
        '',
        '👤 Customer details:',
        `Name: ${o.clientName.trim()}`,
        `Phone: ${o.clientPhone.trim()}`,
        `Address: ${o.clientAddress.trim()}`,
        ...(o.notes.trim() ? [`Notes: ${o.notes.trim()}`] : []),
        '',
        `Order ref: ${o.orderRef}`,
      ];
  return lines.join('\n');
}

function whatsappUrl(message: string): string {
  return `https://wa.me/${SHOP_CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

interface ProductModalProps {
  product: ProductItem | null;
  lang: Lang;
  onClose: () => void;
  onViewLocation: () => void;
}

export function ProductModal({ product, lang, onClose, onViewLocation }: ProductModalProps) {
  const [mode, setMode] = useState<'specs' | 'order' | 'success'>('specs');
  const [quantity, setQuantity] = useState(1);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [waLink, setWaLink] = useState<string | null>(null);

  useEffect(() => {
    setMode('specs');
    setQuantity(1);
    setClientName('');
    setClientPhone('');
    setClientAddress('');
    setNotes('');
    setFormError(null);
    setOrderRef(null);
    setWaLink(null);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;
  const t = UI_COPY[lang];
  const isAr = lang === 'ar';
  const totalEgp = Math.round(product.priceEgp) * quantity;

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const name = clientName.trim();
    const phone = clientPhone.trim();
    const address = clientAddress.trim();
    if (name.length < 2) {
      setFormError(isAr ? 'من فضلك اكتب اسمك بالكامل.' : 'Please enter your full name.');
      return;
    }
    if (phone.length < 7 || phone.length > 24 || !SAFE_PHONE_REGEX.test(phone)) {
      setFormError(isAr ? 'من فضلك اكتب رقم هاتف صحيح.' : 'Please enter a valid phone number.');
      return;
    }
    if (address.length < 4) {
      setFormError(isAr ? 'من فضلك اكتب المدينة أو العنوان.' : 'Please enter your city or address.');
      return;
    }

    setSubmitting(true);
    const ref = `BF-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const link = whatsappUrl(
      buildOrderMessage({ product, lang, quantity, clientName, clientPhone, clientAddress, notes, orderRef: ref })
    );

    // Open WhatsApp synchronously inside the click so mobile browsers don't block it.
    const win = window.open(link, '_blank');
    if (win) {
      win.opener = null;
    } else {
      window.location.href = link;
    }

    // Also log the order for the admin panel (best effort; WhatsApp is the main channel).
    import('../lib/apiClient')
      .then(({ recordCustomerOrder }) =>
        recordCustomerOrder({
          productId: product.id,
          productNameEn: product.name.en,
          productNameAr: product.name.ar,
          unitPriceEgp: product.priceEgp,
          quantity,
          clientName,
          clientPhone,
          clientAddress,
          notes,
        })
      )
      .catch(() => {});

    setOrderRef(ref);
    setWaLink(link);
    setMode('success');
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#050910]/82 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name[lang]}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        className="anim-modal-in relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#0F1826] border border-[#2C3F56] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute top-4 z-20 flex h-9 w-9 items-center justify-center bg-[#0A111C]/88 border border-[#2C3F56] text-[#9FB0C4] hover:text-white hover:border-[#6EB0B8]/70 transition-colors cursor-pointer ${
            isAr ? 'left-4' : 'right-4'
          }`}
          aria-label={t.close}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Image / Visual Stage */}
          <div className="md:col-span-5 bg-[#0A111C] min-h-[240px] md:min-h-full relative overflow-hidden">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover aspect-[4/3] md:aspect-auto"
              />
            ) : product.vectorArt === 'light' ? (
              <LedLightVectorArt className="aspect-[4/3] md:aspect-auto min-h-[260px]" />
            ) : (
              <ArmorLockVectorArt className="aspect-[4/3] md:aspect-auto min-h-[260px]" />
            )}
          </div>

          {/* Right Panel: Specs | Customer Order Form | Confirmation */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            {mode === 'specs' && (
              <>
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#93A5BA] mb-2">
                    <span>{product.subCategoryLabel[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.availability[lang]}</span>
                  </div>

                  <h3
                    className="text-2xl sm:text-3xl font-bold text-[#E6EDF5] tracking-tight leading-tight"
                    style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
                  >
                    {product.name[lang]}
                  </h3>
                  <p className="text-sm text-[#8CC9D0] mt-1">{product.tagline[lang]}</p>

                  <div className="mt-4 pb-4 border-b border-[#203044] text-2xl font-semibold text-[#E6EDF5] tabular-nums">
                    {formatEgp(product.priceEgp, lang)}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#A8B9CC]">
                    {product.description[lang]}
                  </p>

                  <div className="mt-6">
                    <h4 className="text-xs font-semibold text-[#93A5BA] tracking-wide mb-3">
                      {t.specsTitle}
                    </h4>
                    <dl className="divide-y divide-[#1D2B3E] border-t border-b border-[#1D2B3E]">
                      {product.specs.map((spec, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                          <dt className="text-[#8A9EB5] shrink-0">{spec.label[lang]}</dt>
                          <dd className="text-[#E6EDF5] font-medium text-end tabular-nums">
                            {spec.value[lang]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setMode('order')}
                    className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'اطلب الآن' : 'Order Now'}</span>
                  </button>
                  <a
                    href={`tel:${SHOP_CONTACT.phone}`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#E6EDF5] border border-[#2C3F56] hover:border-[#6EB0B8]/70 bg-[#121E30] transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 shrink-0 text-[#6EB0B8]" />
                    <span>{t.call}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewLocation();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#E6EDF5] border border-[#2C3F56] hover:border-[#6EB0B8]/70 bg-[#121E30] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-4 h-4 shrink-0 text-[#6EB0B8]" />
                    <span>{t.fieldLocation}</span>
                  </button>
                </div>
              </>
            )}

            {mode === 'order' && (
              <form onSubmit={handleSubmitOrder} className="flex flex-col gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setMode('specs')}
                    className="inline-flex items-center gap-1.5 text-xs text-[#93A5BA] hover:text-[#8CC9D0] transition-colors mb-3 cursor-pointer"
                  >
                    <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    <span>{isAr ? 'العودة للمواصفات' : 'Back to Specs'}</span>
                  </button>
                  <h3
                    className="text-2xl font-bold text-[#E6EDF5]"
                    style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
                  >
                    {isAr ? 'إرسال طلب شراء' : 'Place an Order'}
                  </h3>
                  <p className="text-xs text-[#8CC9D0] mt-0.5">
                    {product.name[lang]} · {formatEgp(product.priceEgp, lang)}
                  </p>
                </div>

                {formError && (
                  <div className="px-3.5 py-2.5 text-xs text-[#F5B7B1] bg-[#2D1418] border border-[#6E2C36]">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-[#93A5BA] mb-1.5">
                      {isAr ? 'الاسم الكامل' : 'Full Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={isAr ? 'أحمد محمد' : 'Your full name'}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] placeholder:text-[#556A82] focus:outline-none focus:border-[#6EB0B8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#93A5BA] mb-1.5">
                      {isAr ? 'رقم الهاتف' : 'Phone Number'} *
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      minLength={7}
                      maxLength={24}
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] placeholder:text-[#556A82] focus:outline-none focus:border-[#6EB0B8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#93A5BA] mb-1.5">
                    {isAr ? 'المدينة / العنوان' : 'City / Address'} *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={300}
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder={isAr ? 'العنوان بالتفصيل' : 'Street, area, city'}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] placeholder:text-[#556A82] focus:outline-none focus:border-[#6EB0B8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                  <div>
                    <label className="block text-xs text-[#93A5BA] mb-1.5">
                      {isAr ? 'الكمية' : 'Quantity'}
                    </label>
                    <div className="inline-flex items-center border border-[#283B52] bg-[#0A111C]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="h-10 w-10 flex items-center justify-center text-[#93A5BA] hover:text-white cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-12 text-center text-sm font-semibold text-[#E6EDF5] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        className="h-10 w-10 flex items-center justify-center text-[#93A5BA] hover:text-white cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm sm:text-end pb-1.5">
                    <span className="text-[#93A5BA]">{isAr ? 'الإجمالي: ' : 'Total: '}</span>
                    <span className="text-lg font-bold text-[#8CC9D0] tabular-nums">
                      {formatEgp(totalEgp, lang)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#93A5BA] mb-1.5">
                    {isAr ? 'ملاحظات (اختياري)' : 'Notes (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isAr ? 'مقاس الإطار أو موعد التوصيل المفضل' : 'Preferred size, color, or pickup time'}
                    className="w-full px-3.5 py-2 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] placeholder:text-[#556A82] focus:outline-none focus:border-[#6EB0B8] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] disabled:opacity-60 text-[#071019] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submitting
                      ? isAr ? 'جاري فتح واتساب...' : 'Opening WhatsApp...'
                      : isAr ? 'تأكيد الطلب عبر واتساب' : 'Confirm Order via WhatsApp'}
                  </span>
                </button>
                <p className="-mt-1 text-[11px] text-center text-[#687D96] leading-relaxed">
                  {isAr
                    ? 'سيتم فتح واتساب برسالة جاهزة بتفاصيل طلبك — فقط اضغط إرسال.'
                    : 'WhatsApp will open with your order details already written — just tap Send.'}
                </p>
              </form>
            )}

            {mode === 'success' && (
              <div className="flex flex-col items-center text-center justify-center py-8 gap-4">
                <span className="flex h-14 w-14 items-center justify-center bg-[#122731] border border-[#6EB0B8]/55 text-[#8CC9D0]">
                  <CheckCircle2 className="w-7 h-7" />
                </span>
                <h3
                  className="text-2xl font-bold text-[#E6EDF5]"
                  style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
                >
                  {isAr ? 'طلبك جاهز في واتساب' : 'Your Order Is Ready in WhatsApp'}
                </h3>
                <p className="text-sm text-[#9FB0C4] max-w-sm leading-relaxed">
                  {isAr
                    ? `شكراً يا ${clientName.trim()}. اضغط "إرسال" في واتساب لتأكيد طلبك، وسيتواصل معك فريق بايك فاست قريباً.`
                    : `Thank you, ${clientName.trim()}. Tap "Send" in WhatsApp to confirm your order — the Bike Fast team will get back to you shortly.`}
                </p>
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#E6EDF5] border border-[#2C3F56] hover:border-[#6EB0B8]/70 bg-[#121E30] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#6EB0B8]" />
                    <span>{isAr ? 'لم يفتح واتساب؟ اضغط هنا' : "WhatsApp didn't open? Tap here"}</span>
                  </a>
                )}
                {orderRef && (
                  <div dir="ltr" className="text-xs text-[#6EB0B8] tabular-nums bg-[#0A111C] border border-[#243347] px-3.5 py-2">
                    Ref: {orderRef}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-6 py-2.5 text-sm font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors cursor-pointer"
                >
                  {isAr ? 'العودة للمعرض' : 'Back to Showroom'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
