export default function Footer() {
  return (
    <footer className="mt-auto bg-emerald-800 text-white print:hidden  ">
        <p className="font-semibold py-3 mx-auto max-w-4xl">⚽ Caja del equipo</p>
      <div className="mx-auto flex max-w-4xl  items-center gap-1 p-4 text-sm sm:flex-row sm:justify-center">
        {/* <p className="text-emerald-100">Cuentas claras para todos</p> */}
        <p>© {new Date().getFullYear()} Desarrollado por MC-solutions</p>
      </div>
    </footer>
  );
}