'use client'
import { useEffect, useRef, useState } from 'react'
import { Game } from '../lib/game/controller'
import { SKINS } from '../lib/game/skins'
import { BGS } from '../lib/game/backgrounds'
import { Gfx, DEF, PRESETS, loadGfx, saveGfx } from '../lib/game/gfx'

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')
const Seg = ({ v, o, on }: { v: number; o: string[]; on: (i: number) => void }) => <div className="row">{o.map((t, i) => <button key={t} className={v === i ? 'on' : ''} onClick={() => on(i)}>{t}</button>)}</div>
const Rng = ({ l, v, min, max, step, f, on }: { l: string; v: number; min: number; max: number; step: number; f: (v: number) => string; on: (v: number) => void }) =>
  <label className="rg"><span>{l}<b>{f(v)}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={e => on(+e.target.value)} /></label>
const Tg = ({ l, v, on }: { l: string; v: boolean; on: (v: boolean) => void }) => <button className={v ? 'on' : ''} onClick={() => on(!v)}>{l}: {v ? 'Hidup' : 'Mati'}</button>

export default function ChessGame() {
  const cv = useRef<HTMLCanvasElement>(null), g = useRef<Game | null>(null), tt = useRef<any>(), tc = useRef<any>()
  const [lobby, setLobby] = useState(true), [mode, setMode] = useState(1), [side, setSide] = useState('w'), [sk, setSk] = useState(0), [bg, setBg] = useState(0)
  const [turn, setTurn] = useState(''), [toast, setToast] = useState(''), [cap, setCap] = useState(''), [over, setOver] = useState(''), [snd, setSnd] = useState(true), [busy, setBusy] = useState(false)
  const [gfx, setGfxS] = useState<Gfx>(() => loadGfx()), [menu, setMenu] = useState(false), [fps, setFps] = useState(0), [aa0] = useState(() => loadGfx().aa)
  useEffect(() => {
    const game = new Game(cv.current!, {
      turn: setTurn, over: setOver, busy: setBusy, fps: setFps,
      toast: t => { setToast(t); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(''), 1300) },
      caption: c => { setCap(c); clearTimeout(tc.current); if (c) tc.current = setTimeout(() => setCap(''), 1500) },
    }, loadGfx()); g.current = game; return () => game.dispose()
  }, [])
  const pickSkin = (i: number) => { setSk(i); g.current?.setSkin(i) }
  const pickBg = (i: number) => { setBg(i); g.current?.setBg(i) }
  const start = () => { setOver(''); setLobby(false); g.current?.start(mode, side) }
  const toLobby = () => { g.current?.toLobby(); setOver(''); setLobby(true) }
  const set = (p: Partial<Gfx>, custom = true) => { const n = { ...gfx, ...p, ...(custom ? { preset: 'kustom' } : {}) }; setGfxS(n); saveGfx(n); g.current?.setGfx(n) }
  const preset = (k: string) => set({ ...PRESETS[k], preset: k }, false)
  const pct = (v: number) => Math.round(v * 100) + '%'
  return (<>
    <canvas ref={cv} />
    {lobby && <div id="lobby"><div className="ttl"><small>CATUR 3D</small><h1>AETHER GAMBIT</h1></div>
      <div className="pan">
        <h3>Lawan</h3><div className="row">{['Pemula', 'Prajurit', 'Master', '2 Pemain'].map((t, i) => <button key={t} className={mode === i ? 'on' : ''} onClick={() => setMode(i)}>{t}</button>)}</div>
        <h3>Sisi</h3><div className="row">{[['w', 'Putih'], ['b', 'Hitam']].map(([v, t]) => <button key={v} className={side === v ? 'on' : ''} onClick={() => setSide(v)}>{t}</button>)}</div>
        <h3>Model catur</h3><div className="row sc">{SKINS.map((s, i) => <button key={s.n} className={sk === i ? 'on' : ''} onClick={() => pickSkin(i)}><i style={{ background: hex(s.w) }} /><i style={{ background: hex(s.b) }} />{s.n}</button>)}</div>
        <h3>Latar</h3><div className="row sc">{BGS.map((b, i) => <button key={b.n} className={bg === i ? 'on' : ''} onClick={() => pickBg(i)}>{b.n}</button>)}</div>
        <div className="row two"><button className="go" onClick={start}>Mulai duel</button><button className="gb" onClick={() => setMenu(true)}>Grafik</button></div>
      </div></div>}
    {!lobby && <div id="hud"><button disabled={busy && !over} onClick={toLobby}>Lobby</button>
      <div className="hb"><button disabled={busy} onClick={() => pickBg((bg + 1) % BGS.length)}>Latar</button><button disabled={busy} onClick={() => pickSkin((sk + 1) % SKINS.length)}>Skin</button>
        <button onClick={() => setMenu(true)}>Grafik</button><button onClick={() => { g.current?.mute(snd); setSnd(!snd) }}>{snd ? '🔊' : '🔇'}</button></div>
      <div id="turn">{turn}</div></div>}
    {gfx.showFps && <div className="fps">{fps} FPS</div>}
    <div id="toast" className={toast ? 'show' : ''}>{toast}</div>
    {cap && <div className="cap">{cap}</div>}
    {over && <div id="over"><h2>{over}</h2><button className="on" onClick={start}>Main lagi</button><button onClick={toLobby}>Ke lobby</button></div>}
    {menu && <div className="gfx"><div className="gp">
      <div className="gh"><h2>Grafik</h2><button className="on" onClick={() => setMenu(false)}>Selesai</button></div>
      <h3>Preset</h3><Seg v={['rendah', 'sedang', 'tinggi', 'ultra'].indexOf(gfx.preset)} o={['Rendah', 'Sedang', 'Tinggi', 'Ultra']} on={i => preset(['rendah', 'sedang', 'tinggi', 'ultra'][i])} />
      <h3>Tampilan</h3>
      <Rng l="Kecerahan" v={gfx.exposure} min={.4} max={1.4} step={.05} f={pct} on={v => set({ exposure: v })} />
      <Rng l="Intensitas cahaya" v={gfx.lights} min={.3} max={1.5} step={.05} f={pct} on={v => set({ lights: v })} />
      <Rng l="Pantulan lingkungan" v={gfx.env} min={0} max={1.5} step={.05} f={pct} on={v => set({ env: v })} />
      <Rng l="Bidang pandang" v={gfx.fov} min={35} max={70} step={1} f={v => v + '°'} on={v => set({ fov: v })} />
      <div className="row"><Tg l="Tone mapping" v={gfx.tone} on={v => set({ tone: v })} /><Tg l="Kabut" v={gfx.fog} on={v => set({ fog: v })} /></div>
      <h3>Performa</h3>
      <Rng l="Resolusi render" v={gfx.res} min={.5} max={1.5} step={.05} f={pct} on={v => set({ res: v })} />
      <p className="lb">Bayangan</p><Seg v={gfx.shadow} o={['Mati', 'Rendah', 'Sedang', 'Tinggi']} on={i => set({ shadow: i })} />
      <p className="lb">Batas FPS</p><Seg v={[30, 60, 0].indexOf(gfx.fps)} o={['30', '60', 'Bebas']} on={i => set({ fps: [30, 60, 0][i] })} />
      <div className="row"><Tg l="Kualitas adaptif" v={gfx.adaptive} on={v => set({ adaptive: v })} /><Tg l="Tampilkan FPS" v={gfx.showFps} on={v => set({ showFps: v })} /></div>
      <h3>Efek</h3>
      <p className="lb">Partikel</p><Seg v={gfx.particles} o={['Mati', 'Rendah', 'Normal', 'Tinggi']} on={i => set({ particles: i })} />
      <p className="lb">Debu atmosfer</p><Seg v={gfx.dust} o={['Mati', 'Sedikit', 'Banyak']} on={i => set({ dust: i })} />
      <div className="row"><Tg l="Guncangan kamera" v={gfx.shake} on={v => set({ shake: v })} /><Tg l="Anti-aliasing" v={gfx.aa} on={v => set({ aa: v })} /></div>
      {gfx.aa !== aa0 && <p className="lb">Anti-aliasing berlaku setelah halaman dimuat ulang. <button onClick={() => location.reload()}>Muat ulang</button></p>}
      <div className="row"><button onClick={() => { const n = { ...DEF }; setGfxS(n); saveGfx(n); g.current?.setGfx(n) }}>Reset ke bawaan</button></div>
    </div></div>}
  </>)
}
