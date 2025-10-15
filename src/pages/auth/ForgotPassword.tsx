import React, { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
  onLinkSent: (token: string) => void; // Callback to handle the simulated email link
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBackToLogin, onLinkSent }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const response = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Tautan reset telah dibuat. Anda akan diarahkan secara otomatis.');
        // SIMULATION: In a real app, the user would get an email.
        // Here, we get the token directly and use the callback to navigate.
        if (data.simulation_token) {
          setTimeout(() => {
            onLinkSent(data.simulation_token);
          }, 2000);
        }
      } else {
        setMessage(data.message || 'Gagal mengirim tautan reset.');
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
        <button onClick={onBackToLogin} className="absolute top-4 left-4 flex items-center text-sm font-medium text-gray-500 hover:text-indigo-500">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Login
        </button>
        <div className="text-center pt-8">
          <h1 className="text-3xl font-bold text-brand-text mb-2">Lupa Password</h1>
          <p className="text-brand-subtext">Masukkan email Anda untuk mendapatkan tautan reset password.</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-brand-subtext sr-only">Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="alamat.email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Mengirim...' : 'Kirim Tautan Reset'}
            </button>
          </div>
        </form>

        {message && <p className="text-center text-sm text-gray-600 mt-4">{message}</p>}
      </div>
    </div>
  );
};

export default ForgotPassword;
