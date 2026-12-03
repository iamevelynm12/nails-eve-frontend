import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/UseAuthContext';

const BASE_PACKAGES = [
  { id: '01', name: 'Manicura gel', price: 280 },
  { id: '02', name: 'Gelish con diseño', price: 380 },
  { id: '03', name: 'Acrílico clásico', price: 520 },
  { id: '04', name: 'Soft gel', price: 480 },
  { id: '05', name: 'Diseño personalizado', price: 650 },
  { id: '06', name: 'Uñas esculturales', price: 720 },
];

const MATERIALS = [
  { id: 'acrilico', name: 'Acrílico', extra: 0 },
  { id: 'gel', name: 'Gel', extra: 60 },
  { id: 'softgel', name: 'Soft gel', extra: 80 },
];

const LENGTHS = [
  { id: '1', name: 'Largo #1', extra: 0 },
  { id: '2', name: 'Largo #2', extra: 50 },
  { id: '3', name: 'Largo #3', extra: 100 },
  { id: '4', name: 'Largo #4', extra: 150 },
  { id: '5', name: 'Largo #5', extra: 200 },
];

const EFFECTS = [
  { id: 'none', name: 'Sin efecto', extra: 0 },
  { id: 'aura', name: 'Aura', extra: 100 },
  { id: 'chrome', name: 'Efecto espejo / Chrome', extra: 80 },
];

const GEMS = [
  { id: 'none', name: 'Sin pedrería', extra: 0 },
  { id: 'sutil', name: 'Detalle sutil', extra: 50 },
  { id: 'completo', name: 'Diseño completo', extra: 110 },
];

