import { useState } from 'react';
import { api } from '../api';

export default function Login({ onEntrar }) {
  const [texto, setTexto] = useState('');
  async function entrar(e) {
    e.preventDefault();
    const clave = e.currentTarget.elements.clave.value;
    setTexto('Verificando…');
    try {
      const { lista } = await api('listar', { clave });
      onEntrar({ clave, lista });
    } catch (x) {
      setTexto(x.message);
    }
  }
  return (
    <form onSubmit={entrar} className="tarjeta mx-auto mt-16 grid max-w-sm gap-3 ">
      <h2 className="text-xl font-bold">Acceso de administrador</h2>
      <input name="clave" type="password" className="campo" placeholder="Clave" required />
      <button className="btn">Entrar</button>
      <p role="status">{texto}</p>
    </form>
  );
}
