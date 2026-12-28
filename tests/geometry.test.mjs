import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { geometry } from "../scripts/geometry.mjs";

const packed = readFileSync(new URL("../public/die.bin", import.meta.url));
const bytes = gunzipSync(packed);

test("shipped geometry matches the plate outline and tooling", () => {
    assert.ok(geometry.equals(bytes), "Regenerate with node scripts/geometry.mjs");
});

test("each of the 13 meshes has whole triangles addressing its own vertices", () => {
    let offset = 0;
    for (let mesh = 0; mesh < 13; mesh++) {
        const vertices = bytes.readUInt16LE(offset);
        const count = bytes.readUInt16LE(offset + 2);
        assert.ok(vertices > 0 && count > 0 && count % 3 === 0);
        offset += 4 + vertices * 12;
        for (let i = 0; i < count; i++, offset += 2) {
            assert.ok(bytes.readUInt16LE(offset) < vertices);
        }
    }
    assert.equal(offset, bytes.length);
});
