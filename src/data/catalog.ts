export type Lang = 'en' | 'ar';
export type CategoryId = 'bikes' | 'accessories';

/**
 * Resolves a root-relative asset path ("/src/assets/x.jpg") against the deploy base,
 * so images work both at the domain root and under a GitHub Pages sub-path (/bike-fast/).
 */
export function assetUrl(path: string): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path;
  return `${import.meta.env.BASE_URL}${path.slice(1)}`;
}

/** Photos uploaded in the admin panel are stored in Firestore and referenced as "/assets/uploads/{id}". */
export const UPLOADED_IMAGE_PREFIX = '/assets/uploads/';

/** The id of an uploaded photo, or null when the path is an ordinary image URL. */
export function uploadedImageId(path: string): string | null {
  const stored = toStoredAssetPath(path);
  if (!stored.startsWith(UPLOADED_IMAGE_PREFIX)) return null;
  const id = stored.slice(UPLOADED_IMAGE_PREFIX.length);
  return /^[a-zA-Z0-9_-]+$/.test(id) ? id : null;
}

/** Inverse of assetUrl: turns a resolved URL back into the root-relative path stored in Firestore. */
export function toStoredAssetPath(url: string): string {
  const base = import.meta.env.BASE_URL;
  if (base !== '/' && url.startsWith(base)) return `/${url.slice(base.length)}`;
  return url;
}

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface ProductSpec {
  label: LocalizedText;
  value: LocalizedText;
}

export interface ProductItem {
  id: string;
  category: CategoryId;
  subCategory: string;
  subCategoryLabel: LocalizedText;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  priceEgp: number;
  availability: LocalizedText;
  availabilityKey?: 'in_stock' | 'limited' | 'out_of_stock';
  image?: string;
  vectorArt?: 'light' | 'lock';
  quickSpecs: LocalizedText;
  specs: ProductSpec[];
}

export const SHOP_CONTACT = {
  brand: 'Bike Fast',
  logoPath: assetUrl('/assets/aistudio/bike_fast_logo_7191d493.jpg'),
  phone: '01144938878',
  /**
   * WhatsApp number in international format, digits only (Egypt = 20, without the leading 0).
   * Orders are sent to this number via https://wa.me — no WhatsApp/Meta API needed.
   */
  whatsapp: '201144938878',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2956.581788330717!2d30.126382300000003!3d31.150883699999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14f5dfa755cb1e6b%3A0x9c162852e0e0c337!2sBike%20fast!5e1!3m2!1sar!2seg!4v1797873202529!5m2!1sar!2seg',
  mapExternalUrl: 'https://www.google.com/maps/search/?api=1&query=31.1508837,30.1263823',
  instagram: {
    handle: '@bike_fast55',
    url: 'https://www.instagram.com/bike_fast55/?utm_source=ig_web_button_share_sheet',
  },
  facebook: {
    handle: 'Bike Fast',
    url: 'https://www.facebook.com/share/1548PTcravp/',
  },
  tiktok: {
    handle: '@bike.fast',
    url: 'https://www.tiktok.com/@bike.fast?_r=1&_t=ZS-9CPhHwVXkrB',
  },
} as const;

export const CATEGORY_IMAGES: Record<CategoryId, string> = {
  bikes: assetUrl('/src/assets/images/cat_bikes_showcase_1797873490509.jpg'),
  accessories: assetUrl('/src/assets/images/cat_accessories_showcase_1797873492046.jpg'),
};

