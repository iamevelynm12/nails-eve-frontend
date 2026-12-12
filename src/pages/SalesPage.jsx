import React, { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import iconEstrella from '../assets/icons/estrella.png';
import { useNavigate, Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentSchema } from '../schemas/paymentSchema';
import { useProducts } from '../context/ProductContext';
import { bookingSchema, validateReceiptFile } from '../schemas/bookingSchema';
import { createBookingRequest, getAvailabilityRequest } from '../api/bookings';
import { previewPriceRequest } from '../api/quotes';
import { createPaymentRequest, uploadReceiptRequest, getPaymentInfoRequest } from '../api/payments';
import { ToastContainer } from 'react-toastify';
import { toast } from 'react-toastify';

// El formulario usa los valores del diseño; el backend usa estos nombres
// El pago con tarjeta necesita una pasarela de pago (Mercado Pago, Stripe, etc.) ligada a la cuenta
// bancaria del negocio. Sin pasarela, el dinero no llegaría a ningún lado, por eso está apagado.
// Cuando se integre la pasarela, cambiar a true.
const CARD_PAYMENTS_ENABLED = false;

const METHOD_MAP = { card: 'Tarjeta', cash: 'Efectivo', transfer: 'SPEI' };
const todayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function SalesPage() {
  const { cart, calculateSubtotal, calculateTotal, clearCart } = useProducts();
  const navigate = useNavigate();
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [slots, setSlots] = useState([]);
  const [receiptFile, setReceiptFile] = useState(null);
  const [payFull, setPayFull] = useState(false);
  const [apiError, setApiError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverPrice, setServerPrice] = useState(null);
  const [bankInfo, setBankInfo] = useState(null);
  const [bankError, setBankError] = useState('');

  // El precio oficial lo calcula el servidor (el del cotizador es solo una estimación)
  useEffect(() => {
    if (!cart[0]?.design) return;
    previewPriceRequest(cart[0].design)
      .then((res) => setServerPrice(res.data))
      .catch((err) => setApiError(err.response?.data?.message?.[0] || 'No se pudo calcular el precio'));
  }, [cart]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentMethod: CARD_PAYMENTS_ENABLED ? 'card' : 'transfer',
    },
  });

  const selectedPaymentMethod = watch('paymentMethod');

  // Datos bancarios: se piden al servidor solo cuando la clienta elige "transferencia"
  useEffect(() => {
    if (selectedPaymentMethod !== 'transfer' || bankInfo) return;
    getPaymentInfoRequest()
      .then((res) => setBankInfo(res.data))
      .catch((err) => setBankError(err.response?.data?.message?.[0] || 'No se pudieron cargar los datos bancarios'));
  }, [selectedPaymentMethod, bankInfo]);

  // GET /api/bookings/availability?date=...  -> horarios libres del día elegido
  useEffect(() => {
    setTime('');
    setSlots([]);
    if (!date) return;
    getAvailabilityRequest(date)
      .then((res) => setSlots(res.data.available))
      .catch((err) => setApiError(err.response?.data?.message?.[0] || 'No se pudo consultar la disponibilidad'));
  }, [date]);

  const onSubmit = async (data) => {
    setApiError('');
    const errs = {};

    // 1) Validación de fecha/hora y comprobante en el navegador (el backend vuelve a validar todo)
    const parsed = bookingSchema.safeParse({ date, time });
    if (!parsed.success) {
      parsed.error.issues.forEach((i) => { errs[i.path[0]] = i.message; });
    }
    if (data.paymentMethod === 'transfer') {
      const receiptError = validateReceiptFile(receiptFile);
      if (receiptError) errs.receipt = receiptError;
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const item = cart[0];
    if (!item?.design) {
      setApiError('Tu set no está completo. Vuelve al cotizador y arma tu diseño.');
      return;
    }
    const metodo = METHOD_MAP[data.paymentMethod];

    setSubmitting(true);
    try {
      // 2) Si es transferencia, primero se sube el comprobante (POST /payments/receipt)
      let receiptUrl;
      if (data.paymentMethod === 'transfer') {
        const up = await uploadReceiptRequest(receiptFile);
        receiptUrl = up.data.url;
      }

      // 3) Se crea la cita (POST /bookings). El backend rechaza horarios ocupados (409)
      const booking = await createBookingRequest({
        date, time,
        ...item.design,
        payFull,
        method: metodo,
        ...(receiptUrl ? { receipt: receiptUrl } : {}),
      });
      const idCita = booking.data._id;

      // 4) La cotización y el total los guarda el servidor junto con la cita

      // 5) Se registra el pago por el anticipo que calculó el servidor (POST /payments). Los datos de la tarjeta NUNCA se envían.
      await createPaymentRequest({
        id_cita: idCita,
        monto_abonado: booking.data.deposit,
        metodo_pago: metodo,
        ...(receiptUrl ? { comprobante_url: receiptUrl } : {}),
      });

      toast.success('¡Cita agendada! Tu pago quedó pendiente de revisión');
      setOrderCompleted(true);
      clearCart();
    } catch (err) {
      setApiError(err.response?.data?.message?.join(' · ') || 'No se pudo completar la reservación. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderCompleted) {
    return (
      <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
        <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
           <img src={logo} alt="Nails Eve Designs" style={{ height: '48px', width: 'auto', maxWidth: '100%' }} className="object-contain" />
          </Link>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-lg mx-auto">
          <img src={iconEstrella} alt="" className="w-10 h-10 object-contain mb-4" />
          <h2 className="text-4xl font-serif text-[#2C242C] mb-3">¡Cita reservada con éxito!</h2>
          <p className="text-sm text-[#7A6B7A] mb-8 leading-relaxed">
            Tu pago y cita en Nails Eve han sido registrados correctamente. Te esperamos el día seleccionado. Puedes consultar el estatus en tu perfil.
          </p>
          <button
            onClick={() => navigate('/cotizador')}
            className="bg-[#7D6B7D] hover:bg-[#6A596A] text-white px-8 py-3.5 rounded-xl font-medium transition-colors text-sm shadow-sm"
          >
            Volver al Cotizador
          </button>
        </div>

        <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 text-xs text-[#7A6B7A] text-center">
          © Nails Eve Designs
        </footer>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C] p-12 text-center">
        <div></div>
        <div>
          <h2 className="text-2xl font-serif text-[#2C242C] mb-4">No hay diseños en proceso de pago</h2>
          <Link to="/cotizador" className="text-xs text-[#7D6B7D] underline font-medium">
            Ir al cotizador
          </Link>
        </div>
        <div></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F9] flex flex-col justify-between font-sans text-[#2C242C]">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-[#F0ECEF] px-8 lg:px-12 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Nails Eve Designs" style={{ height: '48px', width: 'auto', maxWidth: '100%' }} className="object-contain" />
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1300px] mx-auto w-full px-8 lg:px-12 py-10">
        <Link to="/cotizador" className="text-xs text-[#7A6B7A] hover:underline font-medium flex items-center gap-1.5 mb-6">
          ← Volver al cotizador
        </Link>

        <h1 className="text-4xl font-serif text-[#2C242C] mb-8">Finalizar Reserva y Pago</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Formulario de Pago */}
          <form onSubmit={handleSubmit(onSubmit)} className="bg-white border border-[#EFECEF] rounded-2xl p-8 shadow-sm space-y-6">
            {apiError && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-xs">{apiError}</div>
            )}

            <h2 className="text-xl font-serif text-[#2C242C] border-b border-[#F4F1F4] pb-4">Fecha y horario</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6E626E] mb-1">Fecha de tu cita</label>
                <input
                  type="date"
                  min={todayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
                />
                {fieldErrors.date && <p className="text-red-500 text-xs mt-1">{fieldErrors.date}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E626E] mb-1">Horarios disponibles</label>
                <div className="flex flex-wrap gap-2">
                  {!date && <span className="text-xs text-[#8C7A8C]">Elige primero una fecha.</span>}
                  {date && slots.length === 0 && <span className="text-xs text-[#8C7A8C]">No hay horarios disponibles ese día.</span>}
                  {slots.map((h) => (
                    <button
                      type="button"
                      key={h}
                      onClick={() => setTime(h)}
                      className={`px-3 py-2 rounded-lg text-xs border transition-colors ${
                        time === h ? 'bg-[#7D6B7D] text-white border-[#7D6B7D]' : 'border-[#DCD3DD] text-[#2C242C] hover:border-[#7D6B7D]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
                {fieldErrors.time && <p className="text-red-500 text-xs mt-1">{fieldErrors.time}</p>}
              </div>
              <label className="flex items-center gap-2 text-xs text-[#6E626E]">
                <input type="checkbox" checked={payFull} onChange={(e) => setPayFull(e.target.checked)} />
                Pagar el total ahora (si no, se paga el 50% de anticipo)
              </label>
            </div>

            <h2 className="text-xl font-serif text-[#2C242C] border-b border-[#F4F1F4] pb-4">Método de pago</h2>

            <div className="space-y-3">
              {CARD_PAYMENTS_ENABLED && (
              <label className="flex items-center gap-3 p-4 border border-[#E6DFE7] rounded-xl cursor-pointer hover:border-[#7D6B7D] transition-colors">
                <input type="radio" value="card" {...register('paymentMethod')} className="text-[#7D6B7D] focus:ring-[#7D6B7D]" />
                <span className="text-sm font-medium text-[#2C242C]">Tarjeta de Crédito / Débito</span>
              </label>
              )}

              <label className="flex items-center gap-3 p-4 border border-[#E6DFE7] rounded-xl cursor-pointer hover:border-[#7D6B7D] transition-colors">
                <input type="radio" value="cash" {...register('paymentMethod')} className="text-[#7D6B7D] focus:ring-[#7D6B7D]" />
                <span className="text-sm font-medium text-[#2C242C]">Efectivo en salón (Anticipo)</span>
              </label>

              <label className="flex items-center gap-3 p-4 border border-[#E6DFE7] rounded-xl cursor-pointer hover:border-[#7D6B7D] transition-colors">
                <input type="radio" value="transfer" {...register('paymentMethod')} className="text-[#7D6B7D] focus:ring-[#7D6B7D]" />
                <span className="text-sm font-medium text-[#2C242C]">Transferencia Bancaria</span>
              </label>
            </div>

            {errors.paymentMethod && <p className="text-red-500 text-xs">{errors.paymentMethod.message}</p>}

            {/* Datos de tarjeta condicionales */}
            {CARD_PAYMENTS_ENABLED && selectedPaymentMethod === 'card' && (
              <div className="space-y-4 pt-4 border-t border-[#F4F1F4]">
                <div>
                  <label className="block text-xs font-medium text-[#6E626E] mb-1">Nombre del titular</label>
                  <input
                    type="text"
                    {...register('cardName')}
                    className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
                    placeholder="Como aparece en la tarjeta"
                  />
                  {errors.cardName && <p className="text-red-500 text-xs mt-1">{errors.cardName.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E626E] mb-1">Número de tarjeta</label>
                  <input
                    type="text"
                    {...register('cardNumber')}
                    className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
                    placeholder="XXXX XXXX XXXX XXXX"
                    maxLength={19}
                  />
                  {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#6E626E] mb-1">Expiración (MM/AA)</label>
                    <input
                      type="text"
                      {...register('expirationDate')}
                      className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
                      placeholder="MM/AA"
                      maxLength={5}
                    />
                    {errors.expirationDate && <p className="text-red-500 text-xs mt-1">{errors.expirationDate.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#6E626E] mb-1">CVV</label>
                    <input
                      type="password"
                      {...register('cvv')}
                      className="w-full bg-white border border-[#DCD3DD] text-[#2C242C] px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-[#7D6B7D]"
                      placeholder="123"
                      maxLength={4}
                    />
                    {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv.message}</p>}
                  </div>
                </div>
              </div>
            )}

            {selectedPaymentMethod === 'transfer' && (
              <div className="pt-4 border-t border-[#F4F1F4]">
                {bankError && <p className="text-red-500 text-xs mb-3">{bankError}</p>}
                {bankInfo && (
                  <div className="bg-[#F2EEF3] border border-[#E4DFE4] rounded-xl p-4 mb-4 text-xs text-[#2C242C] space-y-1">
                    <p className="font-semibold">Datos para tu transferencia (SPEI)</p>
                    <p>Banco: {bankInfo.banco}</p>
                    <p>Titular: {bankInfo.titular}</p>
                    <p>CLABE: <span className="font-mono tracking-wider select-all">{bankInfo.clabe}</span></p>
                    <p className="text-[#7A6B7A]">Concepto: Nails Eve + tu nombre. Después adjunta aquí tu comprobante.</p>
                  </div>
                )}
                <label className="block text-xs font-medium text-[#6E626E] mb-1">Comprobante de transferencia (JPG, PNG o WEBP, máx. 5 MB)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-[#6E626E]"
                />
                {fieldErrors.receipt && <p className="text-red-500 text-xs mt-1">{fieldErrors.receipt}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#7D6B7D] hover:bg-[#6A596A] disabled:opacity-60 text-white py-3.5 rounded-xl font-medium transition-colors text-sm shadow-sm mt-6"
            >
              {submitting ? 'Procesando...' : 'Confirmar y agendar cita'}
            </button>
          </form>

          {/* Resumen lateral */}
          <div className="bg-[#F4EFF5] border border-[#E4DCE5] rounded-2xl p-8 shadow-sm space-y-6">
            <h2 className="text-xl font-serif text-[#2C242C] border-b border-[#E4DCE5] pb-4">Detalle de tu set</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item._id || item.id} className="flex justify-between text-xs text-[#6E626E]">
                  <span>{item.name} (x{item.toSell})</span>
                  <span className="font-medium text-[#2C242C]">${(item.price * item.toSell).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E4DCE5] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#6E626E]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2C242C]">${calculateSubtotal.toFixed(2)} MXN</span>
              </div>
              <div className="flex justify-between text-[#2C242C] font-bold text-base pt-2">
                <span>Total</span>
                <span className="text-[#7D6B7D]">${(serverPrice ? serverPrice.total : calculateTotal).toFixed(2)} MXN</span>
              </div>
              {serverPrice && (
                <div className="flex justify-between text-[#6E626E] pt-1">
                  <span>{payFull ? 'A pagar ahora (total)' : 'Anticipo a pagar (50%)'}</span>
                  <span className="font-medium text-[#2C242C]">${(payFull ? serverPrice.total : serverPrice.deposit).toFixed(2)} MXN</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[#F2EEF3] border-t border-[#E5DFE5] py-6 px-12 text-xs text-[#7A6B7A] text-center mt-16">
        © Nails Eve Designs
      </footer>
    </div>
  );
}