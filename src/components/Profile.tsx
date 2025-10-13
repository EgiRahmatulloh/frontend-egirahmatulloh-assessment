import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { User as UserIcon, Mail, Lock, Save, ArrowLeft } from 'lucide-react';

interface ProfileProps {
  currentUser: User;
  onProfileUpdate: (updatedUser: User) => void;
  onBack: () => void;
}

const Profile: React.FC<ProfileProps> = ({ currentUser, onProfileUpdate, onBack }) => {
  const [name, setName] = useState(currentUser.name);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    setName(currentUser.name);
  }, [currentUser]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const updateData: { name?: string; password?: string } = {};

    if (name !== currentUser.name) {
      updateData.name = name;
    }

    if (password) {
      if (password !== confirmPassword) {
        alert('Password baru tidak cocok!');
        return;
      }
      updateData.password = password;
    }

    if (Object.keys(updateData).length === 0) {
      alert('Tidak ada perubahan untuk disimpan.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:3000/api/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        onProfileUpdate(updatedUser);
        alert('Profil berhasil diperbarui!');
        setPassword('');
        setConfirmPassword('');
      } else {
        const errorData = await response.json();
        alert(`Gagal memperbarui profil: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Terjadi kesalahan saat memperbarui profil.');
    }
  };

  return (
    <section className="flex-1 bg-white rounded-2xl p-8 shadow-lg animate-fade-in w-full">
      <header className="mb-8 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-500 hover:text-indigo-600">
            <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
            <h1 className="text-4xl font-bold text-brand-text">Akun Saya</h1>
            <p className="text-lg text-brand-subtext">Kelola informasi profil Anda.</p>
        </div>
      </header>

      <form onSubmit={handleProfileUpdate} className="max-w-lg mx-auto space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-brand-subtext mb-1">Email (tidak dapat diubah)</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail className="h-5 w-5 text-gray-400" />
            </span>
            <input
              id="email"
              type="email"
              disabled
              value={currentUser.email}
              className="w-full pl-10 p-3 border border-gray-300 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-brand-subtext mb-1">Nama</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <UserIcon className="h-5 w-5 text-gray-400" />
            </span>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t pt-6">
            <p className="text-brand-subtext text-sm mb-2">Ubah password (isi jika ingin mengubah)</p>
            <div className="space-y-4">
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-brand-subtext mb-1">Password Baru</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Lock className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none"
                        />
                    </div>
                </div>
                 <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-brand-subtext mb-1">Konfirmasi Password Baru</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Lock className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none"
                        />
                    </div>
                </div>
            </div>
        </div>

        <div>
          <button
            type="submit"
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          >
            <Save className="w-5 h-5" />
            Simpan Perubahan
          </button>
        </div>
      </form>
    </section>
  );
};

export default Profile;
