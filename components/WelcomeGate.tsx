"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BEE, FLIGHT_PATH, PETALS } from "@/lib/bhramara-mark";
import { LPDP_VALUES } from "@/lib/values";
import { BeeArt, MarkDefs, PetalArt } from "@/components/BhramaraMark";
import { faMusic, faPlay, faXmark } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { VIDEO_EVENT } from "@/components/Film";

const AUDIO_SRC = "/assets/lagu-angkatan-bhramara-patria.mp3";
const LRC_SRC = "/assets/lagu-angkatan-bhramara-patria.lrc";
const STORAGE_KEY = "bp-gate-entered";
const TARGET_VOLUME = 0.7;

// The gate's own exit writes the flag, so there is nothing to subscribe to.
const subscribe = () => () => {};
const readEntered = () => sessionStorage.getItem(STORAGE_KEY) === "1";

type LyricLine = { time: number; text: string };

function parseLrc(raw: string): LyricLine[] {
  const out: LyricLine[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*\[([0-9:.]+)\]\s*(.*)$/);
    if (!m) continue;
    const parts = m[1].split(":").map(Number);
    let sec = 0;
    if (parts.length === 3) sec = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else if (parts.length === 2) sec = parts[0] * 60 + parts[1];
    else sec = parts[0];
    const text = m[2].trim();
    if (text && !Number.isNaN(sec)) out.push({ time: sec, text });
  }
  return out.sort((a, b) => a.time - b.time);
}

function EqIcon() {
  return (
    <span
      style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 16 }}
      aria-hidden
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="gate-eq"
          style={{
            width: 3,
            height: 16,
            borderRadius: 2,
            background: "#5E2329",
            transformOrigin: "bottom",
            animation: `eqBar 0.9s ease-in-out ${i * 0.15}s infinite`,
          }}
        />
      ))}
    </span>
  );
}

