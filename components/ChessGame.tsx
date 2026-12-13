'use client'
import { useEffect, useRef, useState } from 'react'
import { Game } from '../lib/game/controller'
import { SKINS } from '../lib/game/skins'
import { BGS } from '../lib/game/backgrounds'

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')
export default function ChessGame() {
  const cv = useRef<HTMLCanvasElement>(null), g = useRef<Game | null>(null), tt = useRef<any>(), tc = useRef<any>()
  const [lobby, setLobby] = useState(true), [mode, setMode] = useState(1), [side, setSide] = useState('w'), [sk, setSk] = useState(0), [bg, setBg] = useState(0)
  const [turn, setTurn] = useState(''), [toast, setToast] = useState(''), [cap, setCap] = useState(''), [over, setOver] = useState(''), [snd, setSnd] = useState(true), [busy, setBusy] = useState(false)
  useEffect(() => {
    const game = new Game(cv.current!, {
      turn: setTurn, over: setOver, busy: setBusy,
      toast: t => { setToast(t); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(''), 1300) },
      caption: c => { setCap(c); clearTimeout(tc.current); tc.current = setTimeout(() => setCap(''), 1500) },
    }); g.current = game; return () => game.dispose()
  }, [])
  const pickSkin = (i: number) => { setSk(i); g.current?.setSkin(i) }
  const pickBg = (i: number) => { setBg(i); g.current?.setBg(i) }
  const start = () => { setOver(''); setLobby(false); g.current?.start(mode, side) }
  const toLobby = () => { g.current?.toLobby(); setOver(''); setLobby(true) }
  return (<>
    <canvas ref={cv} />
    {lobby && <div id="lobby"><div className="ttl"><small>CATUR 3D</small><h1>AETHER GAMBIT</h1></div>
      <div className="pan">
        <h3>Lawan</h3><div className="row">{['Pemula', 'Prajurit', 'Master', '2 Pemain'].map((t, i) => <button key={t} className={mode === i ? 'on' : ''} onClick={() => setMode(i)}>{t}</button>)}</div>
        <h3>Sisi</h3><div className="row">{[['w', 'Putih'], ['b', 'Hitam']].map(([v, t]) => <button key={v} className={side === v ? 'on' : ''} onClick={() => setSide(v)}>{t}</button>)}</div>
        <h3>Model catur</h3><div className="row sc">{SKINS.map((s, i) => <button key={s.n} className={sk === i ? 'on' : ''} onClick={() => pickSkin(i)}><i style={{ background: hex(s.w) }} /><i style={{ background: hex(s.b) }} />{s.n}</button>)}</div>
        <h3>Latar</h3><div className="row sc">{BGS.map((b, i) => <button key={b.n} className={bg === i ? 'on' : ''} onClick={() => pickBg(i)}>{b.n}</button>)}</div>
        <button className="go" onClick={start}>Mulai duel</button>
      </div></div>}
    {!lobby && <div id="hud"><button disabled={busy && !over} onClick={toLobby}>Lobby</button><div id="turn">{turn}</div>
      <div className="hb"><button disabled={busy} onClick={() => pickBg((bg + 1) % BGS.length)}>Latar</button><button disabled={busy} onClick={() => pickSkin((sk + 1) % SKINS.length)}>Skin</button>
        <button onClick={() => { g.current?.mute(snd); setSnd(!snd) }}>{snd ? '🔊' : '🔇'}</button></div></div>}
    <div id="toast" className={toast ? 'show' : ''}>{toast}</div>
    {cap && <div className="cap">{cap}</div>}
    {over && <div id="over"><h2>{over}</h2><button className="on" onClick={start}>Main lagi</button><button onClick={toLobby}>Ke lobby</button></div>}
  </>)
}
