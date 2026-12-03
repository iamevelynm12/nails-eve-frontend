import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/UseAuthContext';
import { Link, useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../schemas/registerSchema';

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema)
  });
  const { signUp, isAuthenticated, errors: registerErrors } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/products');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = handleSubmit(async (values) => {
    await signUp(values);
  });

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

          <Link 
            to="/login" 
            className="border border-[#2C242C] text-[#2C242C] hover:bg-[#2C242C] hover:text-white px-5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
          >
            <span>Iniciar sesión</span>
            <span>→</span>
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center p-8 lg:p-16 gap-16 max-w-[1300px] mx-auto w-full">
        {/* Columna Izquierda Editorial */}
        <div className="w-full lg:w-7/12 bg-[#F2EEF3] border border-[#E5DFE5] p-16 rounded-3xl flex flex-col justify-between h-[560px] shadow-sm">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#7A6B7A] font-semibold">NAILS EVE DESIGNS · ESTUDIO DE UÑAS</span>
          </div>
          <div className="my-auto py-12 border border-dashed border-[#DCD3DD] rounded-2xl flex items-center justify-center text-center px-6">
            <h2 className="text-5xl lg:text-6xl font-serif text-[#2C242C] leading-tight">
              Tu espacio <br />
              <span className="italic font-normal text-[#7A6B7A]">comienza aquí.</span>
            </h2>
          </div>
          <div className="text-[11px] text-[#7A6B7A] tracking-wider uppercase font-medium">
            DISEÑA · COTIZA · RESERVA
          </div>
        </div>

        {/* Columna Derecha Formulario */}
        <div className="w-full lg:w-5/12 max-w-md bg-white border border-[#EFECEF] p-10 rounded-3xl shadow-sm">
          <div className="mb-6">
            <Link to="/" className="text-xs text-[#7A6B7A] hover:underline flex items-center gap-1 mb-5 font-medium">
              ← Volver al catálogo
            </Link>
            <span className="text-[10px] uppercase tracking-widest text-[#7A6B7A] font-bold">NUEVA CUENTA</span>
            <h1 className="text-3xl font-serif text-[#2C242C] font-normal mt-1 leading-tight">Crea tu cuenta.</h1>
            <p className="text-xs text-[#7A6B7A] mt-1.5">Regístrate para personalizar y agendar tu próximo set.</p>
          </div>

          {registerErrors && registerErrors.map((error, i) => (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 mb-4 rounded-xl text-xs text-center" key={i}>
              {error}
            </div>
          ))}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-1.5">Usuario</label>
              <input 
                type="text" 
                {...register("username")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="Tu nombre o usuario"
              />
              {errors.username && <span className="text-red-500 text-xs mt-1 block">{errors.username.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-1.5">Correo</label>
              <input 
                type="email" 
                {...register("email")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="tu@correo.com"
              />
              {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-1.5">Contraseña</label>
              <input 
                type="password" 
                {...register("password")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="Mínimo 6 caracteres"
              />
              {errors.password && <span className="text-red-500 text-xs mt-1 block">{errors.password.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-1.5">Confirmar contraseña</label>
              <input 
                type="password" 
                {...register("confirm")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="Repite tu contraseña"
              />
              {errors.confirm && <span className="text-red-500 text-xs mt-1 block">{errors.confirm.message}</span>}
            </div>

            <button 
              type="submit" 
              className="w-full bg-[#7D6B7D] hover:bg-[#6E5B6E] text-white font-medium py-3.5 rounded-xl transition-colors text-sm flex items-center justify-between px-6 shadow-sm mt-3"
            >
              <span>Registrarme</span>
              <span>→</span>
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-xs text-[#7A6B7A]">
              ¿Ya tienes una cuenta?{' '}
              <Link to="/login" className="text-[#2C242C] font-semibold hover:underline">
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </div>
      </div>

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