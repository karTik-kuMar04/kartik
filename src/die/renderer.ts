import { Matrix3 } from "three/src/math/Matrix3.js";
import { quality, qualityMonitor, startingTier } from "./quality";
import { makeDie } from "./build";
import type { Pose } from "./pose";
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
    const data = new Uint16Array(await new Response(stream).arrayBuffer());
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
        const model = uniform("model"), normal = uniform("normalMatrix");
        const origin = uniform("origin"), scale = uniform("scale");
        const separation = uniform("separation"), kind = uniform("kind");
        const print = uniform("print"), selected = uniform("selected");

        // Each packet has two counts, interleaved XYZ/normal shorts and triangle indices.
        const counts: number[] = [];
        const upload = (target: number, start: number, length: number) => {
            const buffer = gl.createBuffer();
            buffers.push(buffer);
            gl.bindBuffer(target, buffer);
            gl.bufferData(target, data.subarray(start, start + length), gl.STATIC_DRAW);
        };
        for (let offset = 0; offset < data.length;) {
            const length = data[offset++] * 6;
            const count = data[offset++];
            if (!length || !count || offset + length + count > data.length) throw Error("Invalid die");
            const array = gl.createVertexArray();
            arrays.push(array);
            counts.push(count);
            gl.bindVertexArray(array);
            upload(gl.ARRAY_BUFFER, offset, length);
            gl.enableVertexAttribArray(0);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, 0);
            gl.vertexAttribPointer(1, 3, gl.SHORT, true, 12, 6);
            upload(gl.ELEMENT_ARRAY_BUFFER, offset + length, count);
            offset += length + count;
        }
        if (arrays.length !== 13) throw Error("Incomplete die");
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.CULL_FACE);
        const die = makeDie();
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
                for (const part of die.parts) {
                    const { mesh, geometry } = part;
                    if (part.fine && moving && (compact || monitor.tier !== "high") && p.scale < settings.fineScale) continue;
                    if (!mesh.visible || !mesh.parent?.visible) continue;
                    gl.uniformMatrix4fv(model, false, mesh.matrixWorld.elements);
                    gl.uniformMatrix3fv(normal, false, matrix.getNormalMatrix(mesh.matrixWorld).elements);
                    gl.uniform1i(kind, part.kind);
                    gl.uniform1f(print, geometry < 3 ? p.print : 0);
                    gl.uniform1f(selected, geometry < 3 ? p.dies[2-geometry] : 0);
                    gl.bindVertexArray(arrays[geometry]);
                    gl.drawElements(gl.TRIANGLES, counts[geometry], gl.UNSIGNED_SHORT, 0);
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
