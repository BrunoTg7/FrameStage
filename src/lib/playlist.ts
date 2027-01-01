import { rotate, type Ad } from "./ads";

export interface Clip { src: string; link: string; seconds: number }

/** Longer videos count as done at this point, so nobody is stuck for minutes. */
export const MAX_CLIP = 90;
let lastFirst = "";

/** Length of a video, or 0 when it cannot be played. */
function duration(src: string): Promise<number> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const done = (value: number) => { clearTimeout(timer); video.removeAttribute("src"); video.load(); resolve(value); };
    const timer = setTimeout(() => done(0), 6000);
    video.preload = "metadata";
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? Math.min(MAX_CLIP, video.duration) : 0);
    video.onerror = () => done(0);
    video.src = src;
  });
}

/**
 * Draws the sequence: videos in random order (heavier ads first more often), each played
 * to the end, adding the next one until both the minimum time and count are reached.
 */
export async function buildPlaylist(ads: Ad[], minSeconds: number, minVideos: number): Promise<Clip[]> {
  const unique = [...new Map(ads.filter((a) => a.type === "video").map((a) => [a.media, a])).values()];
  const order = rotate(unique);
  // Do not open with the same video twice in a row.
  if (order.length > 1 && order[0].media === lastFirst) order.push(order.shift()!);

  const clips: Clip[] = [];
  const seen = new Map<string, number>();
  let total = 0;
  for (let i = 0; order.length && i < 12 && (total < minSeconds - 0.5 || clips.length < minVideos); i++) {
    const ad = order[i % order.length];
    const seconds = seen.get(ad.media) ?? (await duration(ad.media));
    seen.set(ad.media, seconds);
    if (seconds > 0) {
      clips.push({ src: ad.media, link: ad.link, seconds });
      total += seconds;
    } else if ([...seen.values()].every((s) => s === 0) && seen.size === order.length) {
      break;
    }
  }
  lastFirst = clips[0]?.src ?? lastFirst;
  return clips;
}
