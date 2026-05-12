import { Navbar } from '../../components/Navbar'
import { MapView } from '../../components/MapView'

export default function ExplorarPage() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Navbar />

      {/* Hero strip */}
      <div
        className="px-8 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontWeight: 800, fontSize: '2rem', color: '#dae2fd' }}>
            Explorar Zonas
          </h1>
        </div>
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-full glass"
          style={{ fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: '14px', color: '#4de082' }}
        >
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#4de082' }} />
          Sistema Operativo • Tiempo Real
        </div>
      </div>

      <div className="flex-1">
        <MapView fullscreen />
      </div>
    </div>
  )
}
