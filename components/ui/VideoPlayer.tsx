"use client";

/**
 * VideoPlayer — a hand-built player wrapping a native <video>, with a custom
 * branded control overlay (scrub bar, volume, speed, skip, fullscreen, keyboard
 * shortcuts). Zero third-party dependencies.
 *
 * Delivery contract: `src` points at `/api/video/[lessonId]`, which 302-redirects
 * to a short-lived signed CloudFront URL (progressive MP4). The native <video>
 * follows the redirect and issues Range requests for seeking on its own — this
 * component only reads/writes the media element via the standard HTMLMediaElement
 * API and never touches the URL.
 *
 * Callers should pass `key={lessonId}` so switching lessons fully remounts and
 * resets playback state.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  AlertTriangle,
  Gauge,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { MAX_PLAYBACK_DELTA_SEC } from "@/lib/lesson-progress";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
const SKIP_SECONDS = 10;
/** A `startAt` this close to the end is treated as "finished" and ignored. */
const RESUME_TAIL_SEC = 5;
const HIDE_DELAY_MS = 2800;
const METADATA_TIMEOUT_MS = 20000;
/** Silently reload this many times before showing the manual error overlay. */
const MAX_AUTO_RETRIES = 3;
const AUTO_RETRY_DELAY_MS = 700;

export interface VideoPlayerProps {
  /** Same-origin video endpoint, e.g. `/api/video/${lessonId}`. */
  src: string;
  /** Attempt to autoplay on mount (browser policy may reject audible autoplay). */
  autoPlay?: boolean;
  /** Fires when playback reaches the end (drives markComplete + goToNext). */
  onEnded?: () => void;
  /** Extra classes on the OUTER container (aspect ratio, rounding, etc.). */
  className?: string;
  /** Optional caption/title overlaid top-left in a scrim. */
  title?: string;
  /** Poster image shown before first play. */
  poster?: string;
  /**
   * Seconds into the video to park on before first play, so the still frame is
   * something other than the (usually black) frame at 0:00. Clamped to the
   * halfway point on videos shorter than this, so a short clip still gets a
   * real frame rather than falling back to black. Playback still begins at
   * 0:00 — pressing play rewinds first, so nothing is skipped.
   * 0 (the default) keeps the native behaviour. Ignored when `autoPlay` is set.
   */
  posterTime?: number;
  /**
   * Seconds to resume from on first load — where the viewer left off last time.
   * Takes precedence over `posterTime`, and unlike it the clock shows the real
   * position and playback continues from there rather than rewinding to 0:00.
   * Ignored within `RESUME_TAIL_SEC` of the end, so finishing a video doesn't
   * strand the next visit on the closing frame.
   */
  startAt?: number;
  /**
   * Fires for each slice of genuine playback, in media seconds. Seek jumps are
   * excluded, so a viewer who drags the scrub bar to the end accrues nothing —
   * this is what makes watch-time gating (see `lib/lesson-progress`) trustworthy
   * enough to decide lesson completion.
   */
  onWatch?: (info: {
    watchedDeltaSec: number;
    currentTime: number;
    duration: number;
  }) => void;
  /** playsInline passthrough (default true — required for iOS inline playback). */
  playsInline?: boolean;
}

/** webkit-prefixed fullscreen APIs missing from the standard DOM lib. */
interface WebkitVideo extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
}
interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => void;
}
interface WebkitDocument extends Document {
  webkitExitFullscreen?: () => void;
  webkitFullscreenElement?: Element | null;
}

function ControlButton({
  label,
  onClick,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum",
        className
      )}
    >
      {children}
    </button>
  );
}

