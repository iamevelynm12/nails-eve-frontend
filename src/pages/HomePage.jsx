import React from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/UseAuthContext';

export default function HomePage() {
  const { isAuthenticated, user, logout } = useAuth();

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
          <Link to="/citas" className="hover:text-[#7D6B7D] transition-colors">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="#fb" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="#ig" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-3 text-xs">
              <span className="font-medium text-[#2C242C]">Hola, {user?.username || 'clienta'}</span>
              <button onClick={logout} className="underline text-[#7D6B7D] hover:text-[#2C242C]">Salir</button>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="border border-[#2C242C] text-[#2C242C] hover:bg-[#2C242C] hover:text-white px-5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <span>Iniciar sesión</span>
              <span>→</span>
            </Link>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-between px-8 lg:px-16 py-12 lg:py-20 max-w-[1300px] mx-auto w-full gap-12">
        {/* Columna Izquierda */}
        <div className="w-full lg:w-1/2 space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-6 h-[1px] bg-[#7D6B7D]"></span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">
              ESTUDIO DE UÑAS · NAILS EVE DESIGNS
            </span>
          </div>

          <h1 className="text-5xl lg:text-[64px] font-serif text-[#2C242C] leading-[1.08] font-normal">
            Tu próximo set <br />
            <span className="italic text-[#8C7A8C]">empieza aquí.</span>
          </h1>

          <p className="text-sm lg:text-base text-[#6E626E] max-w-md leading-relaxed">
            Un espacio para imaginar, personalizar y reservar el diseño que va contigo. Elige tu punto de partida; nosotras hacemos el resto.
          </p>

          <div className="pt-2">
            <Link 
              to="/products" 
              className="inline-flex items-center gap-4 bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-7 py-3.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <span>Explorar paquetes</span>
              <span>→</span>
            </Link>
          </div>

          <div className="pt-8 flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-[#8C7A8C] font-medium">
            <span>DISEÑOS A TU MEDIDA</span>
            <span>·</span>
            <span>CITA CON ANTICIPO</span>
          </div>
        </div>

        {/* Columna Derecha (Tarjeta inclinada estilo editorial) */}
        <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[480px]">
            {/* Sombra/Tarjeta trasera */}
            <div className="absolute inset-0 bg-[#EFE9F0] rounded-2xl translate-x-3 translate-y-3 border border-[#E4DCE5]"></div>
            
            {/* Tarjeta principal */}
            <div className="relative bg-[#F4EFF5] border border-[#E4DCE5] rounded-2xl p-6 shadow-sm -rotate-1">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-[#8C7A8C] font-semibold mb-4">
                <span>NAILS EVE / ESTUDIO</span>
                <span>01 — 06</span>
              </div>

              <div className="border border-dashed border-[#D3C7D4] rounded-xl h-[280px] flex flex-col items-center justify-center text-center p-6 bg-[#F7F3F8]/50">
                <svg className="w-8 h-8 text-[#9E8B9E] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-serif italic text-lg text-[#7D6B7D]">
                  Tu inspiración comienza aquí
                </span>
              </div>

              <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-[#8C7A8C] font-semibold mt-4">
                <span>DISEÑA · COTIZA · RESERVA</span>
                <span>↗</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6B7A]">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base font-bold text-[#2C242C]">nails eve</span>
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}
