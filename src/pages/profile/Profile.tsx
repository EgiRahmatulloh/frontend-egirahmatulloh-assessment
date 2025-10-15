import { generateColorFromString } from '../../utils/color';
import React, { useState, useEffect } from 'react';
import type { User, Address } from '../../types';
import { User as UserIcon, Mail, Lock, Save, ArrowLeft, Plus, Trash2, Edit, Camera } from 'lucide-react';

// Address Form Sub-component
interface AddressFormProps {
  onSubmit: (addressData: any) => void;
  onCancel: () => void;
  initialData?: Address | null;
}

const AddressForm: React.FC<AddressFormProps> = ({ onSubmit, onCancel, initialData }) => {
  const [formState, setFormState] = useState({
    fullName: initialData?.fullName || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    city: initialData?.city || '',
    state: initialData?.state || '',
    country: initialData?.country || 'Indonesia',
    pincode: initialData?.pincode || '',
    isDefault: initialData?.isDefault || false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormState(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formState);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg mt-4 space-y-4 border border-gray-200">
      <h3 className="font-semibold text-lg mb-4">{initialData ? 'Edit Alamat' : 'Tambah Alamat Baru'}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="fullName" value={formState.fullName} onChange={handleChange} placeholder="Nama Lengkap" className="p-2 border rounded-md w-full" required />
        <input name="phone" value={formState.phone} onChange={handleChange} placeholder="Nomor Telepon" className="p-2 border rounded-md w-full" required />
        <input name="address" value={formState.address} onChange={handleChange} placeholder="Alamat Jalan" className="p-2 border rounded-md md:col-span-2" required />
        <input name="city" value={formState.city} onChange={handleChange} placeholder="Kota" className="p-2 border rounded-md" required />
        <input name="state" value={formState.state} onChange={handleChange} placeholder="Provinsi" className="p-2 border rounded-md" required />
        <input name="pincode" value={formState.pincode} onChange={handleChange} placeholder="Kode Pos" className="p-2 border rounded-md" required />
      </div>
       <div className="flex items-center">
        <input type="checkbox" name="isDefault" checked={formState.isDefault} onChange={handleChange} id="isDefaultAddress" className="mr-2" />
        <label htmlFor="isDefaultAddress">Jadikan alamat utama</label>
      </div>
      <div className="flex justify-end gap-4 mt-6">
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md font-semibold">Batal</button>
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold">Simpan Alamat</button>
      </div>
    </form>
  );
};


interface ProfileProps {
  currentUser: User;
  onProfileUpdate: (updatedUser: User) => void;
  onBack: () => void;
  addresses: Address[];
  onCreateAddress: (addressData: any) => void;
  onUpdateAddress: (addressId: string, addressData: any) => void;
  onDeleteAddress: (addressId: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ 
  currentUser, 
  onProfileUpdate, 
  onBack, 
  addresses, 
  onCreateAddress, 
  onUpdateAddress, 
  onDeleteAddress 
}) => {
  const [name, setName] = useState(currentUser.name);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(currentUser.avatar || null);

  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  useEffect(() => {
    setName(currentUser.name);
    setAvatarPreview(currentUser.avatar || null);
  }, [currentUser]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();

    if (name !== currentUser.name) {
      formData.append('name', name);
    }

    if (password) {
      if (password !== confirmPassword) {
        alert('Password baru tidak cocok!');
        return;
      }
      formData.append('password', password);
    }

    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    // Check if there is anything to update
    if ([...formData.entries()].length === 0) {
        alert('Tidak ada perubahan untuk disimpan.');
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:3000/api/users/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const updatedUser = await response.json();
        onProfileUpdate(updatedUser);
        alert('Profil berhasil diperbarui!');
        setPassword('');
        setConfirmPassword('');
        setAvatarFile(null);
      } else {
        const errorData = await response.json();
        alert(`Gagal memperbarui profil: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Terjadi kesalahan saat memperbarui profil.');
    }
  };

  const handleAddressFormSubmit = (addressData: any) => {
    if (editingAddress) {
      onUpdateAddress(editingAddress.id, addressData);
    } else {
      onCreateAddress(addressData);
    }
    setIsAddressFormOpen(false);
    setEditingAddress(null);
  };

  const placeholderAvatarUrl = () => {
    const bgColor = generateColorFromString(currentUser.id);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bgColor}&color=fff&size=128`;
  };

  return (
    <section className="flex-1 bg-white rounded-2xl p-8 shadow-lg animate-fade-in w-full">
      <header className="mb-8 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-500 hover:text-indigo-600">
            <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
            <h1 className="text-4xl font-bold text-brand-text">Akun Saya</h1>
            <p className="text-lg text-brand-subtext">Kelola informasi profil dan alamat Anda.</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Profile Info Section */}
        <div className="border-r-0 lg:border-r lg:pr-8">
          <h2 className="text-2xl font-semibold text-brand-text mb-6">Informasi Profil</h2>
          <form onSubmit={handleProfileUpdateSubmit} className="space-y-6">
            <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                    <img 
                        src={avatarPreview || placeholderAvatarUrl()} 
                        alt="Avatar" 
                        className="w-32 h-32 rounded-full object-cover border-4 border-gray-200" 
                    />
                    <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition-transform duration-300 ease-in-out transform hover:scale-110">
                        <Camera className="w-5 h-5" />
                        <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    </label>
                </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-brand-subtext mb-1">Email (tidak dapat diubah)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Mail className="h-5 w-5 text-gray-400" /></span>
                <input id="email" type="email" disabled value={currentUser.email} className="w-full pl-10 p-3 border border-gray-300 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed" />
              </div>
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-brand-subtext mb-1">Nama</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon className="h-5 w-5 text-gray-400" /></span>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none" />
              </div>
            </div>
            <div className="border-t pt-6">
              <p className="text-brand-subtext text-sm mb-2">Ubah password (isi jika ingin mengubah)</p>
              <div className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-brand-subtext mb-1">Password Baru</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-gray-400" /></span>
                    <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-brand-subtext mb-1">Konfirmasi Password Baru</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-gray-400" /></span>
                    <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none" />
                  </div>
                </div>
              </div>
            </div>
            <div>
              <button type="submit" className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
                <Save className="w-5 h-5" /> Simpan Perubahan Profil
              </button>
            </div>
          </form>
        </div>

        {/* Address Management Section */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-brand-text">Alamat Saya</h2>
            <button onClick={() => { setEditingAddress(null); setIsAddressFormOpen(true); }} className="flex items-center gap-2 text-sm bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-opacity-90 transition-all">
              <Plus className="w-5 h-5" /> Tambah Alamat
            </button>
          </div>

          {isAddressFormOpen && (
            <AddressForm 
              onSubmit={handleAddressFormSubmit} 
              onCancel={() => { setIsAddressFormOpen(false); setEditingAddress(null); }} 
              initialData={editingAddress} 
            />
          )}

          <div className="space-y-4 mt-6">
            {addresses.length > 0 ? addresses.map(address => (
              <div key={address.id} className="p-4 border rounded-lg bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-brand-text">{address.fullName} {address.isDefault && <span className="text-xs ml-2 px-2 py-1 bg-green-100 text-green-700 rounded-full">Utama</span>}</h3>
                    <p className="text-sm text-brand-subtext mt-1">{address.phone}</p>
                    <p className="text-sm text-brand-subtext whitespace-pre-line">{`${address.address}, ${address.city}, ${address.state} ${address.pincode}`}</p>
                  </div>
                  <div className="flex gap-2">
                     <button onClick={() => { setEditingAddress(address); setIsAddressFormOpen(true); }} className="text-gray-500 hover:text-indigo-600 p-1"><Edit className="w-4 h-4" /></button>
                     <button onClick={() => onDeleteAddress(address.id)} className="text-gray-500 hover:text-red-600 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            )) : (
              !isAddressFormOpen && <p className="text-brand-subtext text-sm text-center py-4">Anda belum memiliki alamat tersimpan.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
