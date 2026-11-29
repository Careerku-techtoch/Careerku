# BASELINE.md — Frontend Baseline (`T-000`)

Catatan hasil baseline sebelum memulai perubahan refactor pada backlog (`FRONTEND_FIX_BACKLOG.md`).

- **Tanggal:** 2026-11-29
- **Branch:** `masterplan/frontend-fix` (tracking `origin/masterplan/frontend-fix`)
- **Base commit:** `1ca1ca8` (`feat(video): update explainer with new compass logo, real UI, and MacBook laptop mockup`, di atas `main` `50ccabb`)
- **Direktori kerja:** `frontend/`
- **Runtime:** Node `v24.12.0`, npm `11.6.2`
- **Cakupan perubahan di `T-000`:** Tidak ada perubahan pada kode sumber `frontend/`, `package.json`, atau `package-lock.json`.

---

## Hasil Pemeriksaan Baseline

| Perintah | Script / Tool | Exit Code | Ringkasan Output | Status |
| :--- | :--- | :---: | :--- | :--- |
| `npm ci` | npm (`package-lock.json`) | `0` | `added 79 packages, and audited 86 packages in 1m`; `found 0 vulnerabilities` | Lulus |
| `npm run build` | `tsc -b && vite build` (`vite v8.3.8`) | `0` | `2326 modules transformed`, `built in 1.49s`; bundle JS `748.59 kB` (`gzip: 222.75 kB`), CSS `60.53 kB` (`gzip: 10.90 kB`), HTML `0.80 kB`; 1 catatan info chunk > 500 kB | Lulus |
| `npm run lint` | `oxlint` | `0` | `Found 0 warnings and 0 errors` (`83ms`, `33 files`, `116 rules`) | Lulus |

---

## Log Output Utama

### `npm ci`
```text
added 79 packages, and audited 86 packages in 1m
found 0 vulnerabilities
```

### `npm run build`
```text
> frontend@0.0.0 build
> tsc -b && vite build

vite v8.3.8 building client environment for production...
transforming...
✓ 2326 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.80 kB │ gzip:   0.45 kB
dist/assets/index-DE8WcUkS.css   60.53 kB │ gzip:  10.90 kB
dist/assets/index-DNyGTfIv.js   748.59 kB │ gzip: 222.75 kB
✓ built in 1.49s
```
Catatan: `[plugin builtin:vite-reporter]` menampilkan peringatan ukuran chunk (`748.59 kB` > `500 kB`), tidak menggagalkan build.

### `npm run lint`
```text
> frontend@0.0.0 lint
> oxlint

Found 0 warnings and 0 errors.
Finished in 83ms on 33 files with 116 rules using 12 threads.
```

---

## Celah yang Masih Ada Saat Baseline
- Belum ada `vitest` dan belum ada skrip `test` / `check` di `frontend/package.json` (dijadwalkan di `T-001`).
- Belum ada mekanisme karantina `src/_deferred/` di `tsconfig.app.json` dan `.oxlintrc.json` (dijadwalkan di `T-002`).
