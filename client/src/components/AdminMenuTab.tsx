// AI-assisted draft - reviewed by team
// Admin menu management: add items in English & Hindi, edit items/prices, and hide or restore items.

import { AlertCircle, CheckCircle2, Eye, EyeOff, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem } from '../lib/types';
import { FoodImage } from './FoodImage';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

interface AdminMenuFormValues {
  name_en: string;
  name_hi: string;
  category_en: string;
  category_hi: string;
  price: string;
  image_path: string | null;
  is_available: boolean;
}

const EMPTY_FORM: AdminMenuFormValues = {
  name_en: '',
  name_hi: '',
  category_en: '',
  category_hi: '',
  price: '',
  image_path: null,
  is_available: true,
};

interface AdminMenuTabProps {
  items: MenuItem[];
  isLoading: boolean;
  errorMessage: string | null;
  onCreateItem: (payload: {
    name_en: string;
    name_hi: string;
    category_en: string;
    category_hi: string;
    price: number;
    image_path?: string | null;
    is_available: boolean;
  }) => Promise<boolean>;
  onUpdateItem: (
    itemId: number,
    payload: {
      name_en?: string;
      name_hi?: string;
      category_en?: string;
      category_hi?: string;
      price?: number;
      image_path?: string | null;
      is_available?: boolean;
      is_active?: boolean;
    }
  ) => Promise<boolean>;
  onUploadImage: (file: File) => Promise<string>;
}

