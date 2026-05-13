import { SafetyBadge } from './SafetyBadge'
import type { IReport } from '../models/Report'
import { ArrowRight, MapPin, User, Building2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'

type Props = { report: IReport & { _id: string; distance?: number } }

export function ReportCard({ report }: Props) {
  // We calculate the time difference using new Date() which might trigger a warning but is standard.
  const now = new Date().getTime();
  const diffMs = now - new Date(report.createdAt).getTime()
  const diffMins = Math.round(diffMs / 60000)
  const diffHours = Math.round(diffMins / 60)
  
  let timeStr = ''
  if (diffMins < 60) {
    timeStr = `Hace ${diffMins} minutos`
  } else if (diffHours < 24) {
    timeStr = `Hace ${diffHours} horas`
  } else {
    const diffDays = Math.round(diffHours / 24)
    timeStr = `Hace ${diffDays} días`
  }

  return (
    <Dialog>
      <DialogTrigger className="bg-white/5 border border-white/5 backdrop-blur-md rounded-2xl p-6 flex flex-col gap-4 hover:bg-white/10 transition-colors cursor-pointer group text-left w-full outline-none focus-visible:ring-2 focus-visible:ring-accent-light">
        <div className="flex items-start justify-between gap-4 w-full">
          <div>
            <h3 className="font-brand font-bold text-lg text-text-primary">
              {report.title}
            </h3>
            {report.zone && (
              <p className="text-xs text-accent-light font-sans flex items-center gap-1 mt-0.5">
                <Building2 className="w-3 h-3" />
                {report.zone}
              </p>
            )}
            <p className="text-sm text-slate-400 font-sans mt-0.5">
              {timeStr}
            </p>
          </div>
          <SafetyBadge level={report.riskLevel} />
        </div>
        
        <p className="text-sm text-slate-300 font-sans line-clamp-2 leading-relaxed flex-1 w-full">
          {report.description}
        </p>
        
        <div className="flex items-center gap-2 mt-2 w-full">
          <span className="text-xs font-medium text-accent-light font-sans group-hover:underline">
            Detalles del reporte
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-accent-light transition-transform group-hover:translate-x-1" />
        </div>
      </DialogTrigger>

      <DialogContent className="bg-dark-card border-white/10 text-slate-200 max-w-md w-[90vw] rounded-2xl p-8">
        <DialogHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <SafetyBadge level={report.riskLevel} />
            <span className="text-sm text-slate-400 font-sans">{timeStr}</span>
          </div>
          <DialogTitle className="font-brand text-2xl text-text-primary text-left">
            {report.title}
          </DialogTitle>
          <DialogDescription className="text-slate-300 font-sans text-base leading-relaxed text-left">
            {report.description}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
          {report.imageUrl && (
            <div className="rounded-xl overflow-hidden border border-white/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={report.imageUrl} alt={report.title} className="w-full h-auto max-h-[250px] object-cover" />
            </div>
          )}
          
          <div className="bg-white/5 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-accent-light mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-text-primary">Ubicación Aproximada</span>
                <span className="text-xs text-slate-400 font-mono mt-1">
                  Lat: {report.location.coordinates[1].toFixed(5)}, Lng: {report.location.coordinates[0].toFixed(5)}
                </span>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-accent-light mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-text-primary">Autor</span>
                <span className="text-xs text-slate-400 font-mono mt-1 truncate max-w-[250px]">
                  ID: {report.authorId}
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
