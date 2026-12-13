# Aether Gambit — Catur 3D (Next.js 14 + three.js)

```
app/            layout, halaman (client-only via dynamic import)
components/     ChessGame.tsx — lobby, HUD, overlay (React)
lib/engine/     chess.ts aturan murni · bot.ts pencarian · bot.worker.ts (bot jalan di Web Worker)
lib/game/       stage (renderer/kamera/kualitas adaptif) · backgrounds (10 latar) · skins (5 model bidak)
                fx (partikel InstancedMesh + primitif efek) · kills (24 animasi kill) · audio · controller
public/models/  slot model .glb eksternal
```
Jalankan: `npm install && npm run dev`. Deploy: push ke GitHub, import di Vercel (preset Next.js).
Optimasi: bot di worker, partikel satu InstancedMesh, template bidak di-clone (geometri dibagi), prop latar statis tanpa update matriks, resolusi/bayangan turun otomatis kalau FPS rendah.