export default function CotizadorPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedPkg, setSelectedPkg] = useState(BASE_PACKAGES[2]);
  const [selectedMat, setSelectedMat] = useState(MATERIALS[0]);
  const [selectedLen, setSelectedLen] = useState(LENGTHS[0]);
  const [selectedEff, setSelectedEff] = useState(EFFECTS[0]);
  const [selectedGem, setSelectedGem] = useState(GEMS[0]);

  const subtotal = selectedPkg.price + selectedMat.extra + selectedLen.extra + selectedEff.extra + selectedGem.extra;
  const anticipo = Math.round(subtotal * 0.5);

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate('/profile');
  };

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
          <Link to="/cotizador" className="text-[#2C242C] font-medium border-b-2 border-[#7D6B7D] pb-1">Cotizador</Link>
          <Link to="/profile" className="hover:text-[#7D6B7D] transition-colors">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="#fb" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="#ig" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-3 text-xs">
              <span className="font-medium text-[#2C242C]">Hola, {user?.username || 'admin'}</span>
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

      {/* Main Content */}
      <main className="flex-1 max-w-[1300px] mx-auto w-full px-8 lg:px-12 py-10">
        <Link to="/products" className="text-xs text-[#7A6B7A] hover:underline flex items-center gap-1.5 mb-6 font-medium">
          ← Volver a paquetes
        </Link>

        {/* Stepper */}
        <div className="flex items-center gap-4 text-xs mb-10">
          <div className="flex items-center gap-2 text-[#7D6B7D]">
            <span className="w-6 h-6 rounded-full bg-[#EFE9F0] flex items-center justify-center font-semibold">1</span>
            <span>Elige tu paquete</span>
          </div>
          <span className="w-8 h-[1px] bg-[#E4DFE4]"></span>
          <div className="flex items-center gap-2 text-[#2C242C] font-semibold">
            <span className="w-6 h-6 rounded-full bg-[#7D6B7D] text-white flex items-center justify-center">2</span>
            <span>Personaliza</span>
          </div>
          <span className="w-8 h-[1px] bg-[#E4DFE4]"></span>
          <div className="flex items-center gap-2 text-[#A89FA9]">
            <span className="w-6 h-6 rounded-full border border-[#E4DFE4] flex items-center justify-center">3</span>
            <span>Reserva</span>
          </div>
        </div>

        {/* Title */}
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">TU DISEÑO, TUS REGLAS</span>
          <h1 className="text-4xl lg:text-6xl font-serif text-[#2C242C] mt-1 font-normal">
            Hazlo a <span className="italic text-[#8C7A8C]">tu manera.</span>
          </h1>
          <p className="text-sm text-[#6E626E] mt-2">Combina materiales, largo y detalles. Tu cotización se actualiza al instante.</p>
        </div>

        {/* Two Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Column: Configurator */}
          <div className="w-full lg:w-8/12 bg-white border border-[#EFECEF] rounded-2xl p-8 shadow-sm space-y-8">
            {/* 00 Paquete Base */}
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-xs font-serif text-[#8C7A8C]">00</span>
                <h2 className="text-xl font-serif text-[#2C242C]">Paquete base</h2>
              </div>
              <p className="text-xs text-[#7A6B7A] mb-4 pl-6">Selecciona el servicio que quieres personalizar.</p>
              <select
                value={selectedPkg.id}
                onChange={(e) => setSelectedPkg(BASE_PACKAGES.find(p => p.id === e.target.value))}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
              >
                {BASE_PACKAGES.map(pkg => (
                  <option key={pkg.id} value={pkg.id}>{pkg.name} — ${pkg.price} MXN</option>
                ))}
              </select>
            </div>

            <hr className="border-[#F4F1F4]" />

            {/* 01 Material */}
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-xs font-serif text-[#8C7A8C]">01</span>
                <h2 className="text-xl font-serif text-[#2C242C]">Material</h2>
              </div>
              <p className="text-xs text-[#7A6B7A] mb-4 pl-6">Escoge la base de tu diseño.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {MATERIALS.map(mat => {
                  const active = selectedMat.id === mat.id;
                  return (
                    <button
                      type="button"
                      key={mat.id}
                      onClick={() => setSelectedMat(mat)}
                      className={`text-left p-4 rounded-xl border transition-all relative ${
                        active ? 'bg-[#F6F2F7] border-[#7D6B7D]' : 'bg-white border-[#E6DFE7] hover:border-[#C5B8C6]'
                      }`}
                    >
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]">✓</span>}
                      <span className="block text-sm font-semibold text-[#2C242C]">{mat.name}</span>
                      <span className="block text-xs text-[#7A6B7A] mt-1">{mat.extra === 0 ? 'Incluido' : `+$${mat.extra} MXN`}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-[#F4F1F4]" />

            {/* 02 Largo */}
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-xs font-serif text-[#8C7A8C]">02</span>
                <h2 className="text-xl font-serif text-[#2C242C]">Largo</h2>
              </div>
              <p className="text-xs text-[#7A6B7A] mb-4 pl-6">Elige la longitud que prefieras.</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {LENGTHS.map(len => {
                  const active = selectedLen.id === len.id;
                  return (
                    <button
                      type="button"
                      key={len.id}
                      onClick={() => setSelectedLen(len)}
                      className={`text-left p-3.5 rounded-xl border transition-all relative ${
                        active ? 'bg-[#F6F2F7] border-[#7D6B7D]' : 'bg-white border-[#E6DFE7] hover:border-[#C5B8C6]'
                      }`}
                    >
                      {active && <span className="absolute top-2.5 right-2.5 text-xs text-[#7D6B7D]">✓</span>}
                      <span className="block text-xs font-semibold text-[#2C242C]">{len.name}</span>
                      <span className="block text-[11px] text-[#7A6B7A] mt-1">{len.extra === 0 ? 'Incluido' : `+$${len.extra} MXN`}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-[#F4F1F4]" />

            {/* 03 Efecto */}
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-xs font-serif text-[#8C7A8C]">03</span>
                <h2 className="text-xl font-serif text-[#2C242C]">Efecto</h2>
              </div>
              <p className="text-xs text-[#7A6B7A] mb-4 pl-6">Dale un acabado especial a tu set.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {EFFECTS.map(eff => {
                  const active = selectedEff.id === eff.id;
                  return (
                    <button
                      type="button"
                      key={eff.id}
                      onClick={() => setSelectedEff(eff)}
                      className={`text-left p-4 rounded-xl border transition-all relative ${
                        active ? 'bg-[#F6F2F7] border-[#7D6B7D]' : 'bg-white border-[#E6DFE7] hover:border-[#C5B8C6]'
                      }`}
                    >
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]">✓</span>}
                      <span className="block text-sm font-semibold text-[#2C242C]">{eff.name}</span>
                      <span className="block text-xs text-[#7A6B7A] mt-1">{eff.extra === 0 ? 'Incluido' : `+$${eff.extra} MXN`}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-[#F4F1F4]" />

            {/* 04 Pedrería */}
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-xs font-serif text-[#8C7A8C]">04</span>
                <h2 className="text-xl font-serif text-[#2C242C]">Pedrería</h2>
              </div>
              <p className="text-xs text-[#7A6B7A] mb-4 pl-6">Los detalles hacen la diferencia.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {GEMS.map(gem => {
                  const active = selectedGem.id === gem.id;
                  return (
                    <button
                      type="button"
                      key={gem.id}
                      onClick={() => setSelectedGem(gem)}
                      className={`text-left p-4 rounded-xl border transition-all relative ${
                        active ? 'bg-[#F6F2F7] border-[#7D6B7D]' : 'bg-white border-[#E6DFE7] hover:border-[#C5B8C6]'
                      }`}
                    >
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]">✓</span>}
                      <span className="block text-sm font-semibold text-[#2C242C]">{gem.name}</span>
                      <span className="block text-xs text-[#7A6B7A] mt-1">{gem.extra === 0 ? 'Incluido' : `+$${gem.extra} MXN`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Summary */}
          <div className="w-full lg:w-4/12 bg-[#F4EFF5] border border-[#E4DCE5] rounded-2xl p-8 shadow-sm lg:sticky lg:top-8">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#7D6B7D] font-bold mb-2">
              <span>TU COTIZACIÓN</span>
              <span className="text-base">✳</span>
            </div>

            <h2 className="text-2xl font-serif text-[#2C242C]">{selectedPkg.name}</h2>
            <p className="text-xs text-[#7A6B7A] mt-1 pb-6 border-b border-[#E4DCE5]">Así va tomando forma tu próximo set.</p>

            <div className="py-5 space-y-3 text-xs border-b border-[#E4DCE5]">
              <div className="flex justify-between">
                <span className="text-[#6E626E]">Precio base</span>
                <span className="font-medium text-[#2C242C]">${selectedPkg.price} MXN</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626E]">{selectedMat.name}</span>
                <span className="text-[#6E626E]">{selectedMat.extra === 0 ? 'Incluido' : `+$${selectedMat.extra} MXN`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626E]">{selectedLen.name}</span>
                <span className="text-[#6E626E]">{selectedLen.extra === 0 ? 'Incluido' : `+$${selectedLen.extra} MXN`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626E]">{selectedEff.name}</span>
                <span className="text-[#6E626E]">{selectedEff.extra === 0 ? 'Incluido' : `+$${selectedEff.extra} MXN`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E626E]">{selectedGem.name}</span>
                <span className="text-[#6E626E]">{selectedGem.extra === 0 ? 'Incluido' : `+$${selectedGem.extra} MXN`}</span>
              </div>
            </div>

            <div className="py-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6E626E]">Subtotal</span>
                <span className="text-lg font-bold text-[#2C242C]">${subtotal} MXN</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#6E626E]">50% anticipo</span>
                <span className="text-lg font-bold text-[#7D6B7D]">${anticipo} MXN</span>
              </div>
            </div>

            <button
              onClick={handleBook}
              className="w-full bg-[#7D6B7D] hover:bg-[#6A596A] text-white font-medium py-3.5 rounded-xl transition-colors text-sm flex items-center justify-between px-6 shadow-sm"
            >
              <span>Agendar cita</span>
              <span>→</span>
            </button>

            <p className="text-center text-[11px] text-[#7A6B7A] mt-3">
              El resto se paga el día de tu cita.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6B7A] mt-16">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base font-bold text-[#2C242C]">nails eve</span>
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}