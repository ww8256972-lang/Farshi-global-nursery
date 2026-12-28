import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  ImagePlus,
  Inbox,
  Lock,
  LogOut,
  MessageSquareQuote,
  Plus,
  Save,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import SafeImage from './SafeImage.tsx';
import type {
  AvailabilityStatus,
  EnquiryRecord,
  MediaKind,
  PlantProduct,
  PolicyContent,
  PublicStoreData,
  SiteContent,
} from '../types/nursery.ts';
import { buildSafeWhatsAppUrl, formatPrice } from '../utils/whatsapp.ts';

interface AdminDashboardModalProps {
  open: boolean;
  store: PublicStoreData;
  onClose: () => void;
  onRefreshStore: () => Promise<void>;
}

type AdminTab = 'products' | 'media' | 'categories' | 'enquiries' | 'reviews' | 'content';

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Check availability',
  'In Stock',
  'Seasonal',
  'Limited',
  'Pre-Order',
  'Out of Stock',
];

function createEmptyProductDraft(defaultImage: string, defaultCategory: string) {
  return {
    id: '',
    name: '',
    botanicalName: '',
    categories: [defaultCategory],
    priceInput: '',
    priceUnit: 'per plant',
    availability: 'Check availability' as AvailabilityStatus,
    featured: false,
    bestSeller: false,
    newArrival: true,
    seasonal: false,
    imageUrl: defaultImage,
    imageAlt: '',
    shortDescription: '',
    description: '',
    careInstructions: '',
    watering: '',
    sunlight: '',
    soil: '',
    sizeInfo: 'Confirm on WhatsApp',
  };
}

