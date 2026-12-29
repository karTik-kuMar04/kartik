// Start and length in seconds in the local mono recording. Each region has
// its own gain and short fades baked in, including the roller's room tone.
export const sounds = {
    pin: [0, .408],
    plate: [.52, .564],
    tick: [1.12, .128],
    lock: [1.32, .297],
    glass: [1.72, .542],
    paper: [2.32, .493],
    turn: [2.92, .645],
    press: [3.62, .569],
    room: [4.22, 1.37]
} as const;

export type Cue = keyof typeof sounds;
type Mode = "off" | "resume" | "loading" | "on" | "unavailable";
const preference = "k-in-parts.sound";
const cooldown: Record<Cue, number> = {
    pin: 450, plate: 230, tick: 175, lock: 190, glass: 450,
    paper: 330, turn: 450, press: 900, room: 1500
};

const crossings = [[.16,"pin"],[.53,"plate"],[3.55,"press"],[4.54,"press"]] as const;

export function crossing(before: number, after: number): Cue | undefined {
    // Ignore reverse travel, restoration jumps and flicks across the whole die.
    if (after <= before || after-before > .32) return;
    for (const [point,cue] of crossings) {
        if (before < point && after >= point) return cue;
    }
}

export function createSound() {
    let mode: Mode = "off";
    let context: AudioContext | undefined;
    let recording: AudioBuffer | undefined;
    let request: AbortController | undefined;
    const playing = new Set<AudioBufferSourceNode>();
    const listeners = new Set<() => void>();
    const last = new Map<Cue, number>();

    function set(next: Mode) {
        mode = next;
        listeners.forEach(notify => notify());
    }
    function remember(on: boolean) {
        try { localStorage.setItem(preference, on ? "on" : "off"); }
        catch { /* Storage is optional. */ }
    }
    function stop() {
        playing.forEach(source => { source.stop(); source.disconnect(); });
        playing.clear();
        last.clear();
    }
    function silence() {
        request?.abort();
        request = undefined;
        stop();
        void context?.close().catch(() => {});
        context = undefined;
    }
    function play(cue: Cue) {
        if (mode !== "on" || !context || !recording || document.hidden || context.state !== "running") return;
        const now = performance.now();
        if (now-(last.get(cue) ?? -Infinity) < cooldown[cue] || playing.size >= 4) return;
        last.set(cue,now);
        const source = context.createBufferSource();
        source.buffer = recording;
        source.connect(context.destination);
        source.onended = () => { source.disconnect(); playing.delete(source); };
        playing.add(source);
        const [offset, duration] = sounds[cue];
        source.start(0,offset,duration);
    }
    async function toggle() {
        if (mode === "on" || mode === "loading") {
            silence();
            remember(false);
            set("off");
            return;
        }
        const controller = new AbortController();
        request = controller;
        set("loading");
        try {
            // Unlock in the button gesture, before any fetch or await.
            const audio = context = new AudioContext({ latencyHint: "interactive" });
            await audio.resume();
            const signal = controller.signal;
            if (signal.aborted) return;
            if (!recording) {
                const res = await fetch("/audio/press.wav", { signal });
                if (!res.ok) throw new Error("Sound unavailable");
                const buffer = await audio.decodeAudioData(await res.arrayBuffer());
                if (signal.aborted) return;
                recording = buffer;
            }
            remember(true);
            set("on");
            play("tick");
        } catch {
            if (!controller.signal.aborted) {
                silence();
                set("unavailable");
            }
        }
    }
    function mount() {
        // A saved opt-in is an invitation to resume. A reload never autoplays.
        try { set(localStorage.getItem(preference) === "on" ? "resume" : "off"); }
        catch { set("off"); }
        function pause() {
            if (!context) return;
            silence();
            set("resume");
        }
        function visibility() {
            if (document.hidden) pause();
        }
        document.addEventListener("visibilitychange",visibility);
        window.addEventListener("pagehide",pause);
        return () => {
            document.removeEventListener("visibilitychange",visibility);
            window.removeEventListener("pagehide",pause);
            silence();
            recording = undefined;
        };
    }
    return {
        play, toggle, mount,
        snapshot: () => mode,
        subscribe(notify: () => void) {
            listeners.add(notify);
            return () => { listeners.delete(notify); };
        }
    };
}
export type Sound = ReturnType<typeof createSound>;