/** Original sample products. Used only for the detailed specs of products with a matching id. */
export const PRODUCTS: ProductItem[] = [
  // --- BIKES ---
  {
    id: 'veloce-aero-r9',
    category: 'bikes',
    subCategory: 'road',
    subCategoryLabel: { en: 'Road', ar: 'طريق' },
    name: { en: 'Veloce Aero R9', ar: 'فيلوتشي أيرو R9' },
    tagline: { en: 'Midnight Carbon Aero Racer', ar: 'دراجة سباق كربون أيروديناميكية' },
    description: {
      en: 'Sculpted for effortless speed on open tarmac. Built on a deep midnight-blue monocoque carbon frame with internal cable routing, deep-section wheelset, and hydraulic disc stopping power.',
      ar: 'مصممة للسرعة السلسة على الطرق المفتوحة. بهيكل كربون أزرق داكن متكامل مع تمرير داخلي للكابلات وعجلات عميقة ومكابح قرصية هيدروليكية دقيقة.',
    },
    priceEgp: 68500,
    availability: { en: 'In Showroom', ar: 'متوفرة في المعرض' },
    image: assetUrl('/src/assets/images/bike_road_aero_1797873493217.jpg'),
    quickSpecs: { en: 'Carbon · 2×12 Speed · 7.9 kg', ar: 'كربون · 2×12 سرعة · 7.9 كجم' },
    specs: [
      { label: { en: 'Frame', ar: 'الهيكل' }, value: { en: 'T800 Carbon Monocoque', ar: 'كربون أحادي T800' } },
      { label: { en: 'Drivetrain', ar: 'ناقل الحركة' }, value: { en: '2×12 Hydraulic Groupset', ar: 'مجموعة 2×12 هيدروليكية' } },
      { label: { en: 'Brakes', ar: 'المكابح' }, value: { en: '160mm Hydraulic Disc', ar: 'أقراص هيدروليكية 160مم' } },
      { label: { en: 'Wheelset', ar: 'العجلات' }, value: { en: '50mm Carbon Aero 700c', ar: 'عجلات كربون 50مم 700c' } },
      { label: { en: 'Weight', ar: 'الوزن' }, value: { en: '7.9 kg', ar: '7.9 كجم' } },
      { label: { en: 'Finish', ar: 'اللون' }, value: { en: 'Midnight Blue / Raw Carbon', ar: 'أزرق ليلي / كربون مطفي' } },
    ],
  },
  {
    id: 'apex-trail-x7',
    category: 'bikes',
    subCategory: 'mountain',
    subCategoryLabel: { en: 'Mountain', ar: 'جبلية' },
    name: { en: 'Apex Trail X7', ar: 'أبيكس تريل X7' },
    tagline: { en: 'Full-Suspension Alloy Trail Rig', ar: 'دراجة جبلية بتعليق كامل' },
    description: {
      en: 'Engineered for rough descents and technical climbs. Satin gunmetal hydroformed alloy chassis paired with 140mm air suspension, wide trail tires, and 4-piston disc brakes.',
      ar: 'مبنية للطرق الوعرة والمنحدرات الصعبة. هيكل ألمنيوم رمادي مطفي مع تعليق هوائي 140مم وإطارات عريضة ومكابح قرصية بأربعة مكابس.',
    },
    priceEgp: 52000,
    availability: { en: 'In Showroom', ar: 'متوفرة في المعرض' },
    image: assetUrl('/src/assets/images/bike_mountain_trail_1797873494204.jpg'),
    quickSpecs: { en: '29" · 140mm Travel · 1×12', ar: '29 بوصة · تعليق 140مم · 1×12' },
    specs: [
      { label: { en: 'Frame', ar: 'الهيكل' }, value: { en: '6061 Hydroformed Alloy', ar: 'ألمنيوم 6061 معالج' } },
      { label: { en: 'Suspension', ar: 'نظام التعليق' }, value: { en: '140mm Air Fork & Rear Shock', ar: 'مساعد أمامي وخلفي هوائي 140مم' } },
      { label: { en: 'Drivetrain', ar: 'ناقل الحركة' }, value: { en: '1×12 Wide-Range', ar: '1×12 مدى واسع' } },
      { label: { en: 'Brakes', ar: 'المكابح' }, value: { en: '180mm 4-Piston Hydraulic', ar: 'أقراص هيدروليكية 180مم' } },
      { label: { en: 'Tires', ar: 'الإطارات' }, value: { en: '29 × 2.4" Tubeless Ready', ar: '29 × 2.4 بوصة' } },
      { label: { en: 'Weight', ar: 'الوزن' }, value: { en: '13.6 kg', ar: '13.6 كجم' } },
    ],
  },
  {
    id: 'metro-glide-s3',
    category: 'bikes',
    subCategory: 'city',
    subCategoryLabel: { en: 'City', ar: 'مدينة' },
    name: { en: 'Metro Glide S3', ar: 'مترو جلايد S3' },
    tagline: { en: 'Minimalist Urban Hybrid', ar: 'دراجة مدينة عملية وعصرية' },
    description: {
      en: 'Calm, agile, and built for everyday rides across town. Features a slate-grey lightweight aluminum frame, upright flat-bar control, puncture-resistant tires, and crisp disc brakes.',
      ar: 'مريحة وخفيفة للتنقل اليومي داخل المدينة. بهيكل ألمنيوم رمادي أنيق ومقود مستقيم ومكابح قرصية موثوقة وإطارات مقاومة للثقوب.',
    },
    priceEgp: 21500,
    availability: { en: 'In Showroom', ar: 'متوفرة في المعرض' },
    image: assetUrl('/src/assets/images/bike_city_hybrid_1797873493512.jpg'),
    quickSpecs: { en: 'Alloy · 1×9 Speed · 10.8 kg', ar: 'ألمنيوم · 1×9 سرعة · 10.8 كجم' },
    specs: [
      { label: { en: 'Frame', ar: 'الهيكل' }, value: { en: 'Double-Butted Urban Alloy', ar: 'ألمنيوم خفيف للمدينة' } },
      { label: { en: 'Fork', ar: 'الشوكة' }, value: { en: 'Dark Navy Rigid Alloy', ar: 'شوكة ألمنيوم أزرق داكن' } },
      { label: { en: 'Drivetrain', ar: 'ناقل الحركة' }, value: { en: '1×9 Trigger Shift', ar: '1×9 سرعات سلسة' } },
      { label: { en: 'Brakes', ar: 'المكابح' }, value: { en: '160mm Disc Brakes', ar: 'مكابح قرصية 160مم' } },
      { label: { en: 'Tires', ar: 'الإطارات' }, value: { en: '700 × 35c Shield', ar: '700 × 35c مقاومة للثقوب' } },
      { label: { en: 'Weight', ar: 'الوزن' }, value: { en: '10.8 kg', ar: '10.8 كجم' } },
    ],
  },
  {
    id: 'strada-night-ed',
    category: 'bikes',
    subCategory: 'road',
    subCategoryLabel: { en: 'Road', ar: 'طريق' },
    name: { en: 'Strada Night Edition', ar: 'سترادا الإصدار الليلي' },
    tagline: { en: 'Endurance Carbon Flagship', ar: 'النسخة الرائدة للمسافات الطويلة' },
    description: {
      en: 'Our signature showroom build combining endurance comfort with razor-sharp sprint response. Matte slate and deep navy finish matched to the Bike Fast identity.',
      ar: 'الإصدار المميز في معرضنا الذي يجمع بين راحة المسافات الطويلة وسرعة الاستجابة. بطلاء رمادي مطفي وأزرق داكن مستوحى من هوية بايك فاست.',
    },
    priceEgp: 79000,
    availability: { en: 'Limited Run', ar: 'كمية محدودة' },
    image: assetUrl('/src/assets/images/cat_bikes_showcase_1797873490509.jpg'),
    quickSpecs: { en: 'Carbon · Electronic 12s · 7.6 kg', ar: 'كربون · إلكتروني 12 سرعة · 7.6 كجم' },
    specs: [
      { label: { en: 'Frame', ar: 'الهيكل' }, value: { en: 'High-Modulus Endurance Carbon', ar: 'كربون عالي الصلابة' } },
      { label: { en: 'Drivetrain', ar: 'ناقل الحركة' }, value: { en: '2×12 Electronic Shift', ar: 'تغيير سرعات إلكتروني 2×12' } },
      { label: { en: 'Brakes', ar: 'المكابح' }, value: { en: '160mm Floating Disc', ar: 'أقراص عائمة 160مم' } },
      { label: { en: 'Cockpit', ar: 'المقود' }, value: { en: 'One-Piece Integrated Carbon', ar: 'مقود كربون قطعة واحدة' } },
      { label: { en: 'Tires', ar: 'الإطارات' }, value: { en: '700 × 28c Race Compound', ar: '700 × 28c للسباقات' } },
      { label: { en: 'Weight', ar: 'الوزن' }, value: { en: '7.6 kg', ar: '7.6 كجم' } },
    ],
  },

  // --- ACCESSORIES ---
  {
    id: 'stealth-rotor-caliper',
    category: 'accessories',
    subCategory: 'braking',
    subCategoryLabel: { en: 'Braking', ar: 'مكابح' },
    name: { en: 'Stealth Rotor & Caliper Set', ar: 'طقم قرص فرامل وكليبر ستيلث' },
    tagline: { en: 'Precision Petal Hydraulic Hardware', ar: 'أقراص هيدروليكية دقيقة بتصميم بتلات' },
    description: {
      en: 'Inspired directly by our signature mark. CNC-machined stainless steel petal rotor with drilled cooling channels paired with a dark anodized dual-piston hydraulic caliper.',
      ar: 'مستوحى من شعار بايك فاست. قرص فرامل ستانلس ستيل بتبريد مثقوب مع كليبر هيدروليكي بلون رمادي داكن لتحكم فائق.',
    },
    priceEgp: 3450,
    availability: { en: 'In Showroom', ar: 'متوفر في المعرض' },
    image: assetUrl('/src/assets/images/acc_brake_rotor_macro_1797873492417.jpg'),
    quickSpecs: { en: '160 / 180mm · 6-Bolt · Stainless', ar: '160 / 180مم · 6 مسامير · ستانلس' },
    specs: [
      { label: { en: 'Rotor Size', ar: 'مقاس القرص' }, value: { en: '160mm or 180mm', ar: '160مم أو 180مم' } },
      { label: { en: 'Mount Type', ar: 'نوع التثبيت' }, value: { en: 'Standard 6-Bolt', ar: '6 مسامير قياسي' } },
      { label: { en: 'Material', ar: 'الخامة' }, value: { en: 'Brushed Stainless Steel', ar: 'ستانلس ستيل مصقول' } },
      { label: { en: 'Caliper', ar: 'الكليبر' }, value: { en: 'Anodized Alloy Dual-Piston', ar: 'ألمنيوم بمكبس مزدوج' } },
      { label: { en: 'Pads', ar: 'التيل' }, value: { en: 'Resin / Semi-Metallic', ar: 'ريزن / شبه معدني' } },
    ],
  },
  {
    id: 'essential-rider-kit',
    category: 'accessories',
    subCategory: 'safety',
    subCategoryLabel: { en: 'Safety', ar: 'أمان' },
    name: { en: 'Essential Rider Kit', ar: 'مجموعة الراكب المتكاملة' },
    tagline: { en: 'Helmet, Gloves, Lock & Front Light', ar: 'خوذة، قفازات، قفل وإضاءة أمامية' },
    description: {
      en: 'A thoughtfully matched slate-grey cycling bundle curated for daily safety and protection. Everything you need to roll out of Bike Fast ready for city or weekend rides.',
      ar: 'مجموعة متناسقة باللون الرمادي الداكن تجمع كل مستلزمات الأمان الأساسية للانطلاق فورًا في المدينة أو الرحلات الأسبوعية.',
    },
    priceEgp: 4900,
    availability: { en: 'In Showroom', ar: 'متوفرة في المعرض' },
    image: assetUrl('/src/assets/images/cat_accessories_showcase_1797873492046.jpg'),
    quickSpecs: { en: '4-Piece Bundle · Matte Slate', ar: '4 قطع متناسقة · رمادي مطفي' },
    specs: [
      { label: { en: 'Helmet', ar: 'الخوذة' }, value: { en: 'In-Mold Aero, Adjustable Fit', ar: 'هوائية قابلة للضبط' } },
      { label: { en: 'Gloves', ar: 'القفازات' }, value: { en: 'Full-Finger Breathable Grip', ar: 'كاملة مريحة ومقاومة للانزلاق' } },
      { label: { en: 'Security', ar: 'القفل' }, value: { en: 'Compact Folding Steel Lock', ar: 'قفل فولاذي قابل للطي' } },
      { label: { en: 'Lighting', ar: 'الإضاءة' }, value: { en: 'USB-C Front LED Mount', ar: 'كشاف أمامي قابل للشحن USB-C' } },
      { label: { en: 'Sizes', ar: 'المقاسات' }, value: { en: 'M / L / XL', ar: 'M / L / XL' } },
    ],
  },
  {
    id: 'velobeam-1200',
    category: 'accessories',
    subCategory: 'lighting',
    subCategoryLabel: { en: 'Lighting', ar: 'إضاءة' },
    name: { en: 'VeloBeam 1200 LED', ar: 'فيلوبيم 1200 LED' },
    tagline: { en: 'Machined Alloy Night Headlight', ar: 'كشاف ليلي قوي بهيكل ألمنيوم' },
    description: {
      en: 'High-output 1200-lumen cycling beam housed in a CNC-finned aluminum shell. Features cut-off optics to light the road clearly without blinding oncoming traffic.',
      ar: 'كشاف أمامي بقوة 1200 لومن وهيكل ألمنيوم مبرّد لتوضيح الطريق ليلاً مع زاوية إضاءة آمنة لا تزعج السيارات المقابلة.',
    },
    priceEgp: 1650,
    availability: { en: 'In Showroom', ar: 'متوفر في المعرض' },
    vectorArt: 'light',
    quickSpecs: { en: '1200 lm · USB-C · IPX6', ar: '1200 لومن · USB-C · مقاوم للماء' },
    specs: [
      { label: { en: 'Max Output', ar: 'أقصى سطوع' }, value: { en: '1200 Lumens', ar: '1200 لومن' } },
      { label: { en: 'Runtime', ar: 'مدة التشغيل' }, value: { en: 'Up to 18 hrs (Flash)', ar: 'حتى 18 ساعة' } },
      { label: { en: 'Charging', ar: 'الشحن' }, value: { en: 'USB-C Fast Charge (3 hrs)', ar: 'شحن سريع USB-C' } },
      { label: { en: 'Water Rating', ar: 'مقاومة الماء' }, value: { en: 'IPX6 Weatherproof', ar: 'IPX6 مقاوم للأمطار' } },
      { label: { en: 'Mount', ar: 'التثبيت' }, value: { en: 'Tool-Free Quick Release', ar: 'فك وتركيب بدون أدوات' } },
    ],
  },
  {
    id: 'armorfold-lock',
    category: 'accessories',
    subCategory: 'safety',
    subCategoryLabel: { en: 'Safety', ar: 'أمان' },
    name: { en: 'ArmorFold Steel Lock', ar: 'قفل أرمور فولد الفولاذي' },
    tagline: { en: 'Hardened 5.5mm Folding Lock', ar: 'قفل فولاذي مقوى قابل للطي' },
    description: {
      en: 'Compact on the frame, formidable against theft. Six riveted hardened steel links with a soft-touch grey coating that protects your frame paint.',
      ar: 'حجم مدمج وحماية عالية ضد السرقات. ست شرائح فولاذ مقوى بطبقة رمادية ناعمة تحمي طلاء الدراجة من الخدوش.',
    },
    priceEgp: 1950,
    availability: { en: 'In Showroom', ar: 'متوفر في المعرض' },
    vectorArt: 'lock',
    quickSpecs: { en: '5.5mm Steel · 85 cm · 3 Keys', ar: 'فولاذ 5.5مم · 85 سم · 3 مفاتيح' },
    specs: [
      { label: { en: 'Link Thickness', ar: 'سُمك الشرائح' }, value: { en: '5.5mm Hardened Steel', ar: '5.5مم فولاذ مقوى' } },
      { label: { en: 'Length', ar: 'الطول' }, value: { en: '85 cm Extended', ar: '85 سم عند الفتح' } },
      { label: { en: 'Coating', ar: 'التغطية' }, value: { en: 'Anti-Scratch Slate Silicone', ar: 'سيليكون رمادي ضد الخدش' } },
      { label: { en: 'Keys', ar: 'المفاتيح' }, value: { en: '3 Laser-Cut Keys', ar: '3 مفاتيح ليزر' } },
      { label: { en: 'Weight', ar: 'الوزن' }, value: { en: '920 g with Bracket', ar: '920 جم مع الحامل' } },
    ],
  },
];

