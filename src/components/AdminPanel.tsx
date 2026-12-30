import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Package,
  ShoppingBag,
  Phone,
  MapPin,
  Copy,
  Check,
  X,
  ImagePlus,
  Lock,
  RefreshCw,
} from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  PRESET_STUDIO_IMAGES,
  deleteAdminOrder,
  deleteAdminProduct,
  fetchAdminOrders,
  signInAdmin,
  signOutAdmin,
  updateAdminOrderStatus,
  saveAdminProduct,
  watchAdminSession,
  type AdminSession,
  type AvailabilityKey,
  type OrderRecord,
  type OrderStatus,
  type ProductInput,
} from '../lib/apiClient';
import { ImageError, prepareImage } from '../lib/productImages';
import { ProductImage } from './ProductImage';
import { CategoryId, Lang, ProductItem, assetUrl, formatEgp, toStoredAssetPath } from '../data/catalog';

interface AdminPanelProps {
  lang: Lang;
  products: ProductItem[];
  productsLoading: boolean;
  productsFailed: boolean;
  onProductsChanged: () => Promise<void>;
  onBackToShowroom: () => void;
}

const EMPTY_FORM: ProductInput = {
  category: 'bikes',
  subCategory: 'road',
  nameEn: '',
  nameAr: '',
  priceEgp: 0,
  descriptionEn: '',
  descriptionAr: '',
  imageUrl: '',
  availability: 'in_stock',
};

const STATUS_OPTIONS: Array<{ id: OrderStatus; en: string; ar: string }> = [
  { id: 'new', en: 'New', ar: 'جديد' },
  { id: 'contacted', en: 'Contacted', ar: 'تم التواصل' },
  { id: 'completed', en: 'Completed', ar: 'مكتمل' },
  { id: 'cancelled', en: 'Cancelled', ar: 'ملغي' },
];

