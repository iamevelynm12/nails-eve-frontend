import React from 'react';
import logo from '../assets/logo.png';
import heroImg from '../assets/inicio.png';
import { Link } from 'react-router';
import { useAuth } from '../context/UseAuthContext';

export default function HomePage() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" style={{ height: '64px', width: 'auto' }} className="-my-3 object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-[#4A3D4A]">
          <Link to="/products" className="hover:text-[#7D6B7D] transition-colors">Paquetes</Link>
          <Link to="/cotizador" className="hover:text-[#7D6B7D] transition-colors">Cotizador</Link>
          <Link to="/citas" className="hover:text-[#7D6B7D] transition-colors">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="https://www.facebook.com/nails.eve12/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="https://www.instagram.com/iam_nailseve/" target="_blank" rel="noopener noreferrer"className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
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

              <img src={heroImg} alt="Diseños de uñas Nails Eve" className="w-full h-[280px] object-cover rounded-xl" />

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
          <img src={logo} alt="Nails Eve Designs" className="h-6 w-auto object-contain" />
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}
