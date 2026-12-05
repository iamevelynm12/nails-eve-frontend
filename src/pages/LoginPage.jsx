import React, { useEffect } from 'react';
import logo from '../assets/logo.png';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/UseAuthContext';
import { Link, useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../schemas/loginSchema';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  const { signIn, isAuthenticated, user, errors: loginErrors } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/products');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const onSubmit = handleSubmit(async (data) => {
    await signIn(data);
  });

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      <header className="w-full bg-white border-b border-[#F0ECEF] px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" className="h-20 w-ah-20 -my-5 w-auto object-containuto object-contain" />
        </Link>
        <nav className="hidden md:flex items-center gap-10 text-sm text-[#4A3D4A]">
          <Link to="/products" className="hover:text-[#7D6B7D]">Paquetes</Link>
          <Link to="/cotizador" className="hover:text-[#7D6B7D]">Cotizador</Link>
          <Link to="/profile" className="hover:text-[#7D6B7D]">Mis citas</Link>
          <div className="flex items-center gap-2 ml-4">
            <span className="text-xs border border-[#E4DFE4] rounded-full px-2.5 py-0.5 text-[#7D6B7D]">FB</span>
            <span className="text-xs border border-[#E4DFE4] rounded-full px-2.5 py-0.5 text-[#7D6B7D]">IG</span>
          </div>
        </nav>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center p-8 lg:p-16 gap-16 max-w-[1300px] mx-auto w-full">
        <div className="w-full lg:w-7/12 bg-[#F2EEF3] border border-[#E5DFE5] p-16 rounded-3xl flex flex-col justify-between h-[520px] shadow-sm">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#7A6B7A] font-semibold">NAILS EVE DESIGNS · ESTUDIO DE UÑAS</span>
          </div>
          <div className="my-auto py-12 border border-dashed border-[#DCD3DD] rounded-2xl flex items-center justify-center text-center">
            <h2 className="text-5xl lg:text-6xl font-serif text-[#2C242C] leading-tight">
              Un momento <br />
              <span className="italic font-normal text-[#7A6B7A]">solo para ti.</span>
            </h2>
          </div>
          <div className="text-[11px] text-[#7A6B7A] tracking-wider uppercase font-medium">
            DISEÑA · COTIZA · RESERVA
          </div>
        </div>

        <div className="w-full lg:w-5/12 max-w-md bg-white border border-[#EFECEF] p-10 rounded-3xl shadow-sm">
          <div className="mb-8">
            <Link to="/products" className="text-xs text-[#7A6B7A] hover:underline flex items-center gap-1 mb-6 font-medium">
              ← Volver al catálogo
            </Link>
            <span className="text-[10px] uppercase tracking-widest text-[#7A6B7A] font-bold">TU CUENTA</span>
            <h1 className="text-3xl font-serif text-[#2C242C] font-normal mt-1 leading-tight">Bienvenida de nuevo.</h1>
            <p className="text-xs text-[#7A6B7A] mt-1.5">Inicia sesión para seguir creando tu próximo diseño.</p>
          </div>

          {loginErrors && loginErrors.map((error, i) => (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 mb-4 rounded-xl text-xs text-center" key={i}>
              {error}
            </div>
          ))}

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-2">Correo</label>
              <input 
                type="email" 
                {...register("email")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="tu@correo.com"
              />
              {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C242C] mb-2">Contraseña</label>
              <input 
                type="password" 
                {...register("password")}
                className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl focus:outline-none focus:border-[#7A6B7A] transition-colors text-sm placeholder:text-[#A89FA9]"
                placeholder="Tu contraseña" autoComplete="current-password"
              />
              {errors.password && <span className="text-red-500 text-xs mt-1 block">{errors.password.message}</span>}
            </div>

            <button 
              type="submit" 
              className="w-full bg-[#7D6B7D] hover:bg-[#6E5B6E] text-white font-medium py-3.5 rounded-xl transition-colors text-sm flex items-center justify-between px-6 shadow-sm mt-4 cursor-pointer"
            >
              <span>Iniciar sesión</span>
              <span>→</span>
            </button>
          </form>

          <div className="text-center mt-8">
            <p className="text-xs text-[#7A6B7A]">
              ¿Aún no tienes cuenta?{' '}
              <Link to="/register" className="text-[#2C242C] font-semibold hover:underline">
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>

      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 text-center text-xs text-[#7A6B7A]">
        © Nails Eve Designs · Experiencia demostrativa con datos locales
      </footer>
    </div>
  );
}