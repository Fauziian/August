import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, VolumeX, ChevronDown, X, Heart } from "lucide-react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import bouquetImage from "@/imports/image.png";
import bgMusic from "@/imports/music.mp3";
import babiesImage from "@/imports/babies.png";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Petal {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  startX: number;
  swayAmount: number;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  width: number;
  height: number;
  rotation: number;
  vx: number;
  vy: number;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const GALLERY = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=500&h=620&fit=crop&auto=format",
    caption: "Kecantikanmu seperti mawar yang mekar setiap pagi",
    alt: "Mawar pink indah close-up",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1615966650071-855b15f29ad1?w=500&h=620&fit=crop&auto=format",
    caption: "Bersamamu, setiap momen menjadi luar biasa",
    alt: "Pasangan romantis menari di pantai saat golden hour",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1589458456444-f7158a7e8a4f?w=500&h=620&fit=crop&auto=format",
    caption: "Kamu adalah taman bunga dalam hidupku",
    alt: "Mawar pink yang lembut",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1650658765299-c1470b7d9945?w=500&h=620&fit=crop&auto=format",
    caption: "Di setiap senja, aku selalu memikirkanmu",
    alt: "Pasangan berciuman saat matahari terbenam",
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1604154148015-67f46007e553?w=500&h=620&fit=crop&auto=format",
    caption: "Cintaku padamu tulus dan abadi seperti bunga ini",
    alt: "Mawar pink tilt-shift yang romantis",
  },
  {
    id: 6,
    url: "https://images.unsplash.com/photo-1640273296013-e4b54eaf52eb?w=500&h=620&fit=crop&auto=format",
    caption: "Bergandengan tangan, menuju masa depan bersama",
    alt: "Pasangan bergandengan tangan saat matahari terbenam",
  },
];

const PETAL_COLORS = ["#D4A5A5", "#E8C5C5", "#C4B5D0", "#F0D0D0", "#DDA5C0", "#E8D5E8"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makePetals(count: number): Petal[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 12,
    duration: 8 + Math.random() * 10,
    size: 9 + Math.random() * 14,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    startX: (Math.random() - 0.5) * 60,
    swayAmount: 20 + Math.random() * 40,
  }));
}