export const UI_COPY = {
  en: {
    navHome: 'Home',
    catalogLoading: 'Loading products',
    catalogFailed: "We couldn't load the products. Check your connection and try again.",
    tryAgain: 'Try Again',
    catalogEmpty: 'New products coming soon',
    catalogEmptySub: 'Contact us to ask about what is available in the showroom.',
    navBikes: 'Bikes',
    navAccessories: 'Accessories',
    navAdmin: 'Admin',
    langSwitch: 'عربي',
    heroHeadline: 'Precision bikes and gear, built to move fast.',
    heroSub: 'Explore our curated collection of bicycles and cycling accessories.',
    replayIntro: 'Replay Intro',
    catBikesTitle: 'Bikes',
    catBikesDesc: 'Road · Mountain · City',
    catBikesAction: 'Explore Bikes',
    catAccTitle: 'Accessories',
    catAccDesc: 'Braking · Safety · Lighting',
    catAccAction: 'Explore Accessories',
    catalogBikesHeading: 'Featured Bikes',
    catalogAccHeading: 'Featured Accessories',
    filterAll: 'All',
    egpLabel: 'EGP',
    quickView: 'View Specs',
    specsTitle: 'Specifications',
    callToOrder: 'Call Showroom',
    viewLocation: 'View Location',
    close: 'Close',
    railTitle: 'Connect & Visit',
    fieldLocation: 'Location',
    fieldLocationSub: 'Find Bike Fast on the map',
    expandMap: 'Open Full Map',
    directions: 'Directions',
    fieldPhone: 'Phone Number',
    copy: 'Copy',
    copied: 'Copied',
    call: 'Call',
    fieldInstagram: 'Instagram',
    fieldFacebook: 'Facebook',
    fieldTiktok: 'TikTok',
    visitPage: 'Open',
    footerCopy: 'Bike Fast. All rights reserved.',
  },
  ar: {
    navHome: 'الرئيسية',
    catalogLoading: 'جاري تحميل المنتجات',
    catalogFailed: 'تعذر تحميل المنتجات. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.',
    tryAgain: 'حاول مرة أخرى',
    catalogEmpty: 'منتجات جديدة قريباً',
    catalogEmptySub: 'تواصل معنا لمعرفة المتوفر في المعرض.',
    navBikes: 'دراجات',
    navAccessories: 'إكسسوارات',
    navAdmin: 'الإدارة',
    langSwitch: 'EN',
    heroHeadline: 'دراجات وإكسسوارات مختارة بأداء وسرعة.',
    heroSub: 'تصفح تشكيلتنا المميزة من الدراجات ومستلزمات ركوب الدراجات.',
    replayIntro: 'إعادة العرض',
    catBikesTitle: 'دراجات',
    catBikesDesc: 'طريق · جبلية · مدينة',
    catBikesAction: 'تصفح الدراجات',
    catAccTitle: 'إكسسوارات',
    catAccDesc: 'مكابح · أمان · إضاءة',
    catAccAction: 'تصفح الإكسسوارات',
    catalogBikesHeading: 'الدراجات المميزة',
    catalogAccHeading: 'الإكسسوارات المميزة',
    filterAll: 'الكل',
    egpLabel: 'ج.م',
    quickView: 'عرض المواصفات',
    specsTitle: 'المواصفات الفنية',
    callToOrder: 'اتصل بالمعرض',
    viewLocation: 'عرض الموقع',
    close: 'إغلاق',
    railTitle: 'تواصل معنا وزُرنا',
    fieldLocation: 'الموقع',
    fieldLocationSub: 'موقع بايك فاست على الخريطة',
    expandMap: 'تكبير الخريطة',
    directions: 'الاتجاهات',
    fieldPhone: 'رقم الهاتف',
    copy: 'نسخ',
    copied: 'تم النسخ',
    call: 'اتصال',
    fieldInstagram: 'إنستغرام',
    fieldFacebook: 'فيسبوك',
    fieldTiktok: 'تيك توك',
    visitPage: 'فتح',
    footerCopy: 'بايك فاست. جميع الحقوق محفوظة.',
  },
} as const;

export function formatEgp(amount: number, lang: Lang): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
  return lang === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}
