import { useEffect } from 'react';

const MIME = 'video/webm; codecs="vp9"';
const BUFFER_AHEAD_S = 10;
const KEEP_BEHIND_S = 10;

/**
 * Loops a short VP9 WebM with no pause at the restart.
 * The native `loop` attribute holds a frame while it seeks back to the start; here the same clip is
 * appended to the player again and again, so playback never has to jump back.
 *
 * Browsers suspend videos in background tabs and resume them badly (a freeze, then stutter), so when
 * the tab comes back the player is rebuilt from scratch, exactly as after a page refresh.
 * Browsers without MediaSource support fall back to the normal `loop`.
 */
export default function useSeamlessLoop(videoRef, url, enabled = true) {
  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video) return undefined;

    let clipPromise = null; // the downloaded file is kept, so a rebuild needs no new request
    let endSession = null;

    const loadClip = () => {
      if (!clipPromise) {
        clipPromise = fetch(url).then((r) => r.arrayBuffer());
        clipPromise.catch(() => { clipPromise = null; });
      }
      return clipPromise;
    };

    const play = () => video.play().catch(() => {});

    const startSession = () => {
      let stopped = false;
      let buffer = null;
      let clip = null;
      let source = null;
      let objectUrl = null;

      const useNativeLoop = () => {
        if (stopped) return;
        buffer = null;
        video.loop = true;
        video.src = url;
        play();
      };

      // Keep a few copies queued ahead of the playhead and drop the ones already played
      const feed = () => {
        if (stopped || !buffer || buffer.updating || source.readyState !== 'open') return;
        const now = video.currentTime;
        const ranges = buffer.buffered;
        try {
          if (ranges.length && now - ranges.start(0) > KEEP_BEHIND_S * 2) {
            buffer.remove(0, now - KEEP_BEHIND_S);
          } else if (!ranges.length || ranges.end(ranges.length - 1) - now < BUFFER_AHEAD_S) {
            buffer.appendBuffer(clip);
          }
        } catch {
          useNativeLoop();
        }
      };

      const onOpen = async () => {
        try {
          clip = await loadClip();
          if (stopped || source.readyState !== 'open') return;
          buffer = source.addSourceBuffer(MIME);
          buffer.mode = 'sequence'; // each copy is placed right after the previous one
          buffer.addEventListener('updateend', feed);
          buffer.addEventListener('error', useNativeLoop);
          feed();
          play();
        } catch {
          useNativeLoop();
        }
      };

      video.muted = true;
      if (window.MediaSource && MediaSource.isTypeSupported(MIME)) {
        source = new MediaSource();
        source.addEventListener('sourceopen', onOpen, { once: true });
        video.addEventListener('timeupdate', feed);
        objectUrl = URL.createObjectURL(source);
        video.src = objectUrl;
      } else {
        useNativeLoop();
      }

      return () => {
        stopped = true;
        video.removeEventListener('timeupdate', feed);
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (endSession) {
          endSession();
          endSession = null;
        }
        video.pause();
      } else if (!endSession) {
        endSession = startSession();
      }
    };

    if (!document.hidden) endSession = startSession();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (endSession) endSession();
    };
  }, [videoRef, url, enabled]);
}
