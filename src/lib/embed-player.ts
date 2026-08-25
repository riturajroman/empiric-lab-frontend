/**
 * Universal Embed & Media URL resolver for Audio and Video Podcasts.
 * Supports:
 * - YouTube (watch, shorts, live, youtu.be, embed)
 * - Vimeo (vimeo.com/123, player.vimeo.com/video/123)
 * - Dailymotion (dailymotion.com/video/123, dai.ly/123)
 * - Loom (loom.com/share/123)
 * - Wistia (wistia.com/medias/123)
 * - Cloudinary (res.cloudinary.com/... video/upload, raw/upload, player.cloudinary.com)
 * - Spotify Podcasts & Tracks (open.spotify.com/episode/123, /show/123)
 * - SoundCloud (soundcloud.com/...)
 * - Apple Podcasts (podcasts.apple.com/...)
 * - Anchor / Spotify for Podcasters (anchor.fm/.../episodes/...)
 * - Transistor.fm (share.transistor.fm/s/123)
 * - Simplecast (player.simplecast.com/123)
 * - Direct MP4 / WebM / MOV / OGG video streams
 * - Direct MP3 / WAV / AAC / M4A / OGG audio streams
 */

export type ResolvedMedia =
  | {
      type: "iframe";
      embedUrl: string;
      provider:
        | "youtube"
        | "vimeo"
        | "dailymotion"
        | "loom"
        | "wistia"
        | "spotify"
        | "soundcloud"
        | "apple"
        | "anchor"
        | "transistor"
        | "generic";
      aspectRatio?: string;
    }
  | {
      type: "direct-video";
      src: string;
    }
  | {
      type: "direct-audio";
      src: string;
    }
  | null;

