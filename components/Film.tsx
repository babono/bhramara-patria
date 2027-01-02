"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { faPlay, faXmark } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { clock, stillOf, watchUrl, type Video } from "@/lib/recap";

/** Announces that a video starts: the cohort song pauses, and so does any other video. */
export const VIDEO_EVENT = "bp-video";
/** Sent by a time in the text, to play its video from there. */
const JUMP_EVENT = "bp-jump";

const PLAYER = "https://www.youtube-nocookie.com";

/** YouTube picks the quality from the player's size, and offers no way to ask for HD.
 *  So on larger screens the player is laid out bigger than it appears, and scaled down. */
const HD_HEIGHT = 720;
const SMALL_SCREEN = 600;

/** The height for a 16:9 video, rounded up so its middle falls on a whole pixel.
 *  Otherwise the scaled-down player shows a thin line there while its controls are visible. */
function evenHeight(width: number) {
  const density = typeof window === "undefined" ? 1 : window.devicePixelRatio;
  return (2 * Math.ceil((width * density * 9) / 32)) / density;
}

/** A YouTube video that loads only when played. Scrolled past, it keeps playing in a corner. */
export default function Film({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const [away, setAway] = useState(false);
  const [width, setWidth] = useState({ place: 0, screen: 0 });
  const place = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const jumpTo = useRef(0);
  const ready = useRef(false);

  const tell = (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), PLAYER);
  const jump = () => {
    tell({ event: "command", func: "seekTo", args: [jumpTo.current, true] });
    tell({ event: "command", func: "playVideo", args: [] });
  };

  function play(at: number) {
    window.dispatchEvent(new CustomEvent(VIDEO_EVENT, { detail: video.id }));
    jumpTo.current = at;
    if (!playing) ready.current = false;
    else if (ready.current) jump();
    setPlaying(true);
  }

  const onVideo = useEffectEvent((e: Event) => {
    if ((e as CustomEvent<string>).detail !== video.id) setPlaying(false);
  });
  const onJump = useEffectEvent((e: Event) => {
    const { id, at } = (e as CustomEvent<{ id: string; at: number }>).detail;
    if (id === video.id) play(at);
  });
  // The player can only jump once it runs.
  const onMessage = useEffectEvent((e: MessageEvent) => {
    if (ready.current || e.origin !== PLAYER || e.source !== frame.current?.contentWindow) return;
    let state: unknown;
    try {
      state = JSON.parse(e.data).info?.playerState;
    } catch {
      return;
    }
    if (state !== 1) return;
    ready.current = true;
    if (jumpTo.current > 0) jump();
  });

  useEffect(() => {
    const video = (e: Event) => onVideo(e);
    const jumped = (e: Event) => onJump(e);
    const message = (e: MessageEvent) => onMessage(e);
    window.addEventListener(VIDEO_EVENT, video);
    window.addEventListener(JUMP_EVENT, jumped);
    window.addEventListener("message", message);
    const watcher = new IntersectionObserver(([entry]) => setAway(entry.intersectionRatio < 0.35), { threshold: [0, 0.35] });
    watcher.observe(place.current!);
    const sizes = new ResizeObserver(() =>
      setWidth({ place: place.current!.clientWidth, screen: screen.current!.clientWidth }));
    sizes.observe(place.current!);
    sizes.observe(screen.current!);
    return () => {
      window.removeEventListener(VIDEO_EVENT, video);
      window.removeEventListener(JUMP_EVENT, jumped);
      window.removeEventListener("message", message);
      watcher.disconnect();
      sizes.disconnect();
    };
  }, []);

  // The layout size stays the same in the corner, so shrinking does not lower the quality.
  const layout = width.place < SMALL_SCREEN ? evenHeight(width.place) : HD_HEIGHT;
  const scale = evenHeight(width.screen) / layout;

  return (
    <figure className="film">
      <div ref={place} className="film-place">
        <div ref={screen} className="film-screen" data-away={playing && away ? "" : undefined}>
          {playing ? (
            <>
              <iframe
                ref={frame}
                src={`${PLAYER}/embed/${video.id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`}
                onLoad={() => tell({ event: "listening", id: video.id })}
                title={video.title}
                style={{ width: (layout * 16) / 9, height: layout, transform: `scale(${scale})` }}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
              {away && (
                <button type="button" className="film-close" onClick={() => setPlaying(false)} aria-label="Tutup video">
                  <Icon icon={faXmark} size={16} />
                </button>
              )}
            </>
          ) : (
            <button type="button" className="film-start" onClick={() => play(0)} aria-label={`Putar ${video.title}`}>
              <Image src={video.poster ?? stillOf(video.id)} alt="" fill sizes="(max-width: 1040px) 100vw, 1000px" />
              <span className="film-play"><Icon icon={faPlay} size={22} /></span>
            </button>
          )}
        </div>
      </div>
      <figcaption>
        <b>{video.title}</b> ({video.length}). {video.note}.
      </figcaption>
    </figure>
  );
}

/** Words in the story that play a video from the moment they describe. A plain link to YouTube until the page is ready. */
export function At({ film, time, children }: { film: Video; time: number; children: ReactNode }) {
  return (
    <a
      className="film-at"
      href={`${watchUrl(film.id)}&t=${time}s`}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: { id: film.id, at: time } }));
      }}
    >
      {children}<span>{clock(time)}</span>
    </a>
  );
}
