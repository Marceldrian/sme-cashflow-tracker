import type { Metadata } from 'next'
import { Fira_Code, IBM_Plex_Sans } from 'next/font/google'
import './globals.css'

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-sans',
  display: 'swap',
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-fira-code',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Northstar Precision Systems — SME Cashflow, Invoicing & Margin Tracker',
  description:
    'Executive 13-week rolling cashflow forecast, DSO & overdue AR tracker, and client-level gross margin decision engine.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${ibmPlexSans.variable} ${firaCode.variable}`}>
      <body className="min-h-screen bg-[#020617] font-sans text-[#F8FAFC] antialiased">
        {children}
      </body>
    </html>
  )
}
