import { useState } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Registro from './pages/Registro';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Footer from './components/Footer'

const estilo = ({ isActive }) => `rounded-full px-4 py-2 ${isActive ? 'bg-white font-semibold text-emerald-800' : 'text-white hover:bg-emerald-700'}`;

function Paginas() {
  const [sesion, setSesion] = useState(null);
  const navegar = useNavigate();
  const enPanel = useLocation().pathname.startsWith('/dashboard');
  const salir = () => { navegar('/'); setSesion(null); };
  return (
    <div className=" flex min-h-screen flex-col fondo text-slate-900 ">
      <header className="bg-emerald-800 print:hidden sticky top-0">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 p-3">
          <strong className="mr-auto text-lg text-white border">⚽ FC-Indoamerica</strong>
          {!enPanel && <>
            <NavLink to="/" end className={estilo}>Registrar</NavLink>
            <NavLink to={sesion ? '/dashboard' : '/login'} className={estilo}>{sesion ? 'Dashboard' : 'Ingresar'}</NavLink>
          </>}
          {sesion && <button onClick={salir} className="rounded-full border border-white px-4 py-2 text-white">Salir</button>}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl p-4">
        <Routes>
          <Route path="/" element={<Registro />} />
          <Route path="/login" element={sesion ? <Navigate to="/dashboard" replace /> : <Login onEntrar={setSesion} />} />
          <Route path="/dashboard/*" element={sesion ? <Dashboard sesion={sesion} setSesion={setSesion} /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return <HashRouter><Paginas /></HashRouter>;
}
