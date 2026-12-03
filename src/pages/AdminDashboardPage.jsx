import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/UseAuthContext';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('citas');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex font-sans text-[#2C242C]">
      <aside className="w-72 bg-white border-r border-[#F0ECEF] flex flex-col justify-between p-6">
        <div>
          <Link to="/" className="flex items-center gap-3 mb-12">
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
              <span>📅</span>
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
              <span>💎</span>
              <span>Precios</span>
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
              <span className="block text-[10px] text-[#7A6B7A]">Panel demostrativo</span>
            </div>
          </div>
          <button onClick={handleLogout} className="text-xs text-[#7A6B7A] hover:text-red-600 transition-colors" title="Salir">
            ⎋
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
          {activeTab === 'citas' ? (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#7D6B7D] font-semibold">GESTIÓN DE AGENDA</span>
                  <h1 className="text-4xl font-serif text-[#2C242C] mt-1">Citas</h1>
                  <p className="text-xs text-[#6E626E] mt-1">Consulta y administra las reservaciones del estudio.</p>
                </div>
                <div className="bg-[#EFE9F0] text-[#7D6B7D] px-3.5 py-1.5 rounded-full text-xs font-semibold">
                  0 pendientes
                </div>
              </div>

              <div className="bg-white border border-[#EFECEF] rounded-2xl p-4 mb-6 flex flex-wrap gap-4 items-center">
                <span className="text-xs text-[#7A6B7A] font-medium">Filtrar por</span>
                <input 
                  type="date" 
                  className="bg-white border border-[#DCD3DD] text-[#2C242C] px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-[#7D6B7D]" 
                />
                <select className="bg-white border border-[#DCD3DD] text-[#2C242C] px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-[#7D6B7D]">
                  <option value="todas">Todas</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="confirmada">Confirmada</option>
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
                  <tbody>
                    <tr>
                      <td colSpan="6" className="p-16 text-center text-[#8C7A8C]">
                        No hay citas con estos filtros.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 text-[11px] text-[#7A6B7A]">
                Mostrando 0 de 0 citas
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
                <button className="bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-4 py-2.5 rounded-xl text-xs font-medium transition-colors shadow-sm flex items-center gap-2">
                  <span>+ Agregar opción</span>
                </button>
              </div>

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
                    <tr>
                      <td className="p-4 pl-6"><span className="bg-[#F2EEF3] text-[#7D6B7D] px-2.5 py-1 rounded-md text-[11px] font-medium">Material</span></td>
                      <td className="p-4 font-semibold text-[#2C242C]">Acrílico</td>
                      <td className="p-4 text-[#6E626E]">Incluido</td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9]">Editar</button>
                        <button className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Eliminar</button>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 pl-6"><span className="bg-[#F2EEF3] text-[#7D6B7D] px-2.5 py-1 rounded-md text-[11px] font-medium">Material</span></td>
                      <td className="p-4 font-semibold text-[#2C242C]">Gel</td>
                      <td className="p-4 text-[#6E626E]">+$60 MXN</td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9]">Editar</button>
                        <button className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Eliminar</button>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 pl-6"><span className="bg-[#F2EEF3] text-[#7D6B7D] px-2.5 py-1 rounded-md text-[11px] font-medium">Material</span></td>
                      <td className="p-4 font-semibold text-[#2C242C]">Soft gel</td>
                      <td className="p-4 text-[#6E626E]">+$80 MXN</td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button className="border border-[#DCD3DD] px-3 py-1.5 rounded-lg text-[#2C242C] hover:bg-[#FAF8F9]">Editar</button>
                        <button className="border border-red-200 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50">Eliminar</button>
                      </td>
                    </tr>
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