export function AdminPanel({
  lang,
  products,
  productsLoading,
  productsFailed,
  onProductsChanged,
  onBackToShowroom,
}: AdminPanelProps) {
  const isAr = lang === 'ar';

  // Firebase Auth session; admin rights are enforced server-side by firestore.rules
  const [session, setSession] = useState<AdminSession | null>(null);
  const token = session?.isAdmin ? session.user?.uid ?? null : null;
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');

  // Workspace tabs
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [notice, setNotice] = useState<string | null>(null);

  // Product editor
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  // Photo picked for this product but not uploaded yet: it uploads when the form is saved
  const [newImage, setNewImage] = useState<{ blob: Blob; preview: string } | null>(null);
  const [preparingImage, setPreparingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  // Orders
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);

  useEffect(() => watchAdminSession(setSession), []);

  useEffect(() => {
    if (!newImage) return;
    return () => URL.revokeObjectURL(newImage.preview);
  }, [newImage]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const list = await fetchAdminOrders();
      setOrders(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load orders.';
      setOrdersError(msg);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setOrders([]);
      return;
    }
    loadOrders();
  }, [token, loadOrders]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput) {
      setAuthError(isAr ? 'أدخل كلمة المرور.' : 'Please enter the password.');
      return;
    }
    setAuthBusy(true);
    try {
      await signInAdmin(passwordInput);
      setPasswordInput('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed.';
      setAuthError(isAr && msg === 'Wrong password.' ? 'كلمة المرور غير صحيحة.' : msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setEditorOpen(false);
  };

  const openAddProduct = () => {
    setProductError(null);
    setNewImage(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditProduct = (item: ProductItem) => {
    setProductError(null);
    setNewImage(null);
    setForm({
      id: item.id,
      category: item.category,
      subCategory: item.subCategory,
      nameEn: item.name.en,
      nameAr: item.name.ar,
      priceEgp: Math.round(item.priceEgp),
      descriptionEn: item.description.en,
      descriptionAr: item.description.ar,
      imageUrl: item.image ? toStoredAssetPath(item.image) : '',
      availability: item.availabilityKey || 'in_stock',
    });
    setEditorOpen(true);
  };

  const handlePickImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    setProductError(null);
    setPreparingImage(true);
    try {
      const blob = await prepareImage(file);
      setNewImage({ blob, preview: URL.createObjectURL(blob) });
    } catch (err) {
      const code = err instanceof ImageError ? err.code : 'unreadable';
      setProductError(
        code === 'type'
          ? isAr ? 'هذا الملف ليس صورة.' : 'That file is not an image.'
          : code === 'size'
            ? isAr ? 'الصورة كبيرة جداً. اختر صورة أصغر.' : 'That photo is too large. Please choose a smaller one.'
            : isAr ? 'تعذر فتح الصورة. جرّب صورة JPG أو PNG.' : "That photo couldn't be opened. Try a JPG or PNG."
      );
    } finally {
      setPreparingImage(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProductError(null);
    setSavingProduct(true);
    try {
      await saveAdminProduct(form, newImage?.blob ?? null);
      await onProductsChanged();
      setNewImage(null);
      setEditorOpen(false);
      showToast(
        form.id
          ? isAr ? 'تم تحديث المنتج بنجاح' : 'Product updated successfully.'
          : isAr ? 'تم إضافة المنتج بنجاح' : 'Product added to showroom.'
      );
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: ProductItem) => {
    if (!token) return;
    try {
      await deleteAdminProduct(product);
      setConfirmDeleteProductId(null);
      await onProductsChanged();
      showToast(isAr ? 'تم حذف المنتج' : 'Product deleted.');
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const current = orders.find((o) => o.id === orderId);
    if (!token || !current) return;
    try {
      const updated = await updateAdminOrderStatus(current, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(isAr ? 'تم تحديث حالة الطلب' : 'Order status updated.');
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Unable to update order.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!token) return;
    try {
      await deleteAdminOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setConfirmDeleteOrderId(null);
      showToast(isAr ? 'تم حذف الطلب' : 'Order deleted.');
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Unable to delete order.');
    }
  };

  const handleCopyClientPhone = async (order: OrderRecord) => {
    try {
      await navigator.clipboard.writeText(order.clientPhone);
    } catch {
      const el = document.createElement('textarea');
      el.value = order.clientPhone;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedPhoneId(order.id);
    window.setTimeout(() => setCopiedPhoneId(null), 1600);
  };

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const totalOrdersRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.totalPriceEgp, 0);

  // Waiting for Firebase to restore any existing session
  if (!session) {
    return (
      <div className="max-w-md mx-auto py-24 px-5 text-center" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="bg-[#0E1725] border border-[#243347] p-8 text-sm text-[#93A5BA]">
          {isAr ? 'جاري تحميل لوحة التحكم...' : 'Loading admin access...'}
        </div>
      </div>
    );
  }

  // Password-only login gate
  if (!token) {
    return (
      <div className="max-w-md mx-auto py-16 px-5" dir={isAr ? 'rtl' : 'ltr'}>
        <form
          onSubmit={handlePasswordLogin}
          className="relative bg-[#0E1725] border border-[#243347] p-7 sm:p-8 flex flex-col gap-5"
        >
          <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t border-l border-[#6EB0B8]/70" />
          <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b border-r border-[#6EB0B8]/70" />

          <div className="text-center">
            <span className="inline-flex h-11 w-11 items-center justify-center bg-[#122033] border border-[#2C3F56] text-[#8CC9D0] mb-4">
              <Lock className="w-5 h-5" />
            </span>
            <h1
              className="text-2xl font-bold text-[#E6EDF5]"
              style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
            >
              {isAr ? 'دخول لوحة الإدارة' : 'Admin Access'}
            </h1>
            <p className="mt-2 text-xs text-[#93A5BA] leading-relaxed">
              {isAr
                ? 'أدخل كلمة المرور لإدارة المنتجات والطلبات.'
                : 'Enter the admin password to manage products and customer orders.'}
            </p>
          </div>

          {authError && (
            <div className="px-3.5 py-2.5 text-xs text-[#F5B7B1] bg-[#2D1418] border border-[#6E2C36] leading-relaxed">
              {authError}
            </div>
          )}

          <div>
            <label htmlFor="admin-password" className="block text-xs text-[#93A5BA] mb-1.5">
              {isAr ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              maxLength={128}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
            />
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="w-full px-5 py-3 text-sm font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] disabled:opacity-60 text-[#071019] transition-colors cursor-pointer"
          >
            {authBusy ? (isAr ? 'جاري التحقق...' : 'Verifying...') : isAr ? 'دخول' : 'Unlock Admin Panel'}
          </button>

          <button
            type="button"
            onClick={onBackToShowroom}
            className="inline-flex items-center justify-center gap-1.5 text-xs text-[#93A5BA] hover:text-[#E6EDF5] cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            <span>{isAr ? 'العودة للمعرض' : 'Back to Showroom'}</span>
          </button>
        </form>
      </div>
    );
  }

  // Unlocked Admin Workspace
  return (
    <div className="w-full max-w-[1320px] mx-auto px-5 sm:px-8 py-8 sm:py-10" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1E2E42]">
        <div>
          <button
            type="button"
            onClick={onBackToShowroom}
            className="inline-flex items-center gap-1.5 text-xs text-[#93A5BA] hover:text-[#8CC9D0] transition-colors mb-2.5 cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            <span>{isAr ? 'العودة للمعرض' : 'Back to Showroom'}</span>
          </button>
          <h1
            className="text-3xl font-bold text-[#E6EDF5] tracking-tight"
            style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
          >
            {isAr ? 'لوحة تحكم بايك فاست' : 'Bike Fast Admin Panel'}
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={openAddProduct}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة منتج' : 'Add Product'}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#93A5BA] hover:text-[#E6EDF5] border border-[#243347] hover:border-[#4B637E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isAr ? 'قفل اللوحة' : 'Lock Panel'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="mt-5 px-4 py-2.5 text-xs font-medium text-[#AEE5EA] bg-[#10252C] border border-[#2F646D]">
          {notice}
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <div className="bg-[#0F1826] border border-[#223246] p-5">
          <div className="text-xs text-[#8A9EB5]">{isAr ? 'المنتجات في المعرض' : 'Showroom Products'}</div>
          <div className="mt-1.5 text-2xl font-bold text-[#E6EDF5] tabular-nums">{products.length}</div>
        </div>
        <div className="bg-[#0F1826] border border-[#223246] p-5">
          <div className="text-xs text-[#8A9EB5]">{isAr ? 'إجمالي الطلبات (الجديدة)' : 'Orders (New)'}</div>
          <div className="mt-1.5 text-2xl font-bold text-[#E6EDF5] tabular-nums">
            {orders.length} <span className="text-sm font-medium text-[#6EB0B8]">({newOrdersCount})</span>
          </div>
        </div>
        <div className="bg-[#0F1826] border border-[#223246] p-5">
          <div className="text-xs text-[#8A9EB5]">{isAr ? 'قيمة الطلبات النشطة' : 'Active Order Value'}</div>
          <div className="mt-1.5 text-2xl font-bold text-[#E6EDF5] tabular-nums">
            {formatEgp(totalOrdersRevenue, lang)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-4 mt-7 flex-wrap">
        <div className="flex items-center gap-1 p-1 bg-[#0E1725] border border-[#1E2E42] w-fit">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'products'
                ? 'bg-[#6EB0B8] text-[#071019]'
                : 'text-[#93A5BA] hover:text-[#E6EDF5]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>{isAr ? `المنتجات (${products.length})` : `Products (${products.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'orders'
                ? 'bg-[#6EB0B8] text-[#071019]'
                : 'text-[#93A5BA] hover:text-[#E6EDF5]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isAr ? `الطلبات (${orders.length})` : `Orders (${orders.length})`}</span>
          </button>
        </div>

        {tab === 'orders' && (
          <button
            type="button"
            onClick={() => token && loadOrders()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#93A5BA] hover:text-[#E6EDF5] border border-[#243347] hover:border-[#6EB0B8]/60 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="mt-6">
          {productError && (
            <div className="mb-4 px-4 py-3 text-xs text-[#F5B7B1] bg-[#2D1418] border border-[#6E2C36]">
              {productError}
            </div>
          )}

          <div className="bg-[#0E1725] border border-[#223246] overflow-x-auto">
            <table className="w-full text-start border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#1E2E42] text-xs text-[#8A9EB5]">
                  <th className="py-3.5 px-4 text-start font-medium">{isAr ? 'المنتج' : 'Product'}</th>
                  <th className="py-3.5 px-4 text-start font-medium">{isAr ? 'الفئة' : 'Category'}</th>
                  <th className="py-3.5 px-4 text-start font-medium">{isAr ? 'السعر' : 'Price'}</th>
                  <th className="py-3.5 px-4 text-start font-medium">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="py-3.5 px-4 text-end font-medium">{isAr ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2738]">
                {products.map((item) => (
                  <tr key={item.id} className="hover:bg-[#121F31]/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3.5">
                        <ProductImage
                          src={item.image || assetUrl(PRESET_STUDIO_IMAGES[4].url)}
                          alt={item.name.en}
                          className="h-12 w-16 object-cover bg-[#0A111C] border border-[#243347] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#E6EDF5] truncate">
                            {item.name.en}
                          </div>
                          <div className="text-xs text-[#93A5BA] truncate" dir="rtl">
                            {item.name.ar}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#A8B9CC] whitespace-nowrap">
                      {item.category === 'bikes'
                        ? isAr ? 'دراجات' : 'Bikes'
                        : isAr ? 'إكسسوارات' : 'Accessories'}{' '}
                      · {item.subCategoryLabel[lang]}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-[#E6EDF5] tabular-nums whitespace-nowrap">
                      {formatEgp(item.priceEgp, lang)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#93A5BA] whitespace-nowrap">
                      {item.availability[lang]}
                    </td>
                    <td className="py-3.5 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#E6EDF5] border border-[#2A3C52] hover:border-[#6EB0B8]/70 cursor-pointer transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        {confirmDeleteProductId === item.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(item)}
                            className="px-2.5 py-1.5 text-xs font-semibold bg-[#B84A58] text-white cursor-pointer"
                          >
                            {isAr ? 'تأكيد الحذف' : 'Confirm'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProductId(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#E09BA2] border border-[#472A32] hover:border-[#B84A58] cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isAr ? 'حذف' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <div className="p-10 text-center text-sm text-[#93A5BA]">
                {productsLoading
                  ? isAr ? 'جاري تحميل المنتجات...' : 'Loading products...'
                  : productsFailed
                    ? isAr ? 'تعذر تحميل المنتجات. حدّث الصفحة وحاول مرة أخرى.' : "Couldn't load products. Refresh the page and try again."
                    : isAr ? 'لا توجد منتجات. اضغط "إضافة منتج" لإضافة أول منتج.' : 'No products yet. Use the add button above to create the first one.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="mt-6 flex flex-col gap-4">
          {ordersError && (
            <div className="px-4 py-3 text-xs text-[#F5B7B1] bg-[#2D1418] border border-[#6E2C36]">
              {ordersError}
            </div>
          )}

          {ordersLoading ? (
            <div className="bg-[#0E1725] border border-[#223246] p-8 text-center text-sm text-[#93A5BA]">
              {isAr ? 'جاري تحميل الطلبات...' : 'Loading orders...'}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-[#0E1725] border border-[#223246] p-10 text-center">
              <ShoppingBag className="w-7 h-7 text-[#5A708A] mx-auto mb-3" />
              <p className="text-sm text-[#93A5BA]">
                {isAr
                  ? 'لا توجد طلبات عملاء حتى الآن. ستظهر هنا عند قيام أي عميل بالطلب.'
                  : 'No customer orders yet. Orders submitted from the showroom appear here.'}
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-[#0F1826] border border-[#243347] p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#1D2B3E]">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#8A9EB5] mb-1">
                      <span dir="ltr" className="tabular-nums">{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(order.createdAt).toLocaleString(isAr ? 'ar-EG' : 'en-GB', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#E6EDF5]">
                      {isAr ? order.productNameAr : order.productNameEn}
                      <span className="text-sm font-normal text-[#8CC9D0] ms-2 tabular-nums">
                        × {order.quantity}
                      </span>
                    </h3>
                    <div className="text-sm font-semibold text-[#E6EDF5] mt-1 tabular-nums">
                      {formatEgp(order.totalPriceEgp, lang)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      aria-label="Order status"
                      className="px-3 py-2 text-xs font-medium bg-[#0A111C] border border-[#2C3F56] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt[lang]}
                        </option>
                      ))}
                    </select>
                    {confirmDeleteOrderId === order.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order.id)}
                        className="px-3 py-2 text-xs font-semibold bg-[#B84A58] text-white cursor-pointer"
                      >
                        {isAr ? 'تأكيد الحذف' : 'Confirm'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteOrderId(order.id)}
                        className="p-2 text-[#E09BA2] border border-[#472A32] hover:border-[#B84A58] cursor-pointer"
                        aria-label="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-[#687D96] mb-1">{isAr ? 'اسم العميل' : 'Client Name'}</div>
                    <div className="font-medium text-[#E6EDF5]">{order.clientName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#687D96] mb-1">{isAr ? 'رقم الهاتف' : 'Phone'}</div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${order.clientPhone}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 font-medium text-[#8CC9D0] hover:underline tabular-nums"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{order.clientPhone}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyClientPhone(order)}
                        className="text-[#93A5BA] hover:text-white cursor-pointer"
                        aria-label="Copy phone"
                      >
                        {copiedPhoneId === order.id ? (
                          <Check className="w-3.5 h-3.5 text-[#6EB0B8]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#687D96] mb-1">{isAr ? 'العنوان' : 'Address'}</div>
                    <div className="flex items-start gap-1.5 text-[#D0DCE8]">
                      <MapPin className="w-3.5 h-3.5 text-[#6EB0B8] mt-0.5 shrink-0" />
                      <span>{order.clientAddress}</span>
                    </div>
                  </div>
                </div>

                {order.notes && (
                  <div className="text-xs text-[#A8B9CC] bg-[#0A111C] border border-[#1D2B3E] px-3.5 py-2.5">
                    <span className="text-[#6EB0B8] font-medium me-1.5">
                      {isAr ? 'ملاحظات:' : 'Notes:'}
                    </span>
                    {order.notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050910]/85 backdrop-blur-sm"
          onClick={() => setEditorOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            dir={isAr ? 'rtl' : 'ltr'}
            className="anim-modal-in w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#0F1826] border border-[#2C3F56] p-6 sm:p-7 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1E2E42]">
              <h2
                className="text-2xl font-bold text-[#E6EDF5]"
                style={{ fontFamily: isAr ? 'var(--font-arabic)' : 'var(--font-display)' }}
              >
                {form.id
                  ? isAr ? 'تعديل المنتج' : 'Edit Product'
                  : isAr ? 'إضافة منتج جديد' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-[#93A5BA] hover:text-white border border-[#2C3F56] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {productError && (
              <div className="px-3.5 py-2.5 text-xs text-[#F5B7B1] bg-[#2D1418] border border-[#6E2C36]">
                {productError}
              </div>
            )}

            <div>
              <span className="block text-xs text-[#93A5BA] mb-1.5">
                {isAr ? 'صورة المنتج' : 'Product Photo'} *
              </span>
              <div className="flex flex-col sm:flex-row gap-3.5 sm:items-center">
                {newImage || form.imageUrl ? (
                  <ProductImage
                    src={newImage?.preview ?? assetUrl(form.imageUrl)}
                    alt={isAr ? 'معاينة الصورة' : 'Photo preview'}
                    className="aspect-[4/3] w-full sm:w-44 object-cover bg-[#0A111C] border border-[#283B52] shrink-0"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full sm:w-44 flex items-center justify-center bg-[#0A111C] border border-dashed border-[#32465E] text-[#556A82] shrink-0">
                    <ImagePlus className="w-7 h-7" />
                  </div>
                )}
                <div className="flex-1">
                  <label
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] text-[#071019] transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#6EB0B8] ${
                      preparingImage || savingProduct ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>
                      {preparingImage
                        ? isAr ? 'جاري تجهيز الصورة...' : 'Preparing photo...'
                        : newImage || form.imageUrl
                          ? isAr ? 'تغيير الصورة' : 'Change Photo'
                          : isAr ? 'رفع صورة' : 'Upload Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={preparingImage || savingProduct}
                      onChange={handlePickImage}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-2 text-xs text-[#8A9EB5] leading-relaxed">
                    {isAr
                      ? 'اختر صورة من هاتفك أو جهازك. الصور العرضية تظهر بشكل أفضل.'
                      : 'Choose a photo from your phone or computer. Wide photos look best.'}
                  </p>
                </div>
              </div>

              <details className="mt-3">
                <summary className="w-fit text-xs text-[#8CC9D0] cursor-pointer">
                  {isAr ? 'أو استخدم رابط صورة أو صورة جاهزة' : 'Or use an image link or a sample photo'}
                </summary>
                <div className="mt-2.5 flex flex-col gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={1000}
                    aria-label={isAr ? 'رابط الصورة' : 'Image link'}
                    value={newImage || form.imageUrl.startsWith('/') ? '' : form.imageUrl}
                    onChange={(e) => {
                      setNewImage(null);
                      setForm({ ...form, imageUrl: e.target.value });
                    }}
                    placeholder="https://example.com/bike.jpg"
                    className="w-full px-3.5 py-2 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_STUDIO_IMAGES.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => {
                          setNewImage(null);
                          setForm({ ...form, imageUrl: preset.url });
                        }}
                        className={`px-2 py-1 text-[11px] border cursor-pointer transition-colors ${
                          !newImage && form.imageUrl === preset.url
                            ? 'border-[#6EB0B8] bg-[#162936] text-[#AEE5EA]'
                            : 'border-[#25364C] text-[#93A5BA] hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </details>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الاسم بالإنجليزية' : 'Name (English)'} *
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  minLength={2}
                  maxLength={120}
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الاسم بالعربية' : 'Name (Arabic)'} *
                </label>
                <input
                  type="text"
                  required
                  dir="rtl"
                  minLength={2}
                  maxLength={120}
                  value={form.nameAr}
                  onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الفئة' : 'Category'} *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => {
                    const cat = e.target.value as CategoryId;
                    setForm({
                      ...form,
                      category: cat,
                      subCategory: cat === 'bikes' ? 'road' : 'braking',
                    });
                  }}
                  className="w-full px-3 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                >
                  <option value="bikes">{isAr ? 'دراجات' : 'Bikes'}</option>
                  <option value="accessories">{isAr ? 'إكسسوارات' : 'Accessories'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'النوع الفرعي' : 'Type'} *
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={form.subCategory}
                  onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                  placeholder="road / safety"
                  className="w-full px-3 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'السعر (ج.م)' : 'Price (EGP)'} *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={10000000}
                  step={1}
                  dir="ltr"
                  value={form.priceEgp || ''}
                  onChange={(e) => setForm({ ...form, priceEgp: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] tabular-nums focus:outline-none focus:border-[#6EB0B8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الحالة' : 'Status'} *
                </label>
                <select
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value as AvailabilityKey })}
                  className="w-full px-3 py-2.5 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8]"
                >
                  {(Object.keys(AVAILABILITY_LABELS) as AvailabilityKey[]).map((key) => (
                    <option key={key} value={key}>
                      {AVAILABILITY_LABELS[key][lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الوصف بالإنجليزية' : 'Description (English)'} *
                </label>
                <textarea
                  rows={3}
                  required
                  dir="ltr"
                  minLength={4}
                  maxLength={1200}
                  value={form.descriptionEn}
                  onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8] resize-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#93A5BA] mb-1.5">
                  {isAr ? 'الوصف بالعربية' : 'Description (Arabic)'} *
                </label>
                <textarea
                  rows={3}
                  required
                  dir="rtl"
                  minLength={4}
                  maxLength={1200}
                  value={form.descriptionAr}
                  onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#0A111C] border border-[#283B52] text-[#E6EDF5] focus:outline-none focus:border-[#6EB0B8] resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#1E2E42]">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2.5 text-xs font-medium text-[#93A5BA] hover:text-white border border-[#2C3F56] cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={savingProduct || preparingImage}
                className="px-6 py-2.5 text-xs font-semibold bg-[#6EB0B8] hover:bg-[#85C5CD] disabled:opacity-60 text-[#071019] cursor-pointer"
              >
                {savingProduct
                  ? isAr ? 'جاري الحفظ...' : 'Saving...'
                  : form.id
                    ? isAr ? 'حفظ التعديلات' : 'Save Changes'
                    : isAr ? 'إضافة المنتج' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
