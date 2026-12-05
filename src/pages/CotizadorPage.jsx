import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import iconEstrella from '../assets/icons/estrella.png';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/UseAuthContext';
import { useProducts } from '../context/ProductContext'; // <--- Importamos el contexto del carrito/productos
import { getPackagesRequest } from '../api/packages';
import { getParametersRequest } from '../api/parameters';

const DEFAULT_BASE_PACKAGES = [
  { id: '01', name: 'Manicura gel', price: 280 },
  { id: '02', name: 'Gelish con diseño', price: 380 },
  { id: '03', name: 'Acrílico clásico', price: 520 },
  { id: '04', name: 'Soft gel', price: 480 },
  { id: '05', name: 'Diseño personalizado', price: 650 },
  { id: '06', name: 'Uñas esculturales', price: 720 },
];

const DEFAULT_MATERIALS = [
  { id: 'acrilico', name: 'Acrílico', extra: 0 },
  { id: 'gel', name: 'Gel', extra: 60 },
  { id: 'softgel', name: 'Soft gel', extra: 80 },
];

const DEFAULT_LENGTHS = [
  { id: '1', name: 'Largo #1', extra: 0 },
  { id: '2', name: 'Largo #2', extra: 50 },
  { id: '3', name: 'Largo #3', extra: 100 },
  { id: '4', name: 'Largo #4', extra: 150 },
  { id: '5', name: 'Largo #5', extra: 200 },
];

const DEFAULT_EFFECTS = [
  { id: 'none', name: 'Sin efecto', extra: 0 },
  { id: 'aura', name: 'Aura', extra: 100 },
  { id: 'chrome', name: 'Efecto espejo / Chrome', extra: 80 },
];

const DEFAULT_GEMS = [
  { id: 'none', name: 'Sin pedrería', extra: 0 },
  { id: 'sutil', name: 'Detalle sutil', extra: 50 },
  { id: 'completo', name: 'Diseño completo', extra: 110 },
];

