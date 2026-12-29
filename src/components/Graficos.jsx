const Barra = ({ pct, color }) => (
  <div className="h-3 rounded bg-slate-100"><div className={`h-3 rounded ${color}`} style={{ width: pct + '%' }} /></div>
);

function Grupo({ titulo, filas }) {
  const max = Math.max(1, ...filas.flatMap(f => f.barras.map(b => Math.abs(b.valor))));
  return (
    <div className="tarjeta">
      <h3 className="mb-3 font-bold">{titulo}</h3>
      {filas.length === 0 && <p className="text-slate-500">Aún no hay movimientos confirmados.</p>}
      {filas.map(f => (
        <div key={f.nombre} className="mb-3">
          <p className="text-sm capitalize text-slate-600">{f.nombre}</p>
          {f.barras.map(b => (
            <div key={b.etiqueta} className="grid grid-cols-[4.5rem_1fr_6rem] items-center gap-2 text-sm">
              <span>{b.etiqueta}</span>
              <Barra pct={Math.abs(b.valor) / max * 100} color={b.valor < 0 ? 'bg-rose-800' : b.color} />
              <span className="text-right tabular-nums">S/ {b.valor.toFixed(2)}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Graficos({ lista, delMes, mes, meses, claveMes, nombreMes, suma }) {
  const ok = delMes.filter(r => r.estado === 'Confirmado');
  const periodo = mes ? nombreMes(mes) : 'todos los meses';
  const ingresos = suma(ok, 'Ingreso'), gastos = suma(ok, 'Gasto');
  const barra = (etiqueta, valor, color) => ({ etiqueta, valor, color });
  const resumen = ok.length ? [{ nombre: periodo, barras: [
    barra('Ingresos', ingresos, 'bg-emerald-600'),
    barra('Gastos', gastos, 'bg-rose-500'),
    barra('Saldo', ingresos - gastos, 'bg-sky-600'),
  ] }] : [];
  const metodos = ok.length ? ['Yape', 'Plin', 'Efectivo'].map(x => {
    const l = ok.filter(r => r.metodo === x);
    return { nombre: x, barras: [
      barra('Ingresos', suma(l, 'Ingreso'), 'bg-emerald-600'),
      barra('Gastos', suma(l, 'Gasto'), 'bg-rose-500'),
    ] };
  }) : [];
  const motivos = [...new Set(ok.filter(r => r.tipo === 'Gasto').map(r => r.nombre))].map(n => ({
    nombre: n,
    barras: [barra('Gasto', suma(ok.filter(r => r.nombre === n), 'Gasto'), 'bg-rose-500')],
  })).sort((a, b) => b.barras[0].valor - a.barras[0].valor);
  const porMes = mes ? [] : meses.slice(-2).map(m => {
    const l = lista.filter(r => claveMes(r) === m);
    return { nombre: nombreMes(m), barras: [
      barra('Ingresos', suma(l, 'Ingreso'), 'bg-emerald-600'),
      barra('Gastos', suma(l, 'Gasto'), 'bg-rose-500'),
    ] };
  });
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Grupo titulo={'Total: ' + periodo} filas={resumen} />
      <Grupo titulo="Por método de pago" filas={metodos} />
      <Grupo titulo="En qué se gastó" filas={motivos} />
      {!mes && <Grupo titulo="Comparación de los dos últimos meses" filas={porMes} />}
    </div>
  );
}
