import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

type Accessor = { bufferView: number; byteOffset?: number; count: number; componentType: number; type: string };
type Compressed = { byteOffset?: number; byteLength: number; byteStride: number; count: number; mode: string };
type Die = {
    accessors: Accessor[];
    bufferViews: { extensions: { EXT_meshopt_compression: Compressed } }[];
    meshes: { primitives: { attributes: { POSITION: number; NORMAL: number }; indices: number }[] }[];
};

// Only the quantized GLB layout emitted by scripts/geometry.mjs. The stage
// owns the transforms and single material program, so no scene loader is needed.
export async function decodeDie(bytes: ArrayBuffer) {
    const header = new DataView(bytes);
    if (header.getUint32(0,true) !== 0x46546c67 || header.getUint32(8,true) !== bytes.byteLength) {
        throw Error("Invalid die");
    }
    const length = header.getUint32(12,true);
    const doc: Die = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
    if (doc.meshes.length !== 13 || !MeshoptDecoder.supported) throw Error("Unavailable die");
    await MeshoptDecoder.ready;
    const views = doc.bufferViews.map(view => {
        const { byteOffset = 0, byteLength, byteStride, count, mode } = view.extensions.EXT_meshopt_compression;
        const stride = mode === "TRIANGLES" ? 2 : 8;
        if (byteStride !== stride || count <= 0 || count > 65535) throw Error("Invalid mesh");
        const data = new Uint8Array(count * stride);
        const source = new Uint8Array(bytes,28+length+byteOffset,byteLength);
        MeshoptDecoder.decodeGltfBuffer(data,count,stride,source,mode);
        return data;
    });
    function read(index: number, scalar = false) {
        const { bufferView, byteOffset = 0, count, componentType, type } = doc.accessors[index];
        const end = byteOffset + count * (scalar ? 2 : 8);
        if (end > views[bufferView].length || type !== (scalar ? "SCALAR" : "VEC3") ||
            componentType !== (scalar ? 5123 : 5122)) throw Error("Invalid die attribute");
        return views[bufferView].subarray(byteOffset,end);
    }
    return doc.meshes.map(mesh => {
        const { attributes, indices } = mesh.primitives[0];
        return { positions: read(attributes.POSITION), normals: read(attributes.NORMAL), indices: read(indices,true) };
    });
}