export default function WelcomeGate() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lyricsRef = useRef<LyricLine[]>([]);
  const activeIdxRef = useRef<number>(-1);
  const progressRef = useRef<HTMLDivElement>(null);

  // Sessions that already entered skip the gate. An inline script in the root
  // layout hides it before first paint, so it never flashes on reload.
  const enteredBefore = useSyncExternalStore(subscribe, readEntered, () => false);
  const [finished, setFinished] = useState(false);
  const [closing, setClosing] = useState(false);
  const entered = enteredBefore || finished;
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [lyricsOpen, setLyricsOpen] = useState(true);
  const [activeIdx, setActiveIdx] = useState(-1);

  // Load + parse the .lrc once.
  useEffect(() => {
    let alive = true;
    fetch(LRC_SRC, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : ""))
      .then((t) => {
        if (!alive) return;
        const parsed = parseLrc(t);
        lyricsRef.current = parsed;
        setLyrics(parsed);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // While the gate covers the screen, lock scrolling and keep focus out of the page behind it.
  useEffect(() => {
    if (entered) return;
    const site = document.getElementById("site");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    site?.setAttribute("inert", "");
    return () => {
      document.body.style.overflow = prev;
      site?.removeAttribute("inert");
    };
  }, [entered]);

  // Karaoke sync loop — runs only while the song plays.
  useEffect(() => {
    if (!playing) return;
    const audio = audioRef.current;
    if (!audio) return;

    const tick = () => {
      const lines = lyricsRef.current;
      const t = audio.currentTime;
      let idx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].time <= t) idx = i;
        else break;
      }
      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
      }
      if (progressRef.current) {
        let p = 0;
        if (idx >= 0) {
          const start = lines[idx].time;
          const end =
            idx + 1 < lines.length
              ? lines[idx + 1].time
              : audio.duration || start + 4;
          p = end > start ? Math.min(1, (t - start) / (end - start)) : 0;
        }
        progressRef.current.style.width = `${p * 100}%`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  useEffect(() => {
    return () => {
      if (fadeRef.current) window.clearInterval(fadeRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // A video on the page takes over from the song.
  useEffect(() => {
    const pause = () => {
      audioRef.current?.pause();
      setPlaying(false);
      setLyricsOpen(false);
    };
    window.addEventListener(VIDEO_EVENT, pause);
    return () => window.removeEventListener(VIDEO_EVENT, pause);
  }, []);

  function fadeInVolume() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    if (fadeRef.current) window.clearInterval(fadeRef.current);
    fadeRef.current = window.setInterval(() => {
      if (!audioRef.current) return;
      const next = Math.min(TARGET_VOLUME, audioRef.current.volume + 0.04);
      audioRef.current.volume = next;
      if (next >= TARGET_VOLUME && fadeRef.current) {
        window.clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    }, 90);
  }

  function handleEnter(withSong: boolean) {
    const audio = audioRef.current;
    if (audio && withSong) {
      audio
        .play()
        .then(() => {
          fadeInVolume();
          setStarted(true);
          setPlaying(true);
        })
        .catch(() => {
          // Autoplay blocked — the floating control lets the user start it.
          setPlaying(false);
        });
    }
    setClosing(true);
  }

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setStarted(true);
          setPlaying(true);
        })
        .catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  const currentText = activeIdx >= 0 ? lyrics[activeIdx]?.text : null;
  const nextText = lyrics[activeIdx + 1]?.text ?? null;
  const showKaraoke = entered && started && lyricsOpen && lyrics.length > 0;
  const showReopen = entered && started && !lyricsOpen && lyrics.length > 0;

  return (
    <>
      {/* Rendered once at the layout level so playback survives page navigation. */}
      <audio ref={audioRef} src={AUDIO_SRC} loop preload="auto" />

      {!entered && (
        <div
          className={`gate${closing ? " is-closing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Selamat datang di Bhramara Patria"
          onAnimationEnd={(e) => {
            if (e.target !== e.currentTarget || !closing) return;
            sessionStorage.setItem(STORAGE_KEY, "1");
            setFinished(true);
          }}
        >
          <div className="gate-stage">
            {/* Lockup in the coordinates of logo-bhramara-patria-colored.png */}
            <svg className="gate-lockup" viewBox="78 220 1888 760" role="img" aria-label="PK-236 Bhramara Patria">
              <MarkDefs id="gate" />
              <g transform="translate(11 145) scale(.77)">
                <linearGradient id="gate-trail-start" gradientUnits="userSpaceOnUse" x1="1650" y1="-250" x2="1200" y2="100">
                  <stop stopColor="#fff" stopOpacity="0" />
                  <stop offset="1" stopColor="#fff" />
                </linearGradient>
                <mask id="gate-trail" maskUnits="userSpaceOnUse" x="-400" y="-800" width="2800" height="2400">
                  <path className="gate-trail-reveal" d={FLIGHT_PATH} pathLength={1} stroke="url(#gate-trail-start)" />
                </mask>
                <path className="gate-trail" d={FLIGHT_PATH} mask="url(#gate-trail)" />
                {PETALS.map((p, i) => (
                  <g key={p.color} className="gate-petal" style={{ animationDelay: `${p.opensAt}ms` }}>
                    <PetalArt id="gate" index={i} />
                  </g>
                ))}
                <g
                  className="gate-bee"
                  style={{
                    offsetPath: `path("${FLIGHT_PATH}")`,
                    ["--seat" as string]: `translate(${BEE.seat.x}px, ${BEE.seat.y}px) rotate(${BEE.seat.angle}deg)`,
                  }}
                >
                  <BeeArt />
                </g>
              </g>
              <image className="gate-wordmark" href="/assets/wordmark-bhramara-patria.png" x="926" y="272" width="1024" height="632" />
            </svg>

            <ul className="gate-values">
              {LPDP_VALUES.map((v, i) => (
                <li key={v.title} style={{ animationDelay: `${PETALS[i].opensAt}ms` }}>
                  <span aria-hidden style={{ background: PETALS[i].color }} />
                  {v.title}
                </li>
              ))}
            </ul>

            <div className="gate-actions">
              <button type="button" className="btn btn-gold press" disabled={closing} onClick={() => handleEnter(true)}>
                Masuk dengan lagu angkatan
              </button>
              <button type="button" className="btn btn-plain press" disabled={closing} onClick={() => handleEnter(false)}>
                Masuk tanpa suara
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating control cluster: karaoke card + play/pause */}
      {entered && (
        <div
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            zIndex: 9998,
            display: "flex",
            alignItems: "flex-end",
            gap: 12,
            maxWidth: "calc(100vw - 40px)",
          }}
        >
          {showKaraoke && (
            <div
              style={{
                width: "min(320px, calc(100vw - 96px))",
                background: "rgba(255,253,248,0.94)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                border: "1px solid rgba(233,169,60,0.4)",
                borderRadius: 18,
                padding: "13px 16px 15px",
                boxShadow: "0 14px 34px rgba(94,35,41,0.16)",
                animation: "controlIn 0.4s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 9,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#C06A2A",
                  }}
                >
                  {playing ? <EqIcon /> : <Icon icon={faMusic} size={13} />}
                  Lirik lagu
                </span>
                <button
                  type="button"
                  onClick={() => setLyricsOpen(false)}
                  aria-label="Sembunyikan lirik"
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: "#A07A5E",
                    fontSize: 20,
                    lineHeight: 1,
                    width: 44,
                    height: 44,
                    margin: "-12px -14px -12px 0",
                  }}
                >
                  <Icon icon={faXmark} size={16} />
                </button>
              </div>

              <div style={{ minHeight: 44 }}>
                <div
                  key={activeIdx}
                  className="font-display"
                  style={{
                    fontSize: 16.5,
                    fontWeight: 700,
                    lineHeight: 1.32,
                    color: currentText ? "#8E343A" : "#B08A6C",
                    animation: "lyricIn 0.4s ease",
                  }}
                >
                  {currentText ?? "♪ ♪ ♪"}
                </div>
                {nextText && (
                  <div
                    style={{
                      fontSize: 13,
                      lineHeight: 1.35,
                      color: "#A78B77",
                      marginTop: 5,
                    }}
                  >
                    {nextText}
                  </div>
                )}
              </div>

              {/* progress toward next line */}
              <div
                style={{
                  marginTop: 11,
                  height: 3,
                  borderRadius: 3,
                  background: "rgba(233,169,60,0.22)",
                  overflow: "hidden",
                }}
              >
                <div
                  ref={progressRef}
                  style={{
                    height: "100%",
                    width: "0%",
                    borderRadius: 3,
                    background: "linear-gradient(90deg, #FDAF40, #EB8C56)",
                  }}
                />
              </div>
            </div>
          )}

          {showReopen && (
            <button
              type="button"
              onClick={() => setLyricsOpen(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                height: 44,
                padding: "0 16px",
                borderRadius: 100,
                border: "1px solid rgba(233,169,60,0.5)",
                background: "rgba(255,253,248,0.94)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 14,
                fontWeight: 700,
                color: "#8E343A",
                boxShadow: "0 10px 24px rgba(94,35,41,0.14)",
                animation: "controlIn 0.4s ease",
              }}
            >
              <Icon icon={faMusic} size={13} /> Lirik
            </button>
          )}

          <button
            type="button"
            className="press"
            onClick={toggleMusic}
            aria-label={playing ? "Jeda lagu angkatan" : "Putar lagu angkatan"}
            title={playing ? "Jeda lagu" : "Putar lagu"}
            style={{
              flexShrink: 0,
              width: 52,
              height: 52,
              borderRadius: "50%",
              border: "1px solid rgba(233,169,60,0.5)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #FDAF40 0%, #EB8C56 100%)",
              boxShadow: "0 10px 24px rgba(94,35,41,0.28)",
              animation: "controlIn 0.5s ease",
            }}
          >
            {playing ? (
              <EqIcon />
            ) : (
              <Icon icon={faPlay} size={18} style={{ color: "#5E2329", marginLeft: 3 }} />
            )}
          </button>
        </div>
      )}
    </>
  );
}
