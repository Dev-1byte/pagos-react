import { useState } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Formulario from '../components/Formulario';
import Graficos from '../components/Graficos';
import { api } from '../api';

const claveMes = r => r.fecha.slice(6, 10) + '-' + r.fecha.slice(3, 5);
const nombreMes = m => new Date(m.slice(0, 4), m.slice(5) - 1).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
const soles = n => 'S/ ' + n.toFixed(2);
const suma = (l, tipo) => l.filter(r => r.tipo === tipo && r.estado === 'Confirmado').reduce((t, r) => t + r.monto, 0);

export default function Dashboard({ sesion, setSesion }) {
  const { clave, lista } = sesion;
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const [mes, setMes] = useState('');
  const [buscar, setBuscar] = useState('');
  const [editando, setEditando] = useState(null);
  const [pagina, setPagina] = useState(1);

  const meses = [...new Set(lista.map(claveMes))].sort();
  const delMes = lista.filter(r => !mes || claveMes(r) === mes);
  const hasta = lista.filter(r => !mes || claveMes(r) <= mes);
  const tarjetas = [
    ['Ingresos', suma(delMes, 'Ingreso')],
    ['Gastos', suma(delMes, 'Gasto')],
    [mes ? 'Se tenía al cierre' : 'Dinero que hay', suma(hasta, 'Ingreso') - suma(hasta, 'Gasto')],
    ['Total gastado', suma(lista, 'Gasto')],
    ['Pendiente', delMes.filter(r => r.estado === 'Pendiente').reduce((t, r) => t + r.monto, 0)],
  ];

  const filtrados = delMes.filter(r => r.nombre.toLowerCase().includes(buscar.toLowerCase())).reverse();
  const paginas = Math.max(1, Math.ceil(filtrados.length / 20));
  const actual = Math.min(pagina, paginas);

  async function guardar(datos) {
    const r = await api('guardar', { clave, datos });
    setSesion({ clave, lista: r.lista });
    setEditando(null);
  }
  const periodo = mes ? nombreMes(mes) : 'Todos los meses';
  return (
    <>
      <div className="grid grid-cols-1 gap-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-xl bg-slate-200 p-1">
            {['Resumen', 'Movimientos', 'Nuevo'].map(v => (
              <NavLink key={v} to={'/dashboard/' + v.toLowerCase()} onClick={() => setEditando(null)}
                className={({ isActive }) => `rounded-lg px-3 py-1.5 ${isActive ? 'bg-white font-semibold shadow' : ''}`}>{v}</NavLink>
            ))}
          </div>
          {!pathname.endsWith('/nuevo') && (
            <select aria-label="Periodo" value={mes} onChange={e => { setMes(e.target.value); setPagina(1); }} className="btn2 ml-auto">
              <option value="">Todos los meses</option>
              {meses.map(m => <option key={m} value={m}>{nombreMes(m)}</option>)}
            </select>
          )}
          {pathname.endsWith('/movimientos') && <button className="btn" onClick={() => window.print()}>Descargar PDF</button>}
        </div>

        <Routes>
          <Route index element={<Navigate to="resumen" replace />} />
          <Route path="resumen" element={
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {tarjetas.map(([t, v]) => (
                  <div key={t} className="tarjeta"><p className="text-sm text-slate-500">{t}</p><p className="text-2xl font-bold">{soles(v)}</p></div>
                ))}
              </div>
              <Graficos lista={lista} delMes={delMes} mes={mes} meses={meses} claveMes={claveMes} nombreMes={nombreMes} suma={suma} />
            </div>
          } />

          <Route path="movimientos" element={
            <div className="tarjeta">
              <input className="campo mb-3" placeholder="Buscar por nombre o motivo" value={buscar} onChange={e => { setBuscar(e.target.value); setPagina(1); }} />
              <div className="grid gap-2 md:hidden">
                {filtrados.slice((actual - 1) * 20, actual * 20).map(r => (
                  <div key={r.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                    <div className="flex justify-between gap-2 font-semibold">
                      <span className="min-w-0 break-words">{r.nombre}</span>
                      <span className="whitespace-nowrap">{soles(r.monto)}</span>
                    </div>
                    <p className="text-slate-600">{r.fecha} · {r.tipo} · {r.metodo}</p>
                    {r.operacion && <p className="break-all text-slate-600">N.° {r.operacion}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <span>{r.estado}</span>
                      <button className="btn2" onClick={() => { setEditando(r); navegar('/dashboard/nuevo'); }}>Editar</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full whitespace-nowrap text-left text-sm">
                  <thead><tr>{['Fecha', 'Tipo', 'Nombre', 'Monto', 'Método', 'N.° operación', 'Estado', ''].map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr></thead>
                  <tbody>
                    {filtrados.slice((actual - 1) * 20, actual * 20).map(r => (
                      <tr key={r.id} className="border-t">
                        {[r.fecha, r.tipo, r.nombre, soles(r.monto), r.metodo, r.operacion, r.estado].map((c, i) => <td key={i} className="p-2">{c}</td>)}
                        <td className="flex gap-1 p-2">
                          <button className="btn2" onClick={() => { setEditando(r); navegar('/dashboard/nuevo'); }}>Editar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                <button className="btn2 disabled:opacity-40" disabled={actual === 1} onClick={() => setPagina(actual - 1)}>‹ Anterior</button>
                <span>Página {actual} de {paginas} · {filtrados.length} registros</span>
                <button className="btn2 disabled:opacity-40" disabled={actual === paginas} onClick={() => setPagina(actual + 1)}>Siguiente ›</button>
              </div>
            </div>
          } />

          <Route path="nuevo" element={
            <div className="tarjeta">
              <h2 className="mb-3 text-lg font-bold">{editando ? 'Editar movimiento' : 'Agregar movimiento'}</h2>
              <Formulario key={editando?.id || 'nuevo'} admin inicial={editando || {}} onEnviar={guardar} />
            </div>
          } />
        </Routes>

      </div>

      <div className="hidden print:block">
        <h1 className="text-2xl font-bold capitalize">Informe de caja: {periodo}</h1>
        <p className="mb-3 text-sm">Generado el {new Date().toLocaleDateString('es-PE')}</p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {tarjetas.map(([t, v]) => <div key={t} className="rounded border p-2"><p className="text-xs">{t}</p><p className="font-bold">{soles(v)}</p></div>)}
        </div>
        <Graficos lista={lista} delMes={delMes} mes={mes} meses={meses} claveMes={claveMes} nombreMes={nombreMes} suma={suma} />
        <h2 className="mb-2 mt-4 font-bold">Movimientos ({delMes.length})</h2>
        <table className="w-full text-left text-xs">
          <thead><tr>{['Fecha', 'Tipo', 'Nombre', 'Monto', 'Método', 'N.° operación', 'Estado'].map(h => <th key={h} className="p-1">{h}</th>)}</tr></thead>
          <tbody>
            {delMes.map(r => (
              <tr key={r.id} className="border-t">
                {[r.fecha, r.tipo, r.nombre, soles(r.monto), r.metodo, r.operacion, r.estado].map((c, i) => <td key={i} className="p-1">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

}
