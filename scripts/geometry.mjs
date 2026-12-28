// Regenerate public/die.bin with node scripts/geometry.mjs after changing the die.
import { gzipSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { CylinderGeometry, ExtrudeGeometry, Path, Shape, TorusGeometry } from "three";
import { mounts, silhouette } from "../src/die/pose.ts";

function plateShape() {
    const shape = new Shape();
    const len = silhouette.length;
    silhouette.forEach(([x,y], i) => {
        function toward([a,b]) {
            const amount = .042/Math.hypot(a-x,b-y);
            return [x+(a-x)*amount,y+(b-y)*amount];
        }
        const start = toward(silhouette[(i+len-1)%len]);
        if (!i) shape.moveTo(...start);
        else shape.lineTo(...start);
        shape.quadraticCurveTo(x, y, ...toward(silhouette[(i+1)%len]));
    });
    shape.closePath();
    for (const [x, y] of mounts) {
        const hole = new Path();
        hole.absarc(x,y,.104,0,2*Math.PI,true);
        shape.holes.push(hole);
    }
    return shape;
}

const shape = plateShape();
const thickness = [.232,.122,.282];
const plates = thickness.map((depth, i) => {
    const bevel = i===1 ? .012 : .021;
    const geometry = new ExtrudeGeometry(shape, {
        steps: 1, depth: depth-2*bevel, bevelSize: bevel, bevelThickness: bevel,
        bevelSegments: 3, curveSegments: 8
    });
    geometry.translate(0,0,-depth/2+bevel);
    return geometry;
});
const rod = new CylinderGeometry(.051,.051,1,32);
const washer = new TorusGeometry(.105,.009,8,40);
const cap = new CylinderGeometry(.083,.098,.061,40);
const socket = new CylinderGeometry(.041,.041,.007,6);
const ring = new TorusGeometry(.084,.0065,8,40);
const collar = new CylinderGeometry(.091,.091,.119,40);

const parts = [
    ...plates, rod, washer, cap, socket, ring, collar,
    new CylinderGeometry(.158,.158,.938,64),
    new TorusGeometry(.152,.008,12,64),
    new CylinderGeometry(.097,.097,.54,48),
    new TorusGeometry(.169,.018,10,48)
];

// Weld only matching normals, preserving the hard edges of each bevel.
function encode(geometry) {
    const { position, normal } = geometry.attributes;
    const vertices = [];
    const indices = [];
    const seen = new Map();
    for (let i = 0; i < (geometry.index?.count ?? position.count); i++) {
        const n = geometry.index?.getX(i) ?? i;
        const tuple = [position.getX(n), position.getY(n), position.getZ(n),
            normal.getX(n), normal.getY(n), normal.getZ(n)]
            .map((v, j) => Math.round(v * (j < 3 ? 8192 : 32767)));
        if (tuple.some(v => Math.abs(v) > 32767)) throw Error("Vertex overflow");
        const key = tuple.join(",");
        if (!seen.has(key)) {
            seen.set(key, seen.size);
            vertices.push(...tuple);
        }
        indices.push(seen.get(key));
    }
    if (Math.max(seen.size, indices.length) > 65535) throw Error("Index overflow");
    return Buffer.from(new Uint16Array([seen.size, indices.length, ...vertices, ...indices]).buffer);
}
export const geometry = Buffer.concat(parts.map(encode));
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
    writeFileSync(new URL("../public/die.bin", import.meta.url), gzipSync(geometry, { level: 9 }));
}