export default function AdminDashboardModal({
  open,
  store,
  onClose,
  onRefreshStore,
}: AdminDashboardModalProps) {
  // Token lives strictly in React state memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    mode: 'env-secret' | 'claimed' | 'setup-required';
  } | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState(() =>
    createEmptyProductDraft(
      store.media[0]?.url || '/assets/aistudio/IMG-20261227-WA0010_f67b5f95.jpg',
      store.categories[0] || 'Indoor Plants'
    )
  );
  const [showProductForm, setShowProductForm] = useState(false);

  // Upload state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState(store.categories[0] || 'Indoor Plants');
  const [uploadKind, setUploadKind] = useState<MediaKind>('plant');
  const [uploadFileData, setUploadFileData] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Category state
  const [newCategory, setNewCategory] = useState('');

  // Testimonial state
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('');
  const [revPlant, setRevPlant] = useState('');
  const [revQuote, setRevQuote] = useState('');

  // Site & policy drafts
  const [siteDraft, setSiteDraft] = useState<SiteContent>(store.siteContent);
  const [policyDraft, setPolicyDraft] = useState<PolicyContent>(store.policies);

  useEffect(() => {
    setSiteDraft(store.siteContent);
    setPolicyDraft(store.policies);
  }, [store.siteContent, store.policies]);

  useEffect(() => {
    if (!open) return;
    setAuthError(null);
    setFeedback(null);
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: { configured: boolean; mode: 'env-secret' | 'claimed' | 'setup-required' }) =>
        setAuthStatus(data)
      )
      .catch(() => setAuthError('Could not connect to server authentication endpoint.'));
  }, [open]);

  useEffect(() => {
    if (!open || !token) return;
    fetch('/api/admin/enquiries', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unauthorized'))))
      .then((data: { enquiries: EnquiryRecord[] }) => setEnquiries(data.enquiries))
      .catch(() => {
        setToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
      });
  }, [open, token, tab]);

  if (!open) return null;

  const notify = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) {
      setToken(null);
      throw new Error('Session expired. Please sign in again.');
    }
    const data = (await res.json()) as { error?: string } & Record<string, unknown>;
    if (!res.ok) {
      throw new Error(data.error || 'Action failed.');
    }
    return data;
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Use a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus({ configured: true, mode: 'claimed' });
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect password.');
        return;
      }
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const startEditProduct = (product: PlantProduct) => {
    setEditingProduct({
      id: product.id,
      name: product.name,
      botanicalName: product.botanicalName,
      categories: [...product.categories],
      priceInput: product.price !== null ? String(product.price) : '',
      priceUnit: product.priceUnit,
      availability: product.availability,
      featured: product.featured,
      bestSeller: product.bestSeller,
      newArrival: product.newArrival,
      seasonal: product.seasonal,
      imageUrl: product.imageUrl,
      imageAlt: product.imageAlt,
      shortDescription: product.shortDescription,
      description: product.description,
      careInstructions: product.careInstructions,
      watering: product.watering,
      sunlight: product.sunlight,
      soil: product.soil,
      sizeInfo: product.sizeInfo,
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedPrice = editingProduct.priceInput.trim();
    const parsedPrice = trimmedPrice === '' ? null : Number(trimmedPrice);
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice <= 0)) {
      notify('err', 'Enter a valid positive price or leave blank for Price on enquiry.');
      return;
    }

    const payload = {
      name: editingProduct.name,
      botanicalName: editingProduct.botanicalName,
      categories: editingProduct.categories.length > 0 ? editingProduct.categories : ['Indoor Plants'],
      price: parsedPrice,
      priceUnit: editingProduct.priceUnit || 'per plant',
      availability: editingProduct.availability,
      featured: editingProduct.featured,
      bestSeller: editingProduct.bestSeller,
      newArrival: editingProduct.newArrival,
      seasonal: editingProduct.seasonal,
      imageUrl: editingProduct.imageUrl,
      galleryImages: [editingProduct.imageUrl],
      imageAlt: editingProduct.imageAlt || editingProduct.name,
      shortDescription: editingProduct.shortDescription,
      description: editingProduct.description,
      careInstructions: editingProduct.careInstructions,
      watering: editingProduct.watering,
      sunlight: editingProduct.sunlight,
      soil: editingProduct.soil,
      sizeInfo: editingProduct.sizeInfo,
    };

    try {
      if (editingProduct.id) {
        await authFetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Product updated.');
      } else {
        await authFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'New plant added.');
      }
      setShowProductForm(false);
      await onRefreshStore();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save product.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      await onRefreshStore();
      notify('ok', 'Product removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('err', 'Only JPEG, PNG, and WebP images are permitted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('err', 'Image size must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadFileData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!uploadFileData) {
      notify('err', 'Choose an image file first.');
      return;
    }
    setUploading(true);
    try {
      await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({
          dataUrl: uploadFileData,
          title: uploadTitle,
          category: uploadCategory,
          kind: uploadKind,
          alt: uploadTitle,
        }),
      });
      setUploadTitle('');
      setUploadFileData(null);
      await onRefreshStore();
      notify('ok', 'Image uploaded securely and added to the gallery.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateMediaKind = async (id: string, kind: MediaKind, category: string) => {
    try {
      await authFetch(`/api/admin/media/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ kind, category }),
      });
      await onRefreshStore();
      notify('ok', 'Media classification updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newCategory.trim();
    if (!cleaned) return;
    try {
      await authFetch('/api/admin/categories', {
        method: 'PUT',
        body: JSON.stringify({ categories: [...store.categories, cleaned] }),
      });
      setNewCategory('');
      await onRefreshStore();
      notify('ok', 'Category added.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update categories.');
    }
  };

  const handleRemoveCategory = async (cat: string) => {
    if (store.categories.length <= 1) return;
    try {
      await authFetch('/api/admin/categories', {
        method: 'PUT',
        body: JSON.stringify({ categories: store.categories.filter((c) => c !== cat) }),
      });
      await onRefreshStore();
      notify('ok', 'Category removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not remove category.');
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryRecord['status']) => {
    try {
      await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      notify('ok', 'Enquiry status saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      notify('ok', 'Enquiry deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await authFetch('/api/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify({
          customerName: revName,
          location: revLocation,
          plantPurchased: revPlant,
          quote: revQuote,
        }),
      });
      setRevName('');
      setRevLocation('');
      setRevPlant('');
      setRevQuote('');
      await onRefreshStore();
      notify('ok', 'Verified customer review published.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not publish review.');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    try {
      await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      await onRefreshStore();
      notify('ok', 'Review removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not delete review.');
    }
  };

  const handleSaveSiteAndPolicies = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await authFetch('/api/admin/site-content', {
        method: 'PUT',
        body: JSON.stringify(siteDraft),
      });
      await authFetch('/api/admin/policies', {
        method: 'PUT',
        body: JSON.stringify(policyDraft),
      });
      await onRefreshStore();
      notify('ok', 'Website content and policies saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save settings.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06130C]/75 backdrop-blur-sm p-2 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Admin Dashboard"
    >
      <div className="relative w-full max-w-6xl max-h-[94vh] flex flex-col rounded-3xl bg-[#FAFBF7] border border-[#143726]/15 shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 bg-[#0E271B] text-[#FAFBF7] px-6 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-4 h-4 text-[#DEC080] shrink-0" />
            <h2 className="font-display text-2xl font-semibold truncate">
              Farsi Global Nursery Admin
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {token && (
              <button
                type="button"
                onClick={() => setToken(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!token ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto w-full">
            {authStatus?.mode === 'setup-required' ? (
              <form onSubmit={handleSetup} className="space-y-4">
                <h3 className="font-display text-3xl font-semibold text-[#0E271B]">
                  Claim Admin Access
                </h3>
                <p className="text-sm text-[#455E50] leading-relaxed">
                  No server admin password is set yet. Create your owner password below (stored as
                  a salted scrypt hash on the server). You can also set{' '}
                  <code className="font-mono text-xs bg-[#EBF0E7] px-1.5 py-0.5 rounded">
                    ADMIN_PASSWORD
                  </code>{' '}
                  in environment secrets to override it anytime.
                </p>

                {authError && (
                  <p className="rounded-xl bg-[#FDF2F2] border border-[#B42318]/20 p-3 text-xs text-[#912018]">
                    {authError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0E271B] mb-1">
                    New Admin Password (min 8 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0E271B] mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm min-h-[44px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-xl bg-[#143726] py-3 text-sm font-semibold text-white hover:bg-[#1E5239] disabled:opacity-60 cursor-pointer min-h-[46px]"
                >
                  {authBusy ? 'Saving...' : 'Initialize Admin Password'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <h3 className="font-display text-3xl font-semibold text-[#0E271B]">
                  Owner Sign In
                </h3>
                <p className="text-sm text-[#455E50]">
                  Enter your administrator password to manage plants, prices, uploaded photographs,
                  enquiries, reviews, and policies.
                </p>

                {authError && (
                  <p className="rounded-xl bg-[#FDF2F2] border border-[#B42318]/20 p-3 text-xs text-[#912018]">
                    {authError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0E271B] mb-1">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm min-h-[44px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-xl bg-[#143726] py-3 text-sm font-semibold text-white hover:bg-[#1E5239] disabled:opacity-60 cursor-pointer min-h-[46px]"
                >
                  {authBusy ? 'Verifying...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-[#143726]/10 bg-[#EEF2E9] px-4 py-2">
              {(
                [
                  { id: 'products', label: 'Products', icon: FolderOpen },
                  { id: 'media', label: 'Media & Upload', icon: ImagePlus },
                  { id: 'categories', label: 'Categories', icon: Plus },
                  { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Inbox },
                  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
                  { id: 'content', label: 'Site & Policies', icon: Settings },
                ] as { id: AdminTab; label: string; icon: typeof FolderOpen }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                      active
                        ? 'bg-white text-[#0E271B] shadow-sm'
                        : 'text-[#395446] hover:text-[#0E271B]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`mx-6 mt-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium ${
                  feedback.type === 'ok'
                    ? 'bg-[#E7F3EC] text-[#143726]'
                    : 'bg-[#FDF2F2] text-[#912018]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {tab === 'products' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#395144]">
                      Update real prices, availability statuses, featured flags, or add new plant
                      listings. Leave price blank for “Price on enquiry”.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(
                          createEmptyProductDraft(
                            store.media[0]?.url ||
                              '/assets/aistudio/IMG-20261227-WA0010_f67b5f95.jpg',
                            store.categories[0] || 'Indoor Plants'
                          )
                        );
                        setShowProductForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#143726] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E5239] cursor-pointer min-h-[40px]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Plant</span>
                    </button>
                  </div>

                  {showProductForm && (
                    <form
                      onSubmit={handleSaveProduct}
                      className="rounded-2xl border border-[#143726]/15 bg-white p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                          {editingProduct.id ? 'Edit Plant Listing' : 'New Plant Listing'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowProductForm(false)}
                          className="text-xs font-medium text-[#5A7063] hover:text-[#0E271B] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Plant Name</label>
                          <input
                            required
                            value={editingProduct.name}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, name: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Botanical Name</label>
                          <input
                            value={editingProduct.botanicalName}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                botanicalName: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Price (INR, blank = on enquiry)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={editingProduct.priceInput}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, priceInput: e.target.value })
                            }
                            placeholder="Optional"
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Price Unit</label>
                          <input
                            value={editingProduct.priceUnit}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, priceUnit: e.target.value })
                            }
                            placeholder="per plant"
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Availability</label>
                          <select
                            value={editingProduct.availability}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                availability: e.target.value as AvailabilityStatus,
                              })
                            }
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 bg-white"
                          >
                            {AVAILABILITY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Primary Photo</label>
                          <select
                            value={editingProduct.imageUrl}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 bg-white"
                          >
                            {store.media.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Short Description</label>
                        <input
                          required
                          value={editingProduct.shortDescription}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              shortDescription: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Full Description</label>
                        <textarea
                          required
                          rows={3}
                          value={editingProduct.description}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, description: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <input
                          placeholder="Watering guidance"
                          value={editingProduct.watering}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, watering: e.target.value })
                          }
                          className="rounded-lg border border-[#143726]/20 px-3 py-2"
                        />
                        <input
                          placeholder="Sunlight requirements"
                          value={editingProduct.sunlight}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, sunlight: e.target.value })
                          }
                          className="rounded-lg border border-[#143726]/20 px-3 py-2"
                        />
                        <input
                          placeholder="Size info"
                          value={editingProduct.sizeInfo}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, sizeInfo: e.target.value })
                          }
                          className="rounded-lg border border-[#143726]/20 px-3 py-2"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs">
                        {store.categories.map((cat) => {
                          const checked = editingProduct.categories.includes(cat);
                          return (
                            <label key={cat} className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setEditingProduct((prev) => ({
                                    ...prev,
                                    categories: checked
                                      ? prev.categories.filter((c) => c !== cat)
                                      : [...prev.categories, cat],
                                  }))
                                }
                              />
                              <span>{cat}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs pt-2 border-t border-[#143726]/8">
                        {(
                          [
                            ['featured', 'Featured'],
                            ['bestSeller', 'Best Seller'],
                            ['newArrival', 'New Arrival'],
                            ['seasonal', 'Seasonal'],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editingProduct[key]}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, [key]: e.target.checked })
                              }
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#143726] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E5239] cursor-pointer min-h-[42px]"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Listing</span>
                      </button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {store.products.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-4 rounded-2xl border border-[#143726]/12 bg-white p-3.5"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#EEF2E9]">
                          <SafeImage src={product.imageUrl} alt={product.imageAlt} className="h-full w-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#0E271B] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#4C6557] tabular-nums truncate">
                            {formatPrice(product.price, product.priceUnit)} · {product.availability}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProduct(product)}
                            className="rounded-lg border border-[#143726]/20 px-3 py-1.5 text-xs font-medium text-[#143726] hover:bg-[#F0F4EC] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-2 text-[#6B7E73] hover:text-[#B42318] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'media' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleUploadSubmit}
                    className="rounded-2xl border border-[#143726]/12 bg-white p-5 space-y-4"
                  >
                    <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                      Upload Original Plant Photograph
                    </h3>
                    <p className="text-xs text-[#4C6557]">
                      Server validates file type (JPEG, PNG, WebP), binary signature, and 5 MB size
                      limit before saving.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <input
                        required
                        placeholder="Photo title"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2"
                      />
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2 bg-white"
                      >
                        {store.categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value="Uncategorized">Uncategorized</option>
                      </select>
                      <select
                        value={uploadKind}
                        onChange={(e) => setUploadKind(e.target.value as MediaKind)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2 bg-white"
                      >
                        <option value="plant">Plant Photo</option>
                        <option value="reference">Reference Photo</option>
                        <option value="care">Care Guide</option>
                        <option value="flyer">Wholesale Flyer</option>
                        <option value="brand">Brand Banner</option>
                        <option value="uncategorized">Needs Review</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="text-xs"
                      />
                      <button
                        type="submit"
                        disabled={uploading || !uploadFileData}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#143726] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E5239] disabled:opacity-50 cursor-pointer min-h-[40px]"
                      >
                        <ImagePlus className="w-4 h-4" />
                        <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {store.media.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-[#143726]/12 bg-white overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-[#EEF2E9]">
                          <SafeImage src={m.url} alt={m.alt} objectFit="contain" className="h-full w-full p-1" />
                        </div>
                        <div className="p-3.5 space-y-2 text-xs">
                          <p className="font-semibold text-[#0E271B]">{m.title}</p>
                          <select
                            value={m.kind}
                            onChange={(e) =>
                              handleUpdateMediaKind(m.id, e.target.value as MediaKind, m.category)
                            }
                            className="w-full rounded-lg border border-[#143726]/20 px-2.5 py-1.5 bg-white"
                          >
                            <option value="plant">Plant Photo</option>
                            <option value="reference">Reference Photo</option>
                            <option value="care">Care Guide</option>
                            <option value="flyer">Wholesale Flyer</option>
                            <option value="brand">Brand Banner</option>
                            <option value="uncategorized">Needs Review</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'categories' && (
                <div className="max-w-xl space-y-5">
                  <form onSubmit={handleAddCategory} className="flex gap-2">
                    <input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="New category name (e.g., Bonsai)"
                      className="flex-1 rounded-xl border border-[#143726]/20 bg-white px-4 py-2.5 text-sm min-h-[44px]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#143726] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E5239] cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                  <div className="space-y-2">
                    {store.categories.map((cat) => (
                      <div
                        key={cat}
                        className="flex items-center justify-between rounded-xl border border-[#143726]/10 bg-white px-4 py-3 text-sm"
                      >
                        <span className="font-medium text-[#0E271B]">{cat}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          className="text-xs text-[#6B7E73] hover:text-[#B42318] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'enquiries' && (
                <div className="space-y-4">
                  {enquiries.length === 0 ? (
                    <p className="text-sm text-[#4C6557] py-10 text-center">
                      No customer enquiries submitted yet.
                    </p>
                  ) : (
                    enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-2xl border border-[#143726]/12 bg-white p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#0E271B]">
                              {enq.name} · <span className="tabular-nums">{enq.phone}</span>
                            </p>
                            <p className="text-xs text-[#556F61]">
                              {enq.subject} · {new Date(enq.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={enq.status}
                              onChange={(e) =>
                                handleEnquiryStatus(
                                  enq.id,
                                  e.target.value as EnquiryRecord['status']
                                )
                              }
                              className="rounded-lg border border-[#143726]/20 px-2.5 py-1 text-xs bg-white"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="replied">Replied</option>
                            </select>
                            <a
                              href={buildSafeWhatsAppUrl(
                                `Hello ${enq.name}, regarding your enquiry "${enq.subject}" at Farsi Global Nursery:`,
                                enq.phone
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg bg-[#128C4E] px-3 py-1 text-xs font-medium text-white"
                            >
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(enq.id)}
                              className="p-1.5 text-[#6B7E73] hover:text-[#B42318] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[#314A3D] leading-relaxed">{enq.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'reviews' && (
                <div className="space-y-6 max-w-2xl">
                  <form
                    onSubmit={handleAddTestimonial}
                    className="rounded-2xl border border-[#143726]/12 bg-white p-5 space-y-3"
                  >
                    <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                      Add Verified Customer Review
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <input
                        required
                        placeholder="Customer Name"
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2"
                      />
                      <input
                        placeholder="City / Region"
                        value={revLocation}
                        onChange={(e) => setRevLocation(e.target.value)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2"
                      />
                      <input
                        placeholder="Plant Purchased"
                        value={revPlant}
                        onChange={(e) => setRevPlant(e.target.value)}
                        className="rounded-lg border border-[#143726]/20 px-3 py-2"
                      />
                    </div>
                    <textarea
                      required
                      minLength={10}
                      rows={3}
                      placeholder="Verified customer quote..."
                      value={revQuote}
                      onChange={(e) => setRevQuote(e.target.value)}
                      className="w-full rounded-lg border border-[#143726]/20 px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#143726] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E5239] cursor-pointer"
                    >
                      Publish Review
                    </button>
                  </form>

                  <div className="space-y-3">
                    {store.testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-start justify-between gap-4 rounded-xl border border-[#143726]/10 bg-white p-4"
                      >
                        <div>
                          <p className="text-sm text-[#263E32]">“{t.quote}”</p>
                          <p className="mt-1 text-xs font-semibold text-[#0E271B]">
                            {t.customerName} {t.location ? `· ${t.location}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id)}
                          className="p-1.5 text-[#6B7E73] hover:text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'content' && (
                <form onSubmit={handleSaveSiteAndPolicies} className="space-y-6 max-w-3xl">
                  <div className="rounded-2xl bg-[#EEF2E9] p-4 text-xs text-[#2B4637] leading-relaxed">
                    <span className="font-semibold text-[#0E271B]">Storage Mode: </span>
                    Local persistent server store (<code className="font-mono">data/store.json</code>{' '}
                    + validated <code className="font-mono">data/uploads/</code>). Because Firebase
                    setup was declined, no external cloud database is connected yet. You can run this
                    server directly as-is, or configure Cloud Firestore / Firebase Storage later for
                    multi-instance cloud scaling.
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                      Website Content
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <input
                        value={siteDraft.brandName}
                        onChange={(e) => setSiteDraft({ ...siteDraft, brandName: e.target.value })}
                        placeholder="Brand Name"
                        className="rounded-lg border border-[#143726]/20 bg-white px-3 py-2"
                      />
                      <input
                        value={siteDraft.whatsappDisplay}
                        onChange={(e) =>
                          setSiteDraft({ ...siteDraft, whatsappDisplay: e.target.value })
                        }
                        placeholder="WhatsApp / Phone Display Number"
                        className="rounded-lg border border-[#143726]/20 bg-white px-3 py-2"
                      />
                      <input
                        value={siteDraft.instagramHandle || ''}
                        onChange={(e) =>
                          setSiteDraft({ ...siteDraft, instagramHandle: e.target.value })
                        }
                        placeholder="Instagram Handle (without @)"
                        className="rounded-lg border border-[#143726]/20 bg-white px-3 py-2"
                      />
                      <input
                        type="url"
                        value={siteDraft.instagramUrl || ''}
                        onChange={(e) =>
                          setSiteDraft({ ...siteDraft, instagramUrl: e.target.value })
                        }
                        placeholder="https://www.instagram.com/..."
                        className="rounded-lg border border-[#143726]/20 bg-white px-3 py-2"
                      />
                    </div>
                    <input
                      value={siteDraft.address || ''}
                      onChange={(e) => setSiteDraft({ ...siteDraft, address: e.target.value })}
                      placeholder="Full Nursery Address"
                      className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                    />
                    <input
                      value={siteDraft.heroHeadline}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, heroHeadline: e.target.value })
                      }
                      placeholder="Hero Headline"
                      className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={siteDraft.heroSubheadline}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, heroSubheadline: e.target.value })
                      }
                      placeholder="Hero Subheadline"
                      className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      value={siteDraft.aboutBody}
                      onChange={(e) => setSiteDraft({ ...siteDraft, aboutBody: e.target.value })}
                      placeholder="About Nursery Copy"
                      className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={siteDraft.specialOffersNote}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, specialOffersNote: e.target.value })
                      }
                      placeholder="Seasonal / Bulk Offers Note"
                      className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#143726]/10">
                    <h3 className="font-display text-2xl font-semibold text-[#0E271B]">
                      Editable Business Policies
                    </h3>
                    {(['delivery', 'returns', 'privacy', 'terms'] as const).map((key) => (
                      <div key={key}>
                        <label className="block text-xs font-semibold capitalize text-[#0E271B] mb-1">
                          {key} policy
                        </label>
                        <textarea
                          rows={2}
                          value={policyDraft[key]}
                          onChange={(e) =>
                            setPolicyDraft({ ...policyDraft, [key]: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#143726]/20 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#143726] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E5239] cursor-pointer min-h-[46px]"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Content & Policies</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
