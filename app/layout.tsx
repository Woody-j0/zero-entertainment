import type { Metadata, Viewport } from 'next'
import './globals.css'
import { MusicProvider } from './context/MusicContext'
import GlobalPlayer from './components/GlobalPlayer'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050d1a',
}

export const metadata: Metadata = {
  title: 'Zero Entertainment — Sierra Leone',
  description: 'Your ultimate destination for African music, entertainment news, and cultural content from Sierra Leone',
  icons: {
    icon: '/zero-logo.jpg',
    apple: '/zero-logo.jpg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script type="module" src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js"></script>
        <script noModule src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.js"></script>
      </head>
      <body>
        <MusicProvider>
          {children}
          <GlobalPlayer />
        </MusicProvider>
      </body>
    </html>
  )
}