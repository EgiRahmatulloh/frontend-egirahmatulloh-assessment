import React from 'react';
import { User, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onSwitchToLogin: () => void;
  onBackToHome: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onSwitchToLogin, onBackToHome }) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Password dan konfirmasi password tidak cocok!");
      return;
    }

    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Registrasi berhasil! Silakan login.');
        onRegisterSuccess();
      } else {
        alert(data.message || 'Registrasi gagal.');
      }
    } catch (error) {
      console.error('Error during registration:', error);
      alert('Terjadi kesalahan saat registrasi.');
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
          <h1 className="text-3xl font-bold text-brand-text mb-2">Buat Akun Baru</h1>
          <p className="text-brand-subtext">Hanya butuh beberapa detik untuk memulai.</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleRegister}>
          <div>
            <label htmlFor="fullname" className="text-sm font-medium text-brand-subtext sr-only">Nama Lengkap</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="fullname"
                name="fullname"
                type="text"
                autoComplete="name"
                required
                className="w-full pl-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email-register" className="text-sm font-medium text-brand-subtext sr-only">Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="email-register"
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
            <label htmlFor="password-register" className="text-sm font-medium text-brand-subtext sr-only">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="password-register"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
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

          <div>
            <label htmlFor="confirm-password" className="text-sm font-medium text-brand-subtext sr-only">Konfirmasi Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-5 w-5 text-gray-400" />
              </span>
              <input
                id="confirm-password"
                name="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                className="w-full pl-10 pr-10 p-3 border border-gray-300 bg-gray-50 text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400"
                placeholder="Konfirmasi Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer text-gray-400 hover:text-gray-600"
                aria-label={showConfirmPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Buat Akun
            </button>
          </div>
        </form>

        <p className="text-sm text-center text-brand-subtext">
          Sudah punya akun?{' '}
          <button onClick={onSwitchToLogin} className="font-medium text-indigo-600 hover:text-indigo-500">
            Masuk
          </button>
        </p>

      </div>
    </div>
  );
};

export default Register;