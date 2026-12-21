/**
 * Client-side data layer for the static (GitHub Pages) build.
 *
 * There is no server: the public catalog ships with the site (src/data/catalog.ts)
 * and, when the Firestore database has products, those override the built-in list.
 * Admin writes go straight to Firestore and are protected by firestore.rules
 * (only the verified admin Google account may write products or read orders).
 */
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, db, googleProvider, PRIMARY_ADMIN_EMAIL } from './firebase';
import { CategoryId, PRODUCTS, ProductItem, assetUrl, toStoredAssetPath } from '../data/catalog';

export type AvailabilityKey = 'in_stock' | 'limited' | 'out_of_stock';
export type OrderStatus = 'new' | 'contacted' | 'completed' | 'cancelled';

export interface ProductInput {
  id?: string;
  category: CategoryId;
  subCategory: string;
  nameEn: string;
  nameAr: string;
  priceEgp: number;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
  availability: AvailabilityKey;
}

export interface OrderRecord {
  id: string;
  productId: string;
  productNameEn: string;
  productNameAr: string;
  unitPriceEgp: number;
  quantity: number;
  totalPriceEgp: number;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  notes: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderCreateInput {
  productId: string;
  productNameEn: string;
  productNameAr: string;
  unitPriceEgp: number;
  quantity: number;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  notes: string;
}

export const AVAILABILITY_LABELS: Record<AvailabilityKey, { en: string; ar: string }> = {
  in_stock: { en: 'In Showroom', ar: 'متوفر في المعرض' },
  limited: { en: 'Limited Run', ar: 'كمية محدودة' },
  out_of_stock: { en: 'Out of Stock', ar: 'غير متوفر حالياً' },
};

export const SUBCATEGORY_LABELS: Record<string, { en: string; ar: string }> = {
  road: { en: 'Road', ar: 'طريق' },
  mountain: { en: 'Mountain', ar: 'جبلية' },
  city: { en: 'City', ar: 'مدينة' },
  hybrid: { en: 'Hybrid', ar: 'هايبرد' },
  electric: { en: 'Electric', ar: 'كهربائية' },
  braking: { en: 'Braking', ar: 'مكابح' },
  safety: { en: 'Safety', ar: 'أمان' },
  lighting: { en: 'Lighting', ar: 'إضاءة' },
  components: { en: 'Components', ar: 'قطع غيار' },
  gear: { en: 'Gear', ar: 'معدات' },
};

/** Stored paths are root-relative ("/src/assets/..."); resolve with assetUrl() when rendering. */
export const PRESET_STUDIO_IMAGES = [
  { label: 'Road Aero', url: '/src/assets/images/bike_road_aero_1797873493217.jpg' },
  { label: 'Mountain Trail', url: '/src/assets/images/bike_mountain_trail_1797873494204.jpg' },
  { label: 'City Hybrid', url: '/src/assets/images/bike_city_hybrid_1797873493512.jpg' },
  { label: 'Night Edition', url: '/src/assets/images/cat_bikes_showcase_1797873490509.jpg' },
  { label: 'Brake Rotor', url: '/src/assets/images/acc_brake_rotor_macro_1797873492417.jpg' },
  { label: 'Accessories Kit', url: '/src/assets/images/cat_accessories_showcase_1797873492046.jpg' },
];

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const SAFE_SUBCATEGORY_REGEX = /^[a-z0-9-]+$/;
const SAFE_PHONE_REGEX = /^[0-9+\-\s]+$/;

function friendlyError(error: unknown, fallback: string): Error {
  const message = error instanceof Error ? error.message : String(error);
  if (/permission|insufficient/i.test(message)) {
    return new Error('Permission denied. Sign in with the authorized admin Google account.');
  }
  if (/offline|network|unavailable/i.test(message)) {
    return new Error('Network error. Check your connection and try again.');
  }
  return new Error(message || fallback);
}

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 1000) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  );
}

function makeSlugId(prefix: string, name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const rand = Math.random().toString(36).slice(2, 7);
  const raw = `${prefix}-${slug || 'item'}-${rand}`;
  return SAFE_ID_REGEX.test(raw) ? raw : `${prefix}-${Date.now()}-${rand}`;
}

function availabilityKeyFromLabel(labelEn: string): AvailabilityKey {
  const lower = labelEn.toLowerCase();
  if (lower.includes('limited')) return 'limited';
  if (lower.includes('out')) return 'out_of_stock';
  return 'in_stock';
}

function tsToIso(value: unknown): string {
  const ts = value as Timestamp | null | undefined;
  if (ts && typeof ts.toDate === 'function') return ts.toDate().toISOString();
  return new Date().toISOString();
}

