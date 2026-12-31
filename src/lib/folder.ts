import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Ad } from "./ads";

const VIDEO = /\.(mp4|webm)$/i;
const IMAGE = /\.(jpe?g|png|webp|gif)$/i;

/**
 * Every photo or video dropped into public/ads becomes an ad on the main page.
 * Optional link: a .txt file with the same name (curso.mp4 + curso.txt).
 */
export async function folderAds(): Promise<Ad[]> {
  const folder = path.join(/* turbopackIgnore: true */ process.cwd(), "public", "ads");
  const names = await readdir(folder).catch(() => [] as string[]);
  return Promise.all(
    names
      .filter((name) => VIDEO.test(name) || IMAGE.test(name))
      .sort()
      .map(async (name): Promise<Ad> => {
        const title = name.replace(/\.[^.]+$/, "");
        const text = await readFile(path.join(folder, `${title}.txt`), "utf8").catch(() => "");
        const link = text.replace(/^\uFEFF/, "").trim();
        return {
          id: `folder-${name}`,
          title,
          link: /^https:\/\/\S+$/.test(link) ? link : "",
          media: `/ads/${encodeURIComponent(name)}`,
          type: VIDEO.test(name) ? "video" : "image",
          places: ["showroom", "guide", "advertise"],
          weight: 1,
          active: true,
          start: "",
          end: "",
        };
      }),
  );
}
