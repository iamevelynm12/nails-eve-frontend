import React from 'react';
import logo from '../assets/logo.png';
import { Link, useNavigate } from 'react-router';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/UseAuthContext';

export function CartPage() {
  const { cart, incProduct, decProduct, removeProduct, clearCart, calculateSubtotal, calculateTotal } = useProducts();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
        {/* Navbar */}
        <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="Nails Eve Designs" className="" />
          </Link>
          <nav className="flex items-center gap-8 text-sm text-[#4A3D4A]">
            <Link to="/products" className="hover:text-[#7D6B7D]">Paquetes</Link>
            <Link to="/cotizador" className="hover:text-[#7D6B7D]">Cotizador</Link>
            <Link to="/profile" className="hover:text-[#7D6B7D]">Mis citas</Link>
          </nav>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <h2 className="text-3xl font-serif text-[#2C242C] mb-3">Tu carrito está vacío</h2>
          <p className="text-sm text-[#7A6B7A] mb-8">Aún no has seleccionado ningún diseño en el cotizador.</p>
          <Link
            to="/cotizador"
            className="bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-8 py-3.5 rounded-xl font-medium transition-colors text-sm shadow-sm"
          >
            Ir al Cotizador
          </Link>
        </div>

        <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 text-xs text-[#7A6B7A] text-center">
          © Nails Eve Designs
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" className="h-14 -my-2 w-auto object-contain" />
        </Link>
        <nav className="flex items-center gap-8 text-sm text-[#4A3D4A]">
          <Link to="/products" className="hover:text-[#7D6B7D]">Paquetes</Link>
          <Link to="/cotizador" className="hover:text-[#7D6B7D]">Cotizador</Link>
          <Link to="/profile" className="hover:text-[#7D6B7D]">Mis citas</Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1300px] mx-auto w-full px-8 lg:px-12 py-10">
        <div className="flex items-center justify-between mb-8">
          <Link to="/cotizador" className="text-xs text-[#7A6B7A] hover:underline font-medium flex items-center gap-1.5">
            ← Volver al cotizador
          </Link>
          <button
            onClick={clearCart}
            className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
          >
            Vaciar carrito
          </button>
        </div>

        <h1 className="text-4xl font-serif text-[#2C242C] mb-8">Tu selección</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Lista de Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => {
              const itemId = item._id || item.id;
              return (
                <div key={itemId} className="flex items-center justify-between bg-white border border-[#EFECEF] p-6 rounded-2xl shadow-sm">
                  <div>
                    <h3 className="font-serif text-lg text-[#2C242C]">{item.name}</h3>
                    <p className="text-sm font-semibold text-[#7D6B7D] mt-1">${item.price} MXN</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center border border-[#DCD3DD] rounded-xl overflow-hidden">
                      <button
                        onClick={() => decProduct(itemId)}
                        className="px-3 py-1.5 bg-[#FAF8F9] hover:bg-[#EFE9F0] text-[#2C242C] transition-colors text-sm font-medium"
                      >
                        -
                      </button>
                      <span className="px-4 text-sm font-semibold text-[#2C242C]">{item.toSell}</span>
                      <button
                        onClick={() => incProduct(itemId)}
                        className="px-3 py-1.5 bg-[#FAF8F9] hover:bg-[#EFE9F0] text-[#2C242C] transition-colors text-sm font-medium"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeProduct(itemId)}
                      className="text-xs text-[#7A6B7A] hover:text-red-500 transition-colors font-medium"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Resumen Lateral */}
          <div className="bg-[#F4EFF5] border border-[#E4DCE5] rounded-2xl p-8 shadow-sm space-y-6 lg:sticky lg:top-8">
            <h3 className="text-xl font-serif text-[#2C242C] border-b border-[#E4DCE5] pb-4">Resumen de orden</h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-[#6E626E]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2C242C]">${calculateSubtotal.toFixed(2)} MXN</span>
              </div>
              <div className="flex justify-between text-[#6E626E] text-sm pt-2 border-t border-[#E4DCE5]">
                <span className="font-bold text-[#2C242C]">Total</span>
                <span className="font-bold text-[#7D6B7D]">${calculateTotal.toFixed(2)} MXN</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/sale')}
              className="w-full bg-[#7D6B7D] hover:bg-[#6A596A] text-white py-3.5 rounded-xl font-medium transition-colors text-sm shadow-sm flex items-center justify-between px-6"
            >
              <span>Continuar al pago</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 text-xs text-[#7A6B7A] text-center mt-16">
        © Nails Eve Designs
      </footer>
    </div>
  );
}