import './globals.css'
import type { Metadata, Viewport } from 'next'
export const metadata: Metadata = { title: 'Aether Gambit — Catur 3D', description: 'Catur 3D dengan 5 model bidak, 10 latar, dan animasi kill unik.' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#08090c' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="id"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Rajdhani:wght@500;700&display=swap" /></head><body>{children}</body></html>)
}
