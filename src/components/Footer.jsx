export default function Footer() {
  return (
    <footer className="mt-auto bg-emerald-800 text-white print:hidden">
  <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 p-4 text-sm">
    <p className="self-start font-semibold">⚽ Caja del equipo</p>
    <p className="text-center">© {new Date().getFullYear()} Desarrollado por MC-solutions</p>
  </div>
</footer>
  );
}