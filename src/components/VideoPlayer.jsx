import { useEffect, useRef, useState } from "react";
import api from "../api/axios";

const SAVE_INTERVAL_MS = 8000; // how often we persist the current playback position
const WATCHED_THRESHOLD = 0.9; // mark chapter "completed" once this fraction is watched

const extractYouTubeId = (url) => {
  const match = url?.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
};

// Loads the YouTube IFrame API script exactly once, no matter how many
// VideoPlayer instances mount/unmount across the app's lifetime.
let youtubeApiPromise = null;
const loadYouTubeApi = () => {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(script);
  });
  return youtubeApiPromise;
};

const VideoPlayer = ({ chapterId, videoUrl, initialPosition = 0, onWatched }) => {
  const youtubeContainerId = useRef(`yt-player-${chapterId}`);
  const youtubePlayerRef = useRef(null);
  const videoElementRef = useRef(null);
  const saveIntervalRef = useRef(null);
  const watchedFiredRef = useRef(false);
  const [ready, setReady] = useState(false);

  const youtubeId = extractYouTubeId(videoUrl);
  const isDirectFile = !youtubeId && !!videoUrl;

  const savePosition = (seconds, markWatched = false) => {
    const body = { chapterId, lastPositionSeconds: Math.floor(seconds) };
    if (markWatched) body.watched = true;
    api.post("/progress", body).catch(() => {});
    if (markWatched && !watchedFiredRef.current) {
      watchedFiredRef.current = true;
      onWatched?.();
    }
  };

  // --- YouTube path: use the IFrame Player API for real seek/position control ---
  useEffect(() => {
    if (!youtubeId) return;
    let cancelled = false;

    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      youtubePlayerRef.current = new YT.Player(youtubeContainerId.current, {
        videoId: youtubeId,
        playerVars: { rel: 0 },
        events: {
          onReady: (event) => {
            if (initialPosition > 0) event.target.seekTo(initialPosition, true);
            setReady(true);
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.PLAYING) {
              if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
              saveIntervalRef.current = setInterval(() => {
                const player = youtubePlayerRef.current;
                if (!player?.getCurrentTime) return;
                const current = player.getCurrentTime();
                const duration = player.getDuration();
                const markWatched = duration > 0 && current / duration >= WATCHED_THRESHOLD;
                savePosition(current, markWatched);
              }, SAVE_INTERVAL_MS);
            } else if (saveIntervalRef.current) {
              clearInterval(saveIntervalRef.current);
              saveIntervalRef.current = null;
              if (event.data === YT.PlayerState.PAUSED && youtubePlayerRef.current?.getCurrentTime) {
                savePosition(youtubePlayerRef.current.getCurrentTime());
              }
            }
            if (event.data === YT.PlayerState.ENDED) {
              savePosition(youtubePlayerRef.current?.getDuration() || 0, true);
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
      youtubePlayerRef.current?.destroy?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [youtubeId]);

  // --- Direct file path: native <video> tag with timeupdate tracking ---
  useEffect(() => {
    if (!isDirectFile) return;
    const videoEl = videoElementRef.current;
    if (!videoEl) return;

    const handleLoadedMetadata = () => {
      if (initialPosition > 0 && initialPosition < videoEl.duration) {
        videoEl.currentTime = initialPosition;
      }
      setReady(true);
    };

    let lastSaved = 0;
    const handleTimeUpdate = () => {
      const now = Date.now();
      if (now - lastSaved < SAVE_INTERVAL_MS) return;
      lastSaved = now;
      const markWatched = videoEl.duration > 0 && videoEl.currentTime / videoEl.duration >= WATCHED_THRESHOLD;
      savePosition(videoEl.currentTime, markWatched);
    };

    const handleEnded = () => savePosition(videoEl.duration || 0, true);
    const handlePause = () => savePosition(videoEl.currentTime);

    videoEl.addEventListener("loadedmetadata", handleLoadedMetadata);
    videoEl.addEventListener("timeupdate", handleTimeUpdate);
    videoEl.addEventListener("ended", handleEnded);
    videoEl.addEventListener("pause", handlePause);

    return () => {
      videoEl.removeEventListener("loadedmetadata", handleLoadedMetadata);
      videoEl.removeEventListener("timeupdate", handleTimeUpdate);
      videoEl.removeEventListener("ended", handleEnded);
      videoEl.removeEventListener("pause", handlePause);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirectFile, videoUrl]);

  if (!videoUrl) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        No video uploaded for this chapter yet.
      </div>
    );
  }

  if (youtubeId) {
    return (
      <>
        <div id={youtubeContainerId.current} className="w-full h-full" />
        {!ready && (
          <div className="text-center text-xs text-gray-400 py-2">Loading video player...</div>
        )}
        {initialPosition > 0 && (
          <p className="text-xs text-gray-400 mt-1">
            Resuming from {Math.floor(initialPosition / 60)}m {Math.floor(initialPosition % 60)}s
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <video ref={videoElementRef} src={videoUrl} controls className="w-full h-full bg-black" />
      {initialPosition > 0 && (
        <p className="text-xs text-gray-400 mt-1">
          Resuming from {Math.floor(initialPosition / 60)}m {Math.floor(initialPosition % 60)}s
        </p>
      )}
    </>
  );
};

export default VideoPlayer;
