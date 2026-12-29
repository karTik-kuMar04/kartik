import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { decodeDie } from "../src/die/model.ts";
import { geometry } from "../scripts/geometry.mjs";

const packed = readFileSync(new URL("../public/die.bin", import.meta.url));
const bytes = gunzipSync(packed);

test("shipped geometry matches the plate outline and tooling", () => {
    assert.ok(geometry.equals(bytes), "Regenerate with node scripts/geometry.mjs");
});

test("each mesh decodes with the original triangle budget and valid indices", async () => {
    const parts = await decodeDie(Uint8Array.from(bytes).buffer);
    assert.deepEqual(parts.map(p => p.indices.byteLength/6),
        [3024,3024,3024,128,640,160,24,640,160,256,1536,192,960]);
    for (const { positions, normals, indices } of parts) {
        assert.equal(positions.byteLength, normals.byteLength);
        const vertices = positions.byteLength/8;
        for (const index of new Uint16Array(indices.buffer, indices.byteOffset, indices.byteLength/2)) {
            assert.ok(index < vertices);
        }
    }
    await assert.rejects(decodeDie(bytes.buffer.slice(0, 80)));
});
