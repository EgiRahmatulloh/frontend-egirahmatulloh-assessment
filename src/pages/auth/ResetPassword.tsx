import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface ResetPasswordProps {
  token: string;
  onResetSuccess: () => void;
}

const ResetPassword: React.FC<ResetPasswordProps> = ({ token, onResetSuccess }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage('Password dan konfirmasi password tidak cocok.');
      return;
    }
    if (password.length < 6) {
      setMessage('Password minimal harus 6 karakter.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await apiFetch(`/auth/reset-password/${token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Password berhasil direset! Anda akan diarahkan ke halaman login.');
        setTimeout(() => {
          onResetSuccess();
        }, 2000);
      } else {
        setMessage(data.message || 'Gagal mereset password. Token mungkin tidak valid atau telah kedaluwarsa.');
      }
    } catch (error) {
      setMessage('Terjadi kesalahan pada server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex justify-center items-center p-4 sm:p-6 lg:p-8 pt-12 md:pt-6 animate-fade-in w-full">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-brand-text mb-2">Reset Password</h1>
          <p className="text-brand-subtext">Masukkan password baru Anda.</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-brand-subtext sr-only">Password Baru</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-gray-400" /></span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full pl-10 pr-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="Password Baru"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-password" className="text-sm font-medium text-brand-subtext sr-only">Konfirmasi Password Baru</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Lock className="h-5 w-5 text-gray-400" /></span>
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full pl-10 pr-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="Konfirmasi Password Baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Menyimpan...' : 'Reset Password'}
            </button>
          </div>
        </form>

        {message && <p className="text-center text-sm text-gray-600 mt-4">{message}</p>}
      </div>
    </div>
  );
};

export default ResetPassword;
