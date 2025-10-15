import React from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import type { User } from '../../types';
import { apiFetch } from '../../services/apiClient';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onSwitchToRegister: () => void;
  onSwitchToForgotPassword: () => void; // Add this line
  onBackToHome: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onSwitchToRegister, onSwitchToForgotPassword, onBackToHome }) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Simpan token di localStorage
        localStorage.setItem('token', data.token);
        // Teruskan data pengguna ke parent component
        onLoginSuccess(data.user);
      } else {
        alert(data.message || 'Login gagal. Periksa kembali email dan password Anda.');
      }
    } catch (error) {
      console.error('Error during login:', error);
      alert('Terjadi kesalahan saat mencoba login.');
    }
  };

  return (
    <div className="flex-1 flex justify-center items-center p-4 sm:p-6 lg:p-8 pt-12 md:pt-6 animate-fade-in w-full">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <button onClick={onBackToHome} className="absolute top-4 left-4 flex items-center text-sm font-medium text-gray-500 hover:text-indigo-500">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </button>
        <div className="text-center pt-8">
          <h1 className="text-3xl font-bold text-brand-text mb-2">Selamat Datang Kembali!</h1>
          <p className="text-brand-subtext">Masuk untuk melanjutkan belanja Anda.</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleLogin}>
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
            <label htmlFor="password" className="text-sm font-medium text-brand-subtext sr-only">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                className="w-full pl-10 pr-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-gray-400 hover:text-gray-600"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded accent-indigo-600" />
              <label htmlFor="remember-me" className="ml-2 block text-brand-subtext">Ingat saya</label>
            </div>
            <button type="button" onClick={onSwitchToForgotPassword} className="font-medium text-indigo-600 hover:text-indigo-500">Lupa password?</button>
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Masuk
            </button>
          </div>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-brand-subtext">Atau lanjutkan dengan</span>
          </div>
        </div>

        <div>
          <button
            type="button"
            disabled
            className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-brand-text hover:bg-gray-50 opacity-50 cursor-not-allowed"
          >
            <img className="w-5 h-5 mr-2" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google logo" />
            Masuk dengan Google
          </button>
        </div>
        
        <p className="text-sm text-center text-brand-subtext">
          Belum punya akun?{' '}
          <button onClick={onSwitchToRegister} className="font-medium text-indigo-600 hover:text-indigo-500">
            Daftar sekarang
          </button>
        </p>

      </div>
    </div>
  );
};

export default Login;
