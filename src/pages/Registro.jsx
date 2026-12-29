import Formulario from '../components/Formulario';
import { api } from '../api';

export default function Registro() {
  return (
    <section className="tarjeta mx-auto max-w-lg">
      <h2 className="mb-1 text-xl font-bold">Registra tu pago</h2>
      <p className="mb-4 text-slate-600">Quedará pendiente hasta que un administrador lo confirme.</p>
      <Formulario onEnviar={datos => api('registrar', { datos })} />
    </section>
  );
}
