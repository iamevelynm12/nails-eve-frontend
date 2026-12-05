import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import { Link } from 'react-router';
import { useAuth } from '../context/UseAuthContext';
import { getPackagesRequest } from '../api/packages';

const DEFAULT_PACKAGES = [
  { id: '01', name: 'Manicura gel', desc: 'Esmaltado semipermanente con brillo duradero.', price: 280 },
  { id: '02', name: 'Gelish con diseño', desc: 'Arte sutil y acabado limpio para el día a día.', price: 380 },
  { id: '03', name: 'Acrílico clásico', desc: 'Estructura resistente y elegante a tu medida.', price: 520 },
  { id: '04', name: 'Soft gel', desc: 'Extensiones ligeras con acabado natural.', price: 480 },
  { id: '05', name: 'Diseño personalizado', desc: 'Un set pensado completamente para ti.', price: 650 },
  { id: '06', name: 'Uñas esculturales', desc: 'Forma, longitud y expresión a tu estilo.', price: 720 },
];

export default function ProductsPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [loadError, setLoadError] = useState('');

  // GET /api/packages: el catálogo lo administra el dueño del estudio desde el panel
  useEffect(() => {
    getPackagesRequest()
      .then((res) => {
        if (res.data.length > 0) {
          setPackages(res.data.map((p, i) => ({
            id: p._id,
            num: String(i + 1).padStart(2, '0'),
            name: p.nombre_paquete,
            desc: p.descripcion,
            price: p.precio_base,
            image: p.imagen_url,
          })));
        }
      })
      .catch(() => setLoadError('No se pudo cargar el catálogo en línea; mostrando el catálogo base.'));
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" className="h-14 -my-2 w-auto object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-[#4A3D4A]">
          <Link to="/products" className="text-[#2C242C] font-medium border-b-2 border-[#7D6B7D] pb-1">Paquetes</Link>
          <Link to="/cotizador" className="hover:text-[#7D6B7D] transition-colors">Cotizador</Link>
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
      <main className="flex-1 max-w-[1300px] mx-auto w-full px-8 lg:px-12 py-12">
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">CATÁLOGO DE SERVICIOS</span>
          <h1 className="text-4xl lg:text-5xl font-serif text-[#2C242C] mt-1 font-normal">
            Nuestros <span className="italic text-[#8C7A8C]">paquetes.</span>
          </h1>
          <p className="text-sm text-[#6E626E] mt-2">Selecciona una base para personalizarla y conocer tu cotización al instante.</p>
        </div>

        {/* Grid de Paquetes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loadError && <p className="col-span-full text-xs text-[#8C7A8C]">{loadError}</p>}
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white border border-[#EFECEF] rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-[#DCD3DD] transition-colors">
              <div>
                {/* Recuadro de Imagen */}
                <div className="bg-[#F4EFF5] border border-[#E6DFE7] rounded-xl p-4 mb-6">
                  {pkg.image ? (
                    <img src={pkg.image} alt={pkg.name} loading="lazy" className="w-full h-44 object-cover rounded-lg" />
                  ) : (
                  <div className="border border-dashed border-[#D3C7D4] rounded-lg h-44 p-3 flex flex-col justify-between">
                    <span className="text-[10px] font-semibold text-[#8C7A8C] tracking-widest">N° {pkg.num || pkg.id}</span>
                    <div className="flex flex-col items-center justify-center text-[#9E8B9E] my-auto">
                      <svg className="w-6 h-6 mb-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-[11px]">Imagen del servicio</span>
                    </div>
                    <div className="h-2"></div>
                  </div>
                
                  )}
                </div>

                {/* Textos */}
                <span className="text-[10px] uppercase tracking-widest text-[#8C7A8C] font-semibold">PAQUETE {pkg.num || pkg.id}</span>
                <h2 className="text-2xl font-serif text-[#2C242C] mt-1">{pkg.name}</h2>
                <p className="text-xs text-[#6E626E] mt-1.5 leading-relaxed">{pkg.desc}</p>
              </div>

              {/* Pie de Tarjeta */}
              <div className="mt-6 pt-4 border-t border-[#F4F1F4] flex items-end justify-between">
                <div>
                  <span className="block text-[10px] text-[#8C7A8C]">Desde</span>
                  <span className="text-base font-bold text-[#2C242C]">${pkg.price} MXN</span>
                </div>
                <Link 
                  to={`/cotizador?paquete=${pkg.id}`} 
                  className="text-xs font-semibold text-[#6E5B6E] hover:text-[#2C242C] flex items-center gap-1.5 transition-colors"
                >
                  <span>Cotizar</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6B7A] mt-12">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Nails Eve Designs" className="h-6 w-auto object-contain" />
          <span className="italic font-serif text-[#7A6B7A]">Diseños a tu medida, momentos para ti.</span>
        </div>
        <span>© Nails Eve Designs</span>
      </footer>
    </div>
  );
}