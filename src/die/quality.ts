export const quality = {
    high:   { dpr: 2,   moving: 600000, compact: 200000, still: 3000000, fineScale: 100, finish: 2 },
    medium: { dpr: 1.5, moving: 420000, compact: 180000, still: 1400000, fineScale: 125, finish: 1 },
    low:    { dpr: 1,   moving: 240000, compact: 125000, still:  600000, fineScale: 160, finish: 0 }
} as const;
export type Tier = keyof typeof quality;

type Signals = { touch: boolean; cores?: number; memory?: number; gpu?: string };

export function startingTier({ touch, cores, memory, gpu = "" }: Signals): Tier {
    const small = !!memory && memory <= 4;
    const few = !!cores && cores <= 4;
    if (/swiftshader|llvmpipe|software rasterizer/i.test(gpu) ||
        (cores && cores <= 2) || (memory && memory <= 2) || (few && small)) return "low";
    if (touch || small || few || /mali|adreno|intel.*uhd/i.test(gpu)) return "medium";
    return "high";
}

// Count consecutive active frames, never time between interactions. Require
// two slow windows and a cooldown. A visit only steps down, never oscillates.
export function qualityMonitor(initial: Tier) {
    let tier = initial;
    let duration = 0, frames = 0, slow = 0, resumeAt = 0;
    function reset() {
        duration = frames = slow = 0;
    }
    return {
        get tier() { return tier; },
        reset,
        sample(now: number, elapsed: number, active: boolean) {
            if (tier === "low" || now < resumeAt) return;
            if (!active || elapsed > 500) {
                reset();
                return;
            }
            duration += elapsed;
            frames++;
            if (duration < 2000) return;
            slow = 1000 * frames < 50 * duration ? slow + 1 : 0;
            duration = frames = 0;
            if (slow < 2) return;
            tier = tier === "high" ? "medium" : "low";
            resumeAt = now + 5000;
            reset();
        }
    };
}
