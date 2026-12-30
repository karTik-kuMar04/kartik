import { Matrix3 } from "three/src/math/Matrix3.js";
import { quality, qualityMonitor, startingTier } from "./quality";
import { decodeDie } from "./model";
import { makeDie } from "./build";
import { mounts, type Pose } from "./pose";
import { vertex, fragment } from "./studio";

export async function createRenderer(canvas: HTMLCanvasElement, signal: AbortSignal) {
    const gl = canvas.getContext("webgl2", {
        alpha: true, antialias: true, powerPreference: "low-power"
    });
    if (!gl) return null;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const monitor = qualityMonitor(startingTier({
        touch: matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0,
        cores: navigator.hardwareConcurrency,
        memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
        gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : undefined
    }));
    const response = await fetch("/die.bin", { signal });
    if (!response.ok || !response.body) return null;
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    const data = await decodeDie(await new Response(stream).arrayBuffer());
    if (signal.aborted || gl.isContextLost()) return null;

    const program = gl.createProgram();
    const arrays: WebGLVertexArrayObject[] = [];
    const buffers: WebGLBuffer[] = [];
    const dispose = () => {
        gl.useProgram(null);
        arrays.forEach(array => gl.deleteVertexArray(array));
        buffers.forEach(buffer => gl.deleteBuffer(buffer));
        gl.deleteProgram(program);
    };
    try {
        for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
            const shader = gl.createShader(type);
            if (!shader) throw Error("Shader unavailable");
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("Studio unavailable");
        gl.useProgram(program);
        const uniform = (name: string) => gl.getUniformLocation(program, name);
        const model = uniform("model[0]"), normal = uniform("normalMatrix[0]");
        const origin = uniform("origin"), scale = uniform("scale");
        const separation = uniform("separation"), kind = uniform("kind");
        const print = uniform("print"), selected = uniform("selected");

        const counts: number[] = [];
        const upload = (target: number, bytes: Uint8Array<ArrayBuffer>) => {
            const buffer = gl.createBuffer();
            buffers.push(buffer);
            gl.bindBuffer(target, buffer);
            gl.bufferData(target, bytes, gl.STATIC_DRAW);
        };
        for (const { positions, normals, indices } of data) {
            const array = gl.createVertexArray();
            arrays.push(array);
            counts.push(indices.byteLength/2);
            gl.bindVertexArray(array);
            upload(gl.ARRAY_BUFFER, positions);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 3, gl.SHORT, false, 8, 0);
            upload(gl.ARRAY_BUFFER, normals);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 3, gl.SHORT, true, 8, 0);
            upload(gl.ELEMENT_ARRAY_BUFFER, indices);
        }
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.CULL_FACE);
        const die = makeDie(mounts);
        // Group once by geometry and finish. The two dark washers per mount
        // form the largest batch (10 instances). Reuse matrix storage on every draw.
        const groups = new Map<number, typeof die.parts>();
        for (const part of die.parts) {
            const key = part.geometry * 5 + part.kind;
            const group = groups.get(key);
            if (group) group.push(part);
            else groups.set(key, [part]);
        }
        const batches = Array.from(groups.values(), parts => {
            if (parts.length > 10) throw Error("Die batch exceeds shader capacity");
            const { geometry, kind, fine } = parts[0];
            return { geometry, kind, fine, parts,
                models: new Float32Array(16 * parts.length),
                normals: new Float32Array(9 * parts.length) };
        });
        const matrix = new Matrix3();
        return {
            monitor,
            draw(p: Pose, w: number, h: number, moving: boolean) {
                // Keep the HTML and controls at native resolution throughout travel.
                const compact = moving && Math.min(w,h) <= 540;
                const settings = quality[monitor.tier];
                const pixels = compact ? settings.compact : moving ? settings.moving : settings.still;
                const dpr = Math.min(window.devicePixelRatio, settings.dpr, p.portrait ? 1.25 : 1.5, Math.sqrt(pixels/(w*h)));
                const width = Math.round(w*dpr), height = Math.round(h*dpr);
                // Avoid reallocating both buffers as mobile browser bars slide.
                // The projection still follows the actual CSS viewport.
                const resizingBars = compact && Math.abs(canvas.width-width) < width*.09 &&
                    Math.abs(canvas.height-height) < height*.09;
                if (!resizingBars && (canvas.width !== width || canvas.height !== height)) {
                    canvas.width = width;
                    canvas.height = height;
                }
                gl.viewport(0, 0, canvas.width, canvas.height);
                gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                gl.uniform2f(origin, 2*p.x/w-1, 1-2*p.y/h);
                gl.uniform2f(scale, 2*p.scale/w, 2*p.scale/h);
                gl.uniform1f(separation, p.spread);
                die.update(p);
                for (const { geometry, kind: material, fine, parts, models, normals } of batches) {
                    if (fine && moving && (compact || monitor.tier !== "high") && p.scale < settings.fineScale) continue;
                    let instances = 0;
                    for (const { mesh } of parts) {
                        if (!mesh.visible || !mesh.parent?.visible) continue;
                        mesh.matrixWorld.toArray(models, instances*16);
                        matrix.getNormalMatrix(mesh.matrixWorld).toArray(normals, instances*9);
                        instances++;
                    }
                    if (!instances) continue;
                    gl.uniformMatrix4fv(model, false, models);
                    gl.uniformMatrix3fv(normal, false, normals);
                    gl.uniform1i(kind, material);
                    gl.uniform1f(print, geometry < 3 ? p.print : 0);
                    gl.uniform1f(selected, geometry < 3 ? p.dies[2-geometry] : 0);
                    gl.bindVertexArray(arrays[geometry]);
                    gl.drawElementsInstanced(gl.TRIANGLES, counts[geometry], gl.UNSIGNED_SHORT, 0, instances);
                }
                return !gl.isContextLost();
            },
            dispose
        };
    } catch (error) {
        dispose();
        throw error;
    }
}
