import React from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/UseAuthContext';

export default function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid grid-cols-2 gap-0.5 rotate-45">
            <span className="w-2 h-2 rounded-full bg-[#7D6B7D]"></span>
            <span className="w-2 h-2 rounded-full bg-[#9E8B9E]"></span>
            <span className="w-2 h-2 rounded-full bg-[#9E8B9E]"></span>
            <span className="w-2 h-2 rounded-full bg-[#7D6B7D]"></span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-2xl tracking-tight text-[#2C242C] font-bold">nails eve</span>
            <span className="text-[9px] font-sans font-semibold tracking-[0.25em] text-[#7D6B7D] mt-0.5">DESIGNS</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-[#4A3D4A]">
          <Link to="/products" className="hover:text-[#7D6B7D] transition-colors">Paquetes</Link>
          <Link to="/cotizador" className="hover:text-[#7D6B7D] transition-colors">Cotizador</Link>
          <Link to="/profile" className="text-[#2C242C] font-medium border-b-2 border-[#7D6B7D] pb-1">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="#fb" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="#ig" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium text-[#2C242C]">Hola, {user?.username || 'clienta'}</span>
            <button onClick={logout} className="underline text-[#7D6B7D] hover:text-[#2C242C]">Salir</button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1300px] mx-auto w-full px-8 lg:px-12 py-12">
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">TU ESPACIO PERSONAL</span>
          <h1 className="text-4xl lg:text-6xl font-serif text-[#2C242C] mt-1 font-normal">
            Mis <span className="italic text-[#8C7A8C]">citas.</span>
          </h1>
          <p className="text-sm text-[#6E626E] mt-2">Aquí puedes consultar el estado de tus reservaciones.</p>
        </div>

        {/* Estado Vacío */}
        <div className="bg-white border border-[#EFECEF] rounded-2xl p-12 shadow-sm min-h-[320px] flex flex-col justify-between">
          <div className="text-[#9E8B9E]">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>

          <div className="text-center my-auto py-8">
            <h2 className="text-2xl font-serif text-[#2C242C]">Aún no tienes citas</h2>
            <p className="text-xs text-[#7A6B7A] mt-1.5 mb-6">Tu próximo diseño te está esperando.</p>
            <Link 
              to="/products" 
              className="inline-flex items-center gap-3 bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-6 py-3 rounded-lg text-xs font-medium transition-colors shadow-sm"
            >
              <span>Explorar paquetes</span>
              <span>→</span>
            </Link>
          </div>

          <div className="h-4"></div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6B7A] mt-12">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base font-bold text-[#2C242C]">nails eve</span>
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}