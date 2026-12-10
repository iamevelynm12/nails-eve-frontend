import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import iconCalendario from '../assets/icons/calendario.png';
import { Link } from 'react-router';
import { useAuth } from '../context/UseAuthContext';
import { getBookingsRequest, cancelBookingRequest } from '../api/bookings';
import { ToastContainer } from 'react-toastify';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = () =>
    getBookingsRequest()
      .then((res) => setBookings(res.data))
      .catch((err) => setError(err.response?.data?.message?.[0] || 'No se pudieron cargar tus citas'))
      .finally(() => setLoading(false));

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('¿Seguro que deseas cancelar esta cita?')) return;
    try {
      await cancelBookingRequest(id);
      toast.success('Cita cancelada');
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message?.[0] || 'No se pudo cancelar la cita');
    }
  };

  const statusStyle = {
    Pendiente: 'bg-amber-50 text-amber-700',
    Confirmada: 'bg-green-50 text-green-700',
    Completada: 'bg-[#F2EEF3] text-[#7D6B7D]',
    Cancelada: 'bg-red-50 text-red-600',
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
          <Link to="/cotizador" className="hover:text-[#7D6B7D] transition-colors">Cotizador</Link>
          <Link to="/profile" className="text-[#2C242C] font-medium border-b-2 border-[#7D6B7D] pb-1">Mis citas</Link>
          
          <div className="flex items-center gap-2 border-l border-r border-[#EFECEF] px-4">
            <a href="https://www.facebook.com/nails.eve12/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">FB</a>
            <a href="https://www.instagram.com/iam_nailseve/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-full border border-[#E4DFE4] flex items-center justify-center text-[10px] font-medium text-[#7D6B7D] hover:bg-[#F2EEF3]">IG</a>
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

        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-3 mb-4 rounded-xl text-xs">{error}</div>}

        {loading ? (
          <p className="text-sm text-[#7A6B7A]">Cargando tus citas...</p>
        ) : bookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((b) => (
              <div key={b._id} className="bg-white border border-[#EFECEF] rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-serif text-[#2C242C]">{b.packageName}</h2>
                    <p className="text-xs text-[#6E626E] mt-1">{b.details}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusStyle[b.status] || ''}`}>{b.status}</span>
                </div>
                <div className="mt-4 text-xs text-[#6E626E] space-y-1">
                  <p className="flex items-center gap-1.5"><img src={iconCalendario} alt="" className="w-4 h-4 object-contain" /> {b.date} · {b.time} h</p>
                  <p>Total: ${b.total} MXN · Anticipo: ${b.deposit} MXN ({b.method})</p>
                </div>
                {(b.status === 'Pendiente' || b.status === 'Confirmada') && (
                  <button onClick={() => handleCancel(b._id)} className="mt-4 text-xs text-red-600 underline">Cancelar cita</button>
                )}
              </div>
            ))}
          </div>
        ) : (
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
        )}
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