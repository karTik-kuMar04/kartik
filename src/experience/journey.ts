export const chapters = [
    { id: "cover", number: "00", title: "Cover", progress: 0 },
    { id: "release", number: "01", title: "Release", progress: .5 },
    { id: "anatomy", number: "02", title: "Anatomy", progress: 1 },
    { id: "tools", number: "03", title: "Tools", progress: 2 },
    { id: "work", number: "04", title: "Work", progress: 3 },
    { id: "play", number: "05", title: "Play", progress: 4 },
    { id: "contact", number: "06", title: "Contact", progress: 5 }
] as const;

export type Chapter = typeof chapters[number];
export const [cover, release, anatomy, tools, exhibition, play, contact] = chapters;
export const extent = contact.progress;

// The middle stop is the existing turn of the die. It has no extra scroll length.
export function chapterAt(progress: number, continuous: boolean): Chapter {
    if (progress >= 4.39) return contact;
    if (progress >= 3.46) return play;
    if (progress >= 2.44) return exhibition;
    if (progress >= 1.53) return tools;
    if (!continuous) return progress >= .55 ? anatomy : cover;
    if (progress < .30) return cover;
    return progress < .66 ? release : anatomy;
}

// Let native touch momentum finish first. Bias a deliberate swipe toward
// the next readable stop, while keeping the separate opening half-step.
export function touchLanding(start: number, end: number): Chapter | undefined {
    if (end < .75) {
        const target = chapterAt(end, true);
        return Math.abs(target.progress-end) > .04 ? target : undefined;
    }
    const nearest = Math.round(end);
    if (Math.abs(nearest-end) <= .04) return;
    const bias = Math.sign(end-start)*.25;
    const stop = Math.max(1, Math.min(extent, Math.round(end+bias)));
    return chapters.find(item => item.progress === stop);
}

export function destination(hash: string, continuous: boolean): Chapter | undefined {
    const chapter = chapters.find(item => "#" + item.id === hash);
    return chapter === release && !continuous ? anatomy : chapter;
}

export type Visit = {
    guide: boolean;
    narration: boolean;
    motion: boolean | null;
    layer: number;
    inspected: number[];
    pinFound: boolean;
    aligned: boolean;
};

export const initialVisit: Visit = { guide: true, narration: true, motion: null, layer: 1, inspected: [], pinFound: false, aligned: false };

export function inspect(state: Visit, layer: number): Visit {
    const inspected = state.inspected.includes(layer) ? state.inspected : [...state.inspected, layer];
    return { ...state, layer, inspected };
}

export function replay(state: Visit): Visit {
    return { ...state, layer: initialVisit.layer, inspected: [], pinFound: false, aligned: false };
}

export function readVisit(value: string | null, count: number): Visit {
    const valid = (index: number) => Number.isInteger(index) && index >= 0 && index < count;
    try {
        const saved = JSON.parse(value ?? "null");
        if (saved && typeof saved.guide === "boolean" && typeof saved.narration === "boolean" &&
            (saved.motion === null || typeof saved.motion === "boolean") &&
            valid(saved.layer) && Array.isArray(saved.inspected) && saved.inspected.every(valid)) {
            return {
                ...saved, inspected: [...new Set(saved.inspected)],
                pinFound: saved.pinFound === true, aligned: saved.aligned === true
            };
        }
    } catch { /* A malformed session should still open the cover. */ }
    return initialVisit;
}
