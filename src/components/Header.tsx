import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="pt-8 pb-5">
      <h1 className="text-4xl font-bold text-brand-text mb-2.5 leading-tight">
        Katalog Produk dengan <span className="bg-gradient-to-t from-indigo-200/50 from-40% to-transparent to-40% px-1">Penyaringan Lanjutan</span>
      </h1>
      <p className="text-lg text-brand-subtext font-normal">
        Desain modern untuk pengalaman berbelanja yang optimal dan intuitif
      </p>
    </header>
  );
};

export default Header;