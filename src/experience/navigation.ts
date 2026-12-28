import { chapters, destination, type Chapter } from "./journey";

// Explicit jumps get a history entry. Native scroll can leave an anchor at
// any point without recording every wheel step or pulling the reader back.
export function navigation(signal: AbortSignal, progress: () => number, restore: (chapter?: Chapter) => void) {
    const path = () => location.pathname + location.search;
    let restoreFrame = 0;
    let settling = 0;

    function restoreLocation() {
        cancelAnimationFrame(restoreFrame);
        clearTimeout(settling);
        restoreFrame = requestAnimationFrame(() => {
            restore(destination(location.hash, true));
        });
    }
    window.addEventListener("popstate", restoreLocation, { signal });
    window.addEventListener("hashchange", restoreLocation, { signal });
    signal.addEventListener("abort", () => {
        cancelAnimationFrame(restoreFrame);
        clearTimeout(settling);
    });
    return {
        push(target: Chapter) {
            cancelAnimationFrame(restoreFrame);
            clearTimeout(settling);
            const current = chapters.find(item => Math.abs(item.progress - progress()) < .003);
            const source = current ? "#" + current.id : "";
            if (location.hash !== source) history.replaceState(null, "", path() + source);
            if (current !== target) history.pushState(null, "", "#" + target.id);
        },
        settle() {
            clearTimeout(settling);
            if (!location.hash) return;
            settling = window.setTimeout(() => {
                const target = destination(location.hash, true);
                if (target && Math.abs(target.progress - progress()) > .003) {
                    history.replaceState(null, "", path());
                }
            }, 140);
        }
    };
}
