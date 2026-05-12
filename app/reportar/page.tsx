import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '../../components/Navbar'
import { ReportForm } from '../../components/ReportForm'

export default async function ReportarPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="glow-blue absolute -top-40 right-0 w-96 h-96" />
      <div className="glow-pink absolute bottom-0 -left-20 w-96 h-96" />

      <Navbar />

      <main className="py-12 px-4 relative z-10">
        <ReportForm />
      </main>
    </div>
  )
}
