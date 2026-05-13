/**
 * Seed script — realistic SafeZone data for Puebla, Pue., México
 * Run: pnpm seed
 *
 * Coordinates: [lng, lat] (GeoJSON order)
 * Sources: OpenStreetMap nominatim + local knowledge of Puebla colonias
 */

import 'dotenv/config'
import mongoose from 'mongoose'
import Report from '../models/Report'
import type { RiskLevel } from '../models/Report'

const MONGODB_URI = process.env.MONGODB_URI!
if (!MONGODB_URI) throw new Error('MONGODB_URI not set in .env.local')

// ─────────────────────────────────────────────────────────────────────────────
// Real Puebla colonias with verified approximate centroids (lng, lat)
// ─────────────────────────────────────────────────────────────────────────────
const COLONIAS = [
  { name: 'Centro Histórico',        coords: [-98.2063, 19.0414] as [number, number] },
  { name: 'San Manuel',              coords: [-98.1890, 19.0520] as [number, number] },
  { name: 'La Paz',                  coords: [-98.1950, 19.0580] as [number, number] },
  { name: 'Zona Universitaria BUAP', coords: [-98.2028, 19.0487] as [number, number] },
  { name: 'Xonaca',                  coords: [-98.1920, 19.0490] as [number, number] },
  { name: 'Huexotitla',              coords: [-98.2100, 19.0350] as [number, number] },
  { name: 'El Mirador',              coords: [-98.2150, 19.0900] as [number, number] },
  { name: 'Jardines de San Manuel',  coords: [-98.1870, 19.0540] as [number, number] },
  { name: 'Reforma',                 coords: [-98.2250, 19.0450] as [number, number] },
  { name: 'Las Animas',              coords: [-98.1870, 19.0350] as [number, number] },
  { name: 'La Libertad',             coords: [-98.2020, 19.0610] as [number, number] },
  { name: 'Analco',                  coords: [-98.1980, 19.0400] as [number, number] },
  { name: 'Granjas San Isidro',      coords: [-98.1750, 19.0620] as [number, number] },
  { name: 'San Baltazar Campeche',   coords: [-98.2150, 19.0250] as [number, number] },
  { name: 'Bosques de San Sebastián',coords: [-98.2400, 19.0300] as [number, number] },
  { name: 'Angelópolis',             coords: [-98.2614, 19.0156] as [number, number] },
  { name: 'Lomas de Angelópolis',    coords: [-98.2750, 19.0050] as [number, number] },
  { name: 'Cholula',                 coords: [-98.3024, 19.0567] as [number, number] },
  { name: 'San Andrés Cholula',      coords: [-98.3050, 19.0620] as [number, number] },
  { name: 'Cuautlancingo',           coords: [-98.3150, 19.0700] as [number, number] },
]

// ─────────────────────────────────────────────────────────────────────────────
// Seed data — 35 realistic reports across all 3 risk levels
// ─────────────────────────────────────────────────────────────────────────────
interface SeedReport {
  title: string
  description: string
  riskLevel: RiskLevel
  colonia: string
  jitter?: [number, number]        // extra offset from colonia centroid (lng, lat)
  daysAgo?: number                 // created N days ago (default: random 0-6)
  authorId?: string
}

const FAKE_USER_IDS = [
  'user_seed_01', 'user_seed_02', 'user_seed_03',
  'user_seed_04', 'user_seed_05', 'user_seed_06',
]