export function resolvePodcastMedia(
  url?: string | null,
  kind: "audio" | "video" = "video",
): ResolvedMedia {
  if (!url || typeof url !== "string") return null;
  const raw = url.trim();
  if (!raw) return null;

  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const path = u.pathname;
    const lowerPath = path.toLowerCase();

    // 1. YouTube
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      let videoId = "";
      if (host.includes("youtu.be")) {
        videoId = path.replace(/^\//, "").split("/")[0] || "";
      } else if (path.includes("/embed/")) {
        videoId = path.split("/embed/")[1]?.split("/")[0] || "";
      } else if (path.includes("/shorts/")) {
        videoId = path.split("/shorts/")[1]?.split("/")[0] || "";
      } else if (path.includes("/live/")) {
        videoId = path.split("/live/")[1]?.split("/")[0] || "";
      } else {
        videoId = u.searchParams.get("v") || "";
      }

      if (videoId) {
        return {
          type: "iframe",
          embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
          provider: "youtube",
          aspectRatio: "16/9",
        };
      }
    }

    // 2. Vimeo
    if (host.includes("vimeo.com")) {
      const match = path.match(/(\d+)/);
      if (match && match[1]) {
        return {
          type: "iframe",
          embedUrl: `https://player.vimeo.com/video/${match[1]}?autoplay=1`,
          provider: "vimeo",
          aspectRatio: "16/9",
        };
      }
    }

    // 3. Dailymotion
    if (host.includes("dailymotion.com") || host.includes("dai.ly")) {
      let videoId = "";
      if (host.includes("dai.ly")) {
        videoId = path.replace(/^\//, "").split("/")[0] || "";
      } else if (path.includes("/video/")) {
        videoId = path.split("/video/")[1]?.split("/")[0] || "";
      }
      if (videoId) {
        return {
          type: "iframe",
          embedUrl: `https://www.dailymotion.com/embed/video/${videoId}?autoplay=1`,
          provider: "dailymotion",
          aspectRatio: "16/9",
        };
      }
    }

    // 4. Loom
    if (host.includes("loom.com")) {
      const match = path.match(/\/share\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return {
          type: "iframe",
          embedUrl: `https://www.loom.com/embed/${match[1]}?autoplay=1`,
          provider: "loom",
          aspectRatio: "16/9",
        };
      }
    }

    // 5. Wistia
    if (host.includes("wistia.com") || host.includes("wistia.net")) {
      const match =
        path.match(/\/medias\/([a-zA-Z0-9_-]+)/) ||
        path.match(/\/iframe\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return {
          type: "iframe",
          embedUrl: `https://fast.wistia.net/embed/iframe/${match[1]}?autoPlay=true`,
          provider: "wistia",
          aspectRatio: "16/9",
        };
      }
    }

    // 6. Cloudinary (Audio and Video)
    if (host.includes("cloudinary.com")) {
      if (host.includes("player.cloudinary.com") || path.includes("/embed/")) {
        return {
          type: "iframe",
          embedUrl: raw,
          provider: "generic",
          aspectRatio: "16/9",
        };
      }

      const isAudio =
        kind === "audio" ||
        path.includes("/audio/") ||
        lowerPath.endsWith(".mp3") ||
        lowerPath.endsWith(".wav") ||
        lowerPath.endsWith(".aac") ||
        lowerPath.endsWith(".m4a") ||
        lowerPath.endsWith(".ogg");

      if (isAudio) {
        return {
          type: "direct-audio",
          src: raw,
        };
      } else {
        return {
          type: "direct-video",
          src: raw,
        };
      }
    }

    // 7. Spotify (Episode, Show, Track, Album)
    if (host.includes("spotify.com")) {
      const embedPath = path.startsWith("/embed") ? path : `/embed${path}`;
      return {
        type: "iframe",
        embedUrl: `https://open.spotify.com${embedPath}?utm_source=generator`,
        provider: "spotify",
        aspectRatio: path.includes("/episode/")
          ? "100% / 152px"
          : "100% / 352px",
      };
    }

    // 8. SoundCloud
    if (host.includes("soundcloud.com")) {
      return {
        type: "iframe",
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
          raw,
        )}&color=%2300438e&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
        provider: "soundcloud",
        aspectRatio: "100% / 166px",
      };
    }

    // 9. Apple Podcasts
    if (host.includes("podcasts.apple.com")) {
      const appleEmbed = raw.replace(
        "podcasts.apple.com",
        "embed.podcasts.apple.com",
      );
      return {
        type: "iframe",
        embedUrl: appleEmbed,
        provider: "apple",
        aspectRatio: "100% / 175px",
      };
    }

    // 10. Anchor / Spotify for Podcasters
    if (host.includes("anchor.fm")) {
      if (path.includes("/episodes/")) {
        const parts = path.split("/episodes/");
        const embedUrl = `https://anchor.fm${parts[0]}/embed/episodes/${parts[1]}`;
        return {
          type: "iframe",
          embedUrl,
          provider: "anchor",
          aspectRatio: "100% / 102px",
        };
      }
    }

    // 11. Transistor.fm
    if (host.includes("transistor.fm")) {
      if (path.includes("/s/")) {
        const id = path.split("/s/")[1];
        return {
          type: "iframe",
          embedUrl: `https://share.transistor.fm/e/${id}`,
          provider: "transistor",
          aspectRatio: "100% / 180px",
        };
      }
    }

    // 12. Simplecast
    if (host.includes("simplecast.com")) {
      if (path.includes("/s/")) {
        const id = path.split("/s/")[1];
        return {
          type: "iframe",
          embedUrl: `https://player.simplecast.com/${id}`,
          provider: "generic",
          aspectRatio: "100% / 200px",
        };
      }
    }

    // 13. Direct Video Extensions
    if (
      lowerPath.endsWith(".mp4") ||
      lowerPath.endsWith(".webm") ||
      lowerPath.endsWith(".mov") ||
      lowerPath.endsWith(".ogg") ||
      lowerPath.endsWith(".m4v") ||
      lowerPath.endsWith(".m3u8")
    ) {
      return {
        type: "direct-video",
        src: raw,
      };
    }

    // 14. Direct Audio Extensions
    if (
      lowerPath.endsWith(".mp3") ||
      lowerPath.endsWith(".wav") ||
      lowerPath.endsWith(".aac") ||
      lowerPath.endsWith(".m4a") ||
      lowerPath.endsWith(".flac") ||
      lowerPath.endsWith(".oga")
    ) {
      return {
        type: "direct-audio",
        src: raw,
      };
    }

    // 15. Fallback based on resource kind
    if (kind === "audio") {
      return {
        type: "direct-audio",
        src: raw,
      };
    } else {
      return {
        type: "direct-video",
        src: raw,
      };
    }
  } catch {
    // If not a parseable URL, fallback based on kind
    if (kind === "audio") {
      return { type: "direct-audio", src: raw };
    }
    return { type: "direct-video", src: raw };
  }
}