function mapDocToProductItem(id: string, data: Record<string, unknown>): ProductItem {
  const category: CategoryId = data.category === 'accessories' ? 'accessories' : 'bikes';
  const subCategory = String(data.subCategory || (category === 'bikes' ? 'road' : 'gear'));
  const availabilityKey: AvailabilityKey =
    data.availability === 'limited' || data.availability === 'out_of_stock'
      ? data.availability
      : 'in_stock';
  const subLabel = SUBCATEGORY_LABELS[subCategory] || {
    en: subCategory.charAt(0).toUpperCase() + subCategory.slice(1),
    ar: subCategory,
  };
  const imageUrl = String(data.imageUrl || '');
  const starter = PRODUCTS.find((p) => p.id === id);

  return {
    id,
    category,
    subCategory,
    subCategoryLabel: subLabel,
    name: { en: String(data.nameEn || ''), ar: String(data.nameAr || '') },
    tagline: starter?.tagline ?? subLabel,
    description: { en: String(data.descriptionEn || ''), ar: String(data.descriptionAr || '') },
    priceEgp: Math.round(Number(data.priceEgp) || 0),
    availability: AVAILABILITY_LABELS[availabilityKey],
    availabilityKey,
    image: imageUrl ? assetUrl(imageUrl) : undefined,
    vectorArt: !imageUrl && starter?.vectorArt ? starter.vectorArt : undefined,
    quickSpecs: starter?.quickSpecs ?? {
      en: `${subLabel.en} · ${AVAILABILITY_LABELS[availabilityKey].en}`,
      ar: `${subLabel.ar} · ${AVAILABILITY_LABELS[availabilityKey].ar}`,
    },
    specs: starter?.specs ?? [
      {
        label: { en: 'Category', ar: 'الفئة' },
        value: category === 'bikes' ? { en: 'Bikes', ar: 'دراجات' } : { en: 'Accessories', ar: 'إكسسوارات' },
      },
      { label: { en: 'Type', ar: 'النوع' }, value: subLabel },
      { label: { en: 'Availability', ar: 'التوفر' }, value: AVAILABILITY_LABELS[availabilityKey] },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Public catalog                                                      */
/* ------------------------------------------------------------------ */

export async function fetchProducts(): Promise<ProductItem[]> {
  const q = query(
    collection(db, 'products'),
    where('category', 'in', ['bikes', 'accessories']),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapDocToProductItem(d.id, d.data()));
}

/* ------------------------------------------------------------------ */
/* Customer orders                                                     */
/* ------------------------------------------------------------------ */

export function validateOrderInput(input: OrderCreateInput): string | null {
  const name = input.clientName.trim();
  const phone = input.clientPhone.trim();
  const address = input.clientAddress.trim();
  const notes = input.notes.trim();
  const qty = Math.floor(Number(input.quantity));

  if (name.length < 2 || name.length > 120) return 'Please enter your full name (2–120 chars).';
  if (phone.length < 7 || phone.length > 24 || !SAFE_PHONE_REGEX.test(phone)) {
    return 'Please enter a valid phone number.';
  }
  if (address.length < 4 || address.length > 300) return 'Please enter your city or address.';
  if (notes.length > 500) return 'Notes must be 500 characters or fewer.';
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) return 'Quantity must be between 1 and 20.';
  return null;
}

/** Records the order so it shows in the admin panel. Best effort: WhatsApp is the primary channel. */
export async function recordCustomerOrder(input: OrderCreateInput): Promise<string> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const unitPriceEgp = Math.round(Number(input.unitPriceEgp));
  const quantity = Math.floor(Number(input.quantity));
  await setDoc(doc(db, 'orders', orderId), {
    productId: SAFE_ID_REGEX.test(input.productId) ? input.productId : makeSlugId('item', input.productNameEn),
    productNameEn: input.productNameEn.trim().slice(0, 120),
    productNameAr: input.productNameAr.trim().slice(0, 120),
    unitPriceEgp,
    quantity,
    totalPriceEgp: unitPriceEgp * quantity,
    clientName: input.clientName.trim(),
    clientPhone: input.clientPhone.trim(),
    clientAddress: input.clientAddress.trim(),
    notes: input.notes.trim(),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return orderId;
}

/* ------------------------------------------------------------------ */
/* Admin auth (Google sign-in, verified against firestore.rules)       */
/* ------------------------------------------------------------------ */

export interface AdminSession {
  user: User | null;
  isAdmin: boolean;
}

async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === PRIMARY_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function watchAdminSession(onChange: (session: AdminSession) => void): () => void {
  return onAuthStateChanged(auth, async (user) => {
    onChange({ user, isAdmin: await checkIsUserAdmin(user) });
  });
}

export async function signInAdmin(): Promise<void> {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `This domain (${window.location.hostname}) is not authorized for sign-in. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Sign-in was cancelled.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error('The sign-in popup was blocked. Allow popups for this site and try again.');
    }
    throw friendlyError(error, 'Sign-in failed.');
  }
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth).catch(() => {});
}

/* ------------------------------------------------------------------ */
/* Admin products                                                      */
/* ------------------------------------------------------------------ */

function validateProductInput(input: ProductInput): string | null {
  const price = Math.round(Number(input.priceEgp));
  if (input.nameEn.trim().length < 2 || input.nameEn.trim().length > 120) return 'English name must be 2–120 characters.';
  if (input.nameAr.trim().length < 2 || input.nameAr.trim().length > 120) return 'Arabic name must be 2–120 characters.';
  if (!Number.isFinite(price) || price <= 0 || price > 10000000) return 'Price must be a positive EGP amount.';
  if (input.descriptionEn.trim().length < 4 || input.descriptionEn.trim().length > 1200) return 'English description must be 4–1200 characters.';
  if (input.descriptionAr.trim().length < 4 || input.descriptionAr.trim().length > 1200) return 'Arabic description must be 4–1200 characters.';
  if (!isValidImageUrl(toStoredAssetPath(input.imageUrl))) return 'Image URL must start with https://, http://, /assets/, or /src/assets/.';
  if (!SAFE_SUBCATEGORY_REGEX.test(input.subCategory.trim().toLowerCase())) return 'Sub-category must use lowercase letters, numbers, or hyphens.';
  return null;
}

/**
 * The storefront shows Firestore products whenever the collection is non-empty,
 * so before the first admin write we copy the built-in catalog into Firestore.
 * Otherwise adding one product would hide every starter item.
 */
async function ensureCatalogSeeded(): Promise<void> {
  const existing = await fetchProducts();
  if (existing.length > 0) return;
  const batch = writeBatch(db);
  for (const item of PRODUCTS) {
    const imageUrl = item.image
      ? toStoredAssetPath(item.image)
      : item.vectorArt === 'light'
        ? '/src/assets/images/cat_accessories_showcase_1797873492046.jpg'
        : '/src/assets/images/acc_brake_rotor_macro_1797873492417.jpg';
    batch.set(doc(db, 'products', item.id), {
      category: item.category,
      subCategory: item.subCategory,
      nameEn: item.name.en,
      nameAr: item.name.ar,
      priceEgp: Math.round(item.priceEgp),
      descriptionEn: item.description.en,
      descriptionAr: item.description.ar,
      imageUrl,
      availability: availabilityKeyFromLabel(item.availability.en),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

async function saveProduct(input: ProductInput): Promise<void> {
  const validationError = validateProductInput(input);
  if (validationError) throw new Error(validationError);

  try {
    await ensureCatalogSeeded();
    const id =
      input.id && SAFE_ID_REGEX.test(input.id)
        ? input.id
        : makeSlugId(input.category === 'bikes' ? 'bike' : 'acc', input.nameEn);
    const payload = {
      category: input.category,
      subCategory: input.subCategory.trim().toLowerCase(),
      nameEn: input.nameEn.trim(),
      nameAr: input.nameAr.trim(),
      priceEgp: Math.round(Number(input.priceEgp)),
      descriptionEn: input.descriptionEn.trim(),
      descriptionAr: input.descriptionAr.trim(),
      imageUrl: toStoredAssetPath(input.imageUrl.trim()),
      availability: input.availability,
    };
    const ref = doc(db, 'products', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
  } catch (error) {
    throw friendlyError(error, 'Failed to save product.');
  }
}

export async function createAdminProduct(input: ProductInput): Promise<void> {
  await saveProduct({ ...input, id: undefined });
}

export async function updateAdminProduct(id: string, input: ProductInput): Promise<void> {
  await saveProduct({ ...input, id });
}

export async function deleteAdminProduct(id: string): Promise<void> {
  try {
    await ensureCatalogSeeded();
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    throw friendlyError(error, 'Failed to delete product.');
  }
}

/* ------------------------------------------------------------------ */
/* Admin orders                                                        */
/* ------------------------------------------------------------------ */

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['new', 'contacted', 'completed', 'cancelled']),
      limit(200)
    );
    const snap = await getDocs(q);
    const list: OrderRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        productId: String(data.productId || ''),
        productNameEn: String(data.productNameEn || ''),
        productNameAr: String(data.productNameAr || ''),
        unitPriceEgp: Number(data.unitPriceEgp) || 0,
        quantity: Number(data.quantity) || 1,
        totalPriceEgp: Number(data.totalPriceEgp) || 0,
        clientName: String(data.clientName || ''),
        clientPhone: String(data.clientPhone || ''),
        clientAddress: String(data.clientAddress || ''),
        notes: String(data.notes || ''),
        status: (['new', 'contacted', 'completed', 'cancelled'].includes(data.status)
          ? data.status
          : 'new') as OrderStatus,
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list;
  } catch (error) {
    throw friendlyError(error, 'Unable to load orders.');
  }
}

export async function updateAdminOrderStatus(order: OrderRecord, status: OrderStatus): Promise<OrderRecord> {
  try {
    await updateDoc(doc(db, 'orders', order.id), { status, updatedAt: serverTimestamp() });
    return { ...order, status, updatedAt: new Date().toISOString() };
  } catch (error) {
    throw friendlyError(error, 'Unable to update order.');
  }
}

export async function deleteAdminOrder(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    throw friendlyError(error, 'Unable to delete order.');
  }
}
