import React from 'react';
import { X } from 'lucide-react';
import type { ProductFormState } from './types';

export interface ProductFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  formState: ProductFormState;
  submitting: boolean;
  formError: string | null;
  onFieldChange: (
    field: keyof ProductFormState
  ) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  onAfterClose?: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  mode,
  formState,
  submitting,
  formError,
  onFieldChange,
  onSubmit,
  onClose,
  onAfterClose,
}) => {
  if (!isOpen) {
    return null;
  }

  const handleDismiss = () => {
    onClose();
    onAfterClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleDismiss} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-3xl mx-4 bg-white rounded-2xl shadow-2xl p-6"
      >
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          aria-label="Tutup form produk"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-2xl font-semibold text-brand-text mb-2">
          {mode === 'create' ? 'Tambah Produk Baru' : 'Edit Produk'}
        </h3>
        <p className="text-sm text-brand-subtext mb-4">
          Lengkapi informasi produk di bawah ini kemudian simpan untuk memperbarui katalog.
        </p>

        {formError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{formError}</div>
        )}

        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Nama Produk</label>
            <input
              type="text"
              value={formState.name}
              onChange={onFieldChange('name')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Nama produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Kategori</label>
            <input
              type="text"
              value={formState.category}
              onChange={onFieldChange('category')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Kategori produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Brand</label>
            <input
              type="text"
              value={formState.brand}
              onChange={onFieldChange('brand')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Brand produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Harga</label>
            <input
              type="number"
              min="0"
              step="1000"
              value={formState.price}
              onChange={onFieldChange('price')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Harga produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Stok</label>
            <input
              type="number"
              min="0"
              value={formState.stock}
              onChange={onFieldChange('stock')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Jumlah stok"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Gambar Produk</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onFieldChange('image')(e as React.ChangeEvent<HTMLInputElement>)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
            {formState.image && (
              <div className="mt-2">
                {typeof formState.image === 'string' ? (
                  <img src={formState.image} alt="Product Preview" className="w-24 h-24 object-cover rounded-lg" />
                ) : (
                  <img src={URL.createObjectURL(formState.image)} alt="Product Preview" className="w-24 h-24 object-cover rounded-lg" />
                )}
                <button
                  type="button"
                  onClick={() => onFieldChange('image')({ target: { value: null } } as React.ChangeEvent<HTMLInputElement>)}
                  className="mt-1 text-red-500 text-sm"
                >
                  Hapus Gambar
                </button>
              </div>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-brand-subtext mb-1">Deskripsi</label>
            <textarea
              rows={4}
              value={formState.description}
              onChange={onFieldChange('description')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Deskripsi produk"
            />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleDismiss}
              className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
              data-testid="product-form-cancel"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : mode === 'create' ? 'Tambah Produk' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
