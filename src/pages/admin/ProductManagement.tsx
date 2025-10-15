import React, { useEffect, useState } from 'react';
import { Edit2, RefreshCw, Trash2, Plus } from 'lucide-react';
import type { AdminProduct } from '../../types';
import ProductFormModal from './ProductFormModal';
import { formatCurrency } from './utils';
import {
  initialFormState,
  type ProductFormState,
  type ProductPayload,
  type ProductManagementProps,
} from './types';

const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onRefresh,
  externalEditProduct,
  onClearExternalEdit,
}) => {
  const [formState, setFormState] = useState<ProductFormState>(initialFormState);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const resetForm = () => {
    setFormState(initialFormState);
    setMode('create');
    setActiveId(null);
    setFormError(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setFormState({
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: product.price.toString(),
      stock: product.stock.toString(),
      image: product.image || null,
    });
    setMode('edit');
    setActiveId(product.id);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
    onClearExternalEdit();
  };

  const handleInputChange =
    (field: keyof ProductFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (field === 'image') {
        const input = event.target as HTMLInputElement;
        setFormState(prev => ({
          ...prev,
          image: input.files?.[0] ?? null,
        }));
        return;
      }

      setFormState(prev => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleClearImage = () => {
    setFormState(prev => ({
      ...prev,
      image: null,
    }));
  };

  useEffect(() => {
    if (externalEditProduct) {
      openEditModal(externalEditProduct);
      onClearExternalEdit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalEditProduct]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = formState.name.trim();
    const trimmedCategory = formState.category.trim();
    const trimmedBrand = formState.brand.trim();
    const priceValue = Number(formState.price);
    const stockValue = Number(formState.stock);

    if (!trimmedName || !trimmedCategory || !trimmedBrand) {
      setFormError('Nama, kategori, dan brand wajib diisi.');
      return;
    }

    if (Number.isNaN(priceValue) || priceValue < 0) {
      setFormError('Harga harus berupa angka positif.');
      return;
    }

    if (!Number.isInteger(stockValue) || stockValue < 0) {
      setFormError('Stok harus berupa bilangan bulat dan tidak boleh negatif.');
      return;
    }

    let payload: ProductPayload | FormData;

    if (formState.image instanceof File) {
      payload = new FormData();
      payload.append('name', trimmedName);
      payload.append('description', formState.description.trim());
      payload.append('categoryName', trimmedCategory);
      payload.append('brand', trimmedBrand);
      payload.append('price', priceValue.toString());
      payload.append('stock', stockValue.toString());
      payload.append('image', formState.image);
    } else {
      payload = {
        name: trimmedName,
        description: formState.description.trim(),
        categoryName: trimmedCategory,
        brand: trimmedBrand,
        price: priceValue,
        stock: stockValue,
        image: formState.image === null ? 'null' : formState.image, // Send 'null' string if image is cleared
      };
    }

    setSubmitting(true);
    try {
      if (mode === 'create') {
        await onCreate(payload as ProductPayload);
      } else if (activeId) {
        await onUpdate(activeId, payload as ProductPayload);
      } else {
        throw new Error('Produk tidak ditemukan.');
      }
      closeModal();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan produk.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      return;
    }
    try {
      await onDelete(id);
      if (activeId === id) {
        closeModal();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus produk.';
      alert(message);
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Produk</h1>
          <p className="mt-1 text-sm text-gray-600">Kelola semua produk Anda di satu tempat.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-red-600 bg-red-100 border border-red-200 rounded-lg p-4">{error}</div>}

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Memuat data produk...</div>
          ) : products.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Belum ada produk yang tersedia.</div>
          ) : (
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Nama Produk</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Kategori</th>
                  <th scope="col" className="px-6 py-4 font-semibold hidden md:table-cell">Merek</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Harga</th>
                  <th scope="col" className="px-6 py-4 font-semibold hidden sm:table-cell">Stok</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <div className="flex items-center gap-3">
                        <img src={product.image || 'https://via.placeholder.com/40'} alt={product.name} className="w-10 h-10 rounded-md object-cover" />
                        <span>{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{product.category}</td>
                    <td className="px-6 py-4 text-gray-700 hidden md:table-cell">{product.brand}</td>
                    <td className="px-6 py-4 text-gray-700">{formatCurrency(product.price)}</td>
                    <td className="px-6 py-4 text-gray-700 hidden sm:table-cell">{product.stock}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-4">
                        <button
                          onClick={() => openEditModal(product)}
                          className="text-indigo-600 hover:text-indigo-800 transition-colors"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-800 transition-colors"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ProductFormModal
        isOpen={isModalOpen}
        mode={mode}
        formState={formState}
        submitting={submitting}
        formError={formError}
        onFieldChange={handleInputChange}
        onSubmit={handleSubmit}
        onClose={closeModal}
        onAfterClose={onClearExternalEdit}
        onClearImage={handleClearImage}
      />
    </div>
  );
};

export default ProductManagement;
