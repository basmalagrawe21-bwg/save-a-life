import type { Metadata } from 'next'
import { Cairo } from 'next/font/google'
import './globals.css'

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://saving-a-life.space'),
  title: 'إنقاذ حياة | Saving a Life',
  description: 'مساحة أمان وهدوء لقلبك — تنفّس، طمأنينة، ورفيق يسمعك.',
  applicationName: 'إنقاذ حياة | Saving a Life',
  authors: [{ name: 'Basmala Garawy' }],
  openGraph: {
    type: 'website',
    locale: 'ar_AR',
    url: 'https://saving-a-life.space',
    siteName: 'إنقاذ حياة | Saving a Life',
    title: 'إنقاذ حياة | Saving a Life',
    description: 'مساحة أمان وهدوء لقلبك — تنفّس، طمأنينة، ورفيق يسمعك.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'إنقاذ حياة | Saving a Life',
    description: 'مساحة أمان وهدوء لقلبك — تنفّس، طمأنينة، ورفيق يسمعك.',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.className}>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-teal-500/30 selection:text-teal-200">
        {children}
      </body>
    </html>
  )
}