export function VideoPlayer({
  src,
  autoPlay = false,
  onEnded,
  className,
  title,
  poster,
  posterTime = 0,
  startAt = 0,
  onWatch,
  playsInline = true,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speedMenuRef = useRef<HTMLDivElement>(null);
  const metaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retriesRef = useRef(0);
  /**
   * Playhead at the previous `timeupdate`, so the next one can be measured as a
   * delta. Every jump — our own seek helpers, the poster rewind, a browser- or
   * OS-initiated seek — resyncs this to the destination, so the distance skipped
   * is never billed as watch time.
   */
  const lastTimeRef = useRef(0);
  /**
   * Where to place the playhead the next time metadata loads. Seeded from
   * `startAt` and kept level with playback, so the silent auto-retry below (which
   * remounts the element to fetch a fresh signed URL) drops the viewer back where
   * they were instead of at 0:00.
   */
  const resumeRef = useRef(startAt);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [seeking, setSeeking] = useState(false);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  // Parked on the `posterTime` frame, having never played. The media element is
  // really at that offset, but we report 0:00 until the viewer starts.
  const [posterParked, setPosterParked] = useState(false);

  const displayTime =
    seeking && hoverRatio != null
      ? hoverRatio * duration
      : posterParked
        ? 0
        : currentTime;

  // --- Controls auto-hide ---------------------------------------------------
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused && !speedMenuOpen) setShowControls(false);
    }, HIDE_DELAY_MS);
  }, [speedMenuOpen]);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  }, []);

  // --- Playback -------------------------------------------------------------
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      // Rewind off the poster frame so playback starts at the real beginning.
      if (posterParked) {
        v.currentTime = 0;
        lastTimeRef.current = 0;
        setPosterParked(false);
      }
      v.play().catch(() => {});
    } else v.pause();
  }, [posterParked]);

  const onVideoClick = useCallback(() => {
    // On touch, the first tap only reveals controls; a subsequent tap toggles.
    if (!showControls) {
      showControlsTemporarily();
      return;
    }
    togglePlay();
  }, [showControls, showControlsTemporarily, togglePlay]);

  // Any deliberate seek means the viewer has taken over — stop pretending we're
  // at 0:00 and leave them wherever they land.
  const seekBy = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration)) return;
    setPosterParked(false);
    v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + delta));
    lastTimeRef.current = v.currentTime;
  }, []);

  const seekTo = useCallback((ratio: number) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration)) return;
    setPosterParked(false);
    v.currentTime = Math.min(1, Math.max(0, ratio)) * v.duration;
    lastTimeRef.current = v.currentTime;
  }, []);

  const changeVolume = useCallback((value: number) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Math.min(1, Math.max(0, value));
    v.volume = next;
    v.muted = next === 0;
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.volume === 0) v.volume = 0.5;
  }, []);

  const setSpeed = useCallback((rate: number) => {
    const v = videoRef.current;
    if (v) v.playbackRate = rate;
    setSpeedMenuOpen(false);
  }, []);

  // --- Fullscreen -----------------------------------------------------------
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current as WebkitElement | null;
    const doc = document as WebkitDocument;
    const fsElement = document.fullscreenElement ?? doc.webkitFullscreenElement;
    if (fsElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (el?.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el?.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else {
      // iOS Safari: <div> fullscreen unsupported — fullscreen the video itself.
      (videoRef.current as WebkitVideo | null)?.webkitEnterFullscreen?.();
    }
  }, []);

  // Remount the <video> (bump reloadKey) to reload the source with a fresh
  // signed-URL fetch. Shared by manual retry and the silent auto-retry path.
  const reloadVideo = useCallback(() => {
    setError(false);
    setIsBuffering(true);
    // The remounted element starts at 0:00; onLoadedMetadata re-parks it.
    setPosterParked(false);
    lastTimeRef.current = 0;
    setReloadKey((k) => k + 1);
  }, []);

  const retry = useCallback(() => {
    retriesRef.current = 0;
    reloadVideo();
  }, [reloadVideo]);

  // A load failed. Silently reload a few times before surfacing the error
  // overlay — the first request often fails transiently (cold route in dev,
  // CloudFront warm-up, an expired signed URL mid-session) and succeeds on a
  // fresh fetch, so the user should never see the overlay for a recoverable hit.
  const handleFailure = useCallback(() => {
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    if (retriesRef.current < MAX_AUTO_RETRIES) {
      retriesRef.current += 1;
      setIsBuffering(true);
      retryTimerRef.current = setTimeout(reloadVideo, AUTO_RETRY_DELAY_MS);
    } else {
      setError(true);
      setIsBuffering(false);
    }
  }, [reloadVideo]);

  const handleLoadSuccess = useCallback(() => {
    retriesRef.current = 0;
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    setError(false);
  }, []);

  // --- Scrub bar pointer handling ------------------------------------------
  const ratioFromPointer = (e: ReactPointerEvent, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  };

  const onScrubPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!duration) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setSeeking(true);
    const ratio = ratioFromPointer(e, e.currentTarget);
    setHoverRatio(ratio);
    seekTo(ratio);
  };

  const onScrubPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!duration) return;
    const ratio = ratioFromPointer(e, e.currentTarget);
    setHoverRatio(ratio);
    if (seeking) seekTo(ratio);
  };

  const onScrubPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    setSeeking(false);
  };

  const onScrubKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekBy(-5);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekBy(5);
    } else if (e.key === "Home") {
      e.preventDefault();
      seekTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      seekTo(1);
    }
  };

  // --- Keyboard shortcuts (scoped to focused container) ---------------------
  const onContainerKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isFormControl =
      target.tagName === "INPUT" || target.dataset.scrub === "true";
    switch (e.key) {
      case " ":
      case "k":
        e.preventDefault();
        togglePlay();
        break;
      case "j":
        e.preventDefault();
        seekBy(-SKIP_SECONDS);
        break;
      case "l":
        e.preventDefault();
        seekBy(SKIP_SECONDS);
        break;
      case "ArrowLeft":
        if (isFormControl) return;
        e.preventDefault();
        seekBy(-SKIP_SECONDS);
        break;
      case "ArrowRight":
        if (isFormControl) return;
        e.preventDefault();
        seekBy(SKIP_SECONDS);
        break;
      case "ArrowUp":
        if (isFormControl) return;
        e.preventDefault();
        changeVolume((videoRef.current?.volume ?? volume) + 0.05);
        break;
      case "ArrowDown":
        if (isFormControl) return;
        e.preventDefault();
        changeVolume((videoRef.current?.volume ?? volume) - 0.05);
        break;
      case "f":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "m":
        e.preventDefault();
        toggleMute();
        break;
      default:
        return;
    }
    showControlsTemporarily();
  };

  // --- <video> media event handlers ----------------------------------------
  const readBuffered = () => {
    const v = videoRef.current;
    if (!v || v.buffered.length === 0) return;
    const t = v.currentTime;
    let end = 0;
    for (let i = 0; i < v.buffered.length; i++) {
      if (v.buffered.start(i) <= t && t <= v.buffered.end(i)) {
        end = v.buffered.end(i);
        break;
      }
      end = v.buffered.end(i);
    }
    setBuffered(end);
  };

  // --- Effects --------------------------------------------------------------

  // Sync fullscreen state.
  useEffect(() => {
    const sync = () => {
      const doc = document as WebkitDocument;
      const fsElement =
        document.fullscreenElement ?? doc.webkitFullscreenElement;
      setIsFullscreen(fsElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  // Suppress the Modal's Escape-to-close when Escape is exiting our fullscreen.
  useEffect(() => {
    const onKeyCapture = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        document.fullscreenElement === containerRef.current
      ) {
        e.stopImmediatePropagation();
      }
    };
    document.addEventListener("keydown", onKeyCapture, true);
    return () => document.removeEventListener("keydown", onKeyCapture, true);
  }, []);

  // Close the speed menu on outside pointer-down.
  useEffect(() => {
    if (!speedMenuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!speedMenuRef.current?.contains(e.target as Node))
        setSpeedMenuOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [speedMenuOpen]);

  // Attempt autoplay once mounted; tolerate rejection (stay paused).
  useEffect(() => {
    if (!autoPlay) return;
    videoRef.current?.play().catch(() => {});
  }, [autoPlay, reloadKey]);

  // Recover if metadata never arrives (a silently-stalled or expired signed URL
  // that never fires an `error` event) — route it through the same retry path.
  useEffect(() => {
    if (metaTimerRef.current) clearTimeout(metaTimerRef.current);
    metaTimerRef.current = setTimeout(() => {
      const v = videoRef.current;
      if (v && (v.readyState === 0 || Number.isNaN(v.duration))) handleFailure();
    }, METADATA_TIMEOUT_MS);
    return () => {
      if (metaTimerRef.current) clearTimeout(metaTimerRef.current);
    };
  }, [src, reloadKey, handleFailure]);

  // Cleanup timers on unmount.
  useEffect(
    () => () => {
      clearHideTimer();
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    },
    [clearHideTimer]
  );

  // --- Derived display values ----------------------------------------------
  const playedPct = duration ? (displayTime / duration) * 100 : 0;
  const bufferedPct = duration ? (buffered / duration) * 100 : 0;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const controlsHidden = !showControls && playing && !error;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onContainerKeyDown}
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => {
        if (playing) setShowControls(false);
      }}
      className={cn(
        "group relative aspect-video w-full select-none overflow-hidden bg-black outline-none focus-visible:ring-2 focus-visible:ring-plum",
        controlsHidden && "cursor-none",
        className
      )}
    >
      <video
        ref={videoRef}
        key={`${src}#${reloadKey}`}
        src={src}
        poster={poster}
        playsInline={playsInline}
        controlsList="nodownload"
        className="h-full w-full bg-black"
        onClick={onVideoClick}
        onDoubleClick={toggleFullscreen}
        onPlay={() => {
          setPlaying(true);
          showControlsTemporarily();
        }}
        onPause={() => {
          setPlaying(false);
          setShowControls(true);
          clearHideTimer();
        }}
        onEnded={() => {
          setPlaying(false);
          setShowControls(true);
          onEnded?.();
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          const delta = t - lastTimeRef.current;
          lastTimeRef.current = t;
          resumeRef.current = t;
          // Only forward slices small enough to be real playback. A larger gap is
          // a seek, a stall, or a throttled background tab — none of which the
          // viewer actually watched.
          if (!seeking && delta > 0 && delta <= MAX_PLAYBACK_DELTA_SEC) {
            onWatch?.({
              watchedDeltaSec: delta,
              currentTime: t,
              duration: e.currentTarget.duration,
            });
          }
          if (!seeking) setCurrentTime(t);
          setIsBuffering(false);
        }}
        onSeeked={(e) => {
          // Backstop for jumps that don't go through our own seek helpers
          // (media-session controls, iOS native fullscreen scrubbing).
          lastTimeRef.current = e.currentTarget.currentTime;
        }}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(v.duration);
          setVolume(v.volume);
          setMuted(v.muted);
          setPlaybackRate(v.playbackRate);
          const wanted = resumeRef.current;
          const resumeAt =
            wanted > 0 &&
            Number.isFinite(v.duration) &&
            wanted < v.duration - RESUME_TAIL_SEC
              ? wanted
              : 0;
          if (resumeAt > 0) {
            // Resuming, not previewing: leave posterParked alone so the clock
            // reads the true position and pressing play continues from here.
            v.currentTime = resumeAt;
            lastTimeRef.current = resumeAt;
          } else if (
            // Park on a later frame so the still isn't the black frame at 0:00.
            // Only before any playback, and never when we're about to autoplay.
            // Clamped to halfway so a clip shorter than posterTime still lands on
            // a real frame instead of falling back to black.
            posterTime > 0 &&
            !autoPlay &&
            v.paused &&
            v.currentTime === 0 &&
            Number.isFinite(v.duration) &&
            v.duration > 2
          ) {
            v.currentTime = Math.min(posterTime, v.duration / 2);
            lastTimeRef.current = v.currentTime;
            setPosterParked(true);
          }
          handleLoadSuccess();
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onProgress={readBuffered}
        onWaiting={() => setIsBuffering(true)}
        onStalled={() => setIsBuffering(true)}
        onPlaying={() => {
          setIsBuffering(false);
          handleLoadSuccess();
        }}
        onCanPlay={() => {
          setIsBuffering(false);
          handleLoadSuccess();
        }}
        onRateChange={(e) => setPlaybackRate(e.currentTarget.playbackRate)}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
        onError={handleFailure}
      />

      {/* Top scrim + title */}
      {title && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/60 to-transparent px-4 pb-8 pt-3 transition-opacity duration-200 motion-reduce:transition-none",
            showControls ? "opacity-100" : "opacity-0"
          )}
        >
          <p className="line-clamp-1 text-[13px] font-semibold text-white drop-shadow">
            {title}
          </p>
        </div>
      )}

      {/* Center: buffering spinner or big play button */}
      {!error && isBuffering ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 size={52} className="animate-spin text-white/90" />
        </div>
      ) : (
        !playing &&
        !error && (
          <button
            type="button"
            aria-label="Play"
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center focus-visible:outline-none"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-plum/90 text-white shadow-card-lg transition-transform hover:scale-105 hover:bg-plum">
              <Play size={28} className="ml-1" fill="currentColor" />
            </span>
          </button>
        )
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center text-white">
          <AlertTriangle size={34} className="text-gold" />
          <p className="text-[14px] font-medium">
            This video couldn&apos;t be loaded.
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-[9px] bg-plum px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-plum-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RotateCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Bottom control cluster */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/20 to-transparent px-3 pb-2 pt-10 transition-opacity duration-200 motion-reduce:transition-none",
          showControls && !error
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        {/* Scrub bar */}
        <div
          data-scrub="true"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.floor(duration) || 0}
          aria-valuenow={Math.floor(displayTime)}
          aria-valuetext={formatTime(displayTime)}
          onKeyDown={onScrubKeyDown}
          onPointerDown={onScrubPointerDown}
          onPointerMove={onScrubPointerMove}
          onPointerUp={onScrubPointerUp}
          onPointerLeave={() => !seeking && setHoverRatio(null)}
          className="group/scrub relative mb-1.5 flex h-4 cursor-pointer touch-none items-center focus-visible:outline-none"
        >
          <div className="relative h-1.5 w-full rounded-full bg-white/20 transition-[height] group-hover/scrub:h-2">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/30"
              style={{ width: `${bufferedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-plum"
              style={{ width: `${playedPct}%` }}
            >
              <span className="absolute right-0 top-1/2 size-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/scrub:opacity-100" />
            </div>
          </div>

          {/* Hover time tooltip + marker */}
          {hoverRatio != null && duration > 0 && (
            <>
              <span
                className="pointer-events-none absolute top-0 h-full w-px -translate-y-full bg-white/50"
                style={{ left: `${hoverRatio * 100}%` }}
              />
              <span
                className="pointer-events-none absolute bottom-4 -translate-x-1/2 rounded bg-navy px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white shadow"
                style={{ left: `${hoverRatio * 100}%` }}
              >
                {formatTime(hoverRatio * duration)}
              </span>
            </>
          )}
        </div>

        {/* Button row */}
        <div className="flex items-center gap-1 text-white">
          <ControlButton
            label={playing ? "Pause" : "Play"}
            onClick={togglePlay}
          >
            {playing ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </ControlButton>

          <ControlButton
            label="Skip back 10 seconds"
            onClick={() => seekBy(-SKIP_SECONDS)}
          >
            <RotateCcw size={18} />
          </ControlButton>
          <ControlButton
            label="Skip forward 10 seconds"
            onClick={() => seekBy(SKIP_SECONDS)}
          >
            <RotateCw size={18} />
          </ControlButton>

          {/* Volume */}
          <div className="group/vol flex items-center">
            <ControlButton
              label={muted || volume === 0 ? "Unmute" : "Mute"}
              onClick={toggleMute}
            >
              <VolumeIcon size={20} />
            </ControlButton>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label="Volume"
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="h-1 w-0 cursor-pointer appearance-none rounded-full bg-white/30 opacity-0 transition-all duration-200 outline-none group-hover/vol:mr-1 group-hover/vol:w-16 group-hover/vol:opacity-100 focus-visible:w-16 focus-visible:opacity-100 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
            />
          </div>

          <span className="ml-1 text-[12px] font-medium tabular-nums text-white/90">
            {formatTime(displayTime)} / {formatTime(duration)}
          </span>

          <div className="ml-auto flex items-center gap-1">
            {/* Playback speed */}
            <div ref={speedMenuRef} className="relative">
              <button
                type="button"
                aria-label="Playback speed"
                aria-haspopup="menu"
                aria-expanded={speedMenuOpen}
                onClick={() => setSpeedMenuOpen((o) => !o)}
                className="flex h-9 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[12px] font-semibold text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
              >
                <Gauge size={17} />
                {playbackRate}x
              </button>
              {speedMenuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-11 right-0 min-w-[104px] overflow-hidden rounded-[10px] bg-navy/95 py-1 shadow-card-lg backdrop-blur"
                >
                  {SPEEDS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      role="menuitemradio"
                      aria-checked={playbackRate === rate}
                      onClick={() => setSpeed(rate)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-1.5 text-left text-[12.5px] transition-colors hover:bg-white/10",
                        playbackRate === rate
                          ? "font-bold text-white"
                          : "text-white/75"
                      )}
                    >
                      {rate === 1 ? "Normal" : `${rate}x`}
                      {playbackRate === rate && (
                        <span className="size-1.5 rounded-full bg-plum" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ControlButton
              label={isFullscreen ? "Exit full screen" : "Enter full screen"}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
            </ControlButton>
          </div>
        </div>
      </div>
    </div>
  );
}
