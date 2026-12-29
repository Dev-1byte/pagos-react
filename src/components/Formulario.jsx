import { useState } from 'react';

export default function Formulario({ admin, inicial = {}, onEnviar }) {
  const [estado, setEstado] = useState({ cargando: false, texto: '' });
  async function enviar(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setEstado({ cargando: true, texto: 'Guardando…' });
    try {
      await onEnviar(Object.fromEntries(new FormData(form)));
      form.reset();
      setEstado({ cargando: false, texto: '✅ Guardado' });
    } catch (x) {
      setEstado({ cargando: false, texto: x.message });
    }
  }
  const lista = (name, opciones) => (
    <select name={name} className="campo" defaultValue={inicial[name] || opciones[0]}>
      {opciones.map(o => <option key={o}>{o}</option>)}
    </select>
  );
  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
      {admin && <input type="hidden" name="id" defaultValue={inicial.id || ''} />}
      {admin && lista('tipo', ['Ingreso', 'Gasto'])}
      <input name="nombre" className="campo" placeholder={admin ? 'Nombre o motivo' : 'Nombre y apellido'} defaultValue={inicial.nombre} required />
      <input name="monto" type="number" min="0.1" step="0.1" className="campo" placeholder="Monto S/" defaultValue={inicial.monto} required />
      {lista('metodo', ['Yape', 'Plin', 'Efectivo'])}
      {admin && lista('estado', ['Confirmado', 'Pendiente', 'Anulado'])}
      <input name="operacion" maxLength="30" className="campo" placeholder="N.° de operación (opcional)" defaultValue={inicial.operacion} />
      <button className="btn sm:col-span-2" disabled={estado.cargando}>{admin ? 'Guardar' : 'Registrar pago'}</button>
      <p role="status" className="sm:col-span-2">{estado.texto}</p>
    </form>
  );
}
