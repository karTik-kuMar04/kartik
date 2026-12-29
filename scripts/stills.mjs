// Rebuild mobile derivatives and the two baked low-tier layers with Node 24.
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { silhouette } from "../src/die/pose.ts";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const stills = new URL("../public/stills/",import.meta.url);
await mkdir(new URL("mobile/",stills), { recursive: true });
for (const name of ["cover","open","imprint","tools-0","tools-1","tools-2","work-0","work-1","work-2"]) {
    const edge = name === "cover" ? 768 : 1024;
    await sharp(new URL(name+".webp",stills).pathname)
        .resize(edge,edge,{ fit: "inside" })
        .webp({ quality: 85, effort: 6 })
        .toFile(new URL("mobile/"+name+".webp",stills).pathname);
}

const style = await readFile(new URL("../src/experience/Experience.module.css",import.meta.url),"utf8");
const grain = decodeURIComponent(style.split("data:image/svg+xml,")[1].split('"')[0]);
await sharp(Buffer.from(grain)).flatten({ background: "#fff" }).greyscale()
    .webp({ quality: 72 }).toFile(new URL("grain.webp",stills).pathname);
const points = silhouette.map(([x,y]) => x+","+(-y)).join(" ");
const shadow = `<svg width="600" height="600" viewBox="-3 -3 6 6" xmlns="http://www.w3.org/2000/svg"><polygon points="${points}" fill="#442813" stroke="#442813" stroke-width=".14" stroke-linejoin="round"/></svg>`;
await sharp(Buffer.from(shadow)).resize(300).blur(4)
    .webp({ quality: 78 }).toFile(new URL("shadow.webp",stills).pathname);
