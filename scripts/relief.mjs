// Run with node --experimental-strip-types scripts/relief.mjs.
// Bake the light falling into a paper impression. Neutral grey leaves the stock unchanged.
import sharp from "sharp";
import { silhouette } from "../src/die/pose.ts";

const size = 1280;
const scale = size/5;
const points = silhouette.map(([x,y]) => [size/2 + (x-.21)*scale,size/2-y*scale]);
function distance(x,y) {
    let inside = false;
    let closest = Infinity;
    for (let i=0; i<points.length; i++) {
        const [a,b] = points[i];
        const [u,v] = points[(i+1)%points.length];
        const dx=u-a, dy=v-b;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
        closest=Math.min(closest,(x-a-t*dx)**2+(y-b-t*dy)**2);
        if ((b>y)!==(v>y) && x<a+(y-b)*dx/dy) inside=!inside;
    }
    return (inside ? 1 : -1)*Math.sqrt(closest);
}

const bell = (d,w) => Math.exp(-(d*d)/(w*w));
const depth = new Float32Array(size*size);
const light = Buffer.alloc(size*size,128);
for (let y=0;y<size;y++) {
    for (let x=0;x<size;x++) depth[y*size+x]=distance(x,y);
}
for (let y=1;y<size-1;y++) {
    for (let x=1;x<size-1;x++) {
        const i=y*size+x;
        const d=depth[i];
        if (d < -28) continue;
        const dx=(depth[i+1]-depth[i-1])*.5;
        const dy=(depth[i+size]-depth[i-size])*.5;
        const slope=Math.tanh(1.55*(.37*dx+.93*dy));
        // Rounded lip, compressed fibres, falloff of soft light inside the recess.
        const lip=slope*(33*bell(d+4,4)-87*bell(d-4,6)-29*bell(d-9,10));
        const shade=d>0 ? 9+12*bell(d,14)+Math.max(0,slope)*55*bell(d-9,34) : 0;
        const bounce=d>0 ? Math.max(0,-slope)*39*bell(d-5,18) : 0;
        light[i]=Math.min(255,Math.max(0,Math.round(128+lip-shade+bounce)));
    }
}
await sharp(light,{raw:{width:size,height:size,channels:1}}).webp({quality:96}).toFile("public/stills/imprint.webp");
