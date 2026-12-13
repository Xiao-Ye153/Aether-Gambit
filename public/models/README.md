# Slot model 3D (.glb)
Skin sekarang memakai model prosedural (lib/game/skins.ts). Untuk memakai model gratis dari internet:
1. Ambil set berlisensi CC0/bebas pakai (mis. OpenGameArt "Chess board & pieces", Kubo "3D Voxel Chess Pack" di itch.io), cek lisensinya.
2. Ekspor ke .glb, taruh di folder ini (mis. `staunton.glb`), dengan node bernama pawn/rook/knight/bishop/queen/king.
3. Tambahkan loader GLTFLoader di `makePiece()` dan petakan nama node ke tipe bidak.
