import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-full flex flex-col items-center justify-center bg-zinc-950 text-white px-6">
      <h1 className="text-3xl font-bold mb-2">Embudos Gamificados</h1>
      <p className="text-zinc-400 mb-8 text-center max-w-sm">
        Plataforma de conversión gamificada. Primeros embudos en producción.
      </p>
      <Link
        href="/f/diagnostico-cfdi"
        className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-4 rounded-full text-base transition"
      >
        Ver embudo — Factura Invisible →
      </Link>
    </main>
  )
}
