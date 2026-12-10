"use client";

import { useEffect, useRef, useState } from "react";
import { Young_Serif, Caveat } from "next/font/google";

const serif = Young_Serif({ subsets: ["latin"], weight: "400" });
const tulisan = Caveat({ subsets: ["latin"] });

/* ====== GANTI BAGIAN INI ====== */
const NAMA = "Aku & Kamu";
const TANGGAL_JADIAN = "2025-12-11"; // format: tahun-bulan-tanggal
const PESAN = "Beda pulau, Beda server, Satu Hati. Terima kasih sudah bertahan satu tahun.";
// Berganti sendiri kira-kira tiap 2 detik
const CAPTION = [
  "Kamu teman obby favoritku, jatuh pun diulang bareng",
  "Jarak boleh jauh, tombol Join Friend tetap dekat",
  "Checkpoint kita: satu tahun tersimpan",
  "Lag boleh, asal perasaannya jangan disconnect",
  "Avatar kita sudah sering ketemu, sekarang giliran kita",
  "Dari semua pemain, aku tetap pilih party sama kamu",
];
// Opsional: caption khusus untuk foto tertentu, "nama file": "caption"
const CAPTION_KHUSUS = {};
/* ============================== */

const JEDA_MS = 350;
const MIRING = [-3, 2, -1, 3, -2];

export default function Anniversary({ foto: FOTO, musik }) {
  const [tick, setTick] = useState(0);
  const [main, setMain] = useState(true);
  const [hari, setHari] = useState(null);
  const [lagu, setLagu] = useState(false);
  const audio = useRef(null);
  const [siap, setSiap] = useState(false);
  const [termuat, setTermuat] = useState(0);
  const tumpukan = useRef(null);
  const memuat = termuat < FOTO.length;

  useEffect(() => {
    const [y, m, d] = TANGGAL_JADIAN.split("-").map(Number);
    setHari(Math.max(0, Math.floor((Date.now() - new Date(y, m - 1, d)) / 86400000)));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMain(false);
    // Hitung foto yang sudah selesai diunduh dan siap tampil
    let batal = false;
    let timer;
    setTermuat(0);
    const gambar = [...tumpukan.current.querySelectorAll("img")];
    Promise.all(
      gambar.map((img) =>
        img.decode().catch(() => {}).then(() => {
          if (!batal) setTermuat((n) => n + 1);
        })
      )
    ).then(() => {
      if (!batal) timer = setTimeout(() => setSiap(true), 1500);
    });
    return () => { batal = true; clearTimeout(timer); };
  }, [FOTO]);

  useEffect(() => {
    if (!siap || !main || FOTO.length === 0) return;
    const t = setInterval(() => setTick((n) => n + 1), JEDA_MS);
    return () => clearInterval(t);
  }, [siap, main, FOTO.length]);

  const putarLagu = () => {
    const a = audio.current;
    if (a.paused) a.play().catch(() => setLagu(false));
    else a.pause();
  };

  const index = FOTO.length ? tick % FOTO.length : 0;
  const foto = FOTO[index];
  const caption =
    (foto && CAPTION_KHUSUS[foto.nama]) || CAPTION[Math.floor(tick / 6) % CAPTION.length];

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-gradient-to-b from-[#cfeaff] to-[#ffd9e8] px-5 py-12 text-[#3d3a63]">
      <style>{`
        @keyframes naik { from { transform: translateY(0) rotate(0); opacity: 0 }
          15% { opacity: .8 } to { transform: translateY(-110vh) rotate(40deg); opacity: 0 } }
        @keyframes jepret { from { transform: scale(1.12); filter: sepia(.6) brightness(1.15) }
          to { transform: scale(1); filter: sepia(0) brightness(1) } }
        @media (prefers-reduced-motion: reduce) { .gerak { animation: none !important } }
      `}</style>

      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="gerak pointer-events-none absolute -bottom-10 opacity-0"
          style={{
            left: `${(i * 83) % 100}%`,
            fontSize: 16 + (i % 4) * 8,
            color: i % 2 ? "#ff9fc4" : "#8ccbff",
            animation: `naik ${9 + (i % 5) * 2}s linear ${i * 0.9}s infinite`,
          }}
        >
          ♥
        </span>
      ))}

      {memuat && (
        <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#cfeaff] to-[#ffd9e8]">
          <p className={`${tulisan.className} text-3xl`}>Memuat kenangan kita…</p>
          <div className="h-3 w-56 overflow-hidden rounded-full bg-white">
            <div
              className="h-full bg-[#ff9fc4] transition-all"
              style={{ width: `${(termuat / FOTO.length) * 100}%` }}
            />
          </div>
          <p>{termuat} dari {FOTO.length} foto</p>
        </div>
      )}

      <header className="z-10 text-center">
        <h1 className={`${serif.className} text-4xl sm:text-5xl`}>Satu tahun, {NAMA}</h1>
        <p className={`${tulisan.className} mt-2 min-h-8 text-2xl`}>
          {hari !== null && `${hari} hari bersama, dan terus bertambah`}
        </p>
      </header>

      <figure className="relative z-10 w-full max-w-sm">
        <div className="absolute inset-0 -rotate-6 rounded-md bg-[#a9d8ff]" />
        <div className="absolute inset-0 rotate-6 rounded-md bg-[#ffbdd6]" />

        <button
          onClick={() => setMain(!main)}
          aria-label={main ? "Jeda foto" : "Putar foto"}
          className="relative block w-full rounded-md bg-white p-3 pb-4 shadow-xl transition-transform duration-200"
          style={{ transform: `rotate(${MIRING[index % MIRING.length]}deg)` }}
        >
          <div className="aspect-[4/5] overflow-hidden bg-gradient-to-br from-[#a9d8ff] to-[#ffbdd6]">
            {/* Semua foto dipasang sekali, hanya yang aktif yang terlihat */}
            <div ref={tumpukan} className="relative h-full w-full">
              {FOTO.map((f, i) => (
                <img
                  key={f.src}
                  src={f.src}
                  alt=""
                  className={`gerak absolute inset-0 h-full w-full object-cover ${i === index ? "opacity-100" : "opacity-0"}`}
                  style={{ animation: i === index ? "jepret .3s ease-out" : "none" }}
                />
              ))}
              {!foto && <p className="p-4">Masukkan foto ke folder public/photos</p>}
            </div>
          </div>
          <figcaption className={`${tulisan.className} mt-3 flex min-h-16 items-center justify-center text-2xl leading-tight`}>
            {caption}
          </figcaption>
          <p className="min-h-5 text-sm opacity-70">{foto?.tanggal}</p>
        </button>
      </figure>

      <div className="z-10 flex flex-wrap justify-center gap-2">
        <button onClick={() => setMain(!main)} className="rounded-full bg-[#3d3a63] px-5 py-2 text-white">
          {main ? "Jeda foto" : "Putar foto"}
        </button>
        {musik && (
          <button onClick={putarLagu} className="rounded-full bg-white px-5 py-2 shadow">
            {lagu ? "Jeda musik" : "Putar musik"}
          </button>
        )}
      </div>

      {musik && (
        <audio ref={audio} src={musik} loop onPlay={() => setLagu(true)} onPause={() => setLagu(false)} />
      )}

      <p className={`${tulisan.className} z-10 max-w-md text-center text-3xl`}>{PESAN}</p>
    </main>
  );
}
