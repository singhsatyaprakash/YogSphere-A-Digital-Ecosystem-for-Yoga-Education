/**
 * Reads a video's runtime in the browser by loading only its metadata.
 *
 * Used by the admin media picker and the Course Builder's "Detect durations"
 * action so lesson durations never have to be typed by hand. Deliberately
 * browser-side: the file is either already in the page (a freshly chosen File)
 * or reachable via a short-lived CloudFront signed URL, so no server-side
 * probing or ffmpeg dependency is needed.
 *
 * Reading `.duration` is not a cross-origin-restricted operation (unlike canvas
 * pixel reads), so no CORS configuration is required on the distribution.
 */

/** Give up on a single file after this long so a batch can never hang. */
const METADATA_TIMEOUT_MS = 30_000;

/**
 * Runtime in seconds, or `null` when it can't be determined — a non-video, an
 * unreachable URL, a codec the browser can't parse, or a stream that reports a
 * non-finite duration (some WebM files do). Never throws, so batch callers can
 * simply count the nulls.
 */
export function readVideoDuration(src: string): Promise<number | null> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(null);
      return;
    }

    const video = document.createElement("video");
    let settled = false;

    function finish(value: number | null) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
      // Detach the source so the browser stops buffering immediately.
      video.removeAttribute("src");
      video.load();
      resolve(value);
    }

    function onLoaded() {
      const seconds = video.duration;
      finish(Number.isFinite(seconds) && seconds > 0 ? seconds : null);
    }

    function onError() {
      finish(null);
    }

    const timer = setTimeout(() => finish(null), METADATA_TIMEOUT_MS);

    video.preload = "metadata";
    video.muted = true;
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = src;
  });
}

/**
 * Same, for a file the admin just chose in the upload dialog. Reads straight
 * from the local file — instant, and no bytes leave the machine.
 */
export async function readFileDuration(file: File): Promise<number | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await readVideoDuration(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