function makeConfetti(count: number): ConfettiPiece[] {
  const colors = ["#D4A5A5", "#C9963C", "#C4B5D0", "#F5D5D5", "#E8C5C5", "#FDEAC8", "#B8873A"];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 35 + Math.random() * 30,
    y: 45 + Math.random() * 15,
    color: colors[Math.floor(Math.random() * colors.length)],
    width: 5 + Math.random() * 10,
    height: 4 + Math.random() * 8,
    rotation: Math.random() * 360,
    vx: (Math.random() - 0.5) * 60,
    vy: -(25 + Math.random() * 45),
  }));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function GoldDivider() {
  return (
    <div className="flex items-center gap-3 my-6">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B8873A]/60" />
      <Heart className="w-3 h-3 text-[#B8873A] fill-[#B8873A]" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B8873A]/60" />
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p
      className="text-[#B8873A] tracking-[0.35em] text-[10px] md:text-xs uppercase mb-5"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {children}
    </p>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function App() {
  const [showModal, setShowModal] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isOpened, setIsOpened] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [petals] = useState(() => makePetals(22));
  const [countdown, setCountdown] = useState<number | null>(null);
  const [modalPhase, setModalPhase] = useState<"initial" | "countdown" | "reveal">("initial");
  const audioRef = useRef<HTMLAudioElement>(null);

  const scrollToNext = () => {
    document.getElementById("section-awal")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.muted = false;
      audio.play().catch(() => {});
    } else {
      audio.muted = true;
    }
    setIsMuted((m) => !m);
  };

  const handleYes = () => {
    setConfetti(makeConfetti(70));
    setShowModal(true);
    setModalPhase("initial");
    setCountdown(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setConfetti([]);
    setModalPhase("initial");
    setCountdown(null);
  };

  const startSurprise = () => {
    setModalPhase("countdown");
    setCountdown(10);
  };

  const handleOpenLetter = () => {
    setIsOpened(true);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      audio.play()
        .then(() => {
          setIsMuted(false);
        })
        .catch((err) => {
          console.log("Audio play error:", err);
        });
    }
  };

  // Lock body scroll when cover is active
  useEffect(() => {
    if (!isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  // Countdown timer for surprise
  useEffect(() => {
    if (modalPhase !== "countdown" || countdown === null) return;
    if (countdown <= 0) {
      setModalPhase("reveal");
      setConfetti(makeConfetti(120));
      return;
    }
    const t = setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [modalPhase, countdown]);

  // Clean up confetti after animation
  useEffect(() => {
    if (confetti.length > 0) {
      const t = setTimeout(() => setConfetti([]), 3500);
      return () => clearTimeout(t);
    }
  }, [confetti]);

  return (
    <div
      className="min-h-screen bg-background text-foreground overflow-x-hidden"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: "-100%", transition: { duration: 0.8, ease: [0.77, 0, 0.175, 1] } }}
            className="fixed inset-0 z-[100] bg-[#3D1A2E] flex flex-col items-center justify-center p-4 text-center overflow-hidden"
          >
            {/* Background image / overlay */}
            <div className="absolute inset-0 bg-[#3D1A2E]" />
            
            {/* Double gold border frame inside */}
            <div className="absolute inset-6 border border-[#B8873A]/45 pointer-events-none" />
            <div className="absolute inset-8 border border-[#B8873A]/20 pointer-events-none" />

            {/* Falling petals inside the cover screen */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {petals.slice(0, 10).map((petal) => (
                <div
                  key={petal.id}
                  className="absolute text-rose-400 opacity-70 pointer-events-none"
                  style={{
                    left: `${petal.left}%`,
                    fontSize: `${petal.size}px`,
                    animation: `petalDrift ${petal.duration}s linear infinite`,
                    animationDelay: `${petal.delay}s`,
                    top: `-10%`,
                    "--sway": `${Math.random() * 120 - 60}px`,
                  } as React.CSSProperties}
                >
                  🌸
                </div>
              ))}
            </div>

            {/* Content card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="relative z-10 max-w-sm w-full px-6 py-10 bg-[#3D1A2E]/80 backdrop-blur-md border border-[#B8873A]/30 rounded-lg shadow-2xl flex flex-col items-center"
            >
              {/* Heart Icon */}
              <div className="w-16 h-16 rounded-full bg-[#B8873A]/25 flex items-center justify-center mb-6 animate-pulse">
                <Heart className="w-8 h-8 text-[#B8873A] fill-[#B8873A]" />
              </div>

              <h2 
                className="text-white text-2xl mb-2 italic"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Untuk Sherly Agustina,
              </h2>
              <p className="text-white/60 text-[10px] tracking-[0.2em] uppercase mb-8">
                Malaikat Tanpa Sayapku
              </p>

              <button
                onClick={handleOpenLetter}
                className="px-6 py-3 bg-[#B8873A] hover:bg-[#A07228] text-white text-xs font-semibold uppercase tracking-wider rounded shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                Buka Surat Cinta 💌
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ── Background music ── */}
      <audio ref={audioRef} loop muted={isMuted} preload="auto">
        <source src={bgMusic} type="audio/mpeg" />
      </audio>

      {/* ── Fixed music control ── */}
      <button
        onClick={toggleMute}
        aria-label={isMuted ? "Putar musik latar" : "Matikan musik latar"}
        className="fixed top-5 right-5 z-50 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-[#B8873A]/30 flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white hover:border-[#B8873A]/60"
      >
        {isMuted
          ? <VolumeX className="w-4 h-4 text-[#B8873A]" />
          : <Volume2 className="w-4 h-4 text-[#B8873A]" />
        }
      </button>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

        {/* Background image */}
        <div className="absolute inset-0 bg-[#3D1A2E]">
          <img
            src="https://images.unsplash.com/photo-1591969851586-adbbd4accf81?w=1920&h=1200&fit=crop&auto=format"
            alt="Pasangan romantis dalam cahaya emas"
            className="w-full h-full object-cover opacity-70 scale-105"
            loading="eager"
            style={{ transform: "scale(1.06)" }}
          />
          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#3D1A2E]/70 via-[#3D1A2E]/30 to-[#F9F0E8]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3D1A2E]/30 via-transparent to-[#3D1A2E]/20" />
        </div>

        {/* Falling petals */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {petals.map((petal) => (
            <div
              key={petal.id}
              className="absolute"
              style={{
                left: `${petal.left}%`,
                top: "-30px",
                width: petal.size,
                height: petal.size * 0.65,
                backgroundColor: petal.color,
                borderRadius: "80% 0 80% 0",
                opacity: 0.75,
                animation: `petalDrift ${petal.duration}s ${petal.delay}s linear infinite`,
                "--sway": `${petal.swayAmount}px`,
              } as React.CSSProperties}
            />
          ))}
        </div>

        {/* Hero text */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p
              className="text-[#E8C5C5] tracking-[0.4em] text-[10px] md:text-xs uppercase mb-7 opacity-90"
            >
              ✦ &nbsp; Sebuah Surat Cinta &nbsp; ✦
            </p>

            <h1
              className="text-white leading-tight mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              <span className="italic font-light text-4xl sm:text-5xl md:text-7xl block">
                Untuk Sherly Agustina,
              </span>
              <span className="font-semibold text-3xl sm:text-4xl md:text-6xl text-[#F0D0D0] block mt-2">
                Malaikat Tanpa Sayapku.
              </span>
            </h1>

            <div className="flex items-center justify-center gap-4 my-7">
              <div className="h-px w-16 md:w-24 bg-[#B8873A]/60" />
              <Heart className="w-4 h-4 text-[#D4A5A5] fill-[#D4A5A5]" />
              <div className="h-px w-16 md:w-24 bg-[#B8873A]/60" />
            </div>

            <p className="text-white/75 text-sm md:text-lg max-w-xl mx-auto leading-relaxed">
              Ada sesuatu yang harus kukatakan... sebuah kisah yang dimulai saat aku bertemu denganmu.
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8, duration: 1 }}
            onClick={scrollToNext}
            className="flex flex-col items-center gap-2 mx-auto mt-12 text-white/60 hover:text-white/90 transition-colors duration-400 group"
          >
            <span className="tracking-[0.25em] text-[10px] uppercase">
              Kenapa Kamu Istimewa?
            </span>
            <ChevronDown className="w-5 h-5 animate-bounce mt-1" />
          </motion.button>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 1 — Awal Mula
      ══════════════════════════════════════════ */}
      <section
        id="section-awal"
        className="py-24 md:py-36 px-6 bg-background"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-24 items-center">

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <SectionLabel>✦ Awal Mula</SectionLabel>
            <h2
              className="text-foreground leading-snug mb-2"
              style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 3.2rem)" }}
            >
              Bagaimana Kamu{" "}
              <em className="italic" style={{ color: "#C9603A" }}>
                Mengubah Segalanya
              </em>
            </h2>
            <GoldDivider />

            <p className="text-muted-foreground text-sm md:text-base leading-[1.9] mb-5">
              Setiap hariku terasa lebih cerah sejak kamu datang. Senyummu, tawamu,
              kebaikan hatimu... semuanya membuatku jatuh cinta berulang kali, tanpa henti,
              tanpa syarat.
            </p>
            <p className="text-muted-foreground text-sm md:text-base leading-[1.9] mb-5">
              Kamu bukan hanya seseorang yang kucintai, tapi juga inspirasiku. Dalam setiap
              langkahku, ada bayanganmu yang memberi kekuatan. Dalam setiap doa yang kupanjatkan,
              namamu selalu ada.
            </p>
            <p
              className="text-foreground text-sm md:text-base leading-[1.9] italic border-l-2 border-[#B8873A] pl-5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              "Bertemu denganmu adalah hadiah terbaik yang pernah kuterima dari semesta."
            </p>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="relative"
          >
            {/* Gold frame */}
            <div className="absolute -top-3 -left-3 -bottom-3 -right-3 border border-[#B8873A]/35" />
            <div className="absolute -top-1.5 -left-1.5 -bottom-1.5 -right-1.5 border border-[#B8873A]/20" />

            <div className="overflow-hidden bg-[#E8D5C0]">
              <img
                src={babiesImage}
                alt="Dua bayi lucu menggemaskan"
                className="w-full aspect-[4/3] object-cover object-center transition-transform duration-[1.4s] hover:scale-105"
                loading="lazy"
              />
            </div>

            {/* Caption card */}
            <div className="absolute bottom-5 left-5 right-5 bg-white/88 backdrop-blur-sm border-l-2 border-[#B8873A] px-5 py-3">
              <p
                className="text-foreground text-xs italic"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Bersamamu, segalanya terasa sempurna dan bermakna.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 2 — Gallery
      ══════════════════════════════════════════ */}
      <section
        id="section-kenangan"
        className="py-24 md:py-36 px-6"
        style={{ background: "linear-gradient(135deg, #F5EDE0 0%, #EDE0F0 50%, #F5EDE0 100%)" }}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9 }}
            className="text-center mb-16"
          >
            <SectionLabel>✦ Kenangan Indah ✦</SectionLabel>
            <h2
              className="text-foreground"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(1.8rem, 4vw, 3.2rem)",
                lineHeight: 1.3,
              }}
            >
              Kenangan yang Tak Terlupakan
            </h2>
            <div className="flex items-center justify-center gap-3 mt-6">
              <div className="h-px w-12 bg-[#B8873A]/50" />
              <Heart className="w-3 h-3 text-[#B8873A] fill-[#B8873A]" />
              <div className="h-px w-12 bg-[#B8873A]/50" />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {GALLERY.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 45 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.75, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group relative"
              >
                {/* Champagne gold frame */}
                <div className="absolute -inset-[3px] border border-[#B8873A]/55" />
                <div className="absolute -inset-[1px] border border-[#B8873A]/25" />

                <div className="overflow-hidden bg-[#DFC8B8]">
                  <img
                    src={item.url}
                    alt={item.alt}
                    className="w-full h-64 sm:h-72 object-cover transition-transform duration-700 group-hover:scale-107"
                    loading="lazy"
                    style={{ transition: "transform 0.9s cubic-bezier(0.22,1,0.36,1)" }}
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3D1A2E]/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                <div className="bg-card/90 backdrop-blur-sm border-t border-[#B8873A]/20 px-4 py-3">
                  <p
                    className="text-muted-foreground text-[11px] text-center italic"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {item.caption}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 3 — Proposal / CTA
      ══════════════════════════════════════════ */}
      <section
        id="section-proposal"
        className="relative py-32 md:py-48 px-6 overflow-hidden"
      >
        {/* Background */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg, #2E0E20 0%, #4A1A38 40%, #6A2A50 70%, #3E1228 100%)",
          }}
        />
        {/* Soft glow overlays */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 20% 50%, #D4A5A5, transparent), radial-gradient(ellipse 60% 50% at 80% 50%, #C4B5D0, transparent)",
          }}
        />
        {/* Gold shimmer lines */}
        <div className="absolute inset-0 opacity-10"
          style={{
            background: "repeating-linear-gradient(45deg, transparent, transparent 80px, rgba(180,135,58,0.15) 80px, rgba(180,135,58,0.15) 81px)",
          }}
        />

        {/* Decorative quotes */}
        <div
          className="absolute top-6 left-6 text-[#D4A5A5]/15 select-none leading-none"
          style={{ fontFamily: "'Playfair Display', serif", fontSize: "10rem" }}
        >
          ❝
        </div>
        <div
          className="absolute bottom-6 right-6 text-[#D4A5A5]/15 select-none leading-none rotate-180"
          style={{ fontFamily: "'Playfair Display', serif", fontSize: "10rem" }}
        >
          ❝
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[#D4A5A5] tracking-[0.4em] text-[10px] md:text-xs uppercase mb-7">
              ✦ Pertanyaan Terbesar dalam Hidupku ✦
            </p>

            <div className="flex justify-center gap-2 mb-8">
              {[0, 0.2, 0.4].map((delay, i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.6, delay, ease: "easeInOut" }}
                >
                  <Heart className="w-4 h-4 text-[#D4A5A5] fill-[#D4A5A5]" />
                </motion.div>
              ))}
            </div>

            <h2
              className="text-white leading-snug mb-6"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(1.5rem, 3.5vw, 2.8rem)",
              }}
            >
              <em>"Sherly Agustina, kamu adalah jawaban dari doa-doaku."</em>
            </h2>

            <p className="text-white/65 text-sm md:text-base leading-relaxed mb-4">
              Kamu adalah rumah yang selalu kurindukan. Setiap pagi bersamamu adalah anugerah,
              dan setiap malam aku bersyukur atas kehadiranmu dalam hidupku.
            </p>

            <p
              className="text-[#F0D0D8] text-lg md:text-2xl italic mb-14 leading-relaxed"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Maukah kamu menjadi pendamping hidupku?
              <br />
              Maukah kamu menjadi pacarku?
            </p>

            {/* Gold CTA button */}
            <motion.button
              onClick={handleYes}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="relative inline-flex items-center gap-3 px-10 py-5 text-white tracking-[0.2em] text-sm uppercase overflow-hidden group"
              style={{
                background: "linear-gradient(135deg, #A07228 0%, #C9963C 40%, #E0B050 70%, #B8873A 100%)",
                boxShadow: "0 0 0 1px rgba(225,180,80,0.4), 0 8px 32px rgba(180,135,58,0.35)",
              }}
            >
              {/* Shine sweep */}
              <span
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)",
                }}
              />
              <Heart className="w-4 h-4 fill-white relative z-10" />
              <span className="relative z-10">YA, AKU MAU ❤️</span>
              <Heart className="w-4 h-4 fill-white relative z-10" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="py-14 bg-background text-center border-t border-[#B8873A]/15">
        <p
          className="text-muted-foreground text-sm italic mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Dengan segenap cinta — untukmu, Sherly Agustina.
        </p>
        <div className="flex justify-center gap-2">
          {[...Array(5)].map((_, i) => (
            <Heart key={i} className="w-3 h-3 text-[#D4A5A5] fill-[#D4A5A5]" />
          ))}
        </div>
        <p className="text-muted-foreground/50 text-[10px] tracking-widest uppercase mt-5">
          Hanya untukmu ✦ Selamanya
        </p>
      </footer>

      {/* ══════════════════════════════════════════
          MODAL + CONFETTI
      ══════════════════════════════════════════ */}
      <AnimatePresence>
        {showModal && (
          <>
            {/* Confetti layer */}
            <div className="fixed inset-0 z-[60] pointer-events-none overflow-hidden">
              {confetti.map((piece) => (
                <motion.div
                  key={piece.id}
                  initial={{
                    x: `${piece.x}vw`,
                    y: `${piece.y}vh`,
                    opacity: 1,
                    rotate: piece.rotation,
                    scale: 1,
                  }}
                  animate={{
                    x: `${piece.x + piece.vx}vw`,
                    y: `${piece.y + piece.vy + 120}vh`,
                    opacity: 0,
                    rotate: piece.rotation + 900,
                    scale: 0.3,
                  }}
                  transition={{ duration: 2.8, ease: [0.1, 0.4, 0.8, 1] }}
                  style={{
                    position: "absolute",
                    width: piece.width,
                    height: piece.height,
                    backgroundColor: piece.color,
                    borderRadius: "50% 50% 50% 0",
                  }}
                />
              ))}
            </div>

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              {/* Backdrop */}
              <motion.div
                className="absolute inset-0 bg-[#2E0E20]/80 backdrop-blur-sm"
                onClick={closeModal}
              />

              {/* Modal card */}
              <motion.div
                initial={{ scale: 0.75, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.8, opacity: 0, y: 30 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="relative z-10 bg-card max-w-md w-full text-center overflow-hidden"
                style={{ boxShadow: "0 0 0 1.5px rgba(180,135,58,0.5), 0 25px 60px rgba(61,26,46,0.5)" }}
              >
                {/* Double gold border */}
                <div className="absolute inset-0 border-2 border-[#B8873A]/45 pointer-events-none z-20" />
                <div className="absolute inset-[5px] border border-[#B8873A]/20 pointer-events-none z-20" />

                {/* Close */}
                <button
                  onClick={closeModal}
                  className="absolute top-3 right-3 z-30 w-7 h-7 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-foreground" />
                </button>

                {/* Real bouquet photo */}
                <div
                  className="w-full flex items-center justify-center py-6 px-6"
                  style={{
                    background:
                      "radial-gradient(ellipse 80% 80% at 50% 60%, #F5D5E8 0%, #EDE0F5 50%, #F8EEF5 100%)",
                    minHeight: "280px",
                  }}
                >
                  <ImageWithFallback
                    src={bouquetImage}
                    alt="Buket mawar dusty pink, mawar lavender, anyelir pink, dan kertas pembungkus hologram untuk Sherly Agustina"
                    className="w-56 h-56 md:w-64 md:h-64 object-contain drop-shadow-xl"
                    style={{ filter: "drop-shadow(0 20px 40px rgba(180,100,140,0.35))" }}
                  />
                </div>

                {/* Modal body */}
                <div className="px-7 pb-8 pt-4">

                  <AnimatePresence mode="wait">

                    {/* ── Phase: Initial ── */}
                    {modalPhase === "initial" && (
                      <motion.div
                        key="initial"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                      >
                        <div className="flex justify-center gap-1 mb-4">
                          {[...Array(5)].map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.3 + i * 0.08, type: "spring" }}
                            >
                              <Heart className="w-4 h-4 text-[#D4A5A5] fill-[#D4A5A5]" />
                            </motion.div>
                          ))}
                        </div>

                        <h3
                          className="text-foreground text-xl italic mb-3"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Terima Kasih, Sherly 🌸
                        </h3>

                        <p className="text-muted-foreground text-xs leading-relaxed mb-6">
                          Hatiku penuh dengan kebahagiaan yang tak terkira.
                          Ada sesuatu yang ingin aku berikan untukmu...
                        </p>

                        <motion.button
                          onClick={startSurprise}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="inline-flex items-center gap-2 px-6 py-3 text-white text-xs tracking-[0.15em] uppercase"
                          style={{
                            background: "linear-gradient(135deg, #A07228, #C9963C, #E0B050)",
                            boxShadow: "0 4px 15px rgba(180,135,58,0.4)",
                          }}
                        >
                          <Heart className="w-4 h-4 fill-white" />
                          Lihat Kejutanmu 🎁
                        </motion.button>

                        <p
                          className="text-muted-foreground/60 text-[10px] mt-4 italic"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          "Karena cintaku, nyata adanya."
                        </p>
                      </motion.div>
                    )}

                    {/* ── Phase: Countdown ── */}
                    {modalPhase === "countdown" && (
                      <motion.div
                        key="countdown"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.2 }}
                        transition={{ duration: 0.4 }}
                        className="py-4"
                      >
                        <p
                          className="text-muted-foreground text-xs italic mb-6"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Tutup matamu sebentar... 🌸
                        </p>

                        {/* Big countdown number */}
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={countdown}
                            initial={{ scale: 2, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            className="flex items-center justify-center w-28 h-28 mx-auto rounded-full -mt-2 mb-4"
                            style={{
                              background: "radial-gradient(circle, #F5D5E8, #EDE0F5)",
                              boxShadow: "0 0 40px rgba(180,135,58,0.35), 0 0 0 2px rgba(180,135,58,0.3)",
                            }}
                          >
                            <span
                              className="text-5xl font-bold leading-none"
                              style={{ color: "#B8873A", fontFamily: "'Playfair Display', serif", lineHeight: 1, display: "block", transform: "translateY(-4px)" }}
                            >
                              {countdown}
                            </span>
                          </motion.div>
                        </AnimatePresence>

                        <motion.p
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="text-[#B8873A] text-sm font-semibold tracking-widest uppercase"
                        >
                          ✨ Sebentar lagi... ✨
                        </motion.p>

                        <p className="text-muted-foreground/60 text-[10px] mt-3">
                          Jangan buka mata dulu ya 😊
                        </p>
                      </motion.div>
                    )}

                    {/* ── Phase: Reveal ── */}
                    {modalPhase === "reveal" && (
                      <motion.div
                        key="reveal"
                        initial={{ opacity: 0, scale: 0.7, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.1 }}
                        className="py-2"
                      >
                        {/* Celebration hearts burst */}
                        <div className="relative flex justify-center mb-2">
                          {[...Array(7)].map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                              animate={{
                                scale: [0, 1.5, 0],
                                x: Math.cos((i / 7) * Math.PI * 2) * 55,
                                y: Math.sin((i / 7) * Math.PI * 2) * 55,
                                opacity: [1, 1, 0],
                              }}
                              transition={{ duration: 1.2, delay: i * 0.07, ease: "easeOut" }}
                              className="absolute top-1/2 left-1/2"
                              style={{ translateX: "-50%", translateY: "-50%" }}
                            >
                              <Heart className="w-5 h-5 fill-[#D4A5A5] text-[#D4A5A5]" />
                            </motion.div>
                          ))}
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.3, 1] }}
                            transition={{ type: "spring", delay: 0.2 }}
                          >
                            <Heart className="w-12 h-12 fill-[#B8873A] text-[#B8873A]" />
                          </motion.div>
                        </div>

                        <motion.h3
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                          className="text-foreground text-xl italic mb-2 mt-4"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Buka Matamu Sekarang! 🌹
                        </motion.h3>

                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.6 }}
                          className="text-muted-foreground text-xs leading-relaxed mb-4"
                        >
                          Buket mawar yang ada di gambar ini...
                          <br />
                          <span className="font-semibold text-[#B8873A]">nyata dan ada di tanganku sekarang</span> 🌸
                        </motion.p>

                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.8, type: "spring" }}
                          className="inline-block px-6 py-3 text-white text-sm font-bold tracking-wider rounded-sm"
                          style={{
                            background: "linear-gradient(135deg, #A07228, #C9963C, #E0B050)",
                            boxShadow: "0 0 30px rgba(180,135,58,0.5)",
                          }}
                        >
                          🌹 Aku Mencintaimu, Sayangku Cintaku 🌹
                        </motion.div>

                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.2 }}
                          className="text-muted-foreground/60 text-[10px] mt-4 italic"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          "Karena cintaku, nyata adanya."
                        </motion.p>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Global keyframe styles ── */}
      <style>{`
        @keyframes petalDrift {
          0% {
            transform: translateY(-30px) translateX(0px) rotate(0deg);
            opacity: 0;
          }
          5% { opacity: 0.75; }
          25% {
            transform: translateY(25vh) translateX(var(--sway)) rotate(120deg);
          }
          50% {
            transform: translateY(50vh) translateX(calc(var(--sway) * -0.6)) rotate(240deg);
          }
          75% {
            transform: translateY(75vh) translateX(var(--sway)) rotate(330deg);
          }
          95% { opacity: 0.5; }
          100% {
            transform: translateY(105vh) translateX(0px) rotate(420deg);
            opacity: 0;
          }
        }

        html { scroll-behavior: smooth; }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb {
          background: rgba(180, 135, 58, 0.35);
          border-radius: 2px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(180, 135, 58, 0.65);
        }
      `}</style>
    </div>
  );
}