export default function CotizadorPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const { addToCart } = useProducts(); // <--- Usamos la función para agregar al carrito
  const navigate = useNavigate();

  // Catálogo y parámetros: se cargan de la API (GET /packages y GET /parameters);
  // si el servidor no responde o no hay datos se usan los valores base.
  const [packages, setPackages] = useState(DEFAULT_BASE_PACKAGES);
  const [materials, setMaterials] = useState(DEFAULT_MATERIALS);
  const [lengths, setLengths] = useState(DEFAULT_LENGTHS);
  const [effects, setEffects] = useState(DEFAULT_EFFECTS);
  const [gems, setGems] = useState(DEFAULT_GEMS);

  const [selectedPkg, setSelectedPkg] = useState(DEFAULT_BASE_PACKAGES[2]);
  const [selectedMat, setSelectedMat] = useState(DEFAULT_MATERIALS[0]);
  const [selectedLen, setSelectedLen] = useState(DEFAULT_LENGTHS[0]);
  const [selectedEff, setSelectedEff] = useState(DEFAULT_EFFECTS[0]);
  const [selectedGem, setSelectedGem] = useState(DEFAULT_GEMS[0]);

  useEffect(() => {
    const toOptions = (list, cat) => list
      .filter((p) => p.categoria === cat)
      .map((p) => ({ id: p._id, name: p.nombre_opcion, extra: p.precio_adicional }));

    getParametersRequest().then((res) => {
      const mats = toOptions(res.data, 'Material');
      const lens = toOptions(res.data, 'Largo');
      const effs = toOptions(res.data, 'Efecto');
      const gms = toOptions(res.data, 'Pedreria');
      if (mats.length) { setMaterials(mats); setSelectedMat(mats[0]); }
      if (lens.length) { setLengths(lens); setSelectedLen(lens[0]); }
      if (effs.length) { setEffects(effs); setSelectedEff(effs[0]); }
      if (gms.length) { setGems(gms); setSelectedGem(gms[0]); }
    }).catch(() => {});

    getPackagesRequest().then((res) => {
      if (res.data.length) {
        const pkgs = res.data.map((p) => ({ id: p._id, name: p.nombre_paquete, price: p.precio_base }));
        setPackages(pkgs);
        // /cotizador?paquete=<id> preselecciona el paquete elegido en el catálogo
        const wanted = new URLSearchParams(window.location.search).get('paquete');
        setSelectedPkg(pkgs.find((p) => p.id === wanted) || pkgs[0]);
      }
    }).catch(() => {});
  }, []);

  const subtotal = selectedPkg.price + selectedMat.extra + selectedLen.extra + selectedEff.extra + selectedGem.extra;
  const anticipo = Math.round(subtotal * 0.5);

  const [bookError, setBookError] = useState('');

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // El precio real lo calcula el servidor con los IDs del catálogo; sin catálogo cargado no se puede reservar
    const isId = (v) => /^[0-9a-fA-F]{24}$/.test(String(v));
    if (![selectedPkg.id, selectedMat.id, selectedLen.id].every(isId)) {
      setBookError('El catálogo aún no está disponible. Intenta de nuevo en unos minutos.');
      return;
    }
    setBookError('');

    // Creamos el objeto del set personalizado que armó la clienta
    const customSet = {
      _id: `custom-${selectedPkg.id}-${selectedMat.id}-${selectedLen.id}`,
      name: `${selectedPkg.name} (${selectedMat.name}, ${selectedLen.name}, ${selectedEff.name}, ${selectedGem.name})`,
      price: subtotal,
      stock: 10,
      // Solo se mandan los IDs elegidos: el servidor calcula el total, el anticipo y guarda la cotización
      design: {
        packageId: selectedPkg.id,
        materialId: selectedMat.id,
        lengthId: selectedLen.id,
        ...(isId(selectedEff.id) ? { effectId: selectedEff.id } : {}),
        ...(isId(selectedGem.id) ? { gemId: selectedGem.id } : {}),
      },
      packageName: selectedPkg.name,
    };

    // Lo agregamos al carrito y mandamos directo a la pasarela de pago (/sale)
    addToCart(customSet);
    navigate('/sale');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" className="h-14 -my-2 w-auto object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-[#4A3D4A]">
          <Link to="/products" className="hover:text-[#7D6B7D] transition-colors">Paquetes</Link>
          <Link to="/cotizador" className="text-[#2C242C] font-medium border-b-2 border-[#7D6B7D] pb-1">Cotizador</Link>
          <Link to="/profile" className="hover:text-[#7D6B7D] transition-colors">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="https://www.facebook.com/nails.eve12/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="https://www.instagram.com/iam_nailseve/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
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
                onChange={(e) => setSelectedPkg(packages.find(p => p.id === e.target.value))}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
              >
                {packages.map(pkg => (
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
                {materials.map(mat => {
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
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" /></svg></span>}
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
                {lengths.map(len => {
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
                      {active && <span className="absolute top-2.5 right-2.5 text-xs text-[#7D6B7D]"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" /></svg></span>}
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
                {effects.map(eff => {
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
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" /></svg></span>}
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
                {gems.map(gem => {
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
                      {active && <span className="absolute top-3 right-3 text-xs text-[#7D6B7D]"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" /></svg></span>}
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
              <img src={iconEstrella} alt="" className="w-4 h-4 object-contain" />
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

            {bookError && <p className="text-red-500 text-xs mb-3">{bookError}</p>}

            <button
              onClick={handleBook}
              className="w-full bg-[#7D6B7D] hover:bg-[#6A596A] text-white font-medium py-3.5 rounded-xl transition-colors text-sm flex items-center justify-between px-6 shadow-sm"
            >
              <span>Agendar y Pagar</span>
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
          <img src={logo} alt="Nails Eve Designs" className="h-6 w-auto object-contain" />
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}