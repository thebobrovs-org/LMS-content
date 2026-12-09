/**
 * Puts the captions inside the mp4 as a subtitle track (mov_text, English), and the synthetic-voice
 * disclosure in its metadata, so the file carries both wherever it goes (a download, a player
 * without the page's <track>). Streams are copied, never re-encoded.
 *
 *   node embed-captions.mjs <media name>...   re-embeds published videos and updates their build.json
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DISCLOSURE, sha256 } from "../../../pipeline/explainers.mjs";

export function embedCaptions(mp4, vtt) {
  const tmp = mp4.replace(/\.mp4$/, ".subs.mp4");
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, "-i", vtt, "-map", "0:v", "-map", "0:a", "-map", "1:0",
    "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng", "-metadata:s:s:0", "title=English",
    "-metadata", `comment=${DISCLOSURE}`, "-movflags", "+faststart", tmp], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg could not embed the captions: ${r.stderr}`);
  fs.renameSync(tmp, mp4);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
  for (const name of process.argv.slice(2)) {
    const mp4 = path.join(ROOT, "media", `${name}.mp4`), vtt = path.join(ROOT, "media", `${name}.vtt`);
    const bj = path.join(ROOT, "explainers", name, "build.json");
    const build = JSON.parse(fs.readFileSync(bj, "utf8"));
    embedCaptions(mp4, vtt);
    build.files.mp4 = { sha256: sha256(fs.readFileSync(mp4)), bytes: fs.statSync(mp4).size };
    build.captions = { embedded: true };
    build.disclosure = DISCLOSURE;
    fs.writeFileSync(bj, JSON.stringify(build, null, 2) + "\n");
    console.log(`${name}: captions embedded`);
  }
}
