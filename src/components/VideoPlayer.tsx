import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, AlertTriangle } from "lucide-react";

interface VideoPlayerProps {
  videoId: string;
  lastPosition: number;
  onProgressUpdate: (currentTime: number, duration: number) => void;
  onVideoEnded: () => void;
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  lastPosition,
  onProgressUpdate,
  onVideoEnded,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the YouTube Iframe API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };
    } else {
      initPlayer();
    }

    return () => {
      cleanUpInterval();
    };
  }, []);

  // Re-load video when videoId changes
  useEffect(() => {
    if (isPlayerReady && playerRef.current && videoId) {
      try {
        setError(null);
        playerRef.current.cueVideoById({
          videoId: videoId,
          startSeconds: lastPosition || 0,
        });
        // Auto play when switching videos
        playerRef.current.playVideo();
      } catch (e) {
        console.error("Error loading video by ID:", e);
      }
    }
  }, [videoId, isPlayerReady]);

  // Handle Event Communication for Seeking, Play/Pause, Bookmark Requests
  useEffect(() => {
    const handleSeek = (e: Event) => {
      const customEvent = e as CustomEvent<{ seconds: number }>;
      if (playerRef.current && isPlayerReady) {
        playerRef.current.seekTo(customEvent.detail.seconds, true);
        playerRef.current.playVideo();
      }
    };

    const handleSeekRelative = (e: Event) => {
      const customEvent = e as CustomEvent<{ seconds: number }>;
      if (playerRef.current && isPlayerReady) {
        try {
          const cur = playerRef.current.getCurrentTime() || 0;
          const dur = playerRef.current.getDuration() || 0;
          const target = Math.max(0, Math.min(dur, cur + customEvent.detail.seconds));
          playerRef.current.seekTo(target, true);
          playerRef.current.playVideo();
        } catch (err) {
          // Ignore
        }
      }
    };

    const handlePlayPause = () => {
      if (playerRef.current && isPlayerReady) {
        const state = playerRef.current.getPlayerState();
        if (state === window.YT.PlayerState.PLAYING) {
          playerRef.current.pauseVideo();
        } else {
          playerRef.current.playVideo();
        }
      }
    };

    const handleRequestBookmark = (e: Event) => {
      const customEvent = e as CustomEvent<{
        callback: (seconds: number) => void;
      }>;
      if (playerRef.current && isPlayerReady) {
        const time = playerRef.current.getCurrentTime() || 0;
        customEvent.detail.callback(time);
      }
    };

    window.addEventListener("learnstudy_seek", handleSeek);
    window.addEventListener("learnstudy_seek_relative", handleSeekRelative);
    window.addEventListener("learnstudy_playpause", handlePlayPause);
    window.addEventListener("learnstudy_request_bookmark", handleRequestBookmark);

    return () => {
      window.removeEventListener("learnstudy_seek", handleSeek);
      window.removeEventListener("learnstudy_seek_relative", handleSeekRelative);
      window.removeEventListener("learnstudy_playpause", handlePlayPause);
      window.removeEventListener("learnstudy_request_bookmark", handleRequestBookmark);
    };
  }, [isPlayerReady]);

  const initPlayer = () => {
    if (!window.YT || !containerRef.current) return;

    try {
      playerRef.current = new window.YT.Player("youtube-iframe-target", {
        height: "100%",
        width: "100%",
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          controls: 1,
          rel: 0,
          showinfo: 0,
          modestbranding: 1,
          start: lastPosition || 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            setIsPlayerReady(true);
            setError(null);
            startProgressTracking();
          },
          onStateChange: (event: any) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              startProgressTracking();
            } else {
              cleanUpInterval();
            }

            if (event.data === window.YT.PlayerState.ENDED) {
              onVideoEnded();
            }
          },
          onError: (event: any) => {
            console.error("YouTube Player Error:", event.data);
            let msg = "The video cannot be loaded. It might be restricted, private, or deleted.";
            if (event.data === 2) msg = "Invalid video ID.";
            if (event.data === 5) msg = "Playback error inside HTML5 player.";
            if (event.data === 100) msg = "Video not found / removed.";
            if (event.data === 101 || event.data === 150) {
              msg = "The video owner does not allow it to be played in embedded players.";
            }
            setError(msg);
          },
        },
      });
    } catch (e) {
      console.error("Exception initializing YouTube player:", e);
      setError("Failed to initialize YouTube video player.");
    }
  };

  const startProgressTracking = () => {
    cleanUpInterval();
    intervalRef.current = setInterval(() => {
      if (playerRef.current && isPlayerReady) {
        try {
          const currentTime = playerRef.current.getCurrentTime() || 0;
          const duration = playerRef.current.getDuration() || 0;
          if (duration > 0) {
            onProgressUpdate(currentTime, duration);
          }
        } catch (e) {
          // Ignore transient player access errors
        }
      }
    }, 1000); // Update progress every second
  };

  const cleanUpInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg border border-gray-100 dark:border-gray-800">
      {/* Target element for YouTube iframe */}
      <div className="w-full h-full" id="youtube-iframe-target" ref={containerRef} />

      {/* Loading & Error Overlays */}
      {!isPlayerReady && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950 text-white z-10">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#FF6B00]"></div>
            <p className="font-sans text-sm text-gray-400">Loading YouTube Player...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/95 text-white p-6 z-10 text-center select-none">
          <div className="max-w-md flex flex-col items-center gap-3">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h4 className="font-sans font-bold text-base text-gray-100">Playback Blocked</h4>
            <p className="font-sans text-sm text-gray-400 leading-relaxed">{error}</p>
            <button
              onClick={() => {
                setError(null);
                initPlayer();
              }}
              className="mt-2 font-sans text-xs bg-[#FF6B00] text-white px-4 py-2 rounded-xl font-medium shadow hover:bg-[#FF6B00]/90 transition-all"
            >
              Retry Loading Player
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
