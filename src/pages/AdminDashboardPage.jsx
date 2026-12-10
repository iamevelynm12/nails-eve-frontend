import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import iconCitas from '../assets/icons/citas.png';
import iconPrecios from '../assets/icons/precios.png';
import iconPaquetes from '../assets/icons/paquetes.png';
import iconSalir from '../assets/icons/salir.png';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/UseAuthContext';
import { getBookingsRequest, updateBookingStatusRequest } from '../api/bookings';
import { getPaymentsRequest, updatePaymentStatusRequest } from '../api/payments';
import { getPackagesRequest, createPackageRequest, updatePackageRequest, deletePackageRequest } from '../api/packages';
import { validateReceiptFile } from '../schemas/bookingSchema';
import { getParametersRequest, createParameterRequest, deleteParameterRequest } from '../api/parameters';
import { z } from 'zod';
import { ToastContainer } from 'react-toastify';

// Validación del formulario de paquetes (el backend la valida de nuevo)
const packageFormSchema = z.object({
  nombre_paquete: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().trim().min(5, 'La descripción debe ser más detallada').max(500, 'Máximo 500 caracteres'),
  precio_base: z.number({ message: 'El precio debe ser un número' }).positive('El precio debe ser mayor a 0').max(100000, 'Precio fuera de rango'),
  duracion_minutos: z.number({ message: 'La duración debe ser un número' }).int('La duración debe ser entera').positive('La duración debe ser mayor a 0').max(600, 'Máximo 600 minutos'),
});

const CATEGORIAS = ['Material', 'Largo', 'Efecto', 'Pedreria', 'Art'];