const SEED_REPORTS: SeedReport[] = [
  // ── RIESGO ────────────────────────────────────────────────────────────────
  {
    title: 'Asalto a mano armada frente al Oxxo',
    description: 'Un individuo con cuchillo asaltó a dos personas frente al Oxxo de 5 de Mayo a las 11 pm. Las víctimas reportaron pérdida de celular y cartera. La zona presenta poca iluminación en la madrugada.',
    riskLevel: 'Riesgo',
    colonia: 'Centro Histórico',
    jitter: [0.0012, -0.0008],
    daysAgo: 1,
  },
  {
    title: 'Robo de vehículo frente a plaza comercial',
    description: 'Se reporta robo de auto Nissan March color blanco en estacionamiento de plaza sobre Blvd. Atlixcáyotl. El incidente ocurrió a plena luz del día alrededor de las 2 pm. Se recomienda usar estacionamientos vigilados.',
    riskLevel: 'Riesgo',
    colonia: 'Angelópolis',
    jitter: [0.0020, 0.0015],
    daysAgo: 2,
  },
  {
    title: 'Punto de venta de sustancias en parque',
    description: 'Se detectó actividad sospechosa de venta de drogas en el parque de la colonia durante la tarde noche. Se recomienda evitar el área entre 8 pm y 11 pm. Vecinos han reportado el caso al C4.',
    riskLevel: 'Riesgo',
    colonia: 'Xonaca',
    jitter: [0.0005, -0.0010],
    daysAgo: 0,
  },
  {
    title: 'Banda de asaltantes en transporte público',
    description: 'Tres individuos suben a la ruta 52 y asaltan pasajeros entre las paradas de Reforma y 14 Sur. El patrón se repite martes y jueves en la tarde. Evitar viajar solo en este horario.',
    riskLevel: 'Riesgo',
    colonia: 'Reforma',
    jitter: [-0.0008, 0.0018],
    daysAgo: 1,
  },
  {
    title: 'Ataque con gas pimienta en cajero automático',
    description: 'Mujer fue rociada con gas pimienta mientras retiraba efectivo en cajero de Banamex sobre la 11 Poniente. Los atacantes huyeron en motocicleta. Se recomienda usar cajeros ubicados dentro de tiendas.',
    riskLevel: 'Riesgo',
    colonia: 'Analco',
    jitter: [0.0015, -0.0005],
    daysAgo: 3,
  },
  {
    title: 'Robo a casa habitación con violencia',
    description: 'Cuadrilla de cuatro personas forzó entrada a vivienda entre las calles 24 y 26 Norte mientras ocupantes dormían. Los delincuentes sustrajeron electrodomésticos y joyas. Se reportan al menos tres hechos similares en la semana.',
    riskLevel: 'Riesgo',
    colonia: 'La Libertad',
    jitter: [-0.0010, 0.0012],
    daysAgo: 2,
  },
  {
    title: 'Zona peligrosa bajo puente vehicular',
    description: 'El paso a desnivel de Cuautlancingo concentra grupos de individuos en actitud sospechosa durante la noche. Vecinos reportan intimidación a peatones y motociclistas solitarios. Iluminación deficiente agrava la situación.',
    riskLevel: 'Riesgo',
    colonia: 'Cuautlancingo',
    jitter: [0.0025, -0.0018],
    daysAgo: 4,
  },
  {
    title: 'Enfrentamiento entre grupos rivales',
    description: 'Testigos reportan pelea con armas blancas entre dos grupos en callejón detrás del mercado Hidalgo. Resultaron heridas al menos dos personas. Policía Municipal tardó 25 minutos en llegar.',
    riskLevel: 'Riesgo',
    colonia: 'Las Animas',
    jitter: [0.0008, 0.0020],
    daysAgo: 1,
  },

  // ── PRECAUCIÓN ────────────────────────────────────────────────────────────
  {
    title: 'Alumbrado público dañado en 6 cuadras',
    description: 'Seis postes de luz llevan más de tres semanas sin funcionar en el tramo de la 17 Oriente entre la 6 y la 14 Norte. La oscuridad favorece actos vandálicos. SOAPAP fue notificado pero no ha dado respuesta.',
    riskLevel: 'Precaución',
    colonia: 'San Manuel',
    jitter: [0.0010, -0.0015],
    daysAgo: 5,
  },
  {
    title: 'Baches profundos en zona escolar',
    description: 'Frente a la escuela primaria Benito Juárez hay tres baches de más de 30 cm de profundidad que ponen en riesgo a ciclistas y motociclistas. En la madrugada del martes una señora cayó de su bici y resultó lesionada.',
    riskLevel: 'Precaución',
    colonia: 'Huexotitla',
    jitter: [-0.0012, 0.0008],
    daysAgo: 3,
  },
  {
    title: 'Vigilancia irregular en parque El Mirador',
    description: 'El parque El Mirador carece de vigilancia los fines de semana en horario nocturno. Vecinos reportan grupos de jóvenes que consumen alcohol y hay restos de vidrio en las zonas de juegos infantiles. Riesgo moderado de incidentes.',
    riskLevel: 'Precaución',
    colonia: 'El Mirador',
    jitter: [0.0018, 0.0005],
    daysAgo: 2,
  },
  {
    title: 'Conductores ebrios en bulevar nocturno',
    description: 'Los fines de semana entre medianoche y las 3 am se registran conductores en estado de ebriedad en Blvd. Forjadores. Se han reportado dos colisiones menores en el último mes. Transitar con precaución en ese horario.',
    riskLevel: 'Precaución',
    colonia: 'Angelópolis',
    jitter: [-0.0015, -0.0020],
    daysAgo: 6,
  },
  {
    title: 'Fuga de agua en cruce vial principal',
    description: 'Fuga de agua en calle 20 de Noviembre y 10 Sur crea charco profundo que obstruye el paso. Riesgo de accidente para motociclistas. SOAPAP fue reportado hace 4 días sin acción correctiva hasta el momento.',
    riskLevel: 'Precaución',
    colonia: 'Centro Histórico',
    jitter: [-0.0020, 0.0010],
    daysAgo: 4,
  },
  {
    title: 'Perros callejeros agresivos en colonia',
    description: 'Jauría de al menos 8 perros callejeros en el callejón de las Margaritas ataca peatones y ciclistas. Ya hubo dos mordeduras reportadas. Control Animal Municipal no ha respondido al reporte ciudadano.',
    riskLevel: 'Precaución',
    colonia: 'Jardines de San Manuel',
    jitter: [0.0005, -0.0008],
    daysAgo: 1,
  },
  {
    title: 'Manifestación bloquea acceso a hospital',
    description: 'Protesta social bloquea el acceso principal al IMSS Villa Posadas. Las ambulancias deben desviarse por rutas alternas. Se espera que el bloqueo continúe hasta las 6 pm de hoy.',
    riskLevel: 'Precaución',
    colonia: 'San Baltazar Campeche',
    jitter: [0.0010, 0.0015],
    daysAgo: 0,
  },
  {
    title: 'Robo hormiga en mercado municipal',
    description: 'Se han reportado varios robos de cartera y celular en el mercado Unión de Colonos de San Manuel. Los delincuentes actúan en parejas aprovechando las aglomeraciones. Recomendable mantener pertenencias aseguradas.',
    riskLevel: 'Precaución',
    colonia: 'La Paz',
    jitter: [-0.0008, -0.0018],
    daysAgo: 2,
  },
  {
    title: 'Tacos eléctricos expuestos en poste',
    description: 'Cables de alta tensión expuestos cuelgan de poste en la calle 3 Norte y 8 Poniente. Lluvia reciente mojó el suelo aumentando el riesgo de electrocución. CFE fue notificada pero el área no tiene señalización.',
    riskLevel: 'Precaución',
    colonia: 'Analco',
    jitter: [-0.0018, 0.0006],
    daysAgo: 1,
  },
  {
    title: 'Tráfico intenso en horas pico por obra',
    description: 'Obra de pavimentación en Blvd. Norte genera cierre de dos carriles y congestión desde las 7 am hasta las 10 am. Tiempo de recorrido se ha triplicado. Usar calles alternas como la 28 de Octubre.',
    riskLevel: 'Precaución',
    colonia: 'Granjas San Isidro',
    jitter: [0.0022, -0.0010],
    daysAgo: 3,
  },
  {
    title: 'Semáforo descompuesto en crucero peligroso',
    description: 'El semáforo en 11 Poniente y 14 Sur lleva dos días descompuesto. El crucero tiene visibilidad reducida y ya se registró un accidente menor esta mañana. Transitar con extrema precaución.',
    riskLevel: 'Precaución',
    colonia: 'Reforma',
    jitter: [0.0012, 0.0010],
    daysAgo: 0,
  },
  {
    title: 'Vendedores ambulantes invaden banqueta',
    description: 'Mercado informal frente al Campus Norte de la BUAP obstruye completamente la banqueta obligando a peatones a caminar sobre la calle. Riesgo de atropellamiento especialmente en horario de clases.',
    riskLevel: 'Precaución',
    colonia: 'Zona Universitaria BUAP',
    jitter: [-0.0005, 0.0012],
    daysAgo: 4,
  },

  // ── SEGURO ────────────────────────────────────────────────────────────────
  {
    title: 'Zona residencial con vigilancia comunitaria activa',
    description: 'El fraccionamiento cuenta con rondines nocturnos cada 2 horas, cámaras en todos los accesos y aplicación vecinal activa. En el último semestre no se reportaron robos. Comunidad organizada y colaborativa.',
    riskLevel: 'Seguro',
    colonia: 'Lomas de Angelópolis',
    jitter: [0.0015, -0.0010],
    daysAgo: 2,
  },
  {
    title: 'Corredor peatonal iluminado y seguro',
    description: 'El paseo peatonal de la Av. Juárez frente al Teatro Principal cuenta con iluminación LED renovada, cámaras del C4 y policía de barrio permanente. Ambiente familiar durante todo el día y la noche.',
    riskLevel: 'Seguro',
    colonia: 'Centro Histórico',
    jitter: [0.0008, 0.0015],
    daysAgo: 1,
  },
  {
    title: 'Ciclorruta segura habilitada en fin de semana',
    description: 'La ciclovía de Blvd. Atlixcáyotl permanece cerrada a vehículos los domingos hasta mediodía. Personal de Protección Civil vigila el recorrido. Ideal para familia con niños. Estaciones de agua y sanitarios disponibles.',
    riskLevel: 'Seguro',
    colonia: 'Angelópolis',
    jitter: [0.0025, 0.0018],
    daysAgo: 3,
  },
  {
    title: 'Operativo policial en zona de bares',
    description: 'La Secretaría de Seguridad Ciudadana instaló puesto de control permanente en la zona de antros de Cholula. Revisión de alcoholemia y documentos desde las 10 pm. Incidentes nocturnos bajaron 60% este mes.',
    riskLevel: 'Seguro',
    colonia: 'Cholula',
    jitter: [-0.0010, -0.0015],
    daysAgo: 0,
  },
  {
    title: 'Parque familiar bien mantenido y vigilado',
    description: 'El Parque Lineal Xonaca reabrió tras remodelación con bancas nuevas, cancha de basquetbol techada e iluminación solar. Policía de Barrio presente de 6 am a 10 pm. Vecinos reportan ambiente tranquilo.',
    riskLevel: 'Seguro',
    colonia: 'Xonaca',
    jitter: [0.0010, 0.0008],
    daysAgo: 5,
  },
  {
    title: 'Cámaras de seguridad nuevas instaladas',
    description: 'El Ayuntamiento instaló 12 nuevas cámaras del Sistema C4 en las principales esquinas de la colonia. Las imágenes se monitorean en tiempo real las 24 horas. Vecinos notan mayor presencia policial como resultado.',
    riskLevel: 'Seguro',
    colonia: 'San Andrés Cholula',
    jitter: [0.0018, -0.0012],
    daysAgo: 4,
  },
  {
    title: 'Zona comercial con vigilancia privada activa',
    description: 'El corredor comercial de Av. 11 Poniente en Bosques de San Sebastián cuenta con 3 guardias privados en turno diurno y 2 en nocturno. Últimos 30 días sin incidentes registrados. Cámaras en cada local.',
    riskLevel: 'Seguro',
    colonia: 'Bosques de San Sebastián',
    jitter: [-0.0015, 0.0010],
    daysAgo: 2,
  },
  {
    title: 'Patrullaje frecuente en colonia residencial',
    description: 'Patrullas de SSC realizan recorridos cada 30 minutos en las calles principales de la colonia. Botón de pánico vecinal conectado al C4 funciona correctamente. Colonos reportan sensación de seguridad alta.',
    riskLevel: 'Seguro',
    colonia: 'La Paz',
    jitter: [0.0012, -0.0020],
    daysAgo: 1,
  },
  {
    title: 'Universidad con protocolos de seguridad reforzados',
    description: 'La BUAP activó su protocolo SafeCampus con acceso controlado por credencial, cámaras en pasillos y escolta policial en estacionamientos nocturnos. Comunidad universitaria reporta ambiente seguro.',
    riskLevel: 'Seguro',
    colonia: 'Zona Universitaria BUAP',
    jitter: [0.0005, -0.0018],
    daysAgo: 6,
  },
  {
    title: 'Alumbrado nuevo en calle conflictiva',
    description: 'Ayuntamiento concluyó proyecto de iluminación LED en calle 3 Sur entre la 12 y 20 Poniente que antes era foco de inseguridad. 18 postes nuevos con energía solar. Vecinos confirman desaparición de grupos vandálicos.',
    riskLevel: 'Seguro',
    colonia: 'Huexotitla',
    jitter: [0.0008, 0.0022],
    daysAgo: 3,
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function coloniaCoords(name: string): [number, number] {
  return COLONIAS.find((c) => c.name === name)?.coords ?? [-98.2063, 19.0414]
}

function randUser(): string {
  return FAKE_USER_IDS[Math.floor(Math.random() * FAKE_USER_IDS.length)]
}

function daysAgoDate(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(Math.floor(Math.random() * 14) + 7, Math.floor(Math.random() * 60), 0)
  return d
}

// ─────────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────────

async function seed() {
  console.log('🌱 Connecting to MongoDB…')
  await mongoose.connect(MONGODB_URI, { bufferCommands: false })

  const existing = await Report.countDocuments()
  if (existing > 0) {
    console.log(`⚠️  Found ${existing} existing reports. Clearing collection before seed…`)
    await Report.deleteMany({})
  }

  const docs = SEED_REPORTS.map((r) => {
    const base = coloniaCoords(r.colonia)
    const [jlng, jlat] = r.jitter ?? [0, 0]
    const daysAgo = r.daysAgo ?? Math.floor(Math.random() * 7)

    return {
      title: r.title,
      description: r.description,
      riskLevel: r.riskLevel,
      zone: r.colonia,
      status: 'verified' as const,
      authorId: r.authorId ?? randUser(),
      location: {
        type: 'Point' as const,
        coordinates: [
          parseFloat((base[0] + jlng).toFixed(6)),
          parseFloat((base[1] + jlat).toFixed(6)),
        ] as [number, number],
      },
      createdAt: daysAgoDate(daysAgo),
      updatedAt: daysAgoDate(daysAgo),
    }
  })

  await Report.insertMany(docs, { timestamps: false })

  const counts = await Report.aggregate([
    { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
  ])

  console.log('\n✅ Seed complete!')
  console.log(`   Total: ${docs.length} reportes`)
  counts.forEach(({ _id, count }) => console.log(`   ${_id}: ${count}`))
  console.log('\n   Colonias cubiertas:')
  COLONIAS.slice(0, 12).forEach((c) => console.log(`   • ${c.name}`))
  console.log(`   … y ${COLONIAS.length - 12} más`)

  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
