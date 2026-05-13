import { Navbar } from '../../components/Navbar'
import Link from 'next/link'
import { User, Mail, Send, Phone, MessageCircle } from 'lucide-react'

export default function ContactoPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col text-text-primary">
      <Navbar />

      <main className="flex-1 flex items-center justify-center relative z-10 px-6 py-12">
        {/* Ambient background glow elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-light/10 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute top-[-96px] right-[-96px] w-[384px] h-[384px] bg-accent-green/5 blur-[50px] rounded-full pointer-events-none" />

        {/* Contact Form Card */}
        <div className="glass max-w-[576px] w-full p-8 md:p-12 relative shadow-2xl space-y-10">
          
          {/* Header */}
          <div className="flex flex-col items-center text-center space-y-3">
            <p className="text-[10px] font-sans font-semibold text-glow-pink tracking-[2px] uppercase">
              Soporte Digital
            </p>
            <h1 className="font-brand font-extrabold text-4xl md:text-[36px] text-text-primary tracking-tight">
              Contacto y Soporte
            </h1>
            <p className="text-sm text-text-muted max-w-[320px] leading-relaxed">
              Estamos aquí para garantizar tu seguridad. Envíanos un mensaje y nuestro equipo responderá a la brevedad.
            </p>
          </div>

          {/* Form */}
          <form className="space-y-6">
            <div className="space-y-2 relative">
              <label className="text-[12px] font-sans font-semibold text-accent/80 tracking-[1.2px] uppercase px-1">
                Nombre completo
              </label>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-text-disabled" />
                </div>
                <input 
                  type="text" 
                  placeholder="Tu nombre" 
                  className="w-full bg-input/50 border border-text-disabled/30 text-text-primary rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-accent focus:bg-input/80 transition-colors placeholder:text-text-disabled/50 font-sans"
                />
              </div>
            </div>

            <div className="space-y-2 relative">
              <label className="text-[12px] font-sans font-semibold text-accent/80 tracking-[1.2px] uppercase px-1">
                Correo electrónico
              </label>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 flex items-center pointer-events-none">
                  <Mail className="w-4 h-4 text-text-disabled" />
                </div>
                <input 
                  type="email" 
                  placeholder="ejemplo@correo.com" 
                  className="w-full bg-input/50 border border-text-disabled/30 text-text-primary rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-accent focus:bg-input/80 transition-colors placeholder:text-text-disabled/50 font-sans"
                />
              </div>
            </div>

            <div className="space-y-2 relative">
              <label className="text-[12px] font-sans font-semibold text-accent/80 tracking-[1.2px] uppercase px-1">
                Mensaje
              </label>
              <textarea 
                rows={4}
                placeholder="¿En qué podemos ayudarte?" 
                className="w-full bg-input/50 border border-border/50 text-text-primary rounded-xl py-4 px-4 focus:outline-none focus:border-accent focus:bg-input/80 transition-colors placeholder:text-text-disabled/50 resize-none font-sans"
              ></textarea>
            </div>

            <button 
              type="button"
              className="w-full bg-accent text-accent-contrast font-brand font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity drop-shadow-[0_8px_10px_rgba(56,189,248,0.3)] mt-2"
            >
              Enviar Mensaje
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Contact Info Footer */}
          <div className="pt-6 border-t border-border-subtle grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center p-3 text-center">
              <Phone className="w-5 h-5 text-accent-green mb-2" />
              <span className="text-[10px] text-text-disabled uppercase tracking-wide mb-1 font-sans">Emergencias</span>
              <span className="text-sm font-semibold text-text-title font-sans">911</span>
            </div>
            <div className="flex flex-col items-center justify-center p-3 text-center">
              <MessageCircle className="w-5 h-5 text-accent-light mb-2" />
              <span className="text-[10px] text-text-disabled uppercase tracking-wide mb-1 font-sans">Soporte 24/7</span>
              <span className="text-sm font-semibold text-text-title font-sans">Chat Live</span>
            </div>
          </div>

        </div>
      </main>

      <footer className="border-t border-border-subtle py-12 px-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-footer-bg">
        <h2 className="font-brand font-bold text-xl text-text-title">SafeZone</h2>
        <div className="flex items-center gap-8 text-sm text-text-disabled">
          <Link href="/privacidad" className="hover:text-text-secondary transition-colors">Privacidad</Link>
          <Link href="/terminos" className="hover:text-text-secondary transition-colors">Términos</Link>
          <Link href="/soporte" className="hover:text-text-secondary transition-colors">Soporte</Link>
        </div>
        <p className="text-sm text-text-muted">© 2026 SafeZone. The Digital Guardian.</p>
      </footer>
    </div>
  )
}