export function AdminMenuTab({
  items,
  isLoading,
  errorMessage,
  onCreateItem,
  onUpdateItem,
  onUploadImage,
}: AdminMenuTabProps) {
  const { t, language } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminMenuFormValues>(EMPTY_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  function startEdit(item: MenuItem) {
    setEditingItemId(item.id);
    setForm({
      name_en: item.name_en,
      name_hi: item.name_hi,
      category_en: item.category_en,
      category_hi: item.category_hi,
      price: String(item.price),
      image_path: item.image_path ?? null,
      is_available: item.is_available === 1,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingItemId(null);
    setForm(EMPTY_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setValidationError(null);
  }

  async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setValidationError(null);
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValidationError(t('imageTypeError'));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError(t('imageTooLargeError'));
      return;
    }

    setIsUploadingImage(true);
    try {
      const uploadedPath = await onUploadImage(file);
      setForm((prev) => ({ ...prev, image_path: uploadedPath }));
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : t('errorGeneric'));
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const priceNum = Number(form.price);
    if (
      !form.name_en.trim() ||
      !form.name_hi.trim() ||
      !form.category_en.trim() ||
      !form.category_hi.trim() ||
      !Number.isFinite(priceNum) ||
      priceNum < 0
    ) {
      setValidationError(t('adminMenuValidationError'));
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name_en: form.name_en.trim(),
        name_hi: form.name_hi.trim(),
        category_en: form.category_en.trim(),
        category_hi: form.category_hi.trim(),
        price: priceNum,
        image_path: form.image_path,
        is_available: form.is_available,
      };

      const ok =
        editingItemId !== null
          ? await onUpdateItem(editingItemId, payload)
          : await onCreateItem(payload);

      if (ok) {
        setEditingItemId(null);
        setForm(EMPTY_FORM);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        setSavedNotice(true);
        window.setTimeout(() => setSavedNotice(false), 3000);
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('adminMenuTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('adminMenuHelper')}</p>
      </div>

      {(errorMessage || validationError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm text-[#B3402F]"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{validationError ?? errorMessage}</span>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-[#1F4D3A]/30 bg-[#DCE5DC] text-sm font-semibold text-[#1F4D3A]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('adminMenuSaved')}</span>
        </div>
      )}

      {/* Add / Edit Menu Item Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4"
      >
        <h2 className="text-base font-bold text-[#1F4D3A]">
          {editingItemId !== null ? t('adminEditItemHeading') : t('adminAddItemHeading')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="menu-name-en" className="block text-xs font-semibold text-[#2B2B2B] mb-1">
              {t('fieldNameEn')}
            </label>
            <input
              id="menu-name-en"
              type="text"
              value={form.name_en}
              onChange={(e) => setForm((f) => ({ ...f, name_en: e.target.value }))}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#1F4D3A]"
            />
          </div>

          <div>
            <label htmlFor="menu-name-hi" className="block text-xs font-semibold text-[#2B2B2B] mb-1">
              {t('fieldNameHi')}
            </label>
            <input
              id="menu-name-hi"
              type="text"
              value={form.name_hi}
              onChange={(e) => setForm((f) => ({ ...f, name_hi: e.target.value }))}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#1F4D3A]"
            />
          </div>

          <div>
            <label htmlFor="menu-price" className="block text-xs font-semibold text-[#2B2B2B] mb-1">
              {t('fieldPrice')}
            </label>
            <input
              id="menu-price"
              type="number"
              min={0}
              step="1"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="w-full min-h-[42px] px-3 py-2 text-sm tabular-nums bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#1F4D3A]"
            />
          </div>

          <div>
            <label htmlFor="menu-cat-en" className="block text-xs font-semibold text-[#2B2B2B] mb-1">
              {t('fieldCategoryEn')}
            </label>
            <input
              id="menu-cat-en"
              type="text"
              value={form.category_en}
              onChange={(e) => setForm((f) => ({ ...f, category_en: e.target.value }))}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#1F4D3A]"
            />
          </div>

          <div>
            <label htmlFor="menu-cat-hi" className="block text-xs font-semibold text-[#2B2B2B] mb-1">
              {t('fieldCategoryHi')}
            </label>
            <input
              id="menu-cat-hi"
              type="text"
              value={form.category_hi}
              onChange={(e) => setForm((f) => ({ ...f, category_hi: e.target.value }))}
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#1F4D3A]"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#2B2B2B] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm((f) => ({ ...f, is_available: e.target.checked }))}
                className="w-4 h-4 accent-[#1F4D3A]"
              />
              <span>{t('fieldAvailable')}</span>
            </label>
          </div>
        </div>

        {/* Dish Photo Upload & 4:3 Preview */}
        <div className="pt-1 border-t border-[#E2DBD0] flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-32 shrink-0">
            <FoodImage
              src={form.image_path}
              alt={language === 'hi' ? form.name_hi || form.name_en || t('fieldImage') : form.name_en || form.name_hi || t('fieldImage')}
            />
          </div>

          <div className="flex-1 space-y-2">
            <label htmlFor="menu-image-upload" className="block text-xs font-semibold text-[#2B2B2B]">
              {t('fieldImage')}
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="menu-image-upload"
                className={`min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-xs font-semibold text-[#1F4D3A] inline-flex items-center gap-1.5 transition-colors ${
                  isUploadingImage ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                }`}
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUploadingImage ? t('imageUploading') : t('fieldImage')}</span>
              </label>
              <input
                ref={fileInputRef}
                id="menu-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploadingImage || isSaving}
                onChange={(e) => void handleImageFileChange(e)}
                className="sr-only"
              />
              {form.image_path && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image_path: null }))}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-[#B3402F]/30 bg-white hover:bg-[#B3402F]/5 text-xs font-semibold text-[#B3402F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('imageRemoveButton')}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[#5C5B57]">{t('imageUploadHint')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSaving || isUploadingImage}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-60 text-[#2B2B2B] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {editingItemId !== null ? (
              <Save className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{editingItemId !== null ? t('adminSaveChanges') : t('adminAddButton')}</span>
          </button>

          {editingItemId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-[#2B2B2B] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>{t('adminCancelEdit')}</span>
            </button>
          )}
        </div>
      </form>

      {/* Menu Table */}
      <div className="bg-white border border-[#E2DBD0] rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
        {isLoading && items.length === 0 ? (
          <div className="p-6 text-sm text-[#5C5B57]">{t('loading')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2DBD0] bg-[#FAF6EE] text-xs font-bold text-[#5C5B57]">
                  <th className="py-3 px-4 w-16">{t('fieldPhotoCol')}</th>
                  <th className="py-3 px-4">{t('fieldNameEn')}</th>
                  <th className="py-3 px-4">{t('fieldNameHi')}</th>
                  <th className="py-3 px-4">{t('fieldCategoryEn')}</th>
                  <th className="py-3 px-4 text-right">{t('fieldPrice')}</th>
                  <th className="py-3 px-4 text-right">{t('adminEditButton')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DBD0]">
                {items.map((item) => {
                  const isHidden = item.is_active === 0;
                  return (
                    <tr key={item.id} className={isHidden ? 'bg-[#F3EFE6] opacity-75' : 'hover:bg-[#FAF6EE]/50'}>
                      <td className="py-2.5 px-4">
                        <div className="w-10">
                          <FoodImage
                            src={item.image_path}
                            alt={language === 'hi' ? item.name_hi : item.name_en}
                            compact
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#2B2B2B]">
                        {item.name_en}
                        {isHidden && (
                          <span className="ml-2 text-xs font-semibold text-[#B3402F]">
                            ({t('adminHiddenLabel')})
                          </span>
                        )}
                        {item.is_available === 0 && !isHidden && (
                          <span className="ml-2 text-xs font-semibold text-[#B3402F]">
                            · {t('soldOut')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#2B2B2B]">{item.name_hi}</td>
                      <td className="py-3 px-4 text-[#5C5B57]">
                        {item.category_en} / {item.category_hi}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#1F4D3A] tabular-nums">
                        ₹{item.price}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="min-h-[36px] px-3 py-1 rounded-md border border-[#E2DBD0] bg-white hover:bg-[#DCE5DC]/50 text-xs font-semibold text-[#1F4D3A] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('adminEditButton')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onUpdateItem(item.id, { is_active: isHidden })}
                            className="min-h-[36px] px-3 py-1 rounded-md border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-xs font-semibold text-[#2B2B2B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isHidden ? (
                              <>
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t('adminShowButton')}</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t('adminHideButton')}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
