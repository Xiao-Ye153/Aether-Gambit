'use client'
import dynamic from 'next/dynamic'
// three.js butuh browser, jadi dimuat di client saja (code-splitting otomatis)
const ChessGame = dynamic(() => import('../components/ChessGame'), { ssr: false })
export default function Page() { return <ChessGame /> }