// Validación del formulario "Agregar opción" (el backend la valida de nuevo)
const parameterFormSchema = z.object({
  categoria: z.enum(CATEGORIAS, { message: 'Selecciona una categoría' }),
  nombre_opcion: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100, 'Máximo 100 caracteres'),
  precio_adicional: z.number({ message: 'El precio debe ser un número' }).min(0, 'El precio no puede ser negativo').max(100000, 'Precio fuera de rango'),
});

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('citas');

  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [parameters, setParameters] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('todas');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ categoria: 'Material', nombre_opcion: '', precio_adicional: '' });
  const [formError, setFormError] = useState('');

  // Paquetes (catálogo)
  const [packages, setPackages] = useState([]);
  const emptyPkg = { nombre_paquete: '', descripcion: '', precio_base: '', duracion_minutos: '' };
  const [pkgForm, setPkgForm] = useState(emptyPkg);
  const [pkgImage, setPkgImage] = useState(null);
  const [editingPkg, setEditingPkg] = useState(null);
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [pkgError, setPkgError] = useState('');

  const apiMessage = (err, fallback) => err.response?.data?.message?.join(' · ') || fallback;

  const loadAll = async () => {
    try {
      const [b, p, c, k] = await Promise.all([getBookingsRequest(), getPaymentsRequest(), getParametersRequest(), getPackagesRequest()]);
      setPackages(k.data);
      setBookings(b.data);
      setPayments(p.data);
      setParameters(c.data);
    } catch (err) {
      toast.error(apiMessage(err, 'No se pudo cargar la información del panel'));
    }
  };
  useEffect(() => {
  loadAll();
  const timer = setInterval(loadAll, 20000); // se actualiza cada 20 segundos
  return () => clearInterval(timer);
}, []);

  const paymentOf = (bookingId) => payments.find((pay) => (pay.id_cita?._id || pay.id_cita) === bookingId);

  const changeBookingStatus = async (id, status) => {
    try { await updateBookingStatusRequest(id, status); await loadAll(); toast.success('Cita actualizada');}
    catch (err) { toast.error(apiMessage(err, 'No se pudo actualizar la cita')); }
  };
  const changePaymentStatus = async (id, estatus) => {
    try { await updatePaymentStatusRequest(id, estatus); await loadAll(); toast.success('Pago actualizado'); }
    catch (err) { toast.error(apiMessage(err, 'No se pudo actualizar el pago')); }
  };

  const filteredBookings = bookings.filter((b) =>
    (!filterDate || b.date === filterDate) &&
    (filterStatus === 'todas' || b.status.toLowerCase() === filterStatus)
  );
  const pendientes = bookings.filter((b) => b.status === 'Pendiente').length;

  const handleAddParameter = async (e) => {
    e.preventDefault();
    setFormError('');
    const parsed = parameterFormSchema.safeParse({ ...form, precio_adicional: Number(form.precio_adicional) });
    if (!parsed.success) { setFormError(parsed.error.issues[0].message); return; }
    try {
      await createParameterRequest(parsed.data);
      setForm({ categoria: 'Material', nombre_opcion: '', precio_adicional: '' });
      setShowForm(false);
      await loadAll();
    } catch (err) { setFormError(apiMessage(err, 'No se pudo guardar la opción')); }
  };
  const startEditPkg = (p) => {
    setEditingPkg(p._id);
    setPkgForm({ nombre_paquete: p.nombre_paquete, descripcion: p.descripcion, precio_base: String(p.precio_base), duracion_minutos: String(p.duracion_minutos) });
    setPkgImage(null);
    setPkgError('');
    setShowPkgForm(true);
  };
  const resetPkgForm = () => { setPkgForm(emptyPkg); setPkgImage(null); setEditingPkg(null); setShowPkgForm(false); setPkgError(''); };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setPkgError('');
    const parsed = packageFormSchema.safeParse({
      ...pkgForm, precio_base: Number(pkgForm.precio_base), duracion_minutos: Number(pkgForm.duracion_minutos),
    });
    if (!parsed.success) { setPkgError(parsed.error.issues[0].message); return; }
    // Imagen obligatoria al crear; opcional al editar. Se valida tipo y tamaño antes de subir.
    if (!editingPkg && !pkgImage) { toast.error('Selecciona una imagen del paquete'); return; }
    if (pkgImage) {
      const imgError = validateReceiptFile(pkgImage);
      if (imgError) { toast.error(imgError.replace('El comprobante', 'La imagen')); return; }
    }
    const fd = new FormData();
    Object.entries(parsed.data).forEach(([k, v]) => fd.append(k, v));
    if (pkgImage) fd.append('image', pkgImage);
    try {
      if (editingPkg) await updatePackageRequest(editingPkg, fd);
      else await createPackageRequest(fd);
      resetPkgForm();
      await loadAll();
      toast.success(editingPkg ? 'Paquete actualizado' : 'Paquete creado');
    } catch (err) { setPkgError(apiMessage(err, 'No se pudo guardar el paquete')); }
  };
  const handleDeletePackage = async (id) => {
    if (!window.confirm('¿Eliminar este paquete del catálogo?')) return;
    try { await deletePackageRequest(id); await loadAll(); toast.success('Paquete eliminado');}
    catch (err) { toast.error(apiMessage(err, 'No se pudo eliminar el paquete')); }
  };

  const handleDeleteParameter = async (id) => {
    if (!window.confirm('¿Eliminar esta opción del cotizador?')) return;
    try { await deleteParameterRequest(id); await loadAll(); toast.success('Opción eliminada');}
    catch (err) { toast.error(apiMessage(err, 'No se pudo eliminar la opción')); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex font-sans text-[#2C242C]">
      <aside className="w-72 bg-white border-r border-[#F0ECEF] flex flex-col justify-between p-6">
        <div>
          <Link to="/" className="flex items-center gap-3 mb-12">
            <img src={logo} alt="Nails Eve Designs" className="h-14 -my-2 w-auto object-contain" />
          </Link>

          <div className="text-[10px] uppercase tracking-widest text-[#8C7A8C] font-bold mb-4">
            PANEL DE CONTROL
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('citas')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === 'citas' 
                  ? 'bg-[#F2EEF3] text-[#2C242C]' 
                  : 'text-[#6E626E] hover:bg-[#FAF8F9]'
              }`}
            >
              <img src={iconCitas} alt="" className="w-5 h-5 object-contain" />
              <span>Citas</span>
            </button>

            <button
              onClick={() => setActiveTab('precios')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === 'precios' 
                  ? 'bg-[#F2EEF3] text-[#2C242C]' 
                  : 'text-[#6E626E] hover:bg-[#FAF8F9]'
              }`}
            >
              <img src={iconPrecios} alt="" className="w-5 h-5 object-contain" />
              <span>Precios</span>
            </button>

            <button
              onClick={() => setActiveTab('paquetes')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === 'paquetes' 
                  ? 'bg-[#F2EEF3] text-[#2C242C]' 
                  : 'text-[#6E626E] hover:bg-[#FAF8F9]'
              }`}
            >
              <img src={iconPaquetes} alt="" className="w-5 h-5 object-contain" />
              <span>Paquetes</span>
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-[#F0ECEF] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#EFE9F0] text-[#7D6B7D] flex items-center justify-center font-bold text-xs">
              {user?.username ? user.username.substring(0, 2).toUpperCase() : 'EV'}
            </div>
            <div>
              <span className="block text-xs font-semibold text-[#2C242C]">{user?.username || 'Admin Eve'}</span>
              <span className="block text-[10px] text-[#7A6B7A]">Administradora</span>
            </div>
          </div>
          <button onClick={handleLogout} className="text-xs text-[#7A6B7A] hover:text-red-600 transition-colors" title="Salir">
            <img src={iconSalir} alt="Salir" className="w-5 h-5 object-contain" />
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#F0ECEF] px-10 py-5 flex items-center justify-between">
          <div className="text-xs text-[#7A6B7A]">
            Panel administrativo <span className="mx-1">/</span> <span className="text-[#2C242C] capitalize font-medium">{activeTab}</span>
          </div>
          <Link to="/" className="text-xs text-[#2C242C] hover:text-[#7D6B7D] font-medium flex items-center gap-1 transition-colors">
            <span>Ver sitio</span>
            <span>→</span>
          </Link>
        </header>

        <main className="p-10 flex-1 overflow-y-auto">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 p-3 mb-6 rounded-xl text-xs">{error}</div>}
          {activeTab === 'citas' ? (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">GESTIÓN DE AGENDA</span>
                  <h1 className="text-4xl font-serif text-[#2C242C] mt-1">Citas</h1>
                  <p className="text-xs text-[#6E626E] mt-1">Consulta y administra las reservaciones del estudio.</p>
                </div>
                <div className="bg-[#EFE9F0] text-[#7D6B7D] px-3.5 py-1.5 rounded-full text-xs font-semibold">
                  {pendientes} pendientes
                </div>
              </div>

              <div className="bg-white border border-[#EFECEF] rounded-2xl p-4 mb-6 flex flex-wrap gap-4 items-center">
                <span className="text-xs text-[#7A6B7A] font-medium">Filtrar por</span>
                <input 
                  type="date" 
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="bg-white border border-[#DCD3DD] text-[#2C242C] px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-[#7D6B7D]" 
                />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white border border-[#DCD3DD] text-[#2C242C] px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-[#7D6B7D]">
                  <option value="todas">Todas</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="confirmada">Confirmada</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>

              <div className="bg-white border border-[#EFECEF] rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EFECEF] text-[#7A6B7A] font-medium">
                      <th className="p-4 pl-6">Cliente</th>
                      <th className="p-4">Fecha / Hora</th>
                      <th className="p-4">Servicio</th>
                      <th className="p-4">Anticipo</th>
                      <th className="p-4">Estatus</th>
                      <th className="p-4 pr-6 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F1F4]">
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-16 text-center text-[#8C7A8C]">
                          No hay citas con estos filtros.
                        </td>
                      </tr>
                    )}
                    {filteredBookings.map((b) => {
                      const pay = paymentOf(b._id);
                      return (
                        <tr key={b._id}>
                          <td className="p-4 pl-6 font-semibold text-[#2C242C]">{b.client}<span className="block font-normal text-[#7A6B7A]">{b.email}</span></td>
                          <td className="p-4 text-[#6E626E]">{b.date} · {b.time}</td>
                          <td className="p-4 text-[#6E626E]">{b.packageName}</td>
                          <td className="p-4 text-[#6E626E]">
                            ${b.deposit}
                            {pay && <span className="block text-[11px] text-[#8C7A8C]">Pago: {pay.estatus_pago}</span>}
                          </td>
                          <td className="p-4"><span className="bg-[#F2EEF3] text-[#7D6B7D] px-2.5 py-1 rounded-full text-[11px] font-medium">{b.status}</span></td>
                          <td className="p-4 pr-6 text-right space-x-2">
                            {pay?.comprobante_url && (
                              <a href={pay.comprobante_url} target="_blank" rel="noopener noreferrer" className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9] inline-block">Ver pago</a>
                            )}
                            {pay && pay.estatus_pago === 'Pendiente' && (
                              <>
                                <button onClick={() => changePaymentStatus(pay._id, 'Verificado')} className="bg-[#7D6B7D] text-white px-3 py-1.5 rounded-lg hover:bg-[#6A596A]">Verificar pago</button>
                                <button onClick={() => changePaymentStatus(pay._id, 'Rechazado')} className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Rechazar</button>
                              </>
                            )}
                            {b.status === 'Pendiente' && (!pay || pay.estatus_pago !== 'Pendiente') && (
                              <button onClick={() => changeBookingStatus(b._id, 'Confirmada')} className="bg-[#7D6B7D] text-white px-3 py-1.5 rounded-lg hover:bg-[#6A596A]">Confirmar</button>
                            )}
                            {b.status === 'Confirmada' && (
                              <button onClick={() => changeBookingStatus(b._id, 'Completada')} className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9]">Completar</button>
                            )}
                            {(b.status === 'Pendiente' || b.status === 'Confirmada') && (
                              <button onClick={() => changeBookingStatus(b._id, 'Cancelada')} className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Cancelar</button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 text-[11px] text-[#7A6B7A]">
                Mostrando {filteredBookings.length} de {bookings.length} citas
              </div>
            </div>
          ) : activeTab === 'paquetes' ? (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">CATÁLOGO</span>
                  <h1 className="text-4xl font-serif text-[#2C242C] mt-1">Paquetes</h1>
                  <p className="text-xs text-[#6E626E] mt-1">Servicios que se muestran en el catálogo y en el cotizador.</p>
                </div>
                <button onClick={() => { resetPkgForm(); setShowPkgForm(true); }} className="bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-4 py-2.5 rounded-xl text-xs font-medium transition-colors shadow-sm">
                  + Agregar paquete
                </button>
              </div>

              {showPkgForm && (
                <form onSubmit={handleSavePackage} className="bg-white border border-[#EFECEF] rounded-2xl p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Nombre del paquete</label>
                    <input value={pkgForm.nombre_paquete} maxLength={100} onChange={(e) => setPkgForm({ ...pkgForm, nombre_paquete: e.target.value })} className="w-full border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Imagen {editingPkg && '(opcional: si no eliges, se conserva la actual)'}</label>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPkgImage(e.target.files?.[0] || null)} className="w-full text-xs text-[#6E626E]" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-[#6E626E] mb-1">Descripción</label>
                    <textarea value={pkgForm.descripcion} maxLength={500} rows={2} onChange={(e) => setPkgForm({ ...pkgForm, descripcion: e.target.value })} className="w-full border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Precio base ($MXN)</label>
                    <input type="number" min="1" step="1" value={pkgForm.precio_base} onChange={(e) => setPkgForm({ ...pkgForm, precio_base: e.target.value })} className="w-full border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Duración (minutos)</label>
                    <input type="number" min="1" step="1" value={pkgForm.duracion_minutos} onChange={(e) => setPkgForm({ ...pkgForm, duracion_minutos: e.target.value })} className="w-full border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs" />
                  </div>
                  <div className="md:col-span-2 flex items-center gap-3">
                    <button type="submit" className="bg-[#7D6B7D] text-white px-4 py-2 rounded-xl text-xs">{editingPkg ? 'Guardar cambios' : 'Crear paquete'}</button>
                    <button type="button" onClick={resetPkgForm} className="border border-[#DCD3DD] px-4 py-2 rounded-xl text-xs text-[#2C242C]">Cancelar</button>
                    {pkgError && <p className="text-red-500 text-xs">{pkgError}</p>}
                  </div>
                </form>
              )}

              <div className="bg-white border border-[#EFECEF] rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F4F1F4] text-[#7A6B7A]">
                      <th className="p-4 pl-6 font-medium">Imagen</th>
                      <th className="p-4 font-medium">Paquete</th>
                      <th className="p-4 font-medium">Precio base</th>
                      <th className="p-4 font-medium">Duración</th>
                      <th className="p-4 pr-6 font-medium text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F1F4]">
                    {packages.length === 0 && (
                      <tr><td colSpan="5" className="p-10 text-center text-[#8C7A8C]">Aún no hay paquetes. Usa "+ Agregar paquete".</td></tr>
                    )}
                    {packages.map((p) => (
                      <tr key={p._id}>
                        <td className="p-4 pl-6">
                          {p.imagen_url
                            ? <img src={p.imagen_url} alt={p.nombre_paquete} className="w-12 h-12 rounded-lg object-cover" />
                            : <div className="w-12 h-12 rounded-lg bg-[#F2EEF3]" />}
                        </td>
                        <td className="p-4 font-semibold text-[#2C242C]">{p.nombre_paquete}<span className="block font-normal text-[#7A6B7A]">{p.descripcion}</span></td>
                        <td className="p-4 text-[#6E626E]">${p.precio_base} MXN</td>
                        <td className="p-4 text-[#6E626E]">{p.duracion_minutos} min</td>
                        <td className="p-4 pr-6 text-right space-x-2">
                          <button onClick={() => startEditPkg(p)} className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9]">Editar</button>
                          <button onClick={() => handleDeletePackage(p._id)} className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">PERSONALIZACIÓN DEL SERVICIO</span>
                  <h1 className="text-4xl font-serif text-[#2C242C] mt-1">Configuración de precios</h1>
                  <p className="text-xs text-[#6E626E] mt-1">Administra las opciones disponibles en el cotizador.</p>
                </div>
                <button onClick={() => setShowForm(!showForm)} className="bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-4 py-2.5 rounded-xl text-xs font-medium transition-colors shadow-sm flex items-center gap-2">
                  <span>+ Agregar opción</span>
                </button>
              </div>

              {showForm && (
                <form onSubmit={handleAddParameter} className="bg-white border border-[#EFECEF] rounded-2xl p-6 mb-6 flex flex-wrap gap-4 items-end">
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Categoría</label>
                    <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs">
                      {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Opción</label>
                    <input value={form.nombre_opcion} maxLength={100} onChange={(e) => setForm({ ...form, nombre_opcion: e.target.value })} className="border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs" placeholder="Ej. Ojo de gato" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E626E] mb-1">Precio adicional ($MXN)</label>
                    <input type="number" min="0" step="1" value={form.precio_adicional} onChange={(e) => setForm({ ...form, precio_adicional: e.target.value })} className="border border-[#DCD3DD] px-3 py-2 rounded-xl text-xs w-32" />
                  </div>
                  <button type="submit" className="bg-[#7D6B7D] text-white px-4 py-2 rounded-xl text-xs">Guardar</button>
                  {formError && <p className="w-full text-red-500 text-xs">{formError}</p>}
                </form>
              )}

              <div className="bg-[#F2EEF3] border border-[#E4DFE4] p-4 rounded-xl text-xs text-[#7A6B7A] mb-6 flex items-center gap-3">
                <span>ℹ️</span>
                <span>Los precios adicionales se suman al precio base del paquete seleccionado. Los cambios se reflejan al instante en el cotizador.</span>
              </div>

              <div className="bg-white border border-[#EFECEF] rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EFECEF] text-[#7A6B7A] font-medium">
                      <th className="p-4 pl-6">Categoría</th>
                      <th className="p-4">Opción</th>
                      <th className="p-4">Precio adicional ($MXN)</th>
                      <th className="p-4 pr-6 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F1F4]">
                    {parameters.length === 0 && (
                      <tr><td colSpan="4" className="p-10 text-center text-[#8C7A8C]">Aún no hay opciones registradas. Usa "+ Agregar opción".</td></tr>
                    )}
                    {parameters.map((p) => (
                      <tr key={p._id}>
                        <td className="p-4 pl-6"><span className="bg-[#F2EEF3] text-[#7D6B7D] px-2.5 py-1 rounded-md text-[11px] font-medium">{p.categoria}</span></td>
                        <td className="p-4 font-semibold text-[#2C242C]">{p.nombre_opcion}</td>
                        <td className="p-4 text-[#6E626E]">{p.precio_adicional === 0 ? 'Incluido' : `+$${p.precio_adicional} MXN`}</td>
                        <td className="p-4 pr-6 text-right space-x-2">
                          <button onClick={() => handleDeleteParameter(p._id)} className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}