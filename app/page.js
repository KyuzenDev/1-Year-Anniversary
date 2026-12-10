// Server component: membaca folder foto & musik, lalu mengurutkan dari terlama ke terbaru
import fs from "node:fs";
import path from "node:path";
import exifr from "exifr";
import Anniversary from "./Anniversary";

const daftar = (folder, pola) => {
  const dir = path.join(process.cwd(), "public", folder);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => pola.test(n)) : [];
};

// Contoh yang terbaca: IMG-20250103-WA0001, Screenshot_20250103_102211, 2025-01-03
function tanggalDariNama(nama) {
  // Angka 13 digit = timestamp (milidetik), contoh: ..._1764908975662.jpg
  const stempel = nama.match(/(?<!\d)1[5-9]\d{11}(?!\d)/);
  if (stempel) return new Date(Number(stempel[0]));
  const m = nama.match(
    /(20\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?:[-_ at]*(\d{2})[-.]?(\d{2})[-.]?(\d{2}))?/
  );
  if (!m) return null;
  const [, y, bl, tg, j = 0, mn = 0, dt = 0] = m;
  return new Date(+y, bl - 1, +tg, +j, +mn, +dt);
}

async function infoFoto(nama) {
  const file = path.join(process.cwd(), "public", "photos", nama);
  let tgl = null;
  try {
    tgl = (await exifr.parse(file, ["DateTimeOriginal"]))?.DateTimeOriginal;
  } catch {}
  tgl = tgl || tanggalDariNama(nama);
  return {
    nama,
    src: `/photos/${encodeURIComponent(nama)}`,
    waktu: (tgl || fs.statSync(file).mtime).getTime(),
    tanggal: tgl
      ? tgl.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
      : "",
  };
}

export default async function Page() {
  const foto = await Promise.all(daftar("photos", /\.(jpe?g|png|webp|gif)$/i).map(infoFoto));
  foto.sort((a, b) => a.waktu - b.waktu || a.nama.localeCompare(b.nama, "id", { numeric: true }));
  const lagu = daftar("music", /\.(mp3|m4a|ogg|wav)$/i)[0];
  return <Anniversary foto={foto} musik={lagu ? `/music/${encodeURIComponent(lagu)}` : null} />;
}
