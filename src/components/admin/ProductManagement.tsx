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
      if (field === 'image' && event.target instanceof HTMLInputElement && event.target.files) {
        setFormState(prev => ({
          ...prev,
          [field]: event.target.files[0] || null,
        }));
      } else if (field === 'image' && event.target.value === null) {
        setFormState(prev => ({
          ...prev,
          [field]: null,
        }));
      } else {
        setFormState(prev => ({
          ...prev,
          [field]: event.target.value,
        }));
      }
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
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </button>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-lg shadow-sm hover:bg-indigo-50 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{error}</div>}

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        {loading ? (
          <div className="p-6 text-center text-brand-subtext">Memuat data produk...</div>
        ) : products.length === 0 ? (
          <div className="p-6 text-center text-brand-subtext">Belum ada produk yang tersedia.</div>
        ) : (
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Nama Produk
                </th>
                <th scope="col" className="px-6 py-3">
                  Kategori
                </th>
                <th scope="col" className="px-6 py-3">
                  Merek
                </th>
                <th scope="col" className="px-6 py-3">
                  Harga
                </th>
                <th scope="col" className="px-6 py-3">
                  Stok
                </th>
                <th scope="col" className="px-6 py-3">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{product.name}</td>
                  <td className="px-6 py-4">{product.category}</td>
                  <td className="px-6 py-4">{product.brand}</td>
                  <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                  <td className="px-6 py-4">{product.stock}</td>
                  <td className="px-6 py-4 space-x-3">
                    <button
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="inline-flex items-center gap-2 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
      />
    </div>
  );
};

export default ProductManagement;
