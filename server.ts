import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Helper function to recursively search for keys in JSON
function findObjectsByKey(obj: any, key: string): any[] {
  let results: any[] = [];
  if (!obj || typeof obj !== "object") {
    return results;
  }
  if (obj[key] !== undefined) {
    results.push(obj[key]);
  }
  for (const k of Object.keys(obj)) {
    if (typeof obj[k] === "object") {
      results = results.concat(findObjectsByKey(obj[k], key));
    }
  }
  return results;
}

// Format duration helper if seconds are given
function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Fetch and parse a YouTube Playlist without API Key
  app.get("/api/playlist", async (req, res) => {
    try {
      const playlistId = req.query.id as string;
      if (!playlistId || !/^[A-Za-z0-9_-]+$/.test(playlistId)) {
        return res.status(400).json({ error: "Invalid playlist ID format" });
      }

      const url = `https://www.youtube.com/playlist?list=${playlistId}&hl=en&disable_polymer=true`;
      console.log(`[Server] Fetching playlist URL: ${url}`);
      
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (!response.ok) {
        return res.status(404).json({ error: `Failed to fetch playlist from YouTube (Status: ${response.status})` });
      }

      const html = await response.text();
      
      // Look for ytInitialData
      let ytInitialData: any = null;
      const jsonStartMarker = "ytInitialData = ";
      const startIndex = html.indexOf(jsonStartMarker);
      
      if (startIndex !== -1) {
        const jsonStart = html.indexOf("{", startIndex);
        const nextScriptTag = html.indexOf("</script>", jsonStart);
        if (nextScriptTag !== -1) {
          let rawJson = html.substring(jsonStart, nextScriptTag).trim();
          if (rawJson.endsWith(";")) {
            rawJson = rawJson.slice(0, -1);
          }
          try {
            ytInitialData = JSON.parse(rawJson);
          } catch (e) {
            console.error("[Server] JSON parse error for ytInitialData", e);
          }
        }
      }

      // Extract metadata from HTML tags as fallback / title support
      let title = "Loaded Playlist";
      const titleMatch = html.match(/<title>(.*?)<\/title>/i);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].replace(" - YouTube", "").trim();
      }

      if (ytInitialData) {
        // Try to get dynamic titles and metadata from ytInitialData
        const metadataRenderers = findObjectsByKey(ytInitialData, "playlistHeaderRenderer");
        if (metadataRenderers.length > 0 && metadataRenderers[0].title) {
          const mTitle = metadataRenderers[0].title.simpleText || metadataRenderers[0].title.runs?.[0]?.text;
          if (mTitle) title = mTitle;
        } else {
          // Alternative metadata path
          const microformat = findObjectsByKey(ytInitialData, "microformatDataRenderer");
          if (microformat.length > 0 && microformat[0].title) {
            title = microformat[0].title;
          }
        }

        // Find all playlistVideoRenderers
        const videoRenderers = findObjectsByKey(ytInitialData, "playlistVideoRenderer");
        console.log(`[Server] Found ${videoRenderers.length} video renderers via recursive search`);

        if (videoRenderers.length > 0) {
          const lectures = videoRenderers.map((item: any, idx: number) => {
            const videoId = item.videoId;
            const videoTitle = item.title?.runs?.[0]?.text || item.title?.simpleText || `Lecture ${idx + 1}`;
            
            // Thumbnail URL preference
            let thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
            if (item.thumbnail?.thumbnails?.length > 0) {
              const thumbs = item.thumbnail.thumbnails;
              thumbnail = thumbs[thumbs.length - 1]?.url || thumbs[0]?.url || thumbnail;
            }

            // Duration
            const duration = item.lengthText?.simpleText || 
                             (item.lengthSeconds ? formatDuration(Number(item.lengthSeconds)) : "00:00");

            return {
              id: videoId,
              title: videoTitle,
              thumbnail,
              duration,
              index: idx + 1,
              completed: false,
              progress: 0,
              lastPosition: 0,
            };
          });

          const playlistThumb = lectures[0]?.thumbnail || `https://img.youtube.com/vi/${lectures[0]?.id}/hqdefault.jpg`;

          return res.json({
            id: playlistId,
            url: `https://www.youtube.com/playlist?list=${playlistId}`,
            type: "playlist",
            title,
            thumbnail: playlistThumb,
            lectures,
          });
        }
      }

      // If we got here, parsing failed or was blocked by YouTube.
      // Let's scrape using a lighter, regex-based backup or return a clean error with support for basic metadata
      console.warn("[Server] Parsing ytInitialData failed, attempting regex fallback");
      
      // Let's parse video links using regex matches: /watch\?v=([a-zA-Z0-9_-]{11})[^"]*?list=PLAYLIST_ID/
      const videoIdRegex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
      const foundIds: string[] = [];
      let match;
      while ((match = videoIdRegex.exec(html)) !== null) {
        if (!foundIds.includes(match[1])) {
          foundIds.push(match[1]);
        }
      }

      if (foundIds.length > 0) {
        const lectures = foundIds.map((id, idx) => ({
          id,
          title: `Lecture ${idx + 1} (${id})`,
          thumbnail: `https://img.youtube.com/vi/${id}/mqdefault.jpg`,
          duration: "10:00",
          index: idx + 1,
          completed: false,
          progress: 0,
          lastPosition: 0,
        }));

        return res.json({
          id: playlistId,
          url: `https://www.youtube.com/playlist?list=${playlistId}`,
          type: "playlist",
          title: title || "Loaded Playlist (Fallback)",
          thumbnail: lectures[0]?.thumbnail,
          lectures,
        });
      }

      return res.status(404).json({
        error: "Could not find any videos in this playlist. It may be private, empty, or unsupported.",
      });
    } catch (err: any) {
      console.error("[Server] Error fetching playlist:", err);
      res.status(500).json({ error: err.message || "Internal server error fetching playlist" });
    }
  });

  // API Route: Fetch Single Video Details without API Key
  app.get("/api/video", async (req, res) => {
    try {
      const videoId = req.query.id as string;
      if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return res.status(400).json({ error: "Invalid video ID format" });
      }

      // We can fetch from noembed.com which is fast and completely free/open
      const url = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`;
      console.log(`[Server] Fetching video meta from: ${url}`);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch metadata from noembed");
      }
      
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      return res.json({
        id: videoId,
        title: data.title || "Untitled Video",
        thumbnail: data.thumbnail_url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        duration: "00:00", // Noembed does not provide duration, but YouTube iframe can report this, or we fallback
        author: data.author_name || "Unknown Author",
      });
    } catch (err: any) {
      console.error("[Server] Error fetching video:", err);
      // Fallback response with video ID
      return res.json({
        id: req.query.id as string,
        title: `YouTube Video (${req.query.id})`,
        thumbnail: `https://img.youtube.com/vi/${req.query.id}/hqdefault.jpg`,
        duration: "00:00",
        author: "YouTube",
      });
    }
  });

  // Vite Integration for Dev / Static Files for Production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] LearnStudy Server running on port ${PORT}`);
  });
}

startServer();